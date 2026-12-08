/* ALDOAGRO — Aviso de cookies (Google Consent Mode v2). Solo cookies de análisis; no se usan cookies de publicidad. */
(function () {
  var KEY = 'aldoagro_cookies';

  function read() {
    try { return localStorage.getItem(KEY) || ''; } catch (e) { return ''; }
  }
  function save(v) {
    try { localStorage.setItem(KEY, v); } catch (e) {}
  }
  function apply(v) {
    window.dataLayer = window.dataLayer || [];
    function gtag() { window.dataLayer.push(arguments); }
    gtag('consent', 'update', { analytics_storage: v });
  }

  var css =
    '.ck-banner{position:fixed; left:14px; right:14px; bottom:14px; z-index:120; max-width:440px; background:#fff; color:#16261F; border:1px solid #DCEAE3; border-radius:16px; padding:16px 18px; box-shadow:0 16px 36px rgba(17,38,31,.28); font-family:Inter,system-ui,-apple-system,Segoe UI,Roboto,sans-serif; font-size:14px; line-height:1.45;}' +
    '.ck-banner strong{display:block; font-size:15px; margin-bottom:4px;}' +
    '.ck-banner p{margin:0 0 12px; color:#5B6B64;}' +
    '.ck-row{display:flex; gap:10px; flex-wrap:wrap;}' +
    '.ck-btn{flex:1 1 120px; border-radius:999px; padding:10px 16px; font:inherit; font-weight:600; cursor:pointer; border:1px solid #178055; min-height:44px;}' +
    '.ck-ok{background:#178055; color:#fff;}' +
    '.ck-ok:hover{background:#115C3C;}' +
    '.ck-no{background:#fff; color:#178055;}' +
    '.ck-no:hover{background:#EAF7F0;}' +
    '.ck-link{background:none; border:0; padding:0; margin:0; font:inherit; color:inherit; text-decoration:underline; cursor:pointer; opacity:.85;}' +
    '.ck-link:hover{opacity:1;}';

  function injectStyles() {
    var st = document.createElement('style');
    st.textContent = css;
    document.head.appendChild(st);
  }

  function closeBanner() {
    var b = document.getElementById('ckBanner');
    if (b) b.remove();
  }

  function choose(v) {
    save(v);
    apply(v);
    closeBanner();
  }

  function showBanner() {
    if (document.getElementById('ckBanner')) return;
    var b = document.createElement('div');
    b.id = 'ckBanner';
    b.className = 'ck-banner';
    b.setAttribute('role', 'dialog');
    b.setAttribute('aria-label', 'Aviso de cookies');
    b.innerHTML =
      '<strong>Cookies de análisis</strong>' +
      '<p>Usamos cookies de análisis (Google Analytics) para saber cómo se usa el sitio y mejorarlo. No usamos cookies de publicidad. Puedes aceptar o rechazar, y cambiarlo cuando quieras. <a href="privacidad.html" style="color:#115C3C; font-weight:600; text-decoration:underline;">Política de privacidad</a></p>' +
      '<div class="ck-row">' +
      '<button type="button" class="ck-btn ck-no" id="ckNo">Rechazar</button>' +
      '<button type="button" class="ck-btn ck-ok" id="ckOk">Aceptar</button>' +
      '</div>';
    document.body.appendChild(b);
    document.getElementById('ckOk').addEventListener('click', function () { choose('granted'); });
    document.getElementById('ckNo').addEventListener('click', function () { choose('denied'); });
  }

  function addFooterLink() {
    var bottom = document.querySelector('.footer-bottom');
    if (!bottom || document.getElementById('ckPrefs')) return;
    var p = document.createElement('p');
    p.style.marginTop = '6px';
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'ckPrefs';
    btn.className = 'ck-link';
    btn.textContent = 'Preferencias de cookies';
    btn.addEventListener('click', showBanner);
    p.appendChild(btn);
    var sep = document.createTextNode(' · ');
    var pl = document.createElement('a');
    pl.href = 'privacidad.html';
    pl.className = 'ck-link';
    pl.textContent = 'Política de privacidad';
    p.appendChild(sep);
    p.appendChild(pl);
    bottom.appendChild(p);
  }

  function init() {
    injectStyles();
    addFooterLink();
    if (!read()) showBanner();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
