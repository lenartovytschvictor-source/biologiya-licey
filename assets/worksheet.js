// Рушій інтерактивного робочого аркуша. Опис аркуша — у window.WS на сторінці аркуша.
(function(){
  var WS = window.WS, root = document.getElementById('ws');
  var KEY = 'ws-draft-' + WS.id;
  function el(tag, attrs, html){ var e = document.createElement(tag); for (var k in (attrs||{})) e.setAttribute(k, attrs[k]); if (html != null) e.innerHTML = html; return e; }
  function esc(s){ return String(s).replace(/[&<>"]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }

  // --- хто виконує ---
  var who = el('div', { 'class': 'task' });
  who.innerHTML = '<div class="who"><label class="field">Прізвище, ім’я<input type="text" id="name" autocomplete="name" placeholder="Напр.: Коваленко Олена"></label>' +
    '<label class="field">Клас<input type="text" id="klas" placeholder="' + WS.cls + '-А"></label></div>';
  root.appendChild(who);

  var inputs = []; // {get:fn, set:fn, label}
  (WS.fixed || []).forEach(function(f){ inputs.push({ label: f.label, get: function(){ return f.value; }, set: function(){}, node: root }); });
  WS.tasks.forEach(function(t, ti){
    var box = el('section', { 'class': 'task' + (t.mil ? ' mil' : '') });
    box.appendChild(el('h2', null, 'Завдання ' + (ti + 1) + '. ' + esc(t.title)));
    box.appendChild(el('p', { 'class': 'pts' }, t.pts + ' ' + (t.pts > 4 ? 'балів' : t.pts === 1 ? 'бал' : 'бали') + (t.type === 'match' || t.type === 'tf' ? ' · перевіряється автоматично' : ' · перевіряє вчитель')));
    if (t.type === 'table') {
      var tb = '<table class="ttable"><tr>' + t.cols.map(function(c){ return '<th>' + esc(c) + '</th>'; }).join('') + '</tr>';
      t.rows.forEach(function(r, ri){
        tb += '<tr><th>' + esc(r) + '</th>';
        for (var ci = 1; ci < t.cols.length; ci++) tb += '<td><input type="text" data-t="' + ti + '" data-r="' + ri + '" data-c="' + ci + '" aria-label="' + esc(r + ' — ' + t.cols[ci]) + '"></td>';
        tb += '</tr>';
      });
      box.appendChild(el('div', null, tb + '</table>'));
      box.querySelectorAll('input').forEach(function(inp){
        inputs.push({ label: 'З' + (ti + 1) + ': ' + t.rows[+inp.dataset.r] + ' / ' + t.cols[+inp.dataset.c], get: function(){ return inp.value.trim(); }, set: function(v){ inp.value = v || ''; }, node: inp });
      });
    }
    if (t.type === 'match') {
      var letters = t.right.map(function(_, i){ return 'АБВГДЕЖ'[i]; });
      box.appendChild(el('ul', { 'class': 'opts' }, t.right.map(function(r, i){ return '<li><b>' + letters[i] + '</b> — ' + esc(r) + '</li>'; }).join('')));
      t.left.forEach(function(l, li){
        var row = el('div', { 'class': 'mrow' });
        row.appendChild(el('span', null, '<b>' + (li + 1) + '</b> — ' + esc(l)));
        var sel = el('select', { 'aria-label': 'Відповідь для ' + (li + 1) });
        sel.innerHTML = '<option value="">—</option>' + letters.map(function(L){ return '<option>' + L + '</option>'; }).join('');
        row.appendChild(sel); box.appendChild(row);
        inputs.push({ label: 'З' + (ti + 1) + ': ' + (li + 1), get: function(){ return sel.value; }, set: function(v){ sel.value = v || ''; }, node: sel, auto: { task: ti, ok: t.answer[li], w: t.pts / t.left.length } });
      });
    }
    if (t.type === 'tf') {
      t.items.forEach(function(s, si){
        var row = el('div', { 'class': 'tf' });
        row.appendChild(el('span', null, '<b>' + (si + 1) + '.</b> ' + esc(s)));
        var pair = el('div', { 'class': 'pair', role: 'group', 'aria-label': 'Твердження ' + (si + 1) });
        var val = '';
        var bp = el('button', { type: 'button', 'aria-pressed': 'false', 'aria-label': 'правильно' }, '+');
        var bm = el('button', { type: 'button', 'aria-pressed': 'false', 'aria-label': 'неправильно' }, '–');
        function setv(v){ val = v; bp.setAttribute('aria-pressed', String(v === '+')); bm.setAttribute('aria-pressed', String(v === '–')); }
        bp.onclick = function(){ setv('+'); save(); }; bm.onclick = function(){ setv('–'); save(); };
        pair.appendChild(bp); pair.appendChild(bm); row.appendChild(pair); box.appendChild(row);
        inputs.push({ label: 'З' + (ti + 1) + ': ' + (si + 1), get: function(){ return val; }, set: function(v){ setv(v || ''); }, node: pair, auto: { task: ti, ok: t.answer[si] ? '+' : '–', w: t.pts / t.items.length } });
      });
    }
    // картка з кількома полями: t.fields = ['Поле', …]; t.fixed = [{label, value}] — значення, що йдуть у таблицю без введення
    if (t.type === 'fields') {
      if (t.prompt) box.appendChild(el('p', null, esc(t.prompt)));
      var pre = t.key || ('З' + (ti + 1));
      (t.fixed || []).forEach(function(f){ inputs.push({ label: pre + ': ' + f.label, get: function(){ return f.value; }, set: function(){}, node: box }); });
      t.fields.forEach(function(f, fi){
        var ft = typeof f === 'string' ? f : f.t, fk = typeof f === 'string' ? f : (f.k || f.t);
        var lab = el('label', { 'class': 'field' }); lab.appendChild(el('span', null, esc(ft)));
        var tx = el('textarea', { rows: '2', 'class': 'short', placeholder: t.ph && t.ph[fi] ? t.ph[fi] : '' });
        lab.appendChild(tx); box.appendChild(lab);
        inputs.push({ label: pre + ': ' + fk, get: function(){ return tx.value.trim(); }, set: function(v){ tx.value = v || ''; }, node: tx });
      });
    }
    if (t.type === 'text') {
      if (t.prompt) box.appendChild(el('p', null, esc(t.prompt)));
      var ta = el('textarea', { 'aria-label': 'Відповідь на завдання ' + (ti + 1), placeholder: 'Ваша відповідь…' });
      box.appendChild(ta);
      inputs.push({ label: t.key || ('З' + (ti + 1)), get: function(){ return ta.value.trim(); }, set: function(v){ ta.value = v || ''; }, node: ta });
    }
    root.appendChild(box);
  });

  // --- надсилання ---
  var sub = el('div', { 'class': 'submit' });
  var btn = el('button', { 'class': 'big', type: 'button' }, 'Надіслати відповіді вчителю');
  var msg = el('div', { 'aria-live': 'polite' });
  sub.appendChild(btn); sub.appendChild(msg); root.appendChild(sub);
  var nameI = document.getElementById('name'), klasI = document.getElementById('klas');

  // стан режиму контролю: чи почато, скільки разів виходив, скільки мс був поза сторінкою
  var C = { on: false, started: false, done: false, exits: 0, away: 0, awayAt: 0, fs: 0 };
  function save(){ try { localStorage.setItem(KEY, JSON.stringify({ n: nameI.value, k: klasI.value, a: inputs.map(function(i){ return i.get(); }),
    c: C.started ? { s: 1, e: C.exits, w: C.away } : null })); } catch (e) {} }
  var draftC = null;
  try { var d = JSON.parse(localStorage.getItem(KEY) || 'null'); if (d) { nameI.value = d.n || ''; klasI.value = d.k || ''; d.a.forEach(function(v, i){ if (inputs[i]) inputs[i].set(v); }); draftC = d.c || null; } } catch (e) {}
  root.addEventListener('input', save); root.addEventListener('change', save);

  function show(cls, text){ msg.className = 'msg ' + cls; msg.innerHTML = text; }
  function fmt(x){ return (Math.round(x * 10) / 10).toString().replace('.', ','); }

  btn.addEventListener('click', function(){
    document.querySelectorAll('.missing').forEach(function(n){ n.classList.remove('missing'); });
    if (!nameI.value.trim() || !klasI.value.trim()) {
      (nameI.value.trim() ? klasI : nameI).classList.add('missing');
      show('bad', 'Вкажіть прізвище, ім’я і клас угорі аркуша.'); window.scrollTo({ top: 0, behavior: 'smooth' }); return;
    }
    var empty = inputs.filter(function(i){ return !i.get(); });
    if (empty.length && !btn.dataset.confirm) {
      empty.forEach(function(i){ i.node.classList.add('missing'); });
      btn.dataset.confirm = '1'; btn.textContent = 'Все одно надіслати';
      show('bad', 'Не заповнено полів: ' + empty.length + '. Перевірте позначені поля або натисніть кнопку ще раз, щоб надіслати як є.'); return;
    }
    var auto = 0, autoMax = 0;
    inputs.forEach(function(i){ if (i.auto) { autoMax += i.auto.w; if (i.get() === i.auto.ok) auto += i.auto.w; } });
    var manual = WS.tasks.reduce(function(s, t){ return s + (t.type === 'match' || t.type === 'tf' ? 0 : t.pts); }, 0);
    var payload = { sheet: WS.id, title: WS.title, klas: klasI.value.trim(), name: nameI.value.trim(),
      auto: Math.round(auto * 10) / 10, autoMax: autoMax, manualMax: manual,
      labels: inputs.map(function(i){ return i.label; }), answers: inputs.map(function(i){ return i.get(); }) };
    if (C.on) { payload.labels.push('Виходів зі сторінки', 'Поза сторінкою, с'); payload.answers.push(C.exits, Math.round(C.away / 1000)); payload.exits = C.exits; }
    var result = 'Автоматично перевірено: <b>' + fmt(auto) + ' з ' + fmt(autoMax) + '</b> балів. Решту (' + manual + ' б.) перевірить учитель.';
    if (!window.SHEET_URL) { show('info', result + '<br>Увага: учитель ще не підключив таблицю — покажіть цей екран учителю.'); return; }
    btn.disabled = true; btn.textContent = 'Надсилаю…';
    fetch(window.SHEET_URL, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(payload) })
      .then(function(){
        btn.textContent = 'Надіслано ✓'; C.done = true;
        if (C.on) { var xf = document.exitFullscreen || document.webkitExitFullscreen; if ((document.fullscreenElement || document.webkitFullscreenElement) && xf) try { xf.call(document); } catch (e) {} }
        show('ok', 'Відповіді надіслано вчителю. ' + result);
        try { localStorage.removeItem(KEY); } catch (e) {}
        root.querySelectorAll('input,textarea,select,.tf button').forEach(function(n){ n.disabled = true; });
      })
      .catch(function(){
        btn.disabled = false; btn.textContent = 'Спробувати ще раз';
        show('bad', 'Не вдалося надіслати — перевірте інтернет і спробуйте ще раз. Відповіді збережено на планшеті.');
      });
  });

  // ---------- режим контролю (тест): вмикається в адмінці галочкою або WS.control = true ----------
  function sendEvent(what, sec){
    if (!window.SHEET_URL) return;
    var body = JSON.stringify({ type: 'event', sheet: WS.id, title: WS.title, klas: klasI.value.trim(), name: nameI.value.trim(), event: what, seconds: sec == null ? '' : sec, exits: C.exits });
    try { if (navigator.sendBeacon && navigator.sendBeacon(window.SHEET_URL, new Blob([body], { type: 'text/plain;charset=utf-8' }))) return; } catch (e) {}
    try { fetch(window.SHEET_URL, { method: 'POST', mode: 'no-cors', keepalive: true, headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: body }); } catch (e) {}
  }
  var bar = el('div', { 'class': 'ctrlbar', role: 'status' }), barT = el('span'); bar.appendChild(barT);
  function paint(){
    bar.className = 'ctrlbar' + (C.exits ? ' warn' : '');
    barT.innerHTML = '<b>Режим контролю.</b> ' + (C.exits ? 'Ви виходили зі сторінки: <b>' + C.exits + '</b> раз(и). Учитель це бачить.' : 'Не виходьте зі сторінки до кінця роботи — кожен вихід бачить учитель.');
  }
  function fsOn(){ return !!(document.fullscreenElement || document.webkitFullscreenElement); }
  function goFs(){ var r = document.documentElement, f = r.requestFullscreen || r.webkitRequestFullscreen; if (f && !fsOn()) try { var x = f.call(r); if (x && x.catch) x.catch(function(){}); } catch (e) {} }
  function leave(why){
    if (!C.started || C.done || C.awayAt) return;
    C.awayAt = Date.now(); C.exits++; save(); paint(); sendEvent(why);
  }
  function back(){
    if (!C.awayAt || document.hidden || !document.hasFocus()) return;
    var ms = Date.now() - C.awayAt; C.awayAt = 0; C.away += ms; save(); paint(); sendEvent('повернувся на сторінку', Math.round(ms / 1000));
  }
  function startControl(resumed){
    C.started = true; root.classList.remove('gated'); paint(); save();
    if (draftC) { C.exits = draftC.e || 0; C.away = draftC.w || 0; paint(); }
    sendEvent(resumed ? 'знову відкрив аркуш (перезавантаження)' : 'почав роботу');
    document.addEventListener('visibilitychange', function(){ if (document.hidden) leave('вийшов зі сторінки (інша вкладка або програма)'); else back(); });
    window.addEventListener('blur', function(){ setTimeout(function(){ if (!document.hasFocus()) leave('перейшов в інше вікно'); }, 300); });
    window.addEventListener('focus', back);
    ['fullscreenchange', 'webkitfullscreenchange'].forEach(function(ev){ document.addEventListener(ev, function(){ if (!fsOn() && C.started && !C.done) { sendEvent('вийшов з повноекранного режиму'); fsBtn.hidden = false; } else fsBtn.hidden = true; }); });
    window.addEventListener('beforeunload', function(e){ if (C.started && !C.done) { e.preventDefault(); e.returnValue = ''; } });
    window.addEventListener('pagehide', function(){ if (C.started && !C.done) sendEvent('закрив або перезавантажив сторінку'); });
  }
  var fsBtn = el('button', { type: 'button', 'class': 'small', hidden: '' }, 'Повернути повний екран');
  fsBtn.onclick = function(){ goFs(); };
  function setupControl(){
    C.on = true;
    root.insertBefore(bar, root.firstChild); bar.appendChild(fsBtn); paint();
    if (draftC && draftC.s) { startControl(true); return; }
    root.classList.add('gated');
    barT.innerHTML = '<b>Режим контролю.</b> Під час роботи не виходьте з цієї сторінки: не перемикайте вкладки, не згортайте браузер, не відкривайте інші програми. Кожен вихід одразу бачить учитель. Впишіть прізвище, ім’я і клас та натисніть «Почати роботу».';
    var go = el('button', { 'class': 'big', type: 'button' }, 'Почати роботу');
    who.appendChild(go);
    go.onclick = function(){
      if (!nameI.value.trim() || !klasI.value.trim()) { (nameI.value.trim() ? klasI : nameI).classList.add('missing'); return; }
      nameI.classList.remove('missing'); klasI.classList.remove('missing');
      go.remove(); goFs(); startControl(false);
    };
  }
  if (WS.control === true) setupControl();
  else if (WS.control !== false) {
    var m = /\/uroky\/([^\/]+\/[^\/]+)\/[^\/]*$/.exec(location.pathname);
    if (m) fetch('../../../data/uroky.json', { cache: 'no-store' }).then(function(r){ return r.json(); }).then(function(all){
      var id = decodeURIComponent(m[1]); var l = all.filter(function(x){ return x.id === id; })[0];
      if (l && l.control) setupControl();
    }).catch(function(){});
  }
})();
