/*
Product descriptions in search results
*/
(function () {
  if (location.pathname.indexOf('/search') !== 0) return;

  var MAX = 150;
  var RESULT_LINKS = 'a[href*="/shop/p/"]';
  var SNIPPET = '[class*="snippet"], [class*="excerpt"], [class*="description"]';
  var cache = {};

  function clean(t) {
    return t.replace(/\s+/g, ' ').trim();
  }

  function shorten(t) {
    if (t.length <= MAX) return t;
    var cut = t.slice(0, MAX);
    var sp = cut.lastIndexOf(' ');
    if (sp > MAX * 0.6) cut = cut.slice(0, sp); // avoid cutting mid-word
    return cut.replace(/[\s.,;:!\-]+$/, '') + '\u2026';
  }

  function getDescription(url) {
    if (!cache[url]) {
      cache[url] = fetch(url, { credentials: 'same-origin' })
        .then(function (r) { return r.text(); })
        .then(function (html) {
          var doc = new DOMParser().parseFromString(html, 'text/html');
          var el = doc.querySelector('.product-description');
          var text = el ? el.textContent : '';
          if (!clean(text)) {
            var meta = doc.querySelector('meta[property="og:description"], meta[name="description"]');
            text = meta ? (meta.getAttribute('content') || '') : '';
          }
          return shorten(clean(text));
        })
        .catch(function () { return ''; });
    }
    return cache[url];
  }

  function process() {
    var scope = document.querySelector('main') || document.body;
    scope.querySelectorAll(RESULT_LINKS).forEach(function (a) {
      var box = a.closest('[class*="result"]');
      if (!box || box.getAttribute('data-desc-done')) return;

      // Make sure this container holds a single result, not the whole list
      var hrefs = {};
      box.querySelectorAll(RESULT_LINKS).forEach(function (l) { hrefs[l.href] = 1; });
      if (Object.keys(hrefs).length !== 1) return;

      var snippet = box.querySelector(SNIPPET);
      if (!snippet) return;

      box.setAttribute('data-desc-done', '1');
      getDescription(a.href).then(function (text) {
        if (text) snippet.textContent = text;
      });
    });
  }

  function init() {
    process();
    new MutationObserver(process).observe(document.body, {
      childList: true,
      subtree: true
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
