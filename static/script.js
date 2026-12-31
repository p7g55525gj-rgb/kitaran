const $ = (selector) => document.querySelector(selector);
const i18n17 = window.KitaranI18n17;
const t17 = (name, values) => i18n17.t(name, values);
// Do not let slow external resources keep the loading screen visible.
setTimeout(() => document.querySelector('#loading')?.classList.add('done'), 800);
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
window.scrollTo(0, 0);
const storage = { get: (key, fallback) => JSON.parse(localStorage.getItem(key) || JSON.stringify(fallback)), set: (key, value) => localStorage.setItem(key, JSON.stringify(value)) };
// Both the full-page hero and the "TODAY'S MALAYSIA" card read this same scene.
// Add the next six weekly images here later; each entry is used for one weekday.
const scenes = [
  { image: 'static/images/malaysia-school-pexels-17263722.jpg', location: 'Malaysia — school of fish' }
];
const impactHistory = [{ label: '2月', bottles: 18 }, { label: '3月', bottles: 24 }, { label: '4月', bottles: 16 }, { label: '5月', bottles: 28 }, { label: '6月', bottles: 21 }, { label: '7月', bottles: 35 }, { label: '8月', bottles: 32 }];
const impact = { bottles: 23, remainingPercent: 46, minutesRemaining: 12 };
const exampleTodos17 = () => [{ text: t17('sampleTodo1'), done: false }, { text: t17('sampleTodo2'), done: true }, { text: t17('sampleTodo3'), done: false }];
let todos = storage.get('kitaran-study04-todos', exampleTodos17());
let links = storage.get('kitaran-study04-links', [{name:'YouTube', icon:'▶', url:'https://youtube.com'}, {name:'Gmail', icon:'✉', url:'https://gmail.com'}, {name:'ChatGPT', icon:'✦', url:'https://chatgpt.com'}, {name:'Canva', icon:'◒', url:'https://canva.com'}, {name:'Spotify', icon:'◉', url:'https://spotify.com'}, {name:'Notion', icon:'N', url:'https://notion.so'}]);
let draggedIndex = null, toastTimer, oceanContext, oceanNode, linkEditMode = false;
let memoHistory = storage.get('kitaran-study04-memo-history', []);

function showToast(message) { const toast = $('#toast'); toast.textContent = message; toast.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove('show'), 3200); }
function setDailyScene() { const scene = scenes[new Date().getDay() % scenes.length]; const imageUrl = new URL(scene.image, document.baseURI).href; document.documentElement.style.setProperty('--scene-image', `url("${imageUrl}")`); $('#scene-photo').src = imageUrl; $('#scene-location').textContent = scene.location; }
function renderImpactChart() { const max = Math.max(...impactHistory.map(item => item.bottles)); $('#bar-chart').innerHTML = impactHistory.map(item => `<div class="bar-column"><div class="bar" style="--bar-height:${Math.round(item.bottles / max * 100)}%" data-value="${item.bottles}本"></div><span class="bar-label">${item.label}</span></div>`).join(''); }
function updateClock() {
  const now = new Date();
  $('#current-time').textContent = now.toLocaleTimeString(i18n17.locale(), {hour:'2-digit', minute:'2-digit', hourCycle:'h23'});
  $('#current-date').textContent = i18n17.language() === 'en'
    ? now.toLocaleDateString('en-US', {year:'numeric', month:'short', day:'numeric'})
    : now.toLocaleDateString('ja-JP', {year:'numeric', month:'long', day:'numeric'});
}
let weatherCurrent17 = null, weatherFailed17 = false;
function renderWeather17() {
  const weather = $('#weather');
  const labels = { 0:'clear', 1:'sunny', 2:'partlyCloudy', 3:'cloudy', 45:'fog', 48:'fog', 51:'drizzle', 53:'drizzle', 55:'drizzle', 61:'rain', 63:'rainModerate', 65:'heavyRain', 71:'snow', 80:'showers', 81:'showers', 82:'heavyShowers', 95:'thunder' };
  weather.querySelector('span').textContent = weatherCurrent17
    ? `${t17(labels[weatherCurrent17.weather_code] || 'weather')} ${Math.round(weatherCurrent17.temperature_2m)}°C`
    : `${t17('weather')}　—`;
  weather.title = weatherFailed17 ? t17('weatherUnavailable') : '';
}
function updateWeather() {
  fetch('https://api.open-meteo.com/v1/forecast?latitude=3.139&longitude=101.6869&current=temperature_2m,weather_code&timezone=Asia%2FKuala_Lumpur')
    .then(response => response.ok ? response.json() : Promise.reject())
    .then(data => { weatherCurrent17 = data.current; weatherFailed17 = false; renderWeather17(); })
    .catch(() => { weatherCurrent17 = null; weatherFailed17 = true; renderWeather17(); });
}
function renderImpact() {
  $('#impact-bottles').textContent = impact.bottles;
  $('#impact-remaining').textContent = impact.remainingPercent;
  const progress = $('#impact-progress');
  progress.querySelector('span').style.width = `${100 - impact.remainingPercent}%`;
  progress.dataset.tooltip = t17('remaining', {minutes:impact.minutesRemaining});
  progress.setAttribute('aria-label', t17('impactRemaining', {minutes:impact.minutesRemaining}));
}
function renderTodos() {
  const list = $('#todo-list');
  list.replaceChildren();
  todos.forEach((todo, index) => {
    const item = document.createElement('li'); const number = document.createElement('span'); const control = document.createElement('span');
    const checkbox = document.createElement('input');
    const title = document.createElement('span');
    const remove = document.createElement('button');
    number.className = 'task-index07'; number.textContent = String(index + 1).padStart(2, '0'); number.setAttribute('aria-hidden', 'true');
    control.className = 'task-control07'; checkbox.type = 'checkbox'; checkbox.checked = todo.done; checkbox.setAttribute('aria-label', t17('taskCheck', {name:todo.text}));
    title.textContent = todo.text;
    remove.type = 'button'; remove.className = 'remove icon-button07'; remove.setAttribute('aria-label', t17('taskRemove', {name:todo.text})); remove.append(KitaranIcons.create('delete'));
    checkbox.onchange = () => { todos[index].done = checkbox.checked; storage.set('kitaran-study04-todos', todos); renderTodos(); list.children[index]?.querySelector('input')?.focus(); showToast(t17(todos[index].done ? 'todoFinished' : 'todoReopened')); };
    remove.onclick = () => { todos.splice(index, 1); storage.set('kitaran-study04-todos', todos); renderTodos(); $('#todo-input').focus(); };
    control.append(checkbox, KitaranIcons.create('check')); item.classList.toggle('done07', todo.done); item.append(number, control, title, remove); list.append(item);
  });
  $('#todo-count').textContent = `${todos.filter(todo => todo.done).length} / ${todos.length}`;
}
const calendarInitial19 = new Date();
const calendarState19 = { year:calendarInitial19.getFullYear(), month:calendarInitial19.getMonth(), day:calendarInitial19.getDate() };
function calendarChanged19() { document.dispatchEvent(new CustomEvent('kitaran-calendar-change19', {detail:{...calendarState19}})); }
function renderCalendar(selectedDay = calendarState19.day) {
  const now = new Date(), {year, month} = calendarState19, first = new Date(year, month, 1).getDay(), days = new Date(year, month + 1, 0).getDate(), grid = $('#calendar-grid');
  selectedDay = Math.max(1, Math.min(days, Number(selectedDay) || 1));
  calendarState19.day = selectedDay;
  const monthDate = new Date(year, month, 1);
  $('#calendar-month').textContent = i18n17.language() === 'en' ? monthDate.toLocaleDateString('en-US', {year:'numeric',month:'long'}) : `${year}年 ${month + 1}月`;
  grid.replaceChildren();
  for (let i = 0; i < (first + 6) % 7; i++) grid.append(document.createElement('span'));
  for (let day = 1; day <= days; day++) {
    const button = document.createElement('button'); const label = document.createElement('span');
    button.type = 'button'; button.dataset.day = day; button.dataset.dateLabel = new Date(year, month, day).toLocaleDateString(i18n17.locale(), {year:'numeric',month:'long',day:'numeric'}); button.setAttribute('aria-label', button.dataset.dateLabel);
    button.setAttribute('aria-pressed', String(day === selectedDay));
    if (year === now.getFullYear() && month === now.getMonth() && day === now.getDate()) { button.classList.add('today'); button.setAttribute('aria-current', 'date'); }
    label.textContent = day; button.append(label); grid.append(button);
  }
  $('#calendar-day').textContent = selectedDay;
  $('#calendar-selection').textContent = t17('daySuffix', {day:selectedDay});
  calendarChanged19();
}
function selectCalendar19(day) {
  const button = $(`#calendar-grid button[data-day="${Number(day)}"]`);
  if (!button) return;
  $('#calendar-grid button[aria-pressed="true"]')?.setAttribute('aria-pressed', 'false');
  button.setAttribute('aria-pressed', 'true'); calendarState19.day = Number(day);
  $('#calendar-day').textContent = day; $('#calendar-selection').textContent = t17('daySuffix', {day});
  calendarChanged19();
}
function moveCalendar19(delta) {
  const target = new Date(calendarState19.year, calendarState19.month + delta, 1);
  calendarState19.year = target.getFullYear(); calendarState19.month = target.getMonth(); renderCalendar();
}
function showTodayCalendar19() {
  const today = new Date(); calendarState19.year = today.getFullYear(); calendarState19.month = today.getMonth(); calendarState19.day = today.getDate(); renderCalendar();
}
window.KitaranCalendar19 = { getSelection:() => ({...calendarState19}), select:selectCalendar19, move:moveCalendar19 };
function setMemoHistoryLabel(open) {
  const button = $('#memo-history-button'); const label = document.createElement('span');
  label.textContent = t17(open ? 'back' : 'history'); button.replaceChildren(KitaranIcons.create(open ? 'left' : 'history'), label);
}
function renderMemoHistory() {
  const list = $('#memo-history-list'); list.replaceChildren(); $('#history-empty').hidden = memoHistory.length > 0;
  memoHistory.forEach((memo) => {
    const item = document.createElement('li'); const open = document.createElement('button'); const title = document.createElement('strong'); const time = document.createElement('time'); const text = document.createElement('p');
    open.type = 'button'; open.className = 'history-entry'; title.textContent = memo.title || t17('untitled'); time.textContent = new Date(memo.createdAt).toLocaleString(i18n17.locale()); text.textContent = memo.text;
    open.append(title, time, text); open.onclick = () => { $('#memo-title').value = memo.title || ''; $('#memo').value = memo.text; $('#memo-title').dispatchEvent(new Event('input', { bubbles: true })); $('#memo').dispatchEvent(new Event('input', { bubbles: true })); $('#memo-history').hidden = true; $('#memo-title').hidden = false; $('#memo').hidden = false; $('#memo-save-button').hidden = false; setMemoHistoryLabel(false); $('#memo-title').focus(); showToast(t17('memoOpened')); };
    item.append(open); list.append(item);
  });
}
let editingLinkIndex = null;
// Default service logos are intentionally withheld pending usage review.
// Custom sites can still use their own favicons, as in the previous preview.
function siteFavicon(link) {
  try {
    const url = new URL(link.url); if (url.protocol !== 'https:') return null;
    const host = url.hostname.toLowerCase();
    const namesOnly = ['youtube.com','gmail.com','mail.google.com','chatgpt.com','canva.com','canva.cn','spotify.com','notion.so','notion.com','notion.site'];
    if (namesOnly.some(domain => host === domain || host.endsWith(`.${domain}`))) return null;
    return `${url.origin}/favicon.ico`;
  } catch { return null; }
}
function isLegacyDefaultIcon(link) {
  try {
    const host = new URL(link.url).hostname.toLowerCase();
    const known = [['youtube.com', '▶'], ['gmail.com', '✉'], ['chatgpt.com', '✦'], ['canva.com', '◒'], ['spotify.com', '◉'], ['notion.so', 'N']];
    return !link.icon || link.icon === '⌁' || known.some(([domain, icon]) => (host === domain || host.endsWith(`.${domain}`)) && link.icon === icon);
  } catch { return !link.icon || link.icon === '⌁'; }
}
function setLinkEditLabel(editing) {
  const button = $('#edit-links'); const label = document.createElement('span'); label.textContent = t17(editing ? 'done' : 'edit');
  button.replaceChildren(KitaranIcons.create(editing ? 'check' : 'edit'), label);
}
function openLinkEditor(index = null) {
  editingLinkIndex = index;
  const link = index === null ? { name: '', url: '', icon: '' } : links[index];
  $('#link-dialog-title').textContent = t17(index === null ? 'addFavorite' : 'editFavorite');
  $('#link-name').value = link.name; $('#link-url').value = link.url; $('#link-icon').value = link.icon || '';
  $('#link-form-error').hidden = true; $('#link-dialog').showModal(); $('#link-name').focus();
}
function renderLinks() {
  const grid = $('#link-grid'); grid.replaceChildren();
  links.forEach((link, index) => {
    const slot = document.createElement('div'); const anchor = document.createElement('a'); const icon = document.createElement('img'); const label = document.createElement('span');
    const actions = document.createElement('div'); const edit = document.createElement('button'); const remove = document.createElement('button'); const earlier = document.createElement('button'); const later = document.createElement('button');
    slot.className = 'quick-slot'; slot.draggable = !linkEditMode;
    anchor.className = 'quick-link'; anchor.target = '_blank'; anchor.rel = 'noopener noreferrer';
    try { const url = new URL(link.url); anchor.href = ['https:', 'http:'].includes(url.protocol) ? url.href : '#'; } catch { anchor.href = '#'; }
    anchor.onclick = (event) => { if (linkEditMode || anchor.getAttribute('href') === '#') event.preventDefault(); };
    icon.className = 'site-favicon07'; icon.alt = ''; icon.loading = 'lazy'; icon.referrerPolicy = 'no-referrer';
    const favicon = siteFavicon(link);
    if (favicon) {
      icon.onload = () => icon.style.setProperty('--favicon-natural15', `${Math.min(icon.naturalWidth || 16, 40)}px`);
      icon.onerror = () => { icon.hidden = true; };
      icon.src = favicon;
    } else icon.hidden = true;
    try { if (new URL(link.url).hostname.toLowerCase().endsWith('chatgpt.com')) icon.classList.add('favicon-on-dark07'); } catch { /* The label remains available for invalid legacy URLs. */ }
    label.className = 'quick-label'; label.textContent = link.name; anchor.append(icon, label);
    if (!isLegacyDefaultIcon(link)) { const custom = document.createElement('span'); custom.className = 'custom-label07'; custom.textContent = link.icon; anchor.append(custom); }
    actions.className = 'quick-actions'; edit.type = 'button'; edit.className = 'link-edit'; edit.setAttribute('aria-label', t17('linkEdit', {name:link.name}));
    edit.append(KitaranIcons.create('edit'));
    remove.type = 'button'; remove.className = 'link-delete'; remove.setAttribute('aria-label', t17('linkRemove', {name:link.name})); remove.append(KitaranIcons.create('delete'));
    edit.onclick = () => openLinkEditor(index);
    remove.onclick = () => { links.splice(index, 1); storage.set('kitaran-study04-links', links); renderLinks(); ($('#link-grid .empty-link') || $('#edit-links')).focus(); showToast(t17('linkDeleted', {name:link.name})); };
    earlier.type = 'button'; earlier.className = 'link-earlier'; earlier.append(KitaranIcons.create('left')); earlier.disabled = index === 0; earlier.setAttribute('aria-label', t17('linkEarlier', {name:link.name}));
    later.type = 'button'; later.className = 'link-later'; later.append(KitaranIcons.create('right')); later.disabled = index === links.length - 1; later.setAttribute('aria-label', t17('linkLater', {name:link.name}));
    const moveLink = (direction) => { const destination = index + direction; if (destination < 0 || destination >= links.length) return; const [moved] = links.splice(index, 1); links.splice(destination, 0, moved); storage.set('kitaran-study04-links', links); renderLinks(); const newSlot = grid.querySelectorAll('.quick-slot')[destination]; (newSlot.querySelector(direction < 0 ? '.link-earlier:not(:disabled)' : '.link-later:not(:disabled)') || newSlot.querySelector('.link-edit')).focus(); showToast(t17('linkMoved')); };
    earlier.onclick = () => moveLink(-1); later.onclick = () => moveLink(1);
    actions.append(edit, remove, earlier, later); slot.append(anchor, actions);
    slot.ondragstart = () => { draggedIndex = index; };
    slot.ondragover = (event) => event.preventDefault();
    slot.ondrop = (event) => { event.preventDefault(); if (linkEditMode || draggedIndex === null || draggedIndex === index) return; const [moved] = links.splice(draggedIndex, 1); links.splice(index, 0, moved); draggedIndex = null; storage.set('kitaran-study04-links', links); renderLinks(); showToast(t17('linkMoved')); };
    slot.ondragend = () => { draggedIndex = null; }; grid.append(slot);
  });
  if (linkEditMode && links.length < 6) {
    const empty = document.createElement('button'); const label = document.createElement('span');
    empty.type = 'button'; empty.className = 'empty-link'; label.textContent = t17('add'); empty.append(KitaranIcons.create('add'), label); empty.onclick = () => openLinkEditor(); grid.append(empty);
  }
}
function setSound(enabled) { $('#sound-button').querySelector('b').textContent = enabled ? 'ON' : 'OFF'; $('#setting-sound').checked = enabled; if (enabled) { oceanContext ||= new AudioContext(); const buffer = oceanContext.createBuffer(1, oceanContext.sampleRate * 2, oceanContext.sampleRate); const data = buffer.getChannelData(0); for (let i=0;i<data.length;i++) data[i] = Math.random() * 2 - 1; oceanNode = oceanContext.createBufferSource(); const gain = oceanContext.createGain(); gain.gain.value = Number($('#volume').value) / 1300; oceanNode.buffer = buffer; oceanNode.loop = true; oceanNode.connect(gain).connect(oceanContext.destination); oceanNode.start(); } else if (oceanNode) { oceanNode.stop(); oceanNode = null; } }

$('#search-form').addEventListener('submit', (event) => { event.preventDefault(); const term = $('#search-input').value.trim(); if(!term) return; const urls = {google:'https://www.google.com/search?q=',bing:'https://www.bing.com/search?q=',yahoo:'https://search.yahoo.com/search?p='}; window.open(urls[$('#engine').value] + encodeURIComponent(term), '_blank', 'noopener'); });
$('#todo-form').addEventListener('submit', (event) => { event.preventDefault(); const input = $('#todo-input'), text = input.value.trim(); if(!text) return; todos.push({text, done:false}); storage.set('kitaran-study04-todos', todos); input.value = ''; renderTodos(); showToast(t17('todoAdded')); });
$('#memo-title').value = localStorage.getItem('kitaran-study04-memo-title') || ''; $('#memo').value = localStorage.getItem('kitaran-study04-memo') || ''; const saveDraft = () => { localStorage.setItem('kitaran-study04-memo-title', $('#memo-title').value); localStorage.setItem('kitaran-study04-memo', $('#memo').value); $('#memo-status').textContent = t17('saved'); setTimeout(() => $('#memo-status').textContent = t17('autosave'), 1000); }; $('#memo-title').addEventListener('input', saveDraft); $('#memo').addEventListener('input', saveDraft);
$('#memo-save-button').onclick = () => { const text = $('#memo').value.trim(); if (!text) return showToast(t17('memoRequired')); memoHistory.unshift({ title: $('#memo-title').value.trim() || t17('untitled'), text, createdAt: Date.now() }); storage.set('kitaran-study04-memo-history', memoHistory); $('#memo-title').value = ''; $('#memo').value = ''; localStorage.setItem('kitaran-study04-memo-title', ''); localStorage.setItem('kitaran-study04-memo', ''); renderMemoHistory(); showToast(t17('memoSaved')); };
$('#memo-history-button').onclick = () => { const open = $('#memo-history').hidden; $('#memo-history').hidden = !open; $('#memo-title').hidden = open; $('#memo').hidden = open; $('#memo-save-button').hidden = open; setMemoHistoryLabel(open); if (open) renderMemoHistory(); };
$('#edit-links').onclick = () => { linkEditMode = !linkEditMode; $('.links-card').classList.toggle('editing', linkEditMode); setLinkEditLabel(linkEditMode); renderLinks(); showToast(t17(linkEditMode ? 'editLinksOn' : 'editLinksOff')); };
$('#link-cancel').onclick = () => $('#link-dialog').close();
$('#link-form').onsubmit = (event) => {
  event.preventDefault();
  const name = $('#link-name').value.trim(), rawUrl = $('#link-url').value.trim(), icon = $('#link-icon').value.trim() || '⌁';
  if (!name || !rawUrl) return;
  let url;
  try { const parsed = new URL(rawUrl.includes('://') ? rawUrl : `https://${rawUrl}`); if (!['https:', 'http:'].includes(parsed.protocol)) throw new Error('protocol'); url = parsed.href; }
  catch { $('#link-form-error').textContent = t17('invalidUrl'); $('#link-form-error').hidden = false; $('#link-url').focus(); return; }
  if (editingLinkIndex === null) { if (links.length >= 6) return; links.push({ name, url, icon }); } else { links[editingLinkIndex] = { ...links[editingLinkIndex], name, url, icon }; }
  storage.set('kitaran-study04-links', links); $('#link-dialog').close(); renderLinks(); $('#edit-links').focus(); showToast(t17('linkSaved'));
};
$('#settings-button').onclick = () => { $('#settings').classList.add('open'); $('#settings').setAttribute('aria-hidden','false'); $('#backdrop').classList.add('show'); }; const closeSettings = () => { $('#settings').classList.remove('open'); $('#settings').setAttribute('aria-hidden','true'); $('#backdrop').classList.remove('show'); }; $('#close-settings').onclick = closeSettings; $('#backdrop').onclick = closeSettings;
const closeImpactModal = () => { $('#impact-modal').classList.remove('open'); $('#impact-modal').setAttribute('aria-hidden', 'true'); }; $('#impact-history-button').onclick = () => { $('#impact-modal').classList.add('open'); $('#impact-modal').setAttribute('aria-hidden', 'false'); }; $('#impact-modal-close').onclick = closeImpactModal; $('#impact-modal').onclick = (event) => { if (event.target === $('#impact-modal')) closeImpactModal(); };
const savedDarkMode = localStorage.getItem('kitaran-study04-dark'); $('#dark-mode').checked = savedDarkMode === null ? true : savedDarkMode === 'true'; document.body.classList.toggle('dark', $('#dark-mode').checked); $('#dark-mode').onchange = (event) => { document.body.classList.toggle('dark', event.target.checked); localStorage.setItem('kitaran-study04-dark', event.target.checked); };
$('#sound-button').onclick = () => { if (!oceanNode && Number($('#volume').value) === 0) $('#volume').value = 25; setSound(!oceanNode); }; $('#setting-sound').onchange = (event) => { if (event.target.checked && Number($('#volume').value) === 0) $('#volume').value = 25; setSound(event.target.checked); }; $('#volume').oninput = () => { if (Number($('#volume').value) > 0) { if (oceanNode) setSound(false); setSound(true); } else { setSound(false); } };
$('#today-button').onclick = () => { showTodayCalendar19(); showToast(t17('showToday')); }; $('#change-background').onclick = () => showToast(t17('backgroundPending')); $('#clear-data').onclick = () => { if(confirm(t17('resetConfirm'))) { Object.keys(localStorage).filter(k => k.startsWith('kitaran-study04-')).forEach(k => localStorage.removeItem(k)); location.reload(); } };
document.addEventListener('kitaran-language-change', () => {
  if (localStorage.getItem('kitaran-study04-todos') === null) todos = exampleTodos17();
  updateClock(); renderWeather17(); renderImpact(); renderTodos(); renderCalendar(); renderLinks();
  setLinkEditLabel(linkEditMode); setMemoHistoryLabel(!$('#memo-history').hidden); renderMemoHistory();
  $('#memo-status').textContent = t17('autosave');
  if ($('#link-dialog').open) $('#link-dialog-title').textContent = t17(editingLinkIndex === null ? 'addFavorite' : 'editFavorite');
  if (!$('#link-form-error').hidden) $('#link-form-error').textContent = t17('invalidUrl');
  $('#toast').classList.remove('show');
});
setDailyScene(); updateClock(); renderWeather17(); updateWeather(); renderImpact(); setInterval(updateClock, 1000); renderTodos(); renderCalendar(); renderLinks(); renderMemoHistory();
setLinkEditLabel(linkEditMode); setMemoHistoryLabel(false); $('#memo-status').textContent = t17('autosave');
