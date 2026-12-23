// Спільні функції сайту: завантаження даних, шапка з меню, розділи, пошук.
var APP = (function(){
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
  function enc(p){ return p.split('/').map(encodeURIComponent).join('/'); }
  function fileUrl(id, f){ return 'uroky/' + enc(id) + '/' + encodeURIComponent(f); }
  function matUrl(m, f){ return enc(m.base) + '/' + encodeURIComponent(f); }
  function getJson(u){ return fetch(u + '?v=' + Date.now()).then(function(r){ if (!r.ok) throw new Error(r.status); return r.json(); }); }
  function load(){ return getJson('data/uroky.json'); }
  function loadAll(){
    return Promise.all([load(), getJson('data/materialy.json').catch(function(){ return []; })])
      .then(function(r){ return { L: r[0], M: r[1] }; });
  }
  function param(n){ return new URLSearchParams(location.search).get(n); }
  function numBox(l, extra){
    var k = 'k' + l.cls;
    return l.num ? '<div class="num ' + k + ' ' + (extra||'') + '">' + esc(l.num) + '</div>' : '<div class="num empty ' + (extra||'') + '">урок</div>';
  }
  // Розділи сайту
  var SEC = [
    { id: 'prezentatsii', t: 'Презентації', d: 'Усі презентації уроків за класами', ic: '🖥️' },
    { id: 'interaktyv', t: 'Інтерактив', d: 'Робочі аркуші, тести, самоперевірка', ic: '🧩' },
    { id: 'praktykum', t: 'Практикум', d: 'Практичні й лабораторні роботи, військово-прикладні завдання', ic: '🔬' },
    { id: 'plany', t: 'Плани уроків', d: 'Конспекти уроків із робочими аркушами', ic: '📘' },
    { id: 'planuvannia', t: 'Планування', d: 'Календарно-тематичне планування та програми', ic: '🗓️' },
    { id: 'nmt', t: 'НМТ', d: 'Повторення та тренувальні тести до НМТ', ic: '🎯' }
  ];
  // Куди можна додати окремий матеріал з адмінки (viiskovyi показується в «Практикумі»)
  var MATSEC = [
    ['planuvannia', 'Планування'], ['nmt', 'НМТ'], ['plany', 'Плани уроків'], ['praktykum', 'Практикум'],
    ['viiskovyi', 'Військово-прикладний практикум'], ['interaktyv', 'Інтерактив'], ['prezentatsii', 'Презентації']
  ];
  function secName(id){ for (var i = 0; i < MATSEC.length; i++) if (MATSEC[i][0] === id) return MATSEC[i][1]; return id; }
  function bar(active){
    var here = active || (location.pathname.split('/').pop() === 'rozdil.html' ? param('r') : '');
    var links = '<a href="index.html"' + (here === 'home' ? ' aria-current="page"' : '') + '>Головна</a>' +
      SEC.map(function(s){ return '<a href="rozdil.html?r=' + s.id + '"' + (here === s.id ? ' aria-current="page"' : '') + '>' + s.t + '</a>'; }).join('') +
      '<a href="https://vlenartovych.blogspot.com/" target="_blank" rel="noopener">Блог учителя ↗</a>';
    document.body.insertAdjacentHTML('afterbegin',
      '<header class="bar"><div class="in"><a class="logo" href="index.html"><span class="lg">🧬</span>Біологія<span class="lg2">простір</span></a>' +
      '<span class="school">КЗ ЛОР «Львівський ліцей з посиленою військово-фізичною підготовкою імені Героїв Крут»</span></div>' +
      '<nav class="menu" aria-label="Розділи сайту"><div class="in">' + links + '</div></nav></header>');
  }
  function foot(){
    document.body.insertAdjacentHTML('beforeend', '<footer class="site"><div class="in"><span>Біологія · ліцей імені Героїв Крут</span>' +
      '<a href="https://vlenartovych.blogspot.com/" target="_blank" rel="noopener">Блог учителя</a><a href="admin.html">Вхід для вчителя</a></div></footer>');
  }
  function ext(f){ var m = /\.([^.]+)$/.exec(f || ''); return m ? m[1].toLowerCase() : ''; }
  function absUrl(rel){ return new URL(rel, location.href).href; }
  function officeView(rel){ return 'https://view.officeapps.live.com/op/view.aspx?src=' + encodeURIComponent(absUrl(rel)); }
  // Кнопки для файлу: перегляд / відкрити / завантажити
  function fileBtns(url, name, opts){
    opts = opts || {}; var e = ext(name), h = '';
    if (e === 'pdf') h += '<a class="btn main" href="' + url + '" target="_blank" rel="noopener">Відкрити PDF</a>';
    else if (e === 'html' || e === 'htm') h += '<a class="btn sheet" href="' + url + '">' + (opts.sheetLabel || 'Відкрити') + '</a>';
    else if (/^(docx?|pptx?|xlsx?|odt)$/.test(e)) h += '<a class="btn main" href="' + officeView(url) + '" target="_blank" rel="noopener">Переглянути</a>' +
      '<a class="btn" href="' + url + '" download>Завантажити .' + e + '</a>';
    else h += '<a class="btn" href="' + url + '" download>Завантажити' + (e ? ' .' + e : '') + '</a>';
    return h;
  }
  function plural(n, a, b, c){ var m10 = n % 10, m100 = n % 100; return n + ' ' + (m10 === 1 && m100 !== 11 ? a : (m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20)) ? b : c); }
  function isPract(l){ return /практичн|лабораторн/i.test(l.title); }
  function deckLinks(l){ return (l.links || []).filter(function(x){ return /презентац/i.test(x.label); }); }
  function clean(f){ return f.replace(/\.[^.]+$/, '').replace(/[_]+/g, ' '); }
  // Збирає всі матеріали розділу: з уроків + окремі файли розділу
  function collect(sec, D){
    var out = [], L = D.L, M = D.M;
    function lessonItem(l, extra){ return Object.assign({ cls: l.cls, title: l.title, num: l.num, lesson: l, href: 'urok.html?id=' + encodeURIComponent(l.id), sort: [l.cls, l.sort ? l.sort[0] : 0] }, extra || {}); }
    if (sec === 'prezentatsii') L.forEach(function(l){
      var b = '';
      l.pdf.forEach(function(f){ b += fileBtns(fileUrl(l.id, f), f); });
      l.pptx.forEach(function(f){ b += '<a class="btn" href="' + fileUrl(l.id, f) + '" download>PowerPoint</a>'; });
      if (!l.pdf.length) deckLinks(l).forEach(function(x){ b += '<a class="btn main" href="' + esc(x.url) + '" target="_blank" rel="noopener">Відкрити онлайн</a>'; });
      if (b) out.push(lessonItem(l, { btns: '<a class="btn" href="urok.html?id=' + encodeURIComponent(l.id) + '">Урок</a>' + b }));
    });
    if (sec === 'interaktyv') L.forEach(function(l){
      if (l.sheets.length) out.push(lessonItem(l, { btns: l.sheets.map(function(f, n){ return fileBtns(fileUrl(l.id, f), f, { sheetLabel: 'Робочий аркуш' + (l.sheets.length > 1 ? ' ' + (n + 1) : '') }); }).join(''),
        tag: l.control ? 'режим контролю' : '' }));
    });
    if (sec === 'praktykum') L.forEach(function(l){
      if (isPract(l)) out.push(lessonItem(l, { btns: '<a class="btn main" href="urok.html?id=' + encodeURIComponent(l.id) + '">Відкрити</a>' +
        l.sheets.map(function(f){ return fileBtns(fileUrl(l.id, f), f, { sheetLabel: 'Робочий аркуш' }); }).join('') }));
    });
    if (sec === 'plany') L.forEach(function(l){
      if (l.docs.length) out.push(lessonItem(l, { btns: l.docs.map(function(f){ return fileBtns(fileUrl(l.id, f), f); }).join('') }));
    });
    var secs = sec === 'praktykum' ? ['praktykum', 'viiskovyi'] : [sec];
    M.forEach(function(m){
      if (secs.indexOf(m.sec) < 0) return;
      out.push({ cls: m.cls, title: m.title, desc: m.desc, mat: m, group: m.sec === 'viiskovyi' ? 'Військово-прикладний практикум' : '',
        btns: m.files.map(function(f){ return fileBtns(matUrl(m, f), f, { sheetLabel: 'Відкрити аркуш' }); }).join(''), sort: [m.cls, m.sort || 0] });
    });
    return out;
  }
  // Пошук по всьому сайту
  function searchAll(D, q){
    q = q.trim().toLowerCase(); if (q.length < 2) return [];
    var r = [];
    D.L.forEach(function(l){ if ((l.title + ' ' + (l.part || '') + ' ' + l.hw).toLowerCase().indexOf(q) >= 0) r.push({ t: l.title, s: l.cls + ' клас · урок' + (l.num ? ' ' + l.num : ''), h: 'urok.html?id=' + encodeURIComponent(l.id) }); });
    D.M.forEach(function(m){ if ((m.title + ' ' + (m.desc || '')).toLowerCase().indexOf(q) >= 0) r.push({ t: m.title, s: (m.cls ? m.cls + ' клас · ' : '') + secName(m.sec), h: 'rozdil.html?r=' + (m.sec === 'viiskovyi' ? 'praktykum' : m.sec) + '#m-' + encodeURIComponent(m.id) }); });
    return r.slice(0, 30);
  }
  function parseDate(s){ var m = /(\d{1,2})\.(\d{1,2})\.(\d{4})/.exec(s || ''); return m ? new Date(+m[3], +m[2] - 1, +m[1]).getTime() : 0; }
  return { esc: esc, fileUrl: fileUrl, matUrl: matUrl, load: load, loadAll: loadAll, param: param, numBox: numBox, bar: bar, foot: foot,
    SEC: SEC, MATSEC: MATSEC, secName: secName, fileBtns: fileBtns, plural: plural, collect: collect, searchAll: searchAll,
    parseDate: parseDate, isPract: isPract, deckLinks: deckLinks, ext: ext, officeView: officeView, clean: clean };
})();
