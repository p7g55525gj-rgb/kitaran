(() => {
  'use strict';
  const C = window.ORAN_CONFIG;
  const NAMES = ['idle','idle_long','look_around','fidget','scratch','yawn','wave','clap','surprise','think','touch','fall_asleep','sleep','wake','seedling','peek'];
  const choose = list => list[Math.floor(Math.random()*list.length)];
  const delay = ms => new Promise(resolve=>setTimeout(resolve,ms));

  class Oran {
    constructor() {
      this.videos = [document.querySelector('#oran-a'),document.querySelector('#oran-b')];
      this.hit = document.querySelector('#oran-hit');
      this.audioButton = document.querySelector('#oran-audio');
      this.host = document.querySelector('#mascot');
      this.touchStatus = document.querySelector('#oran-touch-status');this.touchTarget=null;this.touchPopTimer=null;
      this.canvas = document.createElement('canvas'); this.canvas.width=80; this.canvas.height=45;
      this.ctx = this.canvas.getContext('2d',{willReadFrequently:true});
      this.activeIndex = -1; this.current = null; this.startedAt = 0;
      this.generation = 0; this.requestId = 0; this.reactionLocked = false; this.soundEnabled = false; this.hidden = false;
      this.suspendAuto = false; this.transitioning = false; this.boundary = null;this.pendingRequest=null;
      this.baseQueue = []; this.lastBasic = 'idle'; this.cached = new Map();
      this.reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
      this.mode = 'starting'; this.trace = [];
      try { this.bridge=new window.OranFlowBridge(this.host); }
      catch(error) { this.bridge=null;this.record('flow-unavailable',{message:String(error)}); }
      try { this.presentation=new window.OranPresentation(this.host,(event,detail)=>this.record(event,detail)); }
      catch(error) { this.presentation=null;this.record('presentation-unavailable',{message:String(error)}); }
      for(const [key,value] of Object.entries({width:C.layout.width,left:C.layout.left,bottom:C.layout.bottom,'sidebar-left':C.layout.sidebarLeft})) document.documentElement.style.setProperty(`--oran-${key}`,value);
      this.hit.addEventListener('click',()=>this.tap());
      this.audioButton.addEventListener('click',()=>this.toggleAudio());
      document.addEventListener('oran:language',()=>this.renderAudio());
      document.addEventListener('visibilitychange',()=>{
        const active=this.videos[this.activeIndex]; if(!active) return;
        if(document.hidden || this.hidden) active.pause(); else if(!this.transitioning && (!this.reduceMotion || this.mode!=='idle')) active.play().catch(()=>{});
      });
      setInterval(()=>this.updateHit(),C.hitSampleMs);
      // Use originals where supported; compatibility copies only where needed.
      this.warmAssets();
      this.play('idle',{ duration:choose(C.idleSeconds), onEnd:()=>this.nextBasic() }).then(()=>{
        if(C.autoPeek) this.trigger('peek');
      }).catch(error=>this.record('error',{message:String(error)}));
    }
    record(event,detail={}) {
      const item={event,at:performance.now(),mode:this.mode,...detail};
      this.trace.push(item); if(this.trace.length>1000) this.trace.shift();
      document.dispatchEvent(new CustomEvent('oran:state',{detail:item}));
    }
    acknowledgeTouch(target){
      this.touchTarget=target;this.host.classList.add('oran-awaiting');
      this.host.classList.remove('oran-touch-pop');void this.host.offsetWidth;this.host.classList.add('oran-touch-pop');
      clearTimeout(this.touchPopTimer);this.touchPopTimer=setTimeout(()=>this.host.classList.remove('oran-touch-pop'),650);
      this.hit.setAttribute('aria-disabled','true');
      if(this.touchStatus)this.touchStatus.textContent=document.documentElement.lang==='en'?'Oran noticed your touch.':'タッチを受け付けました。';
      this.record('touch-feedback-on',{target});
    }
    reactionVisible(name){
      if(!this.touchTarget || name!==this.touchTarget)return;
      this.touchTarget=null;this.host.classList.remove('oran-awaiting');
      if(this.touchStatus)this.touchStatus.textContent=document.documentElement.lang==='en'?'Oran is responding.':'オランちゃんが反応しています。';
      this.record('touch-feedback-off',{name});
    }
    clearTouchFeedback(){
      this.touchTarget=null;this.host.classList.remove('oran-awaiting');this.hit.removeAttribute('aria-disabled');
      if(this.touchStatus)this.touchStatus.textContent='';
    }
    async warmAssets() {
      await window.OranMedia.ready;
      const queue=[...NAMES];
      const worker=async()=>{while(queue.length){const name=queue.shift();try{const response=await fetch(window.OranMedia.url(name));if(!response.ok)continue;this.cached.set(name,URL.createObjectURL(await response.blob()));}catch{}}};
      await Promise.all([worker(),worker(),worker()]); this.record('assets-preloaded',{count:this.cached.size});
    }
    hasDrawableFrame(video){
      if(video.readyState<2 || !video.videoWidth)return false;
      if(!this.readyCanvas){this.readyCanvas=document.createElement('canvas');this.readyCanvas.width=80;this.readyCanvas.height=45;}
      const ctx=this.readyCanvas.getContext('2d',{willReadFrequently:true});ctx.clearRect(0,0,80,45);ctx.drawImage(video,0,0,80,45);
      const data=ctx.getImageData(0,0,80,45).data;let opaque=0;
      for(let i=3;i<data.length;i+=4)if(data[i]>32&&++opaque>=20)return true;
      return false;
    }
    async prepare(video,name,token) {
      await window.OranMedia.ready;
      if(window.OranMedia.kind==='packed') window.OranPackedAdapter.attach(video);
      video.pause(); video.muted=true; video.loop=false; video.volume=C.volume;
      video.src=this.cached.get(name) || window.OranMedia.url(name);
      video.load();
      if(video.readyState<2) await new Promise((resolve,reject)=>{
        const timer=setTimeout(()=>finish(new Error(`動画の読み込みがタイムアウト: ${name}`)),12000);
        const ready=()=>finish(); const fail=()=>finish(new Error(`動画を再生できません: ${name}`));
        function finish(error){clearTimeout(timer);video.removeEventListener('loadeddata',ready);video.removeEventListener('error',fail);error?reject(error):resolve();}
        video.addEventListener('loadeddata',ready,{once:true});video.addEventListener('error',fail,{once:true});
      });
      // loadeddata/readyState alone can still yield a fully transparent frame.
      // All 16 approved clips have a visible common-pose first frame; wait
      // until actual character pixels are readable without playing past it.
      const deadline=performance.now()+5000;
      while(token===this.requestId && performance.now()<deadline && !this.hasDrawableFrame(video))await delay(25);
      if(token!==this.requestId)return false;
      if(!this.hasDrawableFrame(video))throw Error(`先頭フレームを描画できません: ${name}`);
      this.record('frame-ready',{name});
      return token===this.requestId;
    }
    async waitBoundary(video,boundary,token){
      if(!video || video.ended || !boundary)return;
      if(video.paused && !document.hidden && !this.hidden){video.loop=false;video.muted=true;await video.play().catch(()=>{});}
      await boundary.promise;
      if(token!==this.requestId)throw Error('superseded');
    }
    verifyDrawable(video){
      // Some Electron/compositor combinations do not deliver a video-frame
      // callback for an invisible layer. Playing it while waiting would skip
      // the opening motion. Verify the paused, decoded first frame instead.
      if(!this.hasDrawableFrame(video))throw Error('次の動画フレームが描画できません');
    }
    async fadeVolume(video,to,ms=90){
      const from=video.volume,start=performance.now();
      await new Promise(resolve=>{const step=now=>{const t=Math.min(1,(now-start)/ms);video.volume=Math.max(0,Math.min(1,from+(to-from)*t));if(t<1)requestAnimationFrame(step);else resolve();};requestAnimationFrame(step);});
    }
    async makeBridge(old,next,token){
      if(!old || old.ended)return false;
      if(this.reduceMotion || !this.bridge){old.loop=false;await this.waitBoundary(old,this.boundary,token);return false;}
      let bridgeTicket=null;
      try {
        await Promise.race([this.bridge.ready,delay(5000).then(()=>{throw Error('flow startup timeout');})]);
        if(token!==this.requestId || old.ended)return false;
        const to=this.bridge.snapshot(next),waitStart=performance.now();old.loop=false;
        let pose;
        // A two-frame optical flow cannot reliably invent occluded eyes or
        // fingers. Continue the real motion until it is close enough; if it
        // never is, use the source's own prebuilt ending instead.
        while(!old.ended && token===this.requestId){
          if(this.hidden || document.hidden){await delay(250);continue;}
          if(Number.isFinite(old.duration) && old.duration-old.currentTime<.65){
            this.record('bridge-wait-boundary',{waitMs:Math.round(performance.now()-waitStart)});
            await this.waitBoundary(old,this.boundary,token);return false;
          }
          pose=this.bridge.measurePose(old,to);
          const limit=C.poseMatch;
          if(pose.mean<=limit.mean && pose.changedPercent<=limit.changedPercent && pose.faceMean<=limit.faceMean && pose.alphaMean<=limit.alphaMean){
            // Reduce abrupt audio cuts before pausing the source. If the pose
            // has moved while fading, keep the real animation going instead.
            if(this.soundEnabled && !old.muted){
              await this.fadeVolume(old,0);
              if(old.ended || token!==this.requestId){old.volume=C.volume;break;}
              pose=this.bridge.measurePose(old,to);
              if(!(pose.mean<=limit.mean && pose.changedPercent<=limit.changedPercent && pose.faceMean<=limit.faceMean && pose.alphaMean<=limit.alphaMean)){old.volume=C.volume;await delay(100);continue;}
            }
            break;
          }
          await delay(100);
        }
        if(token!==this.requestId || old.ended)return false;
        this.record('bridge-pose-matched',{waitMs:Math.round(performance.now()-waitStart),...pose});
        // The source continues naturally while the destination and worker load.
        // Pause only after the exact source frame and destination are drawable.
        old.pause();old.muted=true;this.transitioning=true;
        const from=this.bridge.snapshot(old);
        const flow=await Promise.race([this.bridge.compute(from,to),delay(4000).then(()=>{throw Error('flow computation timeout');})]);
        if(token!==this.requestId)throw Error('superseded');
        if(flow.clipped>flow.width*flow.height*.04)throw Error('motion too large for a reliable interpolation');
        this.record('bridge-start',{computeMs:Math.round(flow.computeMs),maxMotion:flow.maxMotion,clipped:flow.clipped});
        bridgeTicket=this.presentation?.hold(old,'bridge')??null;
        if(bridgeTicket!==null)await this.presentation.awaitPaint(bridgeTicket);
        if(token!==this.requestId)throw Error('superseded');
        let painted=false;
        const onFrame=bridgeTicket===null?null:frame=>{painted=this.presentation.paint(frame,bridgeTicket)||painted;};
        const animation=this.bridge.animate(from,to,flow,C.transitionMs,onFrame);
        old.classList.remove('active');
        await animation;
        if(onFrame && !painted)this.record('bridge-frame-unavailable');
        this.record('bridge-end',{duration:C.transitionMs});
        return true;
      } catch(error) {
        this.record('bridge-fallback',{message:String(error)});
        this.bridge?.hide();this.transitioning=false;
        if(old && !old.ended){
          old.classList.add('active');
          if(bridgeTicket!==null){const playback=this.generation;this.presentation?.handoff(old,bridgeTicket,()=>this.videos[this.activeIndex]===old && this.generation===playback);}
          await this.waitBoundary(old,this.boundary,token);
        }
        return false;
      }
    }
    async play(name,{duration=0,interrupt=false,onEnd=()=>{}}={}) {
      if(!NAMES.includes(name)) throw new Error('Unknown Oran animation');
      const token=++this.requestId;
      this.pendingRequest=token;
      try {
      const incomingIndex=this.activeIndex===0?1:0;
      const next=this.videos[incomingIndex], old=this.videos[this.activeIndex];
      const boundary=this.boundary;
      if(!await this.prepare(next,name,token) || token!==this.requestId) return false;
      let bridged=false;
      if(old && interrupt)bridged=await this.makeBridge(old,next,token);
      else if(old)await this.waitBoundary(old,boundary,token);
      if(token!==this.requestId)return false;
      // Keep the old/bridge frame visible until the paused first frame is
      // drawable. Never play a hidden video while waiting for a callback.
      this.verifyDrawable(next);
      if(token!==this.requestId){next.pause();return false;}
      let holdTicket=null;
      if(this.presentation){
        if(bridged && this.presentation.active && this.presentation.owner?.kind==='bridge')holdTicket=this.presentation.owner.ticket;
        else if(old)holdTicket=this.presentation.hold(old,'handoff');
        if(holdTicket===null)holdTicket=this.presentation.hold(next,'first-frame');
      }
      if(holdTicket!==null)await this.presentation.awaitPaint(holdTicket);
      if(token!==this.requestId)return false;
      if(old){old.muted=true;old.pause();old.classList.remove('active');old.onended=null;old.ontimeupdate=null;}
      this.activeIndex=incomingIndex; this.current=name; this.mode=name; this.startedAt=performance.now();
      next.classList.add('active');next.loop=duration>0;next.volume=bridged&&this.soundEnabled?0:C.volume;next.muted=true;
      this.bridge?.hide();this.transitioning=false;this.suspendAuto=false;
      if(bridged&&this.soundEnabled)this.fadeVolume(next,C.volume).catch(()=>{});
      const playback=++this.generation;
      let resolveBoundary;const boundaryPromise=new Promise(resolve=>{resolveBoundary=resolve;});
      this.boundary={promise:boundaryPromise,resolve:resolveBoundary};
      let elapsed=0,lastTime=next.currentTime;
      let planned=false;
      const plan=()=>{
        if(planned || this.suspendAuto || this.pendingRequest!==null || playback!==this.generation)return;
        planned=true;
        const checkpoint={queue:[...this.baseQueue],lastBasic:this.lastBasic};
        const restore=()=>{if(playback===this.generation){this.baseQueue=checkpoint.queue;this.lastBasic=checkpoint.lastBasic;}};
        Promise.resolve().then(()=>{
          // A tap can arrive between scheduling this microtask and running it.
          if(this.suspendAuto || playback!==this.generation)return false;
          return onEnd();
        }).then(result=>{if(result===false)restore();}).catch(error=>{
          if(String(error)==='Error: superseded')restore();else this.record('error',{message:String(error)});
        });
      };
      next.ontimeupdate=()=>{
        if(playback!==this.generation)return;
        if(duration){const current=next.currentTime;let advance=current-lastTime;
          if(advance<0 && Number.isFinite(next.duration))advance=next.duration-lastTime+current;
          if(advance>0)elapsed+=advance;lastTime=current;
          if(elapsed>=duration && next.loop)next.loop=false;
        }
        if(!next.loop && next.duration-next.currentTime<1.6)plan();
      };
      next.onended=()=>{if(playback===this.generation){this.record('ended',{name});resolveBoundary();plan();}};
      const isCurrent=()=>playback===this.generation && this.activeIndex===incomingIndex;
      if(holdTicket!==null)this.presentation.handoff(next,holdTicket,isCurrent,()=>this.reactionVisible(name));
      this.presentation?.monitor(next,isCurrent);
      try {await next.play();} catch(error){next.muted=true;this.soundEnabled=false;this.renderAudio();await next.play();}
      if(this.hidden || (this.reduceMotion && name==='idle')) next.pause();
      if(holdTicket===null)this.reactionVisible(name);
      this.record('started',{name,duration,interrupt,bridged}); this.updateHit();
      return true;
      } finally {if(this.pendingRequest===token)this.pendingRequest=null;}
    }
    shuffledBasic() {
      const list=[...C.basicActions];
      for(let i=list.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[list[i],list[j]]=[list[j],list[i]];}
      if(list[0]===this.lastBasic && list.length>1) [list[0],list[1]]=[list[1],list[0]];
      return list;
    }
    nextBasic() {
      if(!this.baseQueue.length){
        const random=Math.random();let total=0;let extra=null;
        for(const [name,probability] of Object.entries(C.betweenSets)){total+=probability;if(random<total){extra=name;break;}}
        this.baseQueue=this.shuffledBasic();
        if(extra==='sleep') return this.beginSleep(choose(C.sleepSeconds));
        if(extra==='idle_long') return this.play('idle_long',{duration:choose(C.longIdleSeconds),onEnd:()=>this.nextBasic()});
        if(extra) return this.play(extra,{onEnd:()=>this.nextBasic()});
      }
      const name=this.baseQueue.shift(); this.lastBasic=name;
      return this.play(name,{duration:name==='idle'?choose(C.idleSeconds):0,onEnd:()=>this.nextBasic()});
    }
    async beginSleep(seconds) {
      this.record('sleep-sequence',{seconds});
      return this.play('fall_asleep',{onEnd:()=>this.play('sleep',{duration:seconds,onEnd:()=>this.wake()})});
    }
    async wake(interrupt=false) {
      this.reactionLocked=true;
      return this.play('wake',{interrupt,onEnd:()=>this.returnIdle()});
    }
    async returnIdle() {
      try {
        await this.play('idle',{duration:choose(C.idleSeconds),onEnd:()=>this.nextBasic()});
        this.reactionLocked=false;this.clearTouchFeedback();
        this.record('ready-for-touch');
      } catch(error){this.reactionLocked=false;this.suspendAuto=false;this.clearTouchFeedback();throw error;}
    }
    weightedAction() {
      const entries=Object.entries(C.touchWeights);const sum=entries.reduce((n,[,weight])=>n+weight,0);
      let pick=Math.random()*sum; for(const [name,weight] of entries){pick-=weight;if(pick<0)return name;} return 'touch';
    }
    tap() {
      if(this.reactionLocked || this.activeIndex<0){this.record('touch-ignored');return false;}
      this.reactionLocked=true;this.suspendAuto=true; this.record('touch-accepted');
      const sleeping=this.mode==='sleep'||this.mode==='fall_asleep';
      const name=sleeping?'wake':this.weightedAction();this.acknowledgeTouch(name);
      const failed=error=>{this.reactionLocked=false;this.suspendAuto=false;this.clearTouchFeedback();this.record('error',{message:String(error)});};
      if(sleeping){this.wake(true).catch(failed);return true;}
      this.play(name,{interrupt:true,onEnd:()=>this.returnIdle()}).catch(failed);
      return true;
    }
    trigger(name) {
      if(!['peek','seedling'].includes(name) || this.reactionLocked || ['sleep','fall_asleep','wake'].includes(this.mode)) return false;
      this.reactionLocked=true;this.suspendAuto=true;
      this.play(name,{interrupt:true,onEnd:()=>this.returnIdle()}).catch(error=>{this.reactionLocked=false;this.suspendAuto=false;this.record('error',{message:String(error)});});
      return true;
    }
    toggleAudio(){
      this.soundEnabled=!this.soundEnabled;
      this.videos.forEach(video=>{video.muted=true;});
      const active=this.videos[this.activeIndex]; if(!this.hidden && active?.paused && !this.reduceMotion && !this.transitioning) active.play().catch(()=>{});
      this.renderAudio(); this.record('audio',{enabled:this.soundEnabled});
    }
    renderAudio(){
      this.audioButton.setAttribute('aria-pressed',String(this.soundEnabled));
      const en=document.documentElement.lang==='en';
      const label=en?(this.soundEnabled?'Mute Oran':'Turn on Oran sound'):(this.soundEnabled?'オランちゃんの音をオフにする':'オランちゃんの音をオンにする');
      this.audioButton.setAttribute('aria-label',label);this.audioButton.title=label;
    }
    updateHit(){
      const video=this.videos[this.activeIndex];if(document.hidden||this.hidden||!video||video.readyState<2||!this.ctx)return;
      try {
        const w=this.canvas.width,h=this.canvas.height;this.ctx.clearRect(0,0,w,h);
        const scale=Math.max(w/video.videoWidth,h/video.videoHeight),dw=video.videoWidth*scale,dh=video.videoHeight*scale;
        this.ctx.drawImage(video,(w-dw)/2,(h-dh)/2,dw,dh);
        const pixels=this.ctx.getImageData(0,0,w,h).data,left=[],right=[];
        for(let y=0;y<h;y++){
          let a=w,b=-1;for(let x=0;x<w;x++)if(pixels[(y*w+x)*4+3]>45){a=Math.min(a,x);b=x;}
          if(b>=a){left.push(`${(a/w*100).toFixed(1)}% ${(y/h*100).toFixed(1)}%`);right.push(`${((b+1)/w*100).toFixed(1)}% ${((y+1)/h*100).toFixed(1)}%`);}
        }
        if(left.length>2)this.hit.style.clipPath=`polygon(${left.concat(right.reverse()).join(',')})`;
      } catch { /* Keep a conservative static hit area if pixel reading is unavailable. */ }
    }
    setVisible(visible){
      const hidden=!visible;if(hidden===this.hidden)return;
      this.hidden=hidden;this.host.hidden=hidden;
      this.videos.forEach(video=>{video.muted=true;});
      const active=this.videos[this.activeIndex];
      if(active){if(hidden)active.pause();else if(!document.hidden&&!this.transitioning&&(!this.reduceMotion||this.mode!=='idle'))active.play().catch(()=>{});}
      this.record('visibility',{visible:!hidden});
    }
    getState(){return {mode:this.mode,locked:this.reactionLocked,visible:!this.hidden,feedbackWaiting:!!this.touchTarget,presentationHolding:!!this.presentation?.active,soundEnabled:this.soundEnabled,currentTime:this.videos[this.activeIndex]?.currentTime??0,cached:this.cached.size,trace:[...this.trace]};}
  }
  const oran=new Oran();
  window.OranMascot=Object.freeze({trigger:name=>oran.trigger(name),getState:()=>oran.getState(),setVisible:visible=>oran.setVisible(visible)});
  // Debug access stays local to the app and is useful when testing long waits.
  window.__oran=oran;
})();
