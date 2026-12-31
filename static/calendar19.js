(() => {
  const calendar = window.KitaranCalendar19;
  const t = (...args) => window.KitaranI18n17.t(...args);
  const key = 'kitaran-study04-calendar-plans19';
  const list = document.querySelector('#calendar-plan-list19');
  const empty = document.querySelector('#calendar-plan-empty19');
  const input = document.querySelector('#calendar-plan-input19');
  const add = document.querySelector('#calendar-plan-add19');
  const status = document.querySelector('#calendar-plan-status19');

  const dateKey = ({year, month, day}) => `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  function readPlans() {
    try {
      const stored = localStorage.getItem(key);
      if (stored === null) return {};
      const data = JSON.parse(stored);
      if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error('invalid calendar data');
      for (const [date, plans] of Object.entries(data)) {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Array.isArray(plans) || !plans.every(plan => plan && typeof plan.id === 'string' && typeof plan.text === 'string')) throw new Error('invalid calendar data');
      }
      return data;
    } catch (_) { return null; }
  }
  function writePlans(plans) {
    try { localStorage.setItem(key, JSON.stringify(plans)); return true; }
    catch (_) { status.textContent = t('planStorageError'); return false; }
  }
  function deleteIcon() {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg'); svg.setAttribute('viewBox', '0 0 24 24'); svg.setAttribute('aria-hidden', 'true');
    const path = document.createElementNS(ns, 'path'); path.setAttribute('d', 'M4 7h16M9 4h6M7 7l1 13h8l1-13M10 10v7m4-7v7'); svg.append(path); return svg;
  }
  function render() {
    const selected = calendar.getSelection();
    const selectedDate = new Date(selected.year, selected.month, selected.day);
    document.querySelector('#calendar-plan-date19').textContent = selectedDate.toLocaleDateString(window.KitaranI18n17.locale(), {month:'long', day:'numeric'});
    const plans = readPlans();
    list.replaceChildren();
    input.disabled = plans === null; add.disabled = plans === null;
    empty.hidden = plans === null || (plans[dateKey(selected)] || []).length > 0;
    if (plans === null) status.textContent = t('planStorageError');
    const entries = plans?.[dateKey(selected)] || [];
    entries.forEach(plan => {
      const item = document.createElement('li'); const text = document.createElement('span'); const remove = document.createElement('button');
      text.textContent = plan.text; remove.type = 'button'; remove.setAttribute('aria-label', t('planDelete', {text:plan.text})); remove.append(deleteIcon());
      remove.addEventListener('click', () => {
        if (!confirm(t('planDeleteConfirm', {text:plan.text}))) return;
        const current = readPlans();
        if (current === null) { render(); return; }
        const date = dateKey(selected); current[date] = (current[date] || []).filter(entry => entry.id !== plan.id);
        if (!current[date].length) delete current[date];
        if (writePlans(current)) { render(); status.textContent = t('planDeleted'); }
      });
      item.append(text, remove); list.append(item);
    });
    document.querySelectorAll('#calendar-grid button[data-day]').forEach(button => {
      const date = dateKey({...selected, day:Number(button.dataset.day)});
      const count = plans?.[date]?.length || 0;
      button.classList.toggle('has-plan19', count > 0);
      const separator = window.KitaranI18n17.language() === 'en' ? ', ' : '、';
      const label = count ? `${button.dataset.dateLabel}${separator}${t(count === 1 ? 'planCountOne' : 'planCount', {count})}` : button.dataset.dateLabel;
      button.setAttribute('aria-label', label); button.title = label;
    });
  }
  document.querySelector('#calendar-prev19').addEventListener('click', () => calendar.move(-1));
  document.querySelector('#calendar-next19').addEventListener('click', () => calendar.move(1));
  document.querySelector('#calendar-plan-form19').addEventListener('submit', event => {
    event.preventDefault();
    const text = input.value.trim(); if (!text) { input.focus(); return; }
    const plans = readPlans(); if (plans === null) { render(); return; }
    const date = dateKey(calendar.getSelection());
    const id = globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    plans[date] = [...(plans[date] || []), {id, text}];
    if (writePlans(plans)) { input.value = ''; render(); status.textContent = t('planSaved'); input.focus(); }
  });
  document.addEventListener('kitaran-calendar-change19', () => { status.textContent = ''; render(); });
  window.addEventListener('storage', event => { if (event.key === key || event.key === null) { status.textContent = ''; render(); } });
  render();
})();
