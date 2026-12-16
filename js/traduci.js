/* Suprema Traduttore comune: porta su ogni pagina la lingua scelta sulla landing o nel Point.
   - pagine senza traduttore: carica Google Traduttore e mostra un piccolo selettore 🌐
   - moduli Tally: li apre nella stessa lingua (?_lang=xx, funziona quando il modulo ha le traduzioni Tally)
   - video: i sottotitoli italiani diventano testo sulla pagina, così vengono tradotti nella lingua scelta */
(function () {
  var LINGUE = [['it','🇮🇹','Italiano'],['en','🇬🇧','English (inglese)'],['fr','🇫🇷','Français (francese)'],['de','🇩🇪','Deutsch (tedesco)'],['es','🇪🇸','Español (spagnolo)'],['pt','🇵🇹','Português (portoghese)'],['sq','🇦🇱','Shqip (albanese)'],['sk','🇸🇰','Slovenčina (slovacco)'],['ro','🇷🇴','Română (rumeno)'],['hu','🇭🇺','Magyar (ungherese)'],['pl','🇵🇱','Polski (polacco)'],['cs','🇨🇿','Čeština (ceco)'],['sl','🇸🇮','Slovenščina (sloveno)'],['bg','🇧🇬','Български (bulgaro)'],['el','🇬🇷','Ελληνικά (greco)'],['uk','🇺🇦','Українська (ucraino)'],['sv','🇸🇪','Svenska (svedese)'],['da','🇩🇰','Dansk (danese)'],['ar','🇸🇦','العربية (arabo)'],['mt','🇲🇹','Malti (maltese)']];
  var CODICI = LINGUE.map(function (l) { return l[0]; });
  var TALLY = { 'mt': '' }; /* Tally non ha il maltese: resta in italiano */

  function lingua() {
    var m = document.cookie.match(/googtrans=\/it\/([a-z]{2})/);
    if (m && CODICI.indexOf(m[1]) > 0) return m[1];
    return 'it';
  }
  function scegli(l) {
    try { localStorage.setItem('sfxLang', l); } catch (_) {}
    var h = location.hostname, root = h.replace(/^www\./, ''), old = '; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
    ['', '; domain=' + h, '; domain=.' + root, '; domain=' + root].forEach(function (dm) { document.cookie = 'googtrans=x' + old + dm; });
    if (l !== 'it') { document.cookie = 'googtrans=/it/' + l + '; path=/'; if (root.indexOf('.') > 0) document.cookie = 'googtrans=/it/' + l + '; path=/; domain=.' + root; }
    location.reload();
  }
  window.SFX_LINGUA = lingua;

  var L = lingua();
  /* lingua ricordata ma cookie perso (browser riaperto): la rimette una volta sola */
  if (L === 'it') {
    var ls = null; try { ls = localStorage.getItem('sfxLang'); } catch (_) {}
    var gia = null; try { gia = sessionStorage.getItem('sfxLangFix'); } catch (_) {}
    if (ls && ls !== 'it' && CODICI.indexOf(ls) > 0 && !gia) { try { sessionStorage.setItem('sfxLangFix', '1'); } catch (_) {} scegli(ls); return; }
  }

  /* ---------- Google Traduttore sulle pagine che non lo hanno già ---------- */
  var haGia = !!window.gtInit || !!document.getElementById('langSel') || !!document.querySelector('select.lang');
  if (!haGia) {
    var st = document.createElement('style');
    st.textContent = '#gtEl,.goog-te-banner-frame,.skiptranslate>iframe,#goog-gt-tt,.goog-te-balloon-frame{display:none!important}body{top:0!important}' +
      '.sfx-lang{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));z-index:9998;font:600 13px/1 system-ui,-apple-system,sans-serif;padding:8px 10px;border-radius:999px;border:1.5px solid #D4AF37;background:#FFFDF6;color:#0B192C;box-shadow:0 6px 18px rgba(0,0,0,.18);cursor:pointer;max-width:170px}' +
      '@media print{.sfx-lang{display:none}}';
    document.head.appendChild(st);
    var avvia = function () {
      var g = document.createElement('div'); g.id = 'gtEl'; document.body.appendChild(g);
      var sel = document.createElement('select');
      sel.className = 'sfx-lang notranslate'; sel.setAttribute('translate', 'no'); sel.setAttribute('aria-label', 'Suprema Traduttore');
      sel.innerHTML = LINGUE.map(function (l) { return '<option value="' + l[0] + '">' + l[1] + ' ' + l[2] + '</option>'; }).join('');
      sel.value = L;
      sel.addEventListener('change', function () { scegli(sel.value); });
      document.body.appendChild(sel);
      if (L !== 'it') {
        window.gtInit = function () { try { new google.translate.TranslateElement({ pageLanguage: 'it', includedLanguages: CODICI.join(','), autoDisplay: false }, 'gtEl'); } catch (_) {} };
        var sc = document.createElement('script'); sc.src = 'https://translate.google.com/translate_a/element.js?cb=gtInit'; sc.async = true; document.head.appendChild(sc);
      }
    };
    if (document.body) avvia(); else document.addEventListener('DOMContentLoaded', avvia);
  }

  if (L === 'it') return;

  /* ---------- Moduli Tally nella lingua scelta ---------- */
  var tl = TALLY.hasOwnProperty(L) ? TALLY[L] : L;
  function tallyUrl(u) {
    if (!tl || !/^https:\/\/tally\.so\/(r|embed)\//.test(u) || /[?&]_lang=/.test(u)) return u;
    return u + (u.indexOf('?') >= 0 ? '&' : '?') + '_lang=' + tl;
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href*="tally.so/"]');
    if (a) a.href = tallyUrl(a.href);
  }, true);
  function iframes() { document.querySelectorAll('iframe[src*="tally.so/"]').forEach(function (f) { var n = tallyUrl(f.src); if (n !== f.src) f.src = n; }); }

  /* ---------- Sottotitoli dei video tradotti ---------- */
  function sottotitoli(v) {
    if (v.dataset.sfxCc) return;
    var t = null;
    for (var i = 0; i < v.textTracks.length; i++) if (v.textTracks[i].language === 'it') t = v.textTracks[i];
    if (!t) return;
    v.dataset.sfxCc = '1';
    t.mode = 'hidden';
    var box = v.parentNode;
    if (getComputedStyle(box).position === 'static') box.style.position = 'relative';
    var cc = document.createElement('div');
    cc.className = 'sfx-cc';
    cc.style.cssText = 'position:absolute;left:6%;right:6%;bottom:14%;text-align:center;pointer-events:none;z-index:3;font:600 clamp(13px,2.2vw,18px)/1.35 system-ui,-apple-system,sans-serif;color:#fff;text-shadow:0 1px 3px #000,0 0 8px rgba(0,0,0,.8)';
    box.appendChild(cc);
    /* tutte le frasi sono già nella pagina (nascoste), così il traduttore le traduce subito; si mostra solo quella in corso */
    var righe = [];
    function prepara() {
      if (righe.length || !t.cues || !t.cues.length) return;
      /* i pezzi di sottotitolo vengono uniti in frasi intere: la traduzione esce più corretta */
      var g = null;
      for (var j = 0; j < t.cues.length; j++) {
        var q = t.cues[j], tx = q.text.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
        if (!g) { g = { da: q.startTime, a: q.endTime, testo: [] }; righe.push(g); }
        g.testo.push(tx); g.a = q.endTime;
        if (/[.!?…]["»”]?$/.test(tx) || g.testo.length >= 4) g = null;
      }
      righe.forEach(function (r) {
        var span = document.createElement('span');
        span.style.cssText = 'display:none;background:rgba(0,0,0,.55);padding:2px 8px;border-radius:6px;box-decoration-break:clone;-webkit-box-decoration-break:clone';
        span.textContent = r.testo.join(' ');
        cc.appendChild(span); r.el = span;
      });
    }
    function scrivi() {
      prepara();
      var ora = v.currentTime;
      righe.forEach(function (r) { r.el.style.display = (ora >= r.da - 0.05 && ora <= r.a + 0.05) ? 'inline' : 'none'; });
    }
    v.addEventListener('timeupdate', scrivi);
    t.addEventListener('cuechange', scrivi);
    var trk = v.querySelector('track[srclang="it"]'); if (trk) trk.addEventListener('load', prepara);
    setTimeout(prepara, 300); setTimeout(prepara, 1500);
  }
  function video() { document.querySelectorAll('video').forEach(function (v) { if (v.querySelector('track[srclang="it"]')) sottotitoli(v); }); }

  function giro() { iframes(); video(); }
  var parti = function () {
    giro();
    var timer = null;
    new MutationObserver(function () { clearTimeout(timer); timer = setTimeout(giro, 400); }).observe(document.body, { childList: true, subtree: true });
  };
  if (document.body) parti(); else document.addEventListener('DOMContentLoaded', parti);
})();
