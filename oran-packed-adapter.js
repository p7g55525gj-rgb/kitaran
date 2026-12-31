(() => {
  'use strict';
  // Compatibility decoder only. The mascot's state machine, optical flow and
  // transition/presentation code continue to receive transparent video frames.
  const installed = new WeakSet();
  function attach(view) {
    if (installed.has(view)) return;
    const decoder = document.createElement('video');
    decoder.muted = true; decoder.playsInline = true; decoder.preload = 'auto';
    const canvas = document.createElement('canvas');
    canvas.width = 1280; canvas.height = 720;
    const gl = canvas.getContext('webgl', {alpha:true,premultipliedAlpha:false,preserveDrawingBuffer:true});
    if (!gl || !canvas.captureStream) throw Error('Transparent compatibility playback is unavailable');
    const shader = (type, source) => {
      const value = gl.createShader(type); gl.shaderSource(value, source); gl.compileShader(value);
      if (!gl.getShaderParameter(value, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(value));
      return value;
    };
    const program = gl.createProgram();
    gl.attachShader(program, shader(gl.VERTEX_SHADER, 'attribute vec2 p;varying vec2 uv;void main(){uv=(p+1.0)*0.5;gl_Position=vec4(p,0.0,1.0);}'));
    gl.attachShader(program, shader(gl.FRAGMENT_SHADER, 'precision mediump float;varying vec2 uv;uniform sampler2D t;void main(){vec3 c=texture2D(t,vec2(uv.x*0.5,uv.y)).rgb;float a=texture2D(t,vec2(0.5+uv.x*0.5,uv.y)).r;gl_FragColor=vec4(c,a);}'));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const buffer = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,1,-1,-1,1,1,1]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program,'p'); gl.enableVertexAttribArray(position); gl.vertexAttribPointer(position,2,gl.FLOAT,false,0,0);
    const texture = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D,texture);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
    const nativePlay = view.play.bind(view);
    const nativeReady = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype,'readyState').get;
    const stream = canvas.captureStream(0), track = stream.getVideoTracks()[0];
    if (!track?.requestFrame) throw Error('Transparent compatibility frames are unavailable');
    view.muted = true; view.srcObject = stream; nativePlay().catch(()=>{});
    let version = 0, ready = false, lastTime = -1;
    const probe = document.createElement('canvas'); probe.width = 80; probe.height = 45;
    const probeCtx = probe.getContext('2d',{willReadFrequently:true});
    const publish = () => {
      if (decoder.readyState < 2 || !decoder.videoWidth) return;
      const w = decoder.videoWidth / 2, h = decoder.videoHeight;
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      gl.viewport(0,0,w,h); gl.bindTexture(gl.TEXTURE_2D,texture);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,decoder);
      gl.drawArrays(gl.TRIANGLE_STRIP,0,4); track.requestFrame(); lastTime = decoder.currentTime;
    };
    const waitForVisible = ticket => {
      const deadline = performance.now() + 5000;
      const check = () => {
        if (ticket !== version) return;
        try {
          if (nativeReady.call(view) >= 2) {
            probeCtx.clearRect(0,0,80,45); probeCtx.drawImage(view,0,0,80,45);
            const rgba = probeCtx.getImageData(0,0,80,45).data;
            let pixels = 0; for (let i=3;i<rgba.length;i+=4) if (rgba[i]>32) pixels++;
            if (pixels >= 20) { ready = true; view.dispatchEvent(new Event('loadeddata')); return; }
          }
        } catch { /* Try again after the browser has painted the frame. */ }
        if (performance.now() < deadline) requestAnimationFrame(check);
        else view.dispatchEvent(new Event('error'));
      };
      requestAnimationFrame(check);
    };
    decoder.addEventListener('loadeddata', () => { const ticket = version; publish(); waitForVisible(ticket); });
    decoder.addEventListener('seeked', publish);
    for (const name of ['ended','timeupdate','error']) decoder.addEventListener(name, () => view.dispatchEvent(new Event(name)));
    const tick = () => {
      if (!document.hidden && !decoder.paused && decoder.readyState >= 2 && decoder.currentTime !== lastTime) publish();
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    Object.defineProperties(view, {
      src: {configurable:true,get:()=>decoder.src,set:value=>{version++;ready=false;lastTime=-1;decoder.src=value;gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);track.requestFrame();}},
      currentTime: {configurable:true,get:()=>decoder.currentTime,set:value=>{decoder.currentTime=value;}},
      duration: {configurable:true,get:()=>decoder.duration},
      paused: {configurable:true,get:()=>decoder.paused},
      ended: {configurable:true,get:()=>decoder.ended},
      loop: {configurable:true,get:()=>decoder.loop,set:value=>{decoder.loop=value;}},
      readyState: {configurable:true,get:()=>ready ? decoder.readyState : 0},
      videoWidth: {configurable:true,get:()=>decoder.videoWidth/2},
      videoHeight: {configurable:true,get:()=>decoder.videoHeight}
    });
    view.load = () => decoder.load();
    view.pause = () => decoder.pause();
    view.play = () => { nativePlay().catch(()=>{}); return decoder.play(); };
    if (decoder.requestVideoFrameCallback) view.requestVideoFrameCallback = callback => decoder.requestVideoFrameCallback(callback);
    installed.add(view);
  }
  window.OranPackedAdapter = Object.freeze({attach});
})();
