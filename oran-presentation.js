(() => {
  'use strict';
  // A short-lived, transparent frame buffer bridges compositor handoffs. It
  // never fades or overlaps two poses, and it never modifies the media files.
  class OranPresentation {
    constructor(host, record) {
      this.record=record;this.ticket=0;this.owner=null;this.lastVideo=null;
      this.canvas=document.createElement('canvas');this.canvas.id='oran-presentation';this.canvas.className='oran-layer';
      this.canvas.width=1280;this.canvas.height=720;this.ctx=this.canvas.getContext('2d');
      this.work=document.createElement('canvas');this.work.width=1280;this.work.height=720;this.workCtx=this.work.getContext('2d');
      this.last=document.createElement('canvas');this.last.width=1280;this.last.height=720;this.lastCtx=this.last.getContext('2d');
      this.probe=document.createElement('canvas');this.probe.width=80;this.probe.height=45;this.probeCtx=this.probe.getContext('2d',{willReadFrequently:true});
      if(!this.ctx || !this.workCtx || !this.lastCtx || !this.probeCtx)throw Error('Canvas 2D is unavailable');
      host.insertBefore(this.canvas,document.querySelector('#oran-hit'));
    }
    get active(){return this.canvas.classList.contains('active');}
    dimensions(source){return {width:source.videoWidth||source.width,height:source.videoHeight||source.height};}
    drawFrame(ctx,source,width,height){
      const d=this.dimensions(source);if(!d.width||!d.height)return false;
      // Use the same centered 16:9 viewport as the video and bridge layers.
      // A 1282px source has one transparent extra column at either side; it
      // must not make the character shorter than the 1280px sources.
      const scale=Math.max(width/d.width,height/d.height),w=d.width*scale,h=d.height*scale;
      ctx.clearRect(0,0,width,height);ctx.drawImage(source,(width-w)/2,(height-h)/2,w,h);return true;
    }
    drawable(source){
      try {
        if(!this.drawFrame(this.probeCtx,source,80,45))return false;
        const data=this.probeCtx.getImageData(0,0,80,45).data;let visible=0;
        for(let i=3;i<data.length;i+=4)if(data[i]>32&&++visible>=20)return true;
      }catch{}
      return false;
    }
    copy(source,destination){
      try {
        if(!this.drawable(source)||!this.drawFrame(this.workCtx,source,1280,720))return false;
        // Copy a complete, validated frame in one paint, keeping transparency.
        const ctx=destination.getContext('2d');ctx.globalCompositeOperation='copy';ctx.drawImage(this.work,0,0);ctx.globalCompositeOperation='source-over';return true;
      }catch{return false;}
    }
    remember(video){if(this.copy(video,this.last)){this.lastVideo=video;return true;}return false;}
    hold(source,kind='handoff'){
      const hadVisibleFrame=this.active;
      const underlay=this.owner?.underlay||null;
      const ticket=++this.ticket;
      let ok=this.copy(source,this.canvas);
      if(!ok && source===this.lastVideo)ok=this.copy(this.last,this.canvas);
      // If both decoders are temporarily unreadable, keep the already visible
      // frame instead of replacing it with transparency or abandoning it.
      if(!ok && hadVisibleFrame){ok=true;this.record('presentation-reused',{kind});}
      if(!ok){this.record('presentation-no-frame',{kind});return null;}
      this.owner={ticket,kind,source,underlay};this.canvas.classList.add('active');this.record('presentation-hold',{kind});return ticket;
    }
    paint(source,ticket){return this.owner?.ticket===ticket && this.copy(source,this.canvas);}
    async awaitPaint(ticket){
      if(ticket==null || this.owner?.ticket!==ticket || document.hidden)return;
      await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
    }
    release(ticket,reason){
      if(this.owner?.ticket!==ticket)return false;
      this.owner.underlay?.classList.remove('oran-presentation-underlay');
      this.canvas.classList.remove('active');this.owner=null;this.record('presentation-release',{reason});return true;
    }
    // Mirror only during a handoff, or for the remainder of a clip if the
    // browser never reports a composited frame. A blank decode is never copied.
    handoff(video,ticket,isCurrent,onVisible=()=>{}){
      if(ticket==null || this.owner?.ticket!==ticket)return;
      if(this.owner.underlay && this.owner.underlay!==video)this.owner.underlay.classList.remove('oran-presentation-underlay');
      // Keep the video compositing while avoiding a second visible copy of
      // translucent fur beneath the frame buffer.
      this.owner.underlay=video;video.classList.add('oran-presentation-underlay');
      let lastTime=-1,lastDraw=0,signalled=false,releasing=false,loggedFallback=false;
      const valid=()=>this.owner?.ticket===ticket && isCurrent();
      const visible=()=>{if(!signalled){signalled=true;onVisible();}};
      const mirror=now=>{
        if(!valid())return;
        if(video.readyState>=2 && (video.currentTime!==lastTime || !lastDraw) && now-lastDraw>=25){
          if(this.paint(video,ticket)){lastTime=video.currentTime;lastDraw=now;if(!video.paused)visible();}
        }
        requestAnimationFrame(mirror);
      };
      requestAnimationFrame(mirror);
      const afterPaint=()=>requestAnimationFrame(()=>requestAnimationFrame(()=>{
        if(!valid())return;
        if(getComputedStyle(video).visibility==='hidden' || !this.drawable(video)){releasing=false;watch();return;}
        this.release(ticket,'composited');
      }));
      const watch=()=>{
        if(!valid() || typeof video.requestVideoFrameCallback!=='function')return;
        video.requestVideoFrameCallback(()=>{
          if(!valid())return;
          if(getComputedStyle(video).visibility==='hidden' || !this.drawable(video)){watch();return;}
          if(!releasing){releasing=true;this.paint(video,ticket);if(!video.paused)visible();afterPaint();}
        });
      };
      watch();
      setTimeout(()=>{if(valid()&&!loggedFallback){loggedFallback=true;this.record('presentation-mirroring',{reason:'waiting-for-compositor'});}},300);
    }
    monitor(video,isCurrent){
      let lastTime=-1;
      const check=time=>{
        if(!isCurrent() || !Number.isFinite(video.duration))return;
        if(lastTime>=0 && time+0.15<lastTime && this.owner?.kind==='boundary' && this.owner.source===video){
          const ticket=this.owner.ticket;this.record('presentation-loop-wrap');this.handoff(video,ticket,isCurrent);
        }
        lastTime=time;
        const remaining=video.duration-time;
        if(remaining>=0 && remaining<.22)this.remember(video);
        if(remaining>=0 && remaining<.07 && !this.active)this.hold(video,'boundary');
      };
      if(typeof video.requestVideoFrameCallback==='function'){
        const watch=()=>video.requestVideoFrameCallback((_now,metadata)=>{if(!isCurrent())return;check(metadata.mediaTime);watch();});watch();
      }else{
        const watch=()=>{if(!isCurrent())return;check(video.currentTime);const remaining=video.duration-video.currentTime;setTimeout(watch,Number.isFinite(remaining)&&remaining<1?25:250);};watch();
      }
    }
  }
  window.OranPresentation=OranPresentation;
})();
