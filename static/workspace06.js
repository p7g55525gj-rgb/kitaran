// Workspace enhancements read the existing data; they do not replace its storage.
const deskDate = document.querySelector('#desk-date');
function refreshDeskDate() {
  const now = new Date();
  deskDate.dateTime = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  deskDate.textContent = now.toLocaleDateString('ja-JP', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'short' });
}
refreshDeskDate();
setInterval(refreshDeskDate, 60000);

const taskCount = document.querySelector('#todo-count');
const taskGauge = document.querySelector('#task-progress');
const taskGaugeLine = document.querySelector('.task-progress-line');
function updateTaskGauge() {
  const match = taskCount.textContent.match(/(\d+)\s*\/\s*(\d+)/);
  if (!match) return;
  const completed = Number(match[1]), total = Number(match[2]);
  taskGaugeLine.style.strokeDashoffset = String(total ? 100 - completed / total * 100 : 100);
  taskGauge.setAttribute('aria-label', `タスク${total}件中${completed}件完了`);
}
updateTaskGauge();
new MutationObserver(updateTaskGauge).observe(taskCount, { childList: true, characterData: true, subtree: true });

const taskList = document.querySelector('#todo-list');
taskList.addEventListener('change', (event) => {
  if (!event.target.matches('input[type="checkbox"]') || !event.target.checked) return;
  const row = event.target.closest('li');
  const index = [...taskList.children].indexOf(row);
  requestAnimationFrame(() => taskList.children[index]?.classList.add('just-completed'));
}, true);

const calendarGrid = document.querySelector('#calendar-grid');
calendarGrid.addEventListener('click', (event) => {
  const day = event.target.closest('button[data-day]');
  if (!day) return;
  calendarGrid.querySelectorAll('button[aria-pressed="true"]').forEach((button) => button.setAttribute('aria-pressed', 'false'));
  day.setAttribute('aria-pressed', 'true');
  document.querySelector('#calendar-day').textContent = day.dataset.day;
  document.querySelector('#calendar-selection').textContent = `${day.dataset.day}日`;
});

if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.documentElement.classList.add('workspace-motion');
  const desk = document.querySelector('.desk');
  const observer = new IntersectionObserver((entries) => {
    if (entries.some((entry) => entry.isIntersecting)) { desk.classList.add('is-visible'); observer.disconnect(); }
  }, { threshold: 0.03 });
  observer.observe(desk);
}
