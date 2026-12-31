(() => {
  const key = 'kitaran-study04-language';
  let language = localStorage.getItem(key) === 'en' ? 'en' : 'ja';
  const words = {
    ja: {
      heroFirst:'今日は、', heroSecond:'どんな一日にする？', scene:'景色の記録', sound:'海の音', volume:'音量',
      preview:'貢献度の数値は表示例です', favorites:'お気に入り', edit:'編集', done:'完了',
      launcherHelp:'横にスクロールできます。ドラッグ、または編集画面の矢印で並び替え', features:'機能',
      auto:'自動', paused:'固定中', lock:'ロック', unlock:'ロック解除', lockAuto:'自動スライドをロック', unlockAuto:'ロックを解除して自動スライドを再開',
      prev:'前の機能へ移動', next:'次の機能へ移動', carousel:'カルーセル', slide:'スライド', featureList:'機能一覧。左右の矢印キーで切り替え',
      todo:'To Do', notes:'メモ', calendar:'カレンダー', complete:' 完了', newTodo:'新しいTo Do', addTodo:'To Doを追加',
      autosave:'自動保存', saved:'保存しました', history:'履歴', back:'戻る', noteTitle:'メモのタイトル', titlePlaceholder:'タイトル',
      noteBody:'メモの内容', notePlaceholder:'ここに書き留める', noteStored:'入力内容はこのブラウザに保存されます', saveNote:'このメモを残す', noNotes:'まだ保存したメモはありません。', untitled:'無題のメモ',
      today:'今日に戻る', selected:'選択中', chooseDate:'日付を選択', terrain:'マングローブの水辺から着想した抽象表現',
      previousMonth:'前の月', nextMonth:'次の月', plans:'予定', shortPlan:'短い予定（80文字以内）', planPlaceholder:'予定を入力', noPlans:'この日の予定はまだありません。',
      planSaved:'予定を保存しました', planDeleted:'予定を削除しました', planDelete:'「{text}」を削除', planDeleteConfirm:'「{text}」を削除しますか？', planCountOne:'予定 {count}件', planCount:'予定 {count}件', planStorageError:'保存データを読み書きできません。ブラウザの設定をご確認ください。',
      adImage:'画像は掲載イメージです', adExample:'広告掲載例', todayCompany:'今日の企業', companySummary:'環境への取り組みを紹介するスペースです。', learnMore:'詳しく見る',
      terms:'利用規約', privacy:'プライバシーポリシー', contact:'お問い合わせ', about:'運営情報',
      addFavorite:'お気に入りを追加', editFavorite:'お気に入りを編集', close:'閉じる', name:'名前', custom:'カスタム表示', customHint:'任意・従来の設定を保持', autoIcon:'サイトから自動取得', save:'保存する',
      settings:'設定', darkMode:'ダークモード', language:'言語', changeBackground:'背景を変更', reset:'保存データを初期化',
      impactHistory:'これまでの記録', impactCaption:'植林換算の履歴は、実際のデータとの連携後に表示します。',
      homeLabel:'Kitaran ホーム', openSettings:'設定を開く', closeSettings:'設定を閉じる', openImpact:'環境貢献の履歴を見る', impactSample:'今月の植林貢献の表示例、1.4本',
      searchPlaceholder:'検索、またはURLを入力', searchCompact:'検索、またはURLを入力', searchLabel:'検索ワード', searchEngine:'検索エンジン', search:'検索',
      weather:'天気', weatherUnavailable:'天気情報を取得できませんでした', clear:'快晴', sunny:'晴れ', partlyCloudy:'晴れ時々曇り', cloudy:'曇り', fog:'霧', drizzle:'霧雨', rain:'小雨', rainModerate:'雨', heavyRain:'強い雨', snow:'雪', showers:'にわか雨', heavyShowers:'強いにわか雨', thunder:'雷雨',
      sampleTodo1:'今日の予定を確認する', sampleTodo2:'水を飲む', sampleTodo3:'5分だけ、深呼吸する', taskCheck:'{name}を完了', taskRemove:'{name}を削除', todoFinished:'✓ To Doを1件完了しました', todoReopened:'To Doを未完了に戻しました',
      linkEdit:'{name}を編集', linkRemove:'{name}を削除', linkEarlier:'{name}を前に移動', linkLater:'{name}を後ろに移動', linkDeleted:'{name}を削除しました', linkMoved:'リンクの順番を変更しました', add:'追加',
      todoAdded:'To Doを追加しました', memoRequired:'保存するメモを入力してください', memoSaved:'メモを履歴に残しました', memoOpened:'メモを開きました',
      editLinksOn:'編集、削除または追加するアプリを選んでください', editLinksOff:'お気に入りの編集を完了しました', invalidUrl:'httpまたはhttpsのURLを入力してください。', linkSaved:'お気に入りを保存しました',
      showToday:'今日の日付を表示しています', backgroundPending:'背景の選択機能は準備中です', resetConfirm:'保存したTo Do・メモ・リンク・カレンダーの予定を初期化しますか？',
      impactRemaining:'ペットボトル1本分まであと{minutes}分', remaining:'あと{minutes}分', daySuffix:'{day}日',
      homePageTitle:'Kitaran', companyPageTitle:'今日の企業 — Kitaran 掲載例', homeBack:'ホームに戻る', companyPhotoAlt:'カフェの掲載イメージ', companyAbout:'企業について',
      companyDescription:'これは企業紹介ページの掲載例です。企業の詳しい紹介は、掲載内容が決まり次第ここに表示します。',
      companyPendingNote:'公式サイト・購入先はまだ設定されていません。', companyGoNotice:'企業の公式サイト・購入ページを開きます。', companyGo:'公式サイト・購入ページへ', companyPending:'公式サイト・購入先は準備中'
    },
    en: {
      heroFirst:'What will you', heroSecond:'make of today?', scene:"Today's scene", sound:'Ocean sound', volume:'Volume',
      preview:'Impact figures are examples', favorites:'Favorites', edit:'Edit', done:'Done',
      launcherHelp:'Scroll horizontally. Drag or use the arrows in edit mode to reorder.', features:'Features',
      auto:'Auto', paused:'Paused', lock:'Lock', unlock:'Unlock', lockAuto:'Lock automatic sliding', unlockAuto:'Unlock and resume automatic sliding',
      prev:'Previous feature', next:'Next feature', carousel:'carousel', slide:'slide', featureList:'Features. Use the left and right arrow keys to navigate.',
      todo:'To Do', notes:'Notes', calendar:'Calendar', complete:' done', newTodo:'New task', addTodo:'Add a task',
      autosave:'Autosaved', saved:'Saved', history:'History', back:'Back', noteTitle:'Note title', titlePlaceholder:'Title',
      noteBody:'Note contents', notePlaceholder:'Write something down', noteStored:'Your notes are saved in this browser', saveNote:'Save this note', noNotes:'No saved notes yet.', untitled:'Untitled note',
      today:'Today', selected:'Selected', chooseDate:'Select a date', terrain:'An abstract landscape inspired by mangrove waterways',
      previousMonth:'Previous month', nextMonth:'Next month', plans:'Plans', shortPlan:'Short plan (up to 80 characters)', planPlaceholder:'Add a plan', noPlans:'No plans for this day yet.',
      planSaved:'Plan saved', planDeleted:'Plan deleted', planDelete:'Delete “{text}”', planDeleteConfirm:'Delete “{text}”?', planCountOne:'{count} plan', planCount:'{count} plans', planStorageError:'Could not read or save plans. Check your browser settings.',
      adImage:'Image shown for illustration', adExample:'Advertisement example', todayCompany:"Today's company", companySummary:'A space to introduce environmental initiatives.', learnMore:'Learn more',
      terms:'Terms', privacy:'Privacy policy', contact:'Contact', about:'About',
      addFavorite:'Add favorite', editFavorite:'Edit favorite', close:'Close', name:'Name', custom:'Custom display', customHint:'Optional; keeps the existing setting', autoIcon:'Automatically use site icon', save:'Save',
      settings:'Settings', darkMode:'Dark mode', language:'Language', changeBackground:'Change background', reset:'Reset saved data',
      impactHistory:'Impact history', impactCaption:'Tree-equivalent history will appear once actual data is connected.',
      homeLabel:'Kitaran home', openSettings:'Open settings', closeSettings:'Close settings', openImpact:'View impact history', impactSample:'Example monthly impact: 1.4 trees',
      searchPlaceholder:'Search or enter a URL', searchCompact:'Search / URL', searchLabel:'Search terms', searchEngine:'Search engine', search:'Search',
      weather:'Weather', weatherUnavailable:'Weather information could not be loaded', clear:'Clear', sunny:'Sunny', partlyCloudy:'Partly cloudy', cloudy:'Cloudy', fog:'Fog', drizzle:'Drizzle', rain:'Light rain', rainModerate:'Rain', heavyRain:'Heavy rain', snow:'Snow', showers:'Showers', heavyShowers:'Heavy showers', thunder:'Thunderstorm',
      sampleTodo1:'Check today’s plans', sampleTodo2:'Drink water', sampleTodo3:'Take five minutes to breathe', taskCheck:'Complete {name}', taskRemove:'Delete {name}', todoFinished:'✓ Task completed', todoReopened:'Task marked incomplete',
      linkEdit:'Edit {name}', linkRemove:'Delete {name}', linkEarlier:'Move {name} earlier', linkLater:'Move {name} later', linkDeleted:'Deleted {name}', linkMoved:'Favorites reordered', add:'Add',
      todoAdded:'Task added', memoRequired:'Write a note to save it', memoSaved:'Note saved to history', memoOpened:'Note opened',
      editLinksOn:'Choose an item to edit, delete, or add', editLinksOff:'Finished editing favorites', invalidUrl:'Enter an http or https URL.', linkSaved:'Favorite saved',
      showToday:'Showing today’s date', backgroundPending:'Background selection is coming soon', resetConfirm:'Reset saved tasks, notes, favorites, and calendar plans?',
      impactRemaining:'{minutes} minutes until the equivalent of one plastic bottle', remaining:'{minutes} min remaining', daySuffix:'{day}',
      homePageTitle:'Kitaran', companyPageTitle:'Today’s company — Kitaran example', homeBack:'Back to home', companyPhotoAlt:'Example café image', companyAbout:'About the company',
      companyDescription:'This is an example company profile. The full introduction will appear here once the content has been provided.',
      companyPendingNote:'The official site and purchase link have not been set.', companyGoNotice:'Opens the company’s official site or purchase page.', companyGo:'Official site or purchase page', companyPending:'Official site or purchase link coming soon'
    }
  };
  const t = (name, values = {}) => (words[language][name] ?? words.ja[name] ?? name)
    .replace(/\{(\w+)\}/g, (_, part) => String(values[part] ?? ''));
  const textNodes = [
    ['.native-engine .visually-hidden','searchEngine'], ['.native-search > button','search'], ['.native-sample','preview'],
    ['#links-title','favorites'], ['.launcher-help07','launcherHelp'], ['.rail-title10 strong','features'],
    ['#todo-title','todo'], ['#todo-count + span','complete'], ['label[for="todo-input"]','newTodo'], ['#memo-heading','notes'],
    ['.note-bottom07 > span','noteStored'], ['#memo-save-button > span:first-child','saveNote'], ['#history-empty','noNotes'],
    ['#calendar-heading','calendar'], ['#today-button','today'], ['.calendar-display07 > div > span','selected'], ['.terrain07 figcaption','terrain'],
    ['#calendar-plans-title19','plans'], ['label[for="calendar-plan-input19"]','shortPlan'], ['#calendar-plan-empty19','noPlans'], ['#calendar-plan-add19','add'],
    ['.advert-image07 > span','adImage'], ['.advert-copy07 .ad-label','adExample'], ['#company-title','todayCompany'],
    ['.advert-copy07 > p','companySummary'], ['#company-link > span:first-child','learnMore'],
    ['footer > div > a:nth-child(1)','terms'], ['footer > div > a:nth-child(2)','privacy'], ['footer > div > a:nth-child(3)','contact'], ['footer > div > a:nth-child(4)','about'],
    ['#link-dialog-title','addFavorite'], ['#link-form > label:nth-of-type(3) > span','customHint'], ['#link-form .link-submit','save'],
    ['#settings h2','settings'], ['#clear-data','reset'], ['#impact-modal-title','impactHistory'], ['.chart-caption','impactCaption'],
    ['.company-photo13 > span','adImage'], ['.company-badge13','adExample'], ['.company-kicker13','todayCompany'], ['.company-intro13 > p:last-child','companySummary'],
    ['#company-about13','companyAbout'], ['.company-detail13 > div > p:first-child','companyDescription'], ['#company-destination-pending13','companyPending']
  ];
  const attributes = [
    ['.native-stage','aria-label','homeLabel'], ['.native-brand','aria-label','homeLabel'], ['.native-impact','aria-label','impactSample'],
    ['#settings-button','aria-label','openSettings'], ['#impact-history-button','aria-label','openImpact'],
    ['#search-input','placeholder','searchPlaceholder'], ['#search-input','aria-label','searchLabel'], ['#volume','aria-label','volume'],
    ['.feature-deck10','aria-label','features'], ['#rail-prev10','aria-label','prev'], ['#rail-prev10','title','prev'],
    ['#rail-next10','aria-label','next'], ['#rail-next10','title','next'], ['#feature-track10','aria-label','featureList'],
    ['#feature-track10','aria-roledescription','carousel'], ['#todo-input','placeholder','addTodo'], ['#todo-form button','aria-label','addTodo'],
    ['#memo-title','placeholder','titlePlaceholder'], ['#memo-title','aria-label','noteTitle'], ['#memo','placeholder','notePlaceholder'], ['#memo','aria-label','noteBody'],
    ['#calendar-grid','aria-label','chooseDate'], ['#link-cancel','aria-label','close'], ['#link-icon','placeholder','autoIcon'],
    ['#calendar-prev19','aria-label','previousMonth'], ['#calendar-prev19','title','previousMonth'], ['#calendar-next19','aria-label','nextMonth'], ['#calendar-next19','title','nextMonth'], ['#calendar-plan-input19','placeholder','planPlaceholder'],
    ['#settings','aria-label','settings'], ['#close-settings','aria-label','closeSettings'], ['#language-select17','aria-label','language'],
    ['#impact-modal-close','aria-label','close'], ['.company-photo13 img','alt','companyPhotoAlt']
  ];
  function firstText(element, value, suffix = ' ') {
    if (!element) return;
    const node = [...element.childNodes].find(item => item.nodeType === Node.TEXT_NODE && item.nodeValue.trim());
    if (node) node.nodeValue = `${value}${suffix}`;
  }
  const compactSearch = window.matchMedia('(max-width: 370px)');
  function updateSearchPlaceholder() {
    const input = document.querySelector('#search-input');
    if (input) input.placeholder = t(language === 'en' && compactSearch.matches ? 'searchCompact' : 'searchPlaceholder');
  }
  function applyStatic() {
    document.documentElement.lang = language;
    textNodes.forEach(([selector, name]) => document.querySelectorAll(selector).forEach(node => { node.textContent = t(name); }));
    attributes.forEach(([selector, attribute, name]) => document.querySelectorAll(selector).forEach(node => node.setAttribute(attribute, t(name))));
    updateSearchPlaceholder();
    const title = document.querySelector('.native-title > span');
    if (title) title.replaceChildren(document.createTextNode(t('heroFirst')), document.createElement('br'), document.createTextNode(t('heroSecond')));
    const desktopScene = document.querySelector('.native-type > text > tspan:last-child'); if (desktopScene) desktopScene.textContent = t('scene');
    const mobileScene = document.querySelector('.native-english-mobile > span'); if (mobileScene) mobileScene.textContent = `01 / ${t('scene')}`;
    firstText(document.querySelector('#sound-button'), t('sound'), language === 'ja' ? '　' : ' ');
    const volumeLabel = document.querySelector('#volume')?.closest('label')?.querySelector('span'); if (volumeLabel) volumeLabel.textContent = t('volume');
    [['#dark-mode','darkMode'], ['#setting-sound','sound'], ['#language-select17','language'], ['#link-name','name'], ['#link-icon','custom']]
      .forEach(([selector,name]) => firstText(document.querySelector(selector)?.closest('label'), t(name)));
    firstText(document.querySelector('#change-background'), t('changeBackground'));
    firstText(document.querySelector('.company-back13'), t('homeBack'));
    firstText(document.querySelector('#company-destination13'), t('companyGo'));
    const destinationNote = document.querySelector('#company-destination-note13');
    if (destinationNote) destinationNote.textContent = t(document.querySelector('#company-destination-pending13')?.hidden ? 'companyGoNotice' : 'companyPendingNote');
    document.querySelectorAll('.weekdays span').forEach((node, i) => { node.textContent = (language === 'en' ? ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'] : ['月','火','水','木','金','土','日'])[i]; });
    document.querySelectorAll('.feature-slide10').forEach((slide, i) => { slide.dataset.featureName = t(['todo','notes','calendar'][i]); });
    const select = document.querySelector('#language-select17'); if (select) select.value = language;
    document.title = t(document.querySelector('.company-page13') ? 'companyPageTitle' : 'homePageTitle');
  }
  function setLanguage(next) {
    language = next === 'en' ? 'en' : 'ja';
    localStorage.setItem(key, language);
    applyStatic();
    document.dispatchEvent(new Event('kitaran-language-change'));
  }
  window.KitaranI18n17 = { t, setLanguage, language: () => language, locale: () => language === 'en' ? 'en-GB' : 'ja-JP' };
  applyStatic();
  compactSearch.addEventListener('change', updateSearchPlaceholder);
  document.querySelector('#language-select17')?.addEventListener('change', event => setLanguage(event.target.value));
})();
