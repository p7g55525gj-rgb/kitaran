'use strict';
// Local, pinned OpenCV.js; no video files are modified or uploaded.
importScripts('vendor/opencv-5.0.0.js');
const cvReady=Promise.resolve(self.cv);
cvReady.then(()=>postMessage({type:'ready'})).catch(error=>postMessage({type:'error',message:String(error)}));

self.onmessage=async event=>{
  const {id,width,height,from,to}=event.data;
  const mats=[];
  try {
    const cv=await cvReady,start=performance.now(),fw=320,fh=180;
    const mat=image=>{const m=cv.matFromImageData(new ImageData(new Uint8ClampedArray(image),width,height));mats.push(m);return m;};
    const a=mat(from),b=mat(to);
    const sa=new cv.Mat(),sb=new cv.Mat(),ga=new cv.Mat(),gb=new cv.Mat(),ab=new cv.Mat(),ba=new cv.Mat();
    mats.push(sa,sb,ga,gb,ab,ba);
    cv.resize(a,sa,new cv.Size(fw,fh));cv.resize(b,sb,new cv.Size(fw,fh));
    cv.cvtColor(sa,ga,cv.COLOR_RGBA2GRAY);cv.cvtColor(sb,gb,cv.COLOR_RGBA2GRAY);
    cv.calcOpticalFlowFarneback(ga,gb,ab,.5,4,27,5,7,1.5,0);
    cv.calcOpticalFlowFarneback(gb,ga,ba,.5,4,27,5,7,1.5,0);
    let clipped=0,maxMotion=0;
    const encode=flow=>{
      const values=flow.data32F,out=new Uint8Array(fw*fh*4);
      for(let y=0;y<fh;y++)for(let x=0;x<fw;x++){
        const source=(y*fw+x)*2,target=((fh-1-y)*fw+x)*4;
        const dx=values[source],dy=values[source+1];
        maxMotion=Math.max(maxMotion,Math.abs(dx),Math.abs(dy));
        if(Math.abs(dx)>31 || Math.abs(dy)>31)clipped++;
        out[target]=Math.max(0,Math.min(255,Math.round(128+dx*4)));
        out[target+1]=Math.max(0,Math.min(255,Math.round(128+dy*4)));
        out[target+2]=0;out[target+3]=255;
      }
      return out;
    };
    const forward=encode(ab),backward=encode(ba);
    postMessage({type:'flow',id,width:fw,height:fh,forward:forward.buffer,backward:backward.buffer,
      computeMs:performance.now()-start,maxMotion,clipped},[forward.buffer,backward.buffer]);
  } catch(error){postMessage({type:'error',id,message:String(error)});}
  finally{for(const m of mats)m.delete();}
};
