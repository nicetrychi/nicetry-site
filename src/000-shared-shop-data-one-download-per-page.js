/* Nice Try (Dec 2026): one download of the full product list per page.
   Several features (restock tags, cart-add analytics, free-shipping gauge, quick add, "More stuff you might love",
   search, About, SEO) each fetch '/shop?format=json' (about 2 MB). This must run first: it answers every request
   for that exact URL from a single shared download, so the page fetches it once instead of 2-4 times.
   It also answers single-product requests ('/shop/p/<slug>?format=json', about 25 KB each; the homepage made 45 of
   them for quick add and hover photos) from that same list, as { item: ... }. A product that isn't in the list
   falls back to the network. Other URLs, and other methods, pass straight through. */
(function () {
  if (!window.fetch || window.__ntShopShare) return;
  window.__ntShopShare = 1;
  var orig = window.fetch, pending = {};
  function key(input) {
    var u = typeof input === 'string' ? input : (input && input.url) || '';
    try { u = new URL(u, location.href); } catch (e) { return null; }
    if (u.origin !== location.origin || u.pathname !== '/shop') return null;
    if (u.searchParams.get('format') !== 'json') return null;
    var o = u.searchParams.get('offset') || '';
    var rest = Array.from(u.searchParams.keys()).filter(function (k) { return k !== 'format' && k !== 'offset'; });
    return rest.length ? null : 'shop|' + o;
  }
  function productSlug(input) {
    var u = typeof input === 'string' ? input : (input && input.url) || '';
    try { u = new URL(u, location.href); } catch (e) { return null; }
    if (u.origin !== location.origin) return null;
    var m = u.pathname.match(/^\/shop\/p\/([^\/]+)\/?$/);
    if (!m || u.searchParams.get('format') !== 'json') return null;
    if (Array.from(u.searchParams.keys()).some(function (k) { return k !== 'format'; })) return null;
    return decodeURIComponent(m[1]);
  }
  var bySlug = null, productAsks = 0;
  function listMap() {
    if (!bySlug) bySlug = window.fetch('/shop?format=json').then(function (r) { return r.ok ? r.json() : {}; }).then(function (j) {
      var map = {};
      (j.items || []).forEach(function (it) { if (it.urlId) map[it.urlId] = it; });
      return map;
    }).catch(function () { bySlug = null; return {}; });
    return bySlug;
  }
  window.fetch = function (input, init) {
    var method = (init && init.method) || (input && input.method) || 'GET';
    var get = String(method).toUpperCase() === 'GET';
    var slug = get ? productSlug(input) : null;
    // Use the list when it's already downloading/downloaded, or once a page has asked for 4+ products
    // (a page needing only 1-3 products is cheaper fetched one by one).
    if (slug && !bySlug && !pending['shop|'] && ++productAsks < 4) slug = null;
    if (slug) {
      var self = this, args = arguments;
      return listMap().then(function (map) {
        var it = map[slug];
        if (!it) return orig.apply(self, args);
        return new Response(JSON.stringify({ item: it }), { status: 200, headers: { 'Content-Type': 'application/json' } });
      });
    }
    var k = get ? key(input) : null;
    if (!k) return orig.apply(this, arguments);
    if (!pending[k]) {
      pending[k] = orig.call(window, input, init).then(function (r) {
        if (!r.ok) { delete pending[k]; return { res: r }; }
        return r.text().then(function (t) { return { text: t, status: r.status, type: r.headers.get('content-type') || 'application/json' }; });
      }).catch(function (e) { delete pending[k]; throw e; });
    }
    return pending[k].then(function (d) {
      if (d.res) return d.res;
      return new Response(d.text, { status: d.status, headers: { 'Content-Type': d.type } });
    });
  };
})();
