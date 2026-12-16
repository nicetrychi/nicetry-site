(function () {
  var TAG = 'not-restocking', LABEL = 'More on their way', CACHE_KEY = 'ntNotRestocking', CACHE_MS = 10 * 60 * 1000;
  function variantsOf(it) { return (it.structuredContent && it.structuredContent.variants) || it.variants || []; }
  function soldOut(it) { var vs = variantsOf(it); return vs.length > 0 && vs.every(function (v) { return !v.unlimited && v.qtyInStock <= 0; }); }
  function tagged(it) { return (it.tags || []).some(function (t) { return String(t).trim().toLowerCase() === TAG; }); }
  function slug(href) { var m = String(href || '').match(/\/shop\/p\/([^\/?#]+)/); return m ? decodeURIComponent(m[1]) : null; }
  function loadGone() {
    try { var c = JSON.parse(sessionStorage.getItem(CACHE_KEY) || 'null'); if (c && Date.now() - c.t < CACHE_MS) return Promise.resolve(c.ids); } catch (e) {}
    var ids = [];
    function page(offset) {
      return fetch('/shop?format=json' + (offset ? '&offset=' + offset : '')).then(function (r) { return r.json(); }).then(function (j) {
        (j.items || []).forEach(function (it) { if (tagged(it) && soldOut(it)) ids.push(it.urlId); });
        if (j.pagination && j.pagination.nextPage && j.pagination.nextPageOffset) return page(j.pagination.nextPageOffset);
      });
    }
    return page('').then(function () { try { sessionStorage.setItem(CACHE_KEY, JSON.stringify({ t: Date.now(), ids: ids })); } catch (e) {} return ids; }).catch(function () { return []; });
  }
  function hide(gone) {
    if (!gone.length) return;
    function isGone(a) { return gone.indexOf(slug(a.getAttribute('href'))) > -1; }
    document.querySelectorAll('.product-list-item').forEach(function (card) { var a = card.querySelector('a[href*="/shop/p/"]'); if (a && isGone(a)) card.classList.add('nt-gone'); });
    document.querySelectorAll('.fe-block, .summary-item, .sqs-block-product').forEach(function (b) { var links = [].slice.call(b.querySelectorAll('a[href*="/shop/p/"]')); if (links.length && links.every(isGone)) b.classList.add('nt-gone'); });
  }
  var keepSoldOut = false;
  function relabel() {
    if (keepSoldOut) return;
    var els = document.querySelectorAll('.product-mark, .sold-out, button, span, p, div');
    for (var i = 0; i < els.length; i++) { var e = els[i]; if (e.children.length) continue; if (/^\s*sold\s*out\s*$/i.test(e.textContent)) e.textContent = LABEL; }
  }
  function productPage() {
    if (!/^\/shop\/p\//.test(location.pathname)) return Promise.resolve();
    return fetch(location.pathname + '?format=json').then(function (r) { return r.json(); }).then(function (j) {
      var it = j.item;
      if (it && tagged(it) && soldOut(it)) {
        keepSoldOut = true; document.body.classList.add('nt-not-restocking');
        document.querySelectorAll('[class*="waitlist"], [class*="Waitlist"]').forEach(function (w) { w.classList.add('nt-gone'); });
      }
    }).catch(function () {});
  }
  var gone = [], timer = null;
  function apply() { hide(gone); relabel(); }
  function soon() { clearTimeout(timer); timer = setTimeout(apply, 150); }
  function start() {
    if (document.body.classList.contains('sqs-edit-mode-active')) return;
    Promise.all([loadGone(), productPage()]).then(function (r) { gone = r[0] || []; apply(); new MutationObserver(soon).observe(document.body, { childList: true, subtree: true }); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
