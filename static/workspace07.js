// The workspace only observes and presents data managed by the existing script.
KitaranIcons.hydrate();

const calendarGrid07 = document.querySelector('#calendar-grid');
calendarGrid07.addEventListener('click', (event) => {
  const day = event.target.closest('button[data-day]');
  if (!day) return;
  window.KitaranCalendar19.select(day.dataset.day);
});

const taskList07 = document.querySelector('#todo-list');
taskList07.addEventListener('change', (event) => {
  if (!event.target.matches('input[type="checkbox"]') || !event.target.checked) return;
  const index = [...taskList07.children].indexOf(event.target.closest('li'));
  requestAnimationFrame(() => taskList07.children[index]?.classList.add('just-completed07'));
}, true);

const terrain07 = document.querySelector('.terrain07');
const reducedMotion07 = window.matchMedia('(prefers-reduced-motion: reduce)');
if ('IntersectionObserver' in window && !reducedMotion07.matches) {
  document.documentElement.classList.add('motion07');
  const lineObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => { if (entry.isIntersecting) { entry.target.classList.add('is-visible07'); lineObserver.unobserve(entry.target); } });
  }, { threshold: .15 });
  document.querySelectorAll('.workspace07 .section-head07').forEach((heading) => lineObserver.observe(heading));
  let visible = false;
  let pending = false;
  const updateTerrain = () => {
    pending = false;
    if (!visible || reducedMotion07.matches) return;
    const rect = terrain07.getBoundingClientRect();
    const offset = Math.max(-8, Math.min(8, (window.innerHeight / 2 - (rect.top + rect.height / 2)) * .018));
    terrain07.style.setProperty('--terrain-offset', `${offset.toFixed(1)}px`);
  };
  const observer = new IntersectionObserver((entries) => {
    visible = entries.some((entry) => entry.isIntersecting);
    terrain07.classList.toggle('is-moving', visible);
    if (visible) updateTerrain();
  }, { rootMargin: '80px' });
  observer.observe(terrain07);
  window.addEventListener('scroll', () => {
    if (visible && !pending) { pending = true; requestAnimationFrame(updateTerrain); }
  }, { passive: true });
}
