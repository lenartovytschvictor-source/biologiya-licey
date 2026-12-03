// Спільні функції сайту: завантаження списку уроків і шапка.
var APP = (function(){
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
  function fileUrl(id, f){ return 'uroky/' + id.split('/').map(encodeURIComponent).join('/') + '/' + encodeURIComponent(f); }
  function load(){ return fetch('data/uroky.json?v=' + Date.now()).then(function(r){ return r.json(); }); }
  function param(n){ return new URLSearchParams(location.search).get(n); }
  function numBox(l, extra){
    var k = 'k' + l.cls;
    return l.num ? '<div class="num ' + k + ' ' + (extra||'') + '">' + esc(l.num) + '</div>' : '<div class="num empty ' + (extra||'') + '">урок</div>';
  }
  function bar(){
    document.body.insertAdjacentHTML('afterbegin', '<div class="bar"><div class="in"><a href="index.html">Біологія</a><span class="school">КЗ ЛОР «Львівський ліцей з посиленою військово-фізичною підготовкою імені Героїв Крут»</span></div></div>');
  }
  return { esc: esc, fileUrl: fileUrl, load: load, param: param, numBox: numBox, bar: bar };
})();
