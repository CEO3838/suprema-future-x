/* Suprema Future X · barra di navigazione comune (Indietro, Avanti, Torna, Esci).
   Si aggiunge a qualsiasi pagina con <script src="/js/sfx-nav.js" defer></script>.
   Torna al Point da cui si è arrivati (?da=id, oppure la pagina precedente /point/...), altrimenti alla landing. */
(function(){
  if (window.__sfxNav) return; window.__sfxNav = 1;
  var q = new URLSearchParams(location.search), da = (q.get('da') || '').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 40);
  try {
    if (!da && document.referrer) { var r = new URL(document.referrer); if (r.origin === location.origin) { var m = r.pathname.match(/^\/point\/([a-z0-9-]+)/) || (r.pathname.indexOf('/point') === 0 && [0, (new URLSearchParams(r.search).get('n') || '')]); if (m && m[1]) da = String(m[1]).toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 40); } }
    if (da) sessionStorage.setItem('sfx_da', da); else da = sessionStorage.getItem('sfx_da') || '';
  } catch (_) {}
  var casa = da ? '/point/' + da : '/', etich = da ? '🏠 Torna al Point' : '🏠 Torna alla home';
  var css = '.sfxnav{position:sticky;top:0;z-index:9990;display:flex;flex-wrap:wrap;gap:6px;padding:8px 10px;background:rgba(11,25,44,.96);border-bottom:1px solid #D4AF37}' +
    '.sfxnav button{flex:1 1 auto;min-width:0;padding:9px 10px;border-radius:12px;border:1px solid #D4AF37;background:#fff;color:#0B192C;font:700 13.5px Inter,system-ui,sans-serif;cursor:pointer}' +
    '.sfxnav .h{background:#D4AF37}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  var bar = document.createElement('nav'); bar.className = 'sfxnav'; bar.setAttribute('aria-label', 'Navigazione');
  bar.innerHTML = '<button type="button" data-n="b">← Indietro</button><button type="button" data-n="f">Avanti →</button><button type="button" class="h" data-n="h">' + etich + '</button><button type="button" data-n="x">✕ Esci</button>';
  bar.onclick = function (ev) {
    var b = ev.target.closest('button'); if (!b) return; var n = b.dataset.n;
    if (n === 'b') { if (history.length > 1) history.back(); else location.href = casa; }
    else if (n === 'f') history.forward();
    else if (n === 'h') location.href = casa;
    else if (n === 'x') { if (window.parent !== window) { try { window.parent.postMessage({ tipo: 'chiudi_xdisk' }, location.origin); } catch (_) {} } else if (window.opener) { window.close(); setTimeout(function () { location.href = casa; }, 300); } else location.href = casa; }
  };
  function metti() { document.body.insertBefore(bar, document.body.firstChild); }
  if (document.body) metti(); else document.addEventListener('DOMContentLoaded', metti);
})();
