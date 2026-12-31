(() => {
  'use strict';

  // Audio is an observer of the existing mascot. It never controls video,
  // poses, transitions, or tap handling. The WAV files are not modified.
  const BASE = 'oran-sound/';
  const MIX = Object.freeze({
    master: 0.8, ambience: 0.85, breath: 1, action: 0.9,
    masterFade: 0.12, breathFade: 0.5, actionFade: 0.075,
    duckFade: 0.2, duckLevel: 0.38, driftTolerance: 0.18
  });
  const SILENT_ACTIONS = new Set(['idle', 'idle_long', 'sleep']);
  const DUCK_ACTIONS = new Set(['yawn', 'surprise', 'touch', 'wake', 'seedling']);
  const ACTION_GAIN = Object.freeze({yawn: 0.7, surprise: 0.72, touch: 0.7, seedling: 0.8, wake: 0.8, scratch: 0.9});
  const allowedFile = name => /^(?:ambience\.wav|breath_(?:awake|sleep)\.wav|actions\/[a-z_]+\.wav)$/.test(name);

  class OranAudio {
    constructor() {
      this.enabled = false; this.context = null; this.loops = null; this.loopPromise = null;
      this.bytePromises = new Map(); this.decodedPromises = new Map(); this.errors = [];
      this.identity = null; this.action = null; this.actionTicket = 0; this.mood = null;
      this.suspendTimer = null; this.manifest = null; this.retiringUntil = 0;
      this.manifestPromise = this.fetchManifest();
      // Cache the original bytes, three requests at a time. Decoding waits for
      // the first explicit audio gesture; no AudioContext starts on page load.
      this.manifestPromise.then(data => this.preload(data)).catch(() => {});
      this.videos = [...document.querySelectorAll('#oran-a, #oran-b')];
      for (const video of this.videos) {
        for (const event of ['playing', 'seeked', 'ratechange']) video.addEventListener(event, () => this.syncCurrent(event === 'seeked' || event === 'ratechange'));
        for (const event of ['pause', 'waiting', 'seeking', 'ended']) video.addEventListener(event, () => this.onVideoStopped(video));
        video.addEventListener('timeupdate', () => this.checkDrift(video));
      }
      document.addEventListener('oran:state', event => this.onState(event.detail));
      document.addEventListener('visibilitychange', () => this.updateGate());
    }

    logError(where, error) {
      const message = `${where}: ${String(error)}`;
      this.errors.push(message); if (this.errors.length > 30) this.errors.shift();
      console.warn('[Oran audio]', message);
    }
    async fetchManifest() {
      try {
        const response = await fetch(`${BASE}manifest.json`);
        if (!response.ok) throw Error(`manifest HTTP ${response.status}`);
        const data = await response.json();
        const files = [data.ambient?.file, data.breath?.awake, data.breath?.sleep, ...Object.values(data.actions || {}).map(value => value.file)];
        if (files.length !== 19 || files.some(file => !allowedFile(file))) throw Error('invalid sound manifest');
        this.manifest = data; return data;
      } catch (error) { this.logError('manifest', error); throw error; }
    }
    bytes(file) {
      if (!allowedFile(file)) return Promise.reject(Error('invalid sound path'));
      if (!this.bytePromises.has(file)) {
        const request = fetch(`${BASE}${file}`).then(response => {
          if (!response.ok) throw Error(`${file}: HTTP ${response.status}`);
          return response.arrayBuffer();
        });
        this.bytePromises.set(file, request);
        request.catch(() => { if (this.bytePromises.get(file) === request) this.bytePromises.delete(file); });
      }
      return this.bytePromises.get(file);
    }
    async preload(data) {
      const queue = [data.ambient.file, data.breath.awake, data.breath.sleep, ...Object.values(data.actions).map(item => item.file)];
      const worker = async () => { while (queue.length) { const file = queue.shift(); try { await this.bytes(file); } catch (error) { this.logError('preload', error); } } };
      await Promise.all([worker(), worker(), worker()]);
    }
    decoded(file) {
      if (!this.context) return Promise.reject(Error('audio has not been enabled'));
      if (!this.decodedPromises.has(file)) {
        const request = this.bytes(file).then(bytes => this.context.decodeAudioData(bytes.slice(0)));
        this.decodedPromises.set(file, request);
        request.catch(() => { if (this.decodedPromises.get(file) === request) this.decodedPromises.delete(file); });
      }
      return this.decodedPromises.get(file);
    }
    createContext() {
      if (this.context) return this.context;
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) throw Error('Web Audio is unavailable');
      const context = new AudioContext(); this.context = context;
      this.ambientBus = context.createGain(); this.ambientBus.gain.value = MIX.ambience;
      this.awakeBus = context.createGain(); this.awakeBus.gain.value = 0;
      this.sleepBus = context.createGain(); this.sleepBus.gain.value = 0;
      this.breathBus = context.createGain(); this.breathBus.gain.value = MIX.breath;
      this.duckBus = context.createGain(); this.duckBus.gain.value = 1;
      this.actionBus = context.createGain(); this.actionBus.gain.value = MIX.action;
      this.compressor = context.createDynamicsCompressor();
      this.compressor.threshold.value = -18; this.compressor.knee.value = 10;
      this.compressor.ratio.value = 3; this.compressor.attack.value = 0.008; this.compressor.release.value = 0.25;
      this.master = context.createGain(); this.master.gain.value = 0;
      this.ambientBus.connect(this.compressor);
      this.awakeBus.connect(this.breathBus); this.sleepBus.connect(this.breathBus);
      this.breathBus.connect(this.duckBus); this.duckBus.connect(this.compressor);
      this.actionBus.connect(this.compressor); this.compressor.connect(this.master); this.master.connect(context.destination);
      return context;
    }
    ramp(param, value, seconds) {
      const now = this.context.currentTime;
      if (typeof param.cancelAndHoldAtTime === 'function') param.cancelAndHoldAtTime(now);
      else { const current = param.value; param.cancelScheduledValues(now); param.setValueAtTime(current, now); }
      param.linearRampToValueAtTime(value, now + seconds);
    }
    async ensureLoops() {
      if (this.loops) return this.loops;
      if (this.loopPromise) return this.loopPromise;
      this.loopPromise = (async () => {
        const manifest = await this.manifestPromise;
        const buffers = await Promise.all([this.decoded(manifest.ambient.file), this.decoded(manifest.breath.awake), this.decoded(manifest.breath.sleep)]);
        const buses = [this.ambientBus, this.awakeBus, this.sleepBus];
        const start = this.context.currentTime;
        this.loops = buffers.map((buffer, index) => {
          const source = this.context.createBufferSource(); source.buffer = buffer; source.loop = true;
          source.connect(buses[index]); source.start(start); return source;
        });
        const oran = window.__oran, video = oran?.videos[oran.activeIndex];
        this.mood = null; this.setBreath(oran?.mode || 'idle', Boolean(this.canHear() && video && !video.paused && !oran.transitioning));
        return this.loops;
      })().catch(error => { this.loopPromise = null; this.logError('loops', error); throw error; });
      return this.loopPromise;
    }
    setBreath(mode, activeAction) {
      if (!this.context) return;
      const mood = mode === 'sleep' || mode === 'fall_asleep' ? 'sleep' : 'awake';
      if (mood !== this.mood) {
        this.mood = mood;
        this.ramp(this.awakeBus.gain, mood === 'awake' ? 1 : 0, MIX.breathFade);
        this.ramp(this.sleepBus.gain, mood === 'sleep' ? 1 : 0, MIX.breathFade);
      }
      const duck = activeAction && DUCK_ACTIONS.has(mode) ? MIX.duckLevel : 1;
      if (duck !== this.duckTarget) { this.duckTarget = duck; this.ramp(this.duckBus.gain, duck, MIX.duckFade); }
    }
    canHear() {
      const oran = window.__oran;
      return this.enabled && !document.hidden && Boolean(oran && !oran.hidden);
    }
    updateGate() {
      if (!this.context) return;
      clearTimeout(this.suspendTimer); this.suspendTimer = null;
      if (this.canHear()) {
        // The first resume is called synchronously from the user's click.
        const resumed = this.context.resume();
        resumed.catch(error => this.logError('resume', error));
        this.ramp(this.master.gain, MIX.master, MIX.masterFade);
        this.ensureLoops().catch(() => {});
        this.syncCurrent();
      } else {
        this.stopAction(); this.ramp(this.master.gain, 0, MIX.masterFade);
        // Keep loop nodes and phase, but stop the audio hardware after fade-out.
        this.suspendTimer = setTimeout(() => {
          if (!this.canHear() && this.context?.state === 'running') this.context.suspend().catch(error => this.logError('suspend', error));
        }, Math.ceil((MIX.masterFade + 0.08) * 1000));
      }
    }
    onState(state) {
      if (state.event === 'audio') {
        this.enabled = Boolean(state.enabled);
        if (this.enabled) {
          try { this.createContext(); } catch (error) {
            this.logError('context', error); this.enabled = false;
            if (window.__oran) { window.__oran.soundEnabled = false; window.__oran.renderAudio(); }
            return;
          }
        }
        this.updateGate(); return;
      }
      if (state.event === 'visibility') { this.updateGate(); return; }
      if (state.event === 'started') {
        if (window.__oran && !window.__oran.soundEnabled && this.enabled) { this.enabled = false; this.updateGate(); }
        this.syncCurrent();
      }
    }
    onVideoStopped(video) {
      const oran = window.__oran;
      if (!oran || oran.videos[oran.activeIndex] !== video) return;
      this.stopAction(); this.setBreath(oran.mode, false);
    }
    stopAction() {
      ++this.actionTicket; this.identity = null;
      const previous = this.action; this.action = null;
      if (!previous || !this.context) return false;
      const end = this.context.currentTime + MIX.actionFade;
      this.retiringUntil = Math.max(this.retiringUntil, end);
      this.ramp(previous.gain.gain, 0, MIX.actionFade);
      try { previous.source.stop(end); } catch { /* already ended */ }
      return true;
    }
    async syncCurrent(force = false) {
      const oran = window.__oran;
      if (!this.context || !oran) return;
      const video = oran.videos[oran.activeIndex], name = oran.mode;
      const playing = this.canHear() && video && !video.paused && !video.ended && !oran.transitioning;
      this.setBreath(name, playing);
      if (!playing) { this.stopAction(); return; }
      const identity = `${oran.generation}:${name}`;
      if (!force && identity === this.identity) return;
      this.stopAction();
      this.identity = identity; const ticket = this.actionTicket;
      if (SILENT_ACTIONS.has(name)) return;
      try {
        const manifest = await this.manifestPromise, entry = manifest.actions[name];
        if (!entry) throw Error(`missing action ${name}`);
        const buffer = await this.decoded(entry.file);
        if (ticket !== this.actionTicket || this.identity !== identity || !this.canHear() || oran.videos[oran.activeIndex] !== video || video.paused || oran.transitioning) return;
        const now = this.context.currentTime, delay = Math.max(0, this.retiringUntil - now);
        const rate = video.playbackRate || 1, offset = Math.max(0, video.currentTime + delay * rate);
        // The WAV retains the source's 0.5s lead-in; currentTime already
        // includes it. Do not add original_content_start a second time.
        if (offset >= buffer.duration - 0.005) return;
        const source = this.context.createBufferSource(), gain = this.context.createGain();
        source.buffer = buffer; source.playbackRate.value = rate; source.connect(gain); gain.connect(this.actionBus);
        gain.gain.setValueAtTime(0, now + delay);
        gain.gain.linearRampToValueAtTime(ACTION_GAIN[name] || 1, now + delay + 0.02);
        this.action = {source, gain, video, identity, name, offset, when: now + delay, rate};
        source.onended = () => { if (this.action?.source === source) this.action = null; gain.disconnect(); };
        source.start(now + delay, offset);
      } catch (error) { if (ticket === this.actionTicket) this.logError('action', error); }
    }
    checkDrift(video) {
      const action = this.action;
      if (!action || action.video !== video || !this.context || video.paused || this.context.state !== 'running') return;
      const elapsed = this.context.currentTime - action.when;
      if (elapsed < 0.25) return;
      const expected = action.offset + elapsed * action.rate;
      if (Math.abs(video.currentTime - expected) > MIX.driftTolerance) this.syncCurrent(true);
    }
    getState() {
      const action = this.action;
      return {enabled: this.enabled, context: this.context?.state || 'uninitialized',
        loops: this.loops?.length || 0, mood: this.mood, duck: this.duckTarget ?? 1,
        action: action ? {name: action.name, offset: action.offset, when: action.when, rate: action.rate} : null,
        decoded: this.decodedPromises.size, errors: [...this.errors]};
    }
  }
  window.OranAudio = new OranAudio();
})();
