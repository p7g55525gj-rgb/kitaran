(() => {
  const wrapper = document.querySelector('.hero-scroll15');
  const stage = wrapper?.querySelector('.native-stage');
  const search = wrapper?.querySelector('.native-search');
  const scene = wrapper?.querySelector('.native-scene');
  if (!wrapper || !stage || !search || !scene) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0;

  function update() {
    frame = 0;
    if (reducedMotion.matches) {
      wrapper.classList.remove('is-animated15', 'is-sticky15');
      stage.style.removeProperty('--hero-progress15');
      stage.style.removeProperty('--hero-drop15');
      return;
    }

    wrapper.classList.add('is-animated15');
    // The first view scrolls normally; no spacer pushes favorites down.
    const distance = Math.max(1, Math.min(stage.offsetHeight * 0.3, 240));
    const shift = Math.max(0, Math.min(distance, -wrapper.getBoundingClientRect().top));
    const raw = shift / distance;
    const eased = raw * raw * (3 - 2 * raw);
    const mobile = window.matchMedia('(max-width: 900px)').matches;
    const scale = mobile ? 1.07 : 1.18;
    const preferred = mobile ? Math.min(innerHeight * .11, 95) : Math.min(stage.offsetWidth * .07, innerHeight * .13);
    const searchBottom = search.offsetTop + search.offsetHeight * (1 + (scale - 1) / 2);
    const safeDrop = Math.max(0, Math.min(preferred, scene.offsetTop - searchBottom - 16));
    stage.style.setProperty('--hero-progress15', eased.toFixed(4));
    stage.style.setProperty('--hero-drop15', `${safeDrop.toFixed(1)}px`);
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(update);
  }

  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule, { passive: true });
  reducedMotion.addEventListener('change', schedule);
  update();
})();
