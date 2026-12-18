/* Nice Try (Dec 2026): one download of the full product list per page.
   Several features (restock tags, cart-add analytics, free-shipping gauge, quick add, "More stuff you might love",
   search, About, SEO) each fetch '/shop?format=json' (about 2 MB). This must run first: it answers every request
   for that exact URL from a single shared download, so the page fetches it once instead of 2-4 times.
   Other URLs, and other methods, pass straight through. */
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
  window.fetch = function (input, init) {
    var method = (init && init.method) || (input && input.method) || 'GET';
    var k = String(method).toUpperCase() === 'GET' ? key(input) : null;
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
