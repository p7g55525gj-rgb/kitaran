(() => {
  const track = document.querySelector('#feature-track10');
  const deck = document.querySelector('.feature-deck10');
  const field = document.querySelector('.particle-field21');
  const cloud = document.querySelector('.particle-motion22');
  const adCopy = document.querySelector('.advert-copy07');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (!track || !deck || !field || !cloud || !adCopy) return;

  let visible = !('IntersectionObserver' in window), frame = 0;
  const clamp = value => Math.max(0, Math.min(1, value));
  function update() {
    frame = 0;
    if (!visible || document.hidden || reducedMotion.matches) return;
    const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
    const slide = maxScroll ? clamp(track.scrollLeft / maxScroll) : 0;
    const rect = field.getBoundingClientRect();
    const vertical = clamp((innerHeight - rect.top) / (innerHeight + rect.height));
    // The horizontal rail moves the cloud, while page scroll gently bends it toward the ad.
    const x = -Math.min(rect.width * .12, 96) * slide + Math.sin(vertical * Math.PI * 2) * 15;
    const y = (vertical - .5) * 65 + Math.sin(slide * Math.PI * 2) * 12;
    const angle = Math.sin(slide * Math.PI * 2 + vertical * Math.PI) * 2;
    cloud.style.setProperty('--mist-x22', `${x.toFixed(2)}px`);
    cloud.style.setProperty('--mist-y22', `${y.toFixed(2)}px`);
    cloud.style.setProperty('--mist-angle22', `${angle.toFixed(2)}deg`);
    adCopy.style.setProperty('--mist-copy-x22', `${(x * .32).toFixed(2)}px`);
    adCopy.style.setProperty('--mist-copy-y22', `${(y * .32).toFixed(2)}px`);
    adCopy.style.setProperty('--mist-copy-angle22', `${(angle * .6).toFixed(2)}deg`);
  }
  function schedule() {
    if (!visible || document.hidden || reducedMotion.matches || frame) return;
    frame = requestAnimationFrame(update);
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => { visible = entries[0].isIntersecting; if (visible) schedule(); }, {rootMargin:'160px'}).observe(field);
  }
  track.addEventListener('scroll', schedule, {passive:true});
  window.addEventListener('scroll', schedule, {passive:true});
  window.addEventListener('resize', schedule, {passive:true});
  document.addEventListener('visibilitychange', schedule);
  reducedMotion.addEventListener?.('change', schedule);
  if ('ResizeObserver' in window) new ResizeObserver(schedule).observe(deck);
  schedule();
})();
