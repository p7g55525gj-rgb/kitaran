(() => {
  'use strict';
  const W=640,H=360;
  const vertex=`attribute vec2 position; varying vec2 uv;
    void main(){uv=(position+1.0)*0.5;gl_Position=vec4(position,0.0,1.0);}`;
  const fragment=`precision highp float; varying vec2 uv;
    uniform sampler2D fromImage;uniform sampler2D toImage;
    uniform sampler2D forwardFlow;uniform sampler2D backwardFlow;uniform float progress;
    vec2 motion(sampler2D f){return (texture2D(f,uv).rg*255.0-128.0)/4.0;}
    vec2 displacement(vec2 f){return vec2(f.x/320.0,-f.y/180.0);}
    void main(){
      vec4 a=texture2D(fromImage,uv-progress*displacement(motion(forwardFlow)));
      vec4 b=texture2D(toImage,uv-(1.0-progress)*displacement(motion(backwardFlow)));
      float alpha=mix(a.a,b.a,progress);
      vec3 premult=mix(a.rgb*a.a,b.rgb*b.a,progress);
      gl_FragColor=vec4(premult,alpha);
    }`;
  class FlowBridge {
    constructor(host){
      this.canvas=document.createElement('canvas');this.canvas.id='oran-bridge';this.canvas.className='oran-layer';
      this.canvas.width=W;this.canvas.height=H;host.insertBefore(this.canvas,document.querySelector('#oran-hit'));
      // Keep the most recently drawn transition frame available until the next
      // frame is actually painted, including during compositor delays.
      this.gl=this.canvas.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,preserveDrawingBuffer:true});
      if(!this.gl)throw Error('WebGL is unavailable');
      const gl=this.gl;
      const shader=(type,source)=>{const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;};
      const program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,vertex));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,fragment));gl.linkProgram(program);
      if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
      gl.useProgram(program);this.program=program;
      const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
      const position=gl.getAttribLocation(program,'position');gl.enableVertexAttribArray(position);gl.vertexAttribPointer(position,2,gl.FLOAT,false,0,0);
      this.textures=[0,1,2,3].map((slot)=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+slot);gl.bindTexture(gl.TEXTURE_2D,t);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return t;});
      ['fromImage','toImage','forwardFlow','backwardFlow'].forEach((name,i)=>gl.uniform1i(gl.getUniformLocation(program,name),i));
      this.progress=gl.getUniformLocation(program,'progress');this.jobs=new Map();this.jobId=0;
      this.worker=new Worker('oran-flow-worker.js');
      this.ready=new Promise((resolve,reject)=>{this.readyResolve=resolve;this.readyReject=reject;});
      this.worker.onmessage=({data})=>{
        if(data.type==='ready'){this.readyResolve();return;}
        const job=this.jobs.get(data.id);
        if(job){this.jobs.delete(data.id);data.type==='error'?job.reject(Error(data.message)):job.resolve(data);}
        else if(data.type==='error')this.readyReject(Error(data.message));
      };
      this.worker.onerror=event=>this.readyReject(Error(event.message||'Optical-flow worker failed'));
      this.ready.catch(()=>{});
    }
    snapshot(video){
      const c=document.createElement('canvas');c.width=W;c.height=H;const ctx=c.getContext('2d',{willReadFrequently:true});
      // Match the centered 16:9 presentation used by all video layers.
      const scale=Math.max(W/video.videoWidth,H/video.videoHeight),w=video.videoWidth*scale,h=video.videoHeight*scale;
      ctx.drawImage(video,(W-w)/2,(H-h)/2,w,h);return c;
    }
    measurePose(video,target){
      if(!this.sampleCanvas){this.sampleCanvas=document.createElement('canvas');this.sampleCanvas.width=160;this.sampleCanvas.height=90;}
      const c=this.sampleCanvas,ctx=c.getContext('2d',{willReadFrequently:true});
      ctx.clearRect(0,0,160,90);ctx.drawImage(target,0,0,160,90);const a=ctx.getImageData(0,0,160,90).data;
      // Both images must follow the same two-stage scaling path; otherwise
      // resampling differences can be mistaken for a different pose.
      ctx.clearRect(0,0,160,90);ctx.drawImage(this.snapshot(video),0,0,160,90);const b=ctx.getImageData(0,0,160,90).data;
      let n=0,sum=0,alpha=0,changed=0,faceN=0,faceSum=0;
      for(let y=0;y<90;y++)for(let x=0;x<160;x++){
        const i=(y*160+x)*4,aa=a[i+3],bb=b[i+3];if(aa<=4&&bb<=4)continue;
        let d=0;for(let k=0;k<3;k++)d+=Math.abs(a[i+k]-b[i+k]);
        n++;sum+=d;alpha+=Math.abs(aa-bb);if(d>24||Math.abs(aa-bb)>8)changed++;
        if(x>=65&&x<95&&y>=8&&y<40){faceN++;faceSum+=d;}
      }
      return {mean:sum/(3*n||1),changedPercent:changed*100/(n||1),alphaMean:alpha/(n||1),faceMean:faceSum/(3*faceN||1)};
    }
    async compute(from,to){
      await this.ready;
      const get=c=>c.getContext('2d',{willReadFrequently:true}).getImageData(0,0,W,H).data.buffer;
      const a=get(from),b=get(to),id=++this.jobId;
      const result=new Promise((resolve,reject)=>this.jobs.set(id,{resolve,reject}));
      this.worker.postMessage({id,width:W,height:H,from:a,to:b},[a,b]);
      return result;
    }
    upload(from,to,flow){
      const gl=this.gl;gl.useProgram(this.program);gl.viewport(0,0,W,H);
      [from,to].forEach((image,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,this.textures[i]);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);});
      [flow.forward,flow.backward].forEach((data,i)=>{gl.activeTexture(gl.TEXTURE0+i+2);gl.bindTexture(gl.TEXTURE_2D,this.textures[i+2]);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,flow.width,flow.height,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(data));});
    }
    draw(t){const gl=this.gl;gl.useProgram(this.program);gl.uniform1f(this.progress,t);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);}
    async animate(from,to,flow,ms,onFrame){
      this.upload(from,to,flow);this.draw(0);if(onFrame)onFrame(this.canvas);else this.canvas.classList.add('active');
      await new Promise(resolve=>{const started=performance.now();const step=now=>{const p=Math.min(1,(now-started)/ms);this.draw(p*p*(3-2*p));if(onFrame)onFrame(this.canvas);if(p<1)requestAnimationFrame(step);else resolve();};requestAnimationFrame(step);});
    }
    hide(){this.canvas.classList.remove('active');}
  }
  window.OranFlowBridge=FlowBridge;
})();
