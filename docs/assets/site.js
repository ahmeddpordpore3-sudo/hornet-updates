/* Hornet IPTV website: language button, download details, screenshots, contact links. */
(function () {
  'use strict';
  var doc = document;
  var $ = function (s, r) { return (r || doc).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); };
  var ENV = window.HORNET_ENV || {};
  var CFG = window.HORNET_SITE || {};
  var lang = function () { return doc.documentElement.getAttribute('lang') === 'ar' ? 'ar' : 'en'; };

  // ───── language button ─────
  var btn = $('#langBtn');
  if (btn) btn.addEventListener('click', function () { window.__setLang(lang() === 'ar' ? 'en' : 'ar'); refreshLinks(); });

  // ───── contact links (WhatsApp / e-mail), driven by config.js ─────
  var waText = {
    ar: 'السلام عليكم، أرغب بالاشتراك في Hornet IPTV Premium.',
    en: "Hello, I'd like to subscribe to Hornet IPTV Premium."
  };
  function digits(s) { return String(s || '').replace(/\D+/g, ''); }
  function refreshLinks() {
    var num = digits(CFG.whatsapp);
    $$('[data-wa]').forEach(function (a) {
      if (!num) { a.hidden = true; return; }
      a.hidden = false;
      a.href = 'https://wa.me/' + num + '?text=' + encodeURIComponent(waText[lang()]);
      a.rel = 'noopener';
    });
    $$('[data-wa-text]').forEach(function (n) { n.textContent = CFG.whatsappDisplay || ('+' + num); n.hidden = !num; });
    var mail = String(CFG.email || '').trim();
    $$('[data-mail]').forEach(function (a) {
      if (!mail) { a.hidden = true; return; }
      a.hidden = false; a.href = 'mailto:' + mail; a.textContent = mail;
    });
    $$('[data-dev]').forEach(function (n) { n.textContent = CFG.developer || 'Hornet IPTV'; });
    $$('[data-contact-wrap]').forEach(function (n) { n.hidden = !num && !mail; });
  }
  refreshLinks();

  // ───── plans ─────
  var plansBox = $('#plans');
  if (plansBox) {
    var plans = Array.isArray(CFG.plans) ? CFG.plans : [];
    var ask = $('#priceAsk');
    if (plans.length) {
      if (ask) ask.hidden = true;
      plans.forEach(function (p) {
        var row = doc.createElement('div'); row.className = 'plan';
        var left = doc.createElement('div');
        var name = (p.name && (p.name.ar || p.name.en)) ? p.name : { ar: String(p.name || ''), en: String(p.name || '') };
        ['ar', 'en'].forEach(function (l) {
          var b = doc.createElement('b'); b.className = l; b.lang = l; b.textContent = name[l] || name.en || name.ar || '';
          left.appendChild(b);
        });
        var note = p.note || {};
        ['ar', 'en'].forEach(function (l) {
          if (!note[l]) return;
          var s = doc.createElement('small'); s.className = l; s.lang = l; s.textContent = note[l]; left.appendChild(s);
        });
        var price = doc.createElement('span'); price.className = 'price'; price.textContent = String(p.price || '');
        row.appendChild(left); row.appendChild(price); plansBox.appendChild(row);
      });
    } else { plansBox.hidden = true; }
  }

  // ───── download details from the signed update file (version, size, date, SHA-256) ─────
  var OWNER_PREFIX = 'https://github.com/';
  function fmtSize(n) { return n >= 1048576 ? (n / 1048576).toFixed(0) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB'; }
  function setAll(sel, text) { $$(sel).forEach(function (n) { n.textContent = text; }); }
  if (ENV.update) {
    fetch(ENV.update + '?t=' + Date.now(), { cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new Error('http'); return r.json(); })
      .then(function (m) {
        var bytes = Uint8Array.from(atob(m.payload), function (c) { return c.charCodeAt(0); });
        var info = JSON.parse(new TextDecoder('utf-8').decode(bytes));
        if (!/^\d+\.\d+\.\d+$/.test(info.version || '')) return;
        setAll('[data-dl-version]', info.version);
        if (info.size) setAll('[data-dl-size]', fmtSize(info.size));
        if (info.released) setAll('[data-dl-date]', info.released);
        if (/^[0-9a-f]{64}$/i.test(info.sha256 || '')) {
          setAll('[data-dl-sha]', info.sha256.toLowerCase());
          $$('[data-sha-wrap]').forEach(function (n) { n.hidden = false; });
        }
        // the exact file the SHA-256 belongs to (only if it really is a GitHub download link)
        if (typeof info.url === 'string' && info.url.indexOf(OWNER_PREFIX) === 0) {
          $$('a[data-dl]').forEach(function (a) { a.href = info.url; });
        }
        $$('[data-dl-meta]').forEach(function (n) { n.hidden = false; });
      })
      .catch(function () { /* the plain download link keeps working */ });
  }
  if (ENV.download) $$('a[data-dl]').forEach(function (a) { if (!a.getAttribute('href') || a.getAttribute('href') === '#') a.href = ENV.download; });

  // ───── copy SHA-256 ─────
  var copy = $('#copySha');
  if (copy) copy.addEventListener('click', function () {
    var sha = ($('[data-dl-sha]') || {}).textContent || '';
    if (!sha) return;
    var done = function () { toast(lang() === 'ar' ? 'تم النسخ' : 'Copied'); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(sha).then(done, function () {});
  });
  function toast(msg) {
    var t = doc.createElement('div'); t.className = 'toast'; t.textContent = msg; doc.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 1600);
  }

  // ───── screenshots (only shown when you put pictures in the screenshots folder) ─────
  fetch('screenshots/list.json?t=' + Date.now(), { cache: 'no-store' })
    .then(function (r) { if (!r.ok) throw new Error('none'); return r.json(); })
    .then(function (j) {
      var imgs = (j && Array.isArray(j.images)) ? j.images.filter(function (n) { return /^[A-Za-z0-9._-]+\.(png|jpe?g|webp)$/i.test(n); }) : [];
      if (!imgs.length) return;
      var box = $('#shotsGrid'), sec = $('#screens');
      if (box && sec) {
        imgs.forEach(function (n, i) {
          var a = doc.createElement('a'); a.href = 'screenshots/' + n; a.target = '_blank'; a.rel = 'noopener';
          var im = doc.createElement('img'); im.src = 'screenshots/' + n; im.loading = 'lazy'; im.alt = 'Hornet IPTV screenshot ' + (i + 1);
          a.appendChild(im); box.appendChild(a);
        });
        sec.hidden = false;
        $$('[data-nav-screens]').forEach(function (x) { x.hidden = false; });
      }
      var hero = $('#heroVisual');
      if (hero) {
        var f = doc.createElement('div'); f.className = 'shot-frame';
        var im2 = doc.createElement('img'); im2.src = 'screenshots/' + imgs[0]; im2.alt = 'Hornet IPTV screenshot';
        f.appendChild(im2); hero.textContent = ''; hero.appendChild(f);
      }
    })
    .catch(function () { /* no screenshots yet: the logo stays */ });
})();
