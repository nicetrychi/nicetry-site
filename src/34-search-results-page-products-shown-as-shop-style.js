/*
Search results page (Dec 2026): products shown as shop-style cards with maker + price. Styles are in Custom CSS.
*/
(function () {
  /* Search results page: show products as shop-style cards (maker, name, price, bestseller pill). Styles are in Custom CSS. */
  if (location.pathname.replace(/\/$/, '') !== '/search') return;
  var info = null;
  function load() {
    if (info) return info;
    info = fetch('/shop?format=json').then(function (r) { return r.json(); }).then(function (j) {
      var map = {};
      (j.items || []).forEach(function (it) {
        var vs = it.variants || [], prices = [], sale = false, reg = null;
        vs.forEach(function (v) {
          var p = Number(v.onSale ? v.salePriceMoney.value : v.priceMoney.value);
          prices.push(p);
          if (v.onSale) { sale = true; reg = Number(v.priceMoney.value); }
        });
        var min = prices.length ? Math.min.apply(null, prices) : null, max = prices.length ? Math.max.apply(null, prices) : null;
        var tag = (it.tags || []).filter(function (t) { return /^author-/i.test(t); })[0];
        var raw = tag ? tag.slice(7) : '';
        var a = (window.AUTHORS || {})[raw.toLowerCase().replace(/\s+/g, '-')];
        map[it.id] = {
          maker: (a && a.name) || raw.replace(/-/g, ' '),
          price: min === null ? '' : (min !== max ? 'from ' : '') + '$' + min.toFixed(2),
          was: sale && vs.length === 1 && reg ? '$' + reg.toFixed(2) : '',
          best: (it.tags || []).indexOf('bestseller') !== -1,
          url: it.fullUrl
        };
      });
      return map;
    }).catch(function () { return {}; });
    return info;
  }
  function el(tag, cls, text) { var e = document.createElement(tag); e.className = cls; if (text) e.textContent = text; return e; }
  function enhance() {
    var results = document.querySelectorAll('.search-result:not([data-nt])');
    if (!results.length) return;
    load().then(function (map) {
      results.forEach(function (r) {
        if (r.dataset.nt) return;
        r.dataset.nt = '1';
        var item = r.querySelector('.sqs-search-page-item');
        var d = map[r.getAttribute('itemid')];
        if (!item || !d) { r.classList.add('nt-sr-other'); return; }
        r.classList.add('nt-sr-product');
        var title = item.querySelector('.sqs-title');
        if (d.maker && title) title.parentNode.insertBefore(el('p', 'nt-sr-maker', d.maker), title);
        if (d.price && title) {
          var p = el('p', 'nt-sr-price', d.price);
          if (d.was) { p.appendChild(document.createTextNode(' ')); p.appendChild(el('s', 'nt-sr-was', d.was)); }
          title.parentNode.insertBefore(p, title.nextSibling);
        }
        var img = item.querySelector('.sqs-main-image-container');
        if (d.best && img) img.classList.add('nt-sr-best');
        r.setAttribute('aria-label', (title ? title.textContent.trim() : '') + (d.price ? ', ' + d.price : ''));
      });
      var list = document.querySelector('.search-results');
      if (list) list.classList.add('nt-sr-grid');
    });
  }
  function start() {
    if (document.body.classList.contains('sqs-edit-mode-active')) return;
    enhance();
    var t;
    new MutationObserver(function () { clearTimeout(t); t = setTimeout(enhance, 60); }).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState !== 'loading') start(); else document.addEventListener('DOMContentLoaded', start);
})();
