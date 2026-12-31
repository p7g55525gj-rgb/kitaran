(() => {
  'use strict';
  const $=selector=>document.querySelector(selector);
  const dialog=$('#oran-info'), info=$('#oran-info-button'), close=$('#oran-info-close');
  const hint=$('#oran-hint'), hintClose=$('#oran-hint-close');
  const toggle=$('#oran-visibility'), mascot=window.OranMascot, shell=window.KitaranShell;
  const key='kitaran-oran-visible', hintKey='kitaran-oran-hint-dismissed';
  let visible=true,returnTab=null;
  const words={
    ja:{name:'オラン',hint:'クリックして\nオランに触れよう',touchHint:'タップして\nオランに触れよう',hit:'オランちゃんに触れる',open:'オランの説明を見る',close:'閉じる',hide:'オランを隠す',show:'オランを表示',title:'オランについて',intro:'オランはKitaranのマスコット。触れると、いろいろな表情や動きを見せてくれるよ。',nameTitle:'名前の意味',nameFact:'オランウータンは、マレー語で「森の人」という意味。',homeTitle:'森での暮らし',homeFact:'ボルネオ島やスマトラ島の熱帯雨林に暮らし、木の上に寝床を作るよ。ボルネオ島には、マレーシアのサバ州とサラワク州があるよ。',seedsTitle:'森を育てる',seedsFact:'果実を食べて種を運び、森の植物が広がる手助けをしているよ。',threatTitle:'いま、森では',threatFact:'森林の減少や違法なペット取引などにより、野生のオランウータンの暮らしが脅かされているよ。',sources:'参考',sourceFacts:'WWF オランウータンのこと',sourceBorneo:'WWF ボルネオのオランウータン'},
    en:{name:'Oran',hint:'Click Oran\nto say hello',touchHint:'Tap Oran\nto say hello',hit:'Touch Oran',open:'Learn about Oran',close:'Close',hide:'Hide Oran',show:'Show Oran',title:'Meet Oran',intro:'Oran is the Kitaran mascot. Touch Oran to discover different expressions and movements.',nameTitle:'A forest name',nameFact:'Orangutan means “person of the forest” in Malay.',homeTitle:'Life in the trees',homeFact:'Orangutans live in the rainforests of Borneo and Sumatra, where they make sleeping nests in trees. Borneo includes the Malaysian states of Sabah and Sarawak.',seedsTitle:'Helping forests grow',seedsFact:'By eating fruit and spreading seeds, orangutans help forest plants grow in new places.',threatTitle:'A forest under pressure',threatFact:'Habitat loss and the illegal pet trade are among the threats to wild orangutans.',sources:'Sources',sourceFacts:'WWF: Orangutan facts',sourceBorneo:'WWF: Bornean orangutans'}
  };
  const entries=[['#oran-name','name'],['#oran-info-title','title'],['#oran-info-intro','intro'],['#oran-fact-name-title','nameTitle'],['#oran-fact-name','nameFact'],['#oran-fact-home-title','homeTitle'],['#oran-fact-home','homeFact'],['#oran-fact-seeds-title','seedsTitle'],['#oran-fact-seeds','seedsFact'],['#oran-fact-threat-title','threatTitle'],['#oran-fact-threat','threatFact'],['#oran-sources-label','sources'],['#oran-source-facts','sourceFacts'],['#oran-source-borneo','sourceBorneo']];
  function render(){
    const w=words[document.documentElement.lang==='en'?'en':'ja'];
    for(const [selector,name] of entries)$(selector).textContent=w[name];
    $('#oran-hint-text').textContent=matchMedia('(pointer: coarse)').matches?w.touchHint:w.hint;
    const hintCloseText=document.documentElement.lang==='en'?'Dismiss hint':'案内を閉じる';
    hintClose.setAttribute('aria-label',hintCloseText);hintClose.title=hintCloseText;
    $('#oran-hit').setAttribute('aria-label',w.hit);
    info.setAttribute('aria-label',w.open);info.title=w.open;
    close.setAttribute('aria-label',w.close);close.title=w.close;
    toggle.textContent=visible?w.hide:w.show;toggle.setAttribute('aria-label',toggle.textContent);toggle.title=toggle.textContent;
  }
  function setVisible(next,save){
    visible=Boolean(next);mascot.setVisible(visible);
    if(save)try{localStorage.setItem(key,visible?'1':'0');}catch{ /* The current session still works if storage is unavailable. */ }
    render();
  }
  toggle.addEventListener('click',()=>setVisible(!visible,true));
  hintClose.addEventListener('click',()=>{hint.hidden=true;try{localStorage.setItem(hintKey,'1');}catch{ /* Dismissal still works for this page. */ }});
  info.addEventListener('click',()=>{
    const current=shell?.getState();returnTab=current?.activeId!=='home'?current?.activeId:null;
    // External tabs are a separate native view. Temporarily show home so the
    // explanation is not hidden underneath that view; restore the tab on close.
    if(returnTab)shell.select('home');
    if(!dialog.open)dialog.showModal();
    close.focus();
  });
  close.addEventListener('click',()=>dialog.close());
  dialog.addEventListener('close',()=>{
    const previous=returnTab;returnTab=null;
    const current=shell?.getState();
    if(previous && current?.tabs.some(tab=>tab.id===previous) && current.activeId==='home')shell.select(previous);
    if(visible)info.focus();
  });
  for(const link of dialog.querySelectorAll('a'))link.addEventListener('click',()=>{returnTab=null;dialog.close();});
  document.addEventListener('oran:language',render);
  document.addEventListener('kitaran-language-change',()=>document.dispatchEvent(new Event('oran:language')));
  window.addEventListener('storage',event=>{if(event.key===key)setVisible(event.newValue!=='0',false);if(event.key===hintKey)hint.hidden=event.newValue==='1';});
  try{visible=localStorage.getItem(key)!=='0';hint.hidden=localStorage.getItem(hintKey)==='1';}catch{visible=true;}
  setVisible(visible,false);
  document.dispatchEvent(new Event('oran:language'));
})();
