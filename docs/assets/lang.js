/* Chooses the language before the page is drawn: saved choice > browser language (Arabic if the browser is Arabic, otherwise English). */
(function () {
  var lang = 'en';
  try {
    var saved = localStorage.getItem('hornet-lang');
    if (saved === 'ar' || saved === 'en') lang = saved;
    else {
      var langs = (navigator.languages && navigator.languages.length) ? navigator.languages : [navigator.language || 'en'];
      lang = /^ar/i.test(langs[0] || '') ? 'ar' : 'en';
    }
  } catch (e) {
    lang = /^ar/i.test(navigator.language || '') ? 'ar' : 'en';
  }
  var root = document.documentElement;
  root.setAttribute('lang', lang);
  root.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
  window.__setLang = function (l) {
    if (l !== 'ar' && l !== 'en') return;
    try { localStorage.setItem('hornet-lang', l); } catch (e) { /* private mode: fine */ }
    root.setAttribute('lang', l);
    root.setAttribute('dir', l === 'ar' ? 'rtl' : 'ltr');
    var m = document.querySelector('meta[name="title-' + l + '"]');
    if (m) document.title = m.getAttribute('content');
  };
  document.addEventListener('DOMContentLoaded', function () {
    var m = document.querySelector('meta[name="title-' + lang + '"]');
    if (m) document.title = m.getAttribute('content');
  });
})();
