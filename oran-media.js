(() => {
  'use strict';
  // Some browsers decode WebM video while silently discarding its alpha plane.
  // Check actual pixels instead of relying on canPlayType or the browser name.
  async function hasTransparentFrame(src) {
    const video = document.createElement('video');
    video.preload = 'auto'; video.muted = true; video.playsInline = true;
    return new Promise(resolve => {
      let finished = false;
      const finish = value => {
        if (finished) return;
        finished = true; clearTimeout(timer);
        video.removeAttribute('src'); video.load(); resolve(value);
      };
      const timer = setTimeout(() => finish(false), 6500);
      video.addEventListener('error', () => finish(false), {once:true});
      video.addEventListener('loadeddata', () => {
        try {
          const canvas = document.createElement('canvas');
          canvas.width = 160; canvas.height = 90;
          const ctx = canvas.getContext('2d', {willReadFrequently:true});
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          const rgba = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
          let transparent = 0, visible = 0;
          for (let i = 3; i < rgba.length; i += 4) {
            if (rgba[i] === 0) transparent++;
            if (rgba[i] > 32) visible++;
          }
          finish(transparent > 100 && visible > 100);
        } catch { finish(false); }
      }, {once:true});
      video.src = src; video.load();
    });
  }
  const media = {
    kind: 'checking',
    url(name) {
      if (this.kind === 'safari') return `oran-safari/${name}.mov`;
      if (this.kind === 'packed') return `oran-packed/${name}.mp4`;
      return `${window.ORAN_CONFIG.assetBase}${name}.webm`;
    }
  };
  media.ready = (async () => {
    if (await hasTransparentFrame(`${window.ORAN_CONFIG.assetBase}idle.webm`)) media.kind = 'original';
    else if (await hasTransparentFrame('oran-safari/idle.mov')) media.kind = 'safari';
    else {
      const v = document.createElement('video');
      const canvas = document.createElement('canvas');
      media.kind = v.canPlayType('video/mp4; codecs="avc1.42E01E"') && canvas.captureStream && canvas.getContext('webgl') ? 'packed' : 'unsupported';
    }
    return media.kind;
  })();
  window.OranMedia = media;
})();
