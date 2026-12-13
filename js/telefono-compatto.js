/* Suprema Future X · versione compatta della landing SOLO sul telefono (schermi fino a 760 px).
   Sul computer e sul tablet non cambia nulla. Nessun contenuto viene eliminato:
   le parti lunghe si chiudono in schede che si aprono con un tocco, le parti vuote restano nascoste. */
(function () {
  var MQ = window.matchMedia('(max-width: 760px)');
  var css = document.createElement('style');
  css.textContent =
    '.mzH{display:none!important}' +
    '.mzT{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;margin:12px 0 4px;padding:12px 16px;border-radius:999px;' +
    'border:1px solid rgba(212,175,55,.65);background:rgba(255,255,255,.75);color:#0B192C;font:600 15px/1.2 Inter,system-ui,sans-serif;cursor:pointer}' +
    '.mzT[aria-expanded="true"]{background:rgba(212,175,55,.18)}' +
    '@media (max-width:760px){body.mzOn section{padding-top:28px!important;padding-bottom:28px!important}}';
  document.head.appendChild(css);

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var nascosti = [], schede = [];

  function nascondi(el) { if (el && nascosti.indexOf(el) < 0) { el.classList.add('mzH'); nascosti.push(el); } }

  /* Scheda: mostra solo "visibili", chiude il resto dietro un pulsante */
  function scheda(sezId, visibili, testo) {
    var S = document.getElementById(sezId); if (!S) return;
    var tenere = [];
    visibili.forEach(function (sel) { $$(sel, S).forEach(function (n) { tenere.push(n); }); });
    var chiusi = [];
    (function giro(el) {
      [].slice.call(el.children).forEach(function (c) {
        if (c.classList.contains('mzT')) return;
        var dentro = tenere.some(function (t) { return c === t || c.contains(t); });
        var e_tenuto = tenere.some(function (t) { return t === c || t.contains(c); });
        if (e_tenuto) return;
        if (dentro) giro(c); else chiusi.push(c);
      });
    })(S);
    if (!chiusi.length) return;
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'mzT'; b.setAttribute('aria-expanded', 'false');
    b.textContent = (testo || 'Leggi tutto') + ' ▾';
    b.addEventListener('click', function () {
      var aperta = b.getAttribute('aria-expanded') === 'true';
      chiusi.forEach(function (c) { c.classList.toggle('mzH', aperta); });
      b.setAttribute('aria-expanded', aperta ? 'false' : 'true');
      b.textContent = aperta ? (testo || 'Leggi tutto') + ' ▾' : 'Chiudi ▴';
    });
    S.appendChild(b);
    chiusi.forEach(function (c) { c.classList.add('mzH'); });
    schede.push({ b: b, chiusi: chiusi });
  }

  function vuota(sez, prova) {
    var S = document.getElementById(sez); if (!S) return;
    var controlla = function () { if (!MQ.matches) return; S.classList.toggle('mzH', !!prova(S)); };
    controlla();
    new MutationObserver(controlla).observe(S, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['hidden', 'href'] });
  }

  function accendi() {
    document.body.classList.add('mzOn');
    /* 1. Apertura: video del CEO, promessa e pulsanti subito; il QR da inquadrare non serve sul telefono */
    nascondi($('#SEC-00 .hb-right .hb-qr'));
    nascondi($('#SEC-00 .hb-quote'));
    nascondi($('#SEC-00 .hb-courses'));
    /* 2. Sezioni lunghe chiuse in schede */
    scheda('SEC-01', ['.sec-id', 'h2.s1-claim', '.s1g-video'], 'Leggi la storia');
    scheda('SEC-02', ['.sec-id', 'h2.s1-claim', '.s1g-video'], 'Il Founder e Alison');
    scheda('SEC-03', ['.sec-id', 'h2.s1-claim', '#s3Chat'], 'Guarda il video di Alison');
    scheda('SEC-06', ['.sec-id', 'h2.s1-claim', '.s6-card', '.s6-cta'], 'Come funziona la Gold Card');
    scheda('SEC-07', ['.sec-id', 'h2.s1-claim', '.s7-lead', '.s6-cta'], 'Locandina e video');
    scheda('SEC-TEST', ['.sec-id', 'h2.s1-claim', '#txList'], 'Lascia la tua testimonianza');
    nascondi($('#SEC-05 .s5-video'));
    nascondi($('#SEC-11 .nl-video'));
    nascondi($('#SEC-11 .nl-video') && $('#SEC-11 .nl-video').parentNode);
    /* 3. Footer più corto: video, logo grande e QR non servono sul telefono */
    nascondi($('#SEC-13 .ft-media'));
    nascondi($('#SEC-13 .ft-qr'));
    /* 4. Parti vuote o "in arrivo" nascoste finché non hanno contenuto */
    $$('#SEC-08 .s8-tile').forEach(function (n) { if (/link in arrivo/i.test(n.textContent)) nascondi(n); });
    vuota('SEC-PROMO', function (S) { return /arriva a breve/i.test(S.textContent); });
    vuota('SEC-MAT', function (S) { var l = $('#mtList', S); return !l || !l.children.length; });
    var tx = $('#txSum');
    if (tx && /tra i primi/i.test(tx.textContent)) nascondi(tx);
  }

  function spegni() {
    document.body.classList.remove('mzOn');
    nascosti.forEach(function (el) { el.classList.remove('mzH'); }); nascosti = [];
    schede.forEach(function (s) { s.chiusi.forEach(function (c) { c.classList.remove('mzH'); }); s.b.remove(); }); schede = [];
    $$('.mzH').forEach(function (el) { el.classList.remove('mzH'); });
  }

  function via() { if (MQ.matches) accendi(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', via); else via();
  (MQ.addEventListener ? MQ.addEventListener.bind(MQ, 'change') : MQ.addListener.bind(MQ))(function () { if (MQ.matches) { spegni(); accendi(); } else spegni(); });
})();
