/* Suprema Future X · versione compatta delle pagine dei Point, SOLO sul telefono (fino a 760 px) e SOLO su richiesta del visitatore.
   Di base si vede la pagina completa; «Versione compatta» accorcia, «Torna alla versione completa» ripristina.
   Nessun contenuto viene tolto: ogni sezione mostra titolo e pulsanti, il resto si apre con un tocco.
   L'apertura, la campagna in corso e i contatti restano sempre interi. La scelta è la stessa della landing (stesso telefono). */
(function () {
  var MQ = window.matchMedia('(max-width: 760px)'), KEY = 'sfx_vista';
  var css = document.createElement('style');
  css.textContent = '.mzH{display:none!important}' +
    '.mzT{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;margin:12px 0 4px;padding:12px 16px;border-radius:999px;' +
    'border:1px solid rgba(212,175,55,.65);background:rgba(255,255,255,.75);color:#0B192C;font:600 15px/1.2 Inter,system-ui,sans-serif;cursor:pointer}' +
    '.mzT[aria-expanded="true"]{background:rgba(212,175,55,.18)}';
  document.head.appendChild(css);
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  function scelta() { try { return localStorage.getItem(KEY) || ''; } catch (e) { return ''; } }
  function salva(v) { try { if (v) localStorage.setItem(KEY, v); else localStorage.removeItem(KEY); } catch (e) {} }
  var schede = [], sw = [];
  var TENERE = ['.cm-eye', 'h2', '.cm-h2', '.btns', '#cmpS'];
  var TESTI = { presidenza: 'Il messaggio della Presidenza', luxury: 'Scopri il Luxury Model', academy: 'Scopri i percorsi' };

  function scheda(S) {
    var tenere = [];
    TENERE.forEach(function (sel) { $$(sel, S).forEach(function (n) { tenere.push(n); }); });
    var chiusi = [];
    (function giro(el) {
      [].slice.call(el.children).forEach(function (c) {
        if (c.classList.contains('mzT')) return;
        if (tenere.some(function (t) { return t === c || t.contains(c); })) return;
        if (tenere.some(function (t) { return c.contains(t); })) giro(c); else chiusi.push(c);
      });
    })(S);
    if (!chiusi.length) return;
    var testo = TESTI[S.id] || 'Leggi tutto';
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'mzT'; b.setAttribute('aria-expanded', 'false'); b.textContent = testo + ' ▾';
    b.addEventListener('click', function () {
      var aperta = b.getAttribute('aria-expanded') === 'true';
      chiusi.forEach(function (c) { c.classList.toggle('mzH', aperta); });
      b.setAttribute('aria-expanded', aperta ? 'false' : 'true');
      b.textContent = aperta ? testo + ' ▾' : 'Chiudi ▴';
    });
    S.appendChild(b);
    chiusi.forEach(function (c) { c.classList.add('mzH'); });
    schede.push({ b: b, chiusi: chiusi });
  }
  function spegni() {
    schede.forEach(function (s) { s.chiusi.forEach(function (c) { c.classList.remove('mzH'); }); s.b.remove(); }); schede = [];
    sw.forEach(function (b) { b.remove(); }); sw = [];
  }
  function sezioni() { return $$('#app > section.cm-card').filter(function (S) { return S.id !== 'inizio' && S.id !== 'tx' && !S.hidden; }); }
  function aggiorna() {
    spegni();
    var app = document.getElementById('app'); if (!app || !MQ.matches) return;
    var compatta = scelta() === 'compatta';
    if (compatta) sezioni().forEach(scheda);
    var primo = app.querySelector('section.cm-card'), piede = document.getElementById('footer');
    [[primo, 'after'], [piede, 'before']].forEach(function (p) {
      if (!p[0]) return;
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'mzT'; b.style.cssText = 'max-width:340px;margin:14px auto;font-size:14px';
      b.textContent = compatta ? '🖥️ Torna alla versione completa' : '📱 Versione compatta per telefono (più corta)';
      b.addEventListener('click', function () { salva(compatta ? '' : 'compatta'); aggiorna(); if (primo) primo.scrollIntoView({ behavior: 'smooth' }); });
      if (p[1] === 'after') p[0].parentNode.insertBefore(b, p[0].nextSibling); else p[0].parentNode.insertBefore(b, p[0]);
      sw.push(b);
    });
  }
  /* la pagina del Point si disegna dopo il caricamento: aspetto che ci siano le sezioni */
  function quandoPronta() {
    var app = document.getElementById('app'); if (!app) return;
    if (app.querySelector('section.cm-card')) { setTimeout(aggiorna, 1200); return; }
    var mo = new MutationObserver(function () { if (app.querySelector('section.cm-card')) { mo.disconnect(); setTimeout(aggiorna, 1200); } });
    mo.observe(app, { childList: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', quandoPronta); else quandoPronta();
  (MQ.addEventListener ? MQ.addEventListener.bind(MQ, 'change') : MQ.addListener.bind(MQ))(aggiorna);
})();
