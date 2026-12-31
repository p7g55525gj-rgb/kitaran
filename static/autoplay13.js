(() => {
  const deck = document.querySelector('.feature-deck10');
  const track = document.querySelector('#feature-track10');
  const next = document.querySelector('#rail-next10');
  const previous = document.querySelector('#rail-prev10');
  const counter = document.querySelector('#rail-count10');
  const button = document.querySelector('#rail-mode-button13');
  const label = document.querySelector('#rail-mode-label13');
  const status = document.querySelector('#rail-mode-status13');
  const shackle = document.querySelector('#rail-shackle13');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const advertisement = document.querySelector('.advert07');
  let locked = motion.matches;
  let visible = !('IntersectionObserver' in window);
  let advertisementVisible = false;
  let hovering = false;
  let timer = null;

  const render = () => {
    const t = window.KitaranI18n17.t;
    status.textContent = t(locked ? 'paused' : 'auto');
    label.textContent = t(locked ? 'unlock' : 'lock');
    button.setAttribute('aria-label', t(locked ? 'unlockAuto' : 'lockAuto'));
    button.classList.toggle('is-locked13', locked);
    shackle.setAttribute('d', locked ? 'M8 10V7a4 4 0 0 1 8 0v3' : 'M8 10V7a4 4 0 0 1 7.7-1.5');
    counter.setAttribute('aria-live', locked ? 'polite' : 'off');
  };
  const schedule = () => {
    clearTimeout(timer);
    timer = null;
    if (locked || !visible || advertisementVisible || document.hidden || hovering) return;
    timer = setTimeout(() => {
      timer = null;
      if (locked || !visible || advertisementVisible || document.hidden || hovering) return;
      // Reuse the existing controls; no duplicate editable slides are created.
      if (next.disabled) track.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true, cancelable: true }));
      else next.click();
      schedule();
    }, 3000);
  };
  const lock = () => {
    if (locked) return;
    locked = true;
    // Stop an in-flight smooth scroll as soon as someone starts interacting.
    track.scrollTo({ left: track.scrollLeft, behavior: 'auto' });
    render();
    schedule();
  };
  button.addEventListener('click', () => {
    if (!locked) { lock(); return; }
    locked = false;
    render();
    schedule();
  });
  [previous, next].forEach(control => control.addEventListener('click', event => { if (event.isTrusted) lock(); }, true));
  track.addEventListener('pointerdown', lock, { passive: true });
  track.addEventListener('focusin', lock);
  track.addEventListener('keydown', event => { if (event.isTrusted) lock(); }, true);
  track.addEventListener('wheel', event => { if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) lock(); }, { passive: true });
  track.addEventListener('pointerenter', event => { if (event.pointerType === 'mouse') { hovering = true; schedule(); } });
  track.addEventListener('pointerleave', event => { if (event.pointerType === 'mouse') { hovering = false; schedule(); } });
  document.addEventListener('visibilitychange', schedule);
  document.addEventListener('kitaran-language-change', render);
  motion.addEventListener?.('change', event => { if (event.matches) lock(); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => { visible = entries[0].isIntersecting; schedule(); }, { threshold: .05 }).observe(deck);
    // Do not move the ad vertically while someone is looking at it.
    if (advertisement) new IntersectionObserver(entries => { advertisementVisible = entries[0].intersectionRatio >= .6; schedule(); }, { threshold:[0,.6] }).observe(advertisement);
  }
  render();
  schedule();
})();
