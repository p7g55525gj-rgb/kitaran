(() => {
  const track = document.querySelector('#feature-track10');
  const previous = document.querySelector('#rail-prev10');
  const next = document.querySelector('#rail-next10');
  const counter = document.querySelector('#rail-count10');
  const slides = [...track.querySelectorAll('.feature-slide10')];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let current = 0;
  let waiting = false;
  let drag = null;
  let intended = null;
  let settleTimer = null;

  const twoDigits = (number) => String(number).padStart(2, '0');
  const labelSlides = () => slides.forEach((slide, index) => {
    slide.querySelector('.slide-index10 b').textContent = twoDigits(index + 1);
    slide.setAttribute('aria-roledescription', window.KitaranI18n17.t('slide'));
    slide.setAttribute('aria-label', `${slide.dataset.featureName}, ${index + 1} / ${slides.length}`);
  });
  labelSlides();

  const update = (index, animate = false) => {
    const selected = Math.max(0, Math.min(slides.length - 1, index));
    if (animate && selected !== current && !reducedMotion.matches) {
      slides[selected].classList.remove('is-arriving10');
      void slides[selected].offsetWidth;
      slides[selected].classList.add('is-arriving10');
    }
    current = selected;
    counter.innerHTML = `${twoDigits(current + 1)} <small>/ ${twoDigits(slides.length)}</small>`;
    counter.setAttribute('aria-label', `${slides[current].dataset.featureName}, ${current + 1} / ${slides.length}`);
    previous.disabled = current === 0;
    next.disabled = current === slides.length - 1;
  };

  const targetLeft = (slide) => {
    const leftPadding = parseFloat(getComputedStyle(track).paddingLeft) || 0;
    return track.scrollLeft + slide.getBoundingClientRect().left - track.getBoundingClientRect().left - leftPadding;
  };
  const goTo = (index) => {
    const selected = Math.max(0, Math.min(slides.length - 1, index));
    intended = selected;
    update(selected, true);
    track.dispatchEvent(new CustomEvent('kitaran-feature-nav21', {detail:{index:selected}}));
    track.scrollTo({ left: targetLeft(slides[selected]), behavior: reducedMotion.matches ? 'auto' : 'smooth' });
    scheduleSettle();
  };
  const nearest = () => {
    const leftPadding = parseFloat(getComputedStyle(track).paddingLeft) || 0;
    const start = track.getBoundingClientRect().left + leftPadding;
    return slides.reduce((best, slide, index) => Math.abs(slide.getBoundingClientRect().left - start) < Math.abs(slides[best].getBoundingClientRect().left - start) ? index : best, 0);
  };
  const scheduleSettle = () => {
    clearTimeout(settleTimer);
    settleTimer = setTimeout(() => {
      intended = null;
      update(nearest());
    }, 180);
  };
  const interruptNavigation = () => {
    if (intended === null) return;
    clearTimeout(settleTimer);
    intended = null;
    update(nearest());
  };
  previous.addEventListener('click', () => goTo((intended ?? current) - 1));
  next.addEventListener('click', () => goTo((intended ?? current) + 1));
  track.addEventListener('keydown', (event) => {
    if (event.target !== track || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    if (event.key === 'Home') goTo(0);
    else if (event.key === 'End') goTo(slides.length - 1);
    else goTo(current + (event.key === 'ArrowRight' ? 1 : -1));
  });
  track.addEventListener('scroll', () => {
    if (waiting) return;
    waiting = true;
    requestAnimationFrame(() => {
      waiting = false;
      if (intended === null) update(nearest());
      else scheduleSettle();
    });
  }, { passive: true });
  track.addEventListener('wheel', interruptNavigation, { passive: true });
  track.addEventListener('touchstart', interruptNavigation, { passive: true });
  window.addEventListener('resize', () => {
    clearTimeout(settleTimer);
    intended = null;
    requestAnimationFrame(() => update(nearest()));
  }, { passive: true });
  document.addEventListener('kitaran-language-change', () => { labelSlides(); update(current); });

  // Touch and trackpads use native scrolling. Mouse dragging starts only on non-controls.
  track.addEventListener('pointerdown', (event) => {
    interruptNavigation();
    if (event.pointerType !== 'mouse' || event.button !== 0 || event.target.closest('button, a, input, textarea, select, label, [contenteditable]')) return;
    drag = { x: event.clientX, left: track.scrollLeft, id: event.pointerId, moved: false };
  });
  track.addEventListener('pointermove', (event) => {
    if (!drag || event.pointerId !== drag.id) return;
    const distance = event.clientX - drag.x;
    if (!drag.moved && Math.abs(distance) > 6) {
      drag.moved = true;
      track.setPointerCapture(event.pointerId);
      track.classList.add('is-dragging10');
    }
    if (drag.moved) { event.preventDefault(); track.scrollLeft = drag.left - distance; }
  });
  const finishDrag = () => {
    if (!drag) return;
    const moved = drag.moved;
    drag = null;
    track.classList.remove('is-dragging10');
    if (moved) goTo(nearest());
  };
  track.addEventListener('pointerup', finishDrag);
  track.addEventListener('pointercancel', finishDrag);
  update(0);
})();
