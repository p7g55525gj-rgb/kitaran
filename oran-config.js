// Independent mascot settings. Durations are minimums; a loop finishes naturally.
window.ORAN_CONFIG = Object.freeze({
  assetBase: 'oran/',
  basicActions: ['idle','look_around','fidget'],
  idleSeconds: [5,10,20,30],
  longIdleSeconds: [30,60,180],
  sleepSeconds: [60,180,300],
  betweenSets: { idle_long: 0.12, sleep: 0.035, yawn: 0.045, scratch: 0.045 },
  touchWeights: { touch:30, wave:20, yawn:15, surprise:10, clap:10, think:10, scratch:5 },
  volume: 0.7,
  layout: { width: 'clamp(210px,26vw,360px)', left: '-35px', bottom: '0px', sidebarLeft: '-18px' },
  transitionMs: 400,
  // Use optical flow only when pose differences are small enough to avoid
  // doubling eyes or hands; otherwise continue the source motion to its end.
  poseMatch: { mean: 3.5, changedPercent: 12, faceMean: 6.5, alphaMean: 2 },
  hitSampleMs: 300,
  // Integrators can call OranMascot.trigger('seedling'|'peek'). No actual
  // donation or launch event is assumed until the product owner chooses one.
  autoPeek: false
});
