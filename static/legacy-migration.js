(() => {
  'use strict';
  // Copy only into missing destinations. Legacy values remain intact so a
  // collision or an interrupted migration never destroys an earlier record.
  const marker = 'kitaran-legacy-migration-v1';
  const fields = [
    {key:'todos', array:true}, {key:'links', array:true},
    {key:'memo-history', array:true}, {key:'memo-title'}, {key:'memo'}, {key:'dark'}
  ];
  let state;
  try {
    const saved = localStorage.getItem(marker);
    state = saved ? JSON.parse(saved) : null;
    if (!state || state.version !== 1) {
      const conflicts = [];
      for (const field of fields.filter(({key})=>key!=='memo-title' && key!=='memo')) {
        const source = localStorage.getItem(`kitaran-${field.key}`);
        if (source === null) continue;
        const destination = `kitaran-study04-${field.key}`;
        const current = localStorage.getItem(destination);
        if (field.array) {
          try { if (!Array.isArray(JSON.parse(source))) throw Error('not an array'); }
          catch { conflicts.push(field.key); continue; }
        }
        if (current === null) localStorage.setItem(destination,source);
        else if (current !== source) conflicts.push(field.key);
      }
      // A draft's title and text are one unit: never combine the title from one
      // version with the body of the other when only one field is present.
      const oldTitle=localStorage.getItem('kitaran-memo-title'), oldText=localStorage.getItem('kitaran-memo');
      const newTitle=localStorage.getItem('kitaran-study04-memo-title'), newText=localStorage.getItem('kitaran-study04-memo');
      if (oldTitle !== null || oldText !== null) {
        if (newTitle === null && newText === null) {
          if (oldTitle !== null) localStorage.setItem('kitaran-study04-memo-title',oldTitle);
          if (oldText !== null) localStorage.setItem('kitaran-study04-memo',oldText);
        } else if ((oldTitle??'') !== (newTitle??'') || (oldText??'') !== (newText??'')) conflicts.push('draft');
      }
      state = {version:1,conflicts};
      localStorage.setItem(marker,JSON.stringify(state));
    }
  } catch (error) {
    // The old keys are intentionally never removed even if storage is full.
    state = {version:1,conflicts:['storage']};
    console.warn('Kitaran: previous data could not be fully copied',error);
  }
  if (!state.conflicts?.length) return;
  const notice=document.createElement('aside');notice.className='legacy-notice';notice.setAttribute('role','status');
  const message=document.createElement('span'),download=document.createElement('button'),close=document.createElement('button');
  download.type='button';close.type='button';
  const render=()=>{
    const en=document.documentElement.lang==='en';
    message.textContent=en?'Some earlier data could not be copied automatically. Both versions remain saved.':'以前のデータの一部を自動で引き継げませんでした。新旧のデータはどちらも残っています。';
    download.textContent=en?'Download a backup':'データをバックアップ';
    close.textContent=en?'Close':'閉じる';
  };
  download.onclick=()=>{
    const values={};for(const field of fields){for(const prefix of ['kitaran-','kitaran-study04-']){
      const key=prefix+field.key,value=localStorage.getItem(key);if(value!==null)values[key]=value;
    }}
    const blob=new Blob([JSON.stringify({version:1,createdAt:new Date().toISOString(),values},null,2)],{type:'application/json'});
    const link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download='kitaran-data-backup.json';link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),1000);
  };
  close.onclick=()=>notice.remove();
  notice.append(message,download,close);document.body.prepend(notice);render();
  document.addEventListener('kitaran-language-change',render);
})();
