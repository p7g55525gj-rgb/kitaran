(() => {
  const track = document.querySelector('#feature-track10');
  const slides = [...track.querySelectorAll('.feature-slide10')];
  const field = document.querySelector('.particle-field21');
  const deck = document.querySelector('.feature-deck10');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  // If ResizeObserver is unavailable, leave the original uncompressed layout intact.
  if ('ResizeObserver' in window) {
    let frame = 0, pendingIndex = null, settleTimer = 0, previousHeight = null;
    const intersects = (left, right, viewport) => right > viewport.left + 1 && left < viewport.right - 1;
    function updateHeight() {
      frame = 0;
      const viewport = track.getBoundingClientRect();
      if (!viewport.width) return;
      const projectedOffset = pendingIndex === null ? null : slides[pendingIndex].getBoundingClientRect().left - viewport.left;
      const visible = slides.filter(slide => {
        const rect = slide.getBoundingClientRect();
        return intersects(rect.left, rect.right, viewport) || (projectedOffset !== null && intersects(rect.left - projectedOffset, rect.right - projectedOffset, viewport));
      });
      if (!visible.length) return;
      const style = getComputedStyle(track);
      const padding = parseFloat(style.paddingTop) + parseFloat(style.paddingBottom);
      // A few pixels for non-overlay horizontal scrollbars and focus outlines.
      const nextHeight = Math.ceil(Math.max(...visible.map(slide => slide.getBoundingClientRect().height)) + padding + 8);
      if (previousHeight !== null && Math.abs(nextHeight - previousHeight) < 1) return;
      track.classList.toggle('is-shrinking21', previousHeight !== null && nextHeight < previousHeight && !reducedMotion.matches);
      previousHeight = nextHeight;
      track.style.setProperty('--feature-height21', `${nextHeight}px`);
      track.classList.add('is-sized21');
    }
    function schedule() { if (!frame) frame = requestAnimationFrame(updateHeight); }
    function settle() {
      clearTimeout(settleTimer);
      settleTimer = setTimeout(() => { pendingIndex = null; schedule(); }, 250);
    }
    const observer = new ResizeObserver(schedule); slides.forEach(slide => observer.observe(slide));
    track.addEventListener('kitaran-feature-nav21', event => {
      pendingIndex = event.detail.index;
      // Grow before the scroll starts, so the entering feature is never clipped.
      updateHeight(); settle();
    });
    track.addEventListener('scroll', () => { schedule(); if (pendingIndex !== null) settle(); }, {passive:true});
    window.addEventListener('resize', schedule, {passive:true});
    document.addEventListener('kitaran-language-change', schedule);
    updateHeight();
  }

  let visible = !('IntersectionObserver' in window);
  const updateMotion = () => {
    const running = visible && !document.hidden && !reducedMotion.matches;
    field.classList.toggle('is-running21', running);
    deck.classList.toggle('is-mist-running21', running);
  };
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => { visible = entries[0].isIntersecting; updateMotion(); }, {rootMargin:'120px'}).observe(field);
  }
  document.addEventListener('visibilitychange', updateMotion);
  reducedMotion.addEventListener?.('change', updateMotion);
  updateMotion();
})();
