/* Nice Try (Dec 2026): "More stuff you might love" on product pages shows alternatives, not random items.
   Picks: same subcategory first, then same top category, then bestsellers. Never repeats this product's
   "Pairs well with" add-ons, never shows sold-out items, gift cards, or greeting cards (unless you're on a card).
   Within each group, products sharing the most descriptive tags go first, then bestsellers; ties rotate daily. Replaces Squarespace's own picks
   inside the existing section, so styling, quick add (+), maker names and stickers all still apply. */
(function () {
  if (!/^\/shop\/p\//.test(location.pathname)) return;
  var CACHE_KEY = 'ntRelData2', CACHE_MS = 30 * 60 * 1000;

  function slug(t) { return String(t).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, ''); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function money(v) { return '$' + Number(v).toFixed(2); }

  function load() {
    try {
      var c = JSON.parse(sessionStorage.getItem(CACHE_KEY) || 'null');
      if (c && Date.now() - c.t < CACHE_MS) return Promise.resolve(c);
    } catch (e) {}
    var f = window.__ntOrigFetch || window.fetch;
    return f('/shop?format=json', { credentials: 'same-origin' }).then(function (r) { return r.json(); }).then(function (j) {
      var parent = {}, giftCats = {}, cardCats = {};
      ((j.nestedCategories || {}).categories || []).forEach(function (top) {
        var isGift = /gift card/i.test(top.displayName), isCard = /greeting card/i.test(top.displayName);
        parent[top.id] = top.id; if (isGift) giftCats[top.id] = 1; if (isCard) cardCats[top.id] = 1;
        (function walk(kids) {
          (kids || []).forEach(function (k) { parent[k.id] = top.id; if (isGift) giftCats[k.id] = 1; if (isCard) cardCats[k.id] = 1; walk(k.children); });
        })(top.children);
      });
      var items = (j.items || []).map(function (it) {
        var vs = it.variants || [];
        var inStock = vs.some(function (v) { return v.unlimited || v.qtyInStock > 0; });
        var prices = vs.map(function (v) { return v.onSale ? +v.salePriceMoney.value : +v.priceMoney.value; });
        var full = vs.length ? +vs[0].priceMoney.value : 0;
        var imgs = (it.items || []).map(function (x) { return x.assetUrl; }).filter(Boolean);
        if (!imgs.length && it.assetUrl) imgs = [it.assetUrl];
        var cats = it.categoryIds || [];
        return {
          id: it.id, t: it.title, u: it.fullUrl, tags: (it.tags || []).map(slug),
          c: cats, p: cats.map(function (x) { return parent[x]; }).filter(Boolean),
          s: inStock ? 1 : 0, gift: (it.productType === 3 || it.productType === 'GIFT_CARD' || cats.some(function (x) { return giftCats[x]; })) ? 1 : 0,
          card: cats.some(function (x) { return cardCats[x]; }) ? 1 : 0,
          min: prices.length ? Math.min.apply(null, prices) : 0, max: prices.length ? Math.max.apply(null, prices) : 0,
          sale: vs.length === 1 && vs[0].onSale ? full : 0,
          img: imgs.slice(0, 2),
          add: ((it.productAddOnsConfiguration || {}).productAddOns || []).map(function (a) { return a.productId; }),
          url: it.urlId
        };
      });
      var data = { t: Date.now(), items: items };
      try { sessionStorage.setItem(CACHE_KEY, JSON.stringify(data)); } catch (e) {}
      return data;
    });
  }

  // simple daily-seeded shuffle so picks rotate but stay stable within a visit
  function seeded(arr, seed) {
    var a = arr.slice(), s = 0, i;
    for (i = 0; i < seed.length; i++) s = (s * 31 + seed.charCodeAt(i)) >>> 0;
    for (i = a.length - 1; i > 0; i--) { s = (s * 1103515245 + 12345) >>> 0; var k = s % (i + 1); var t = a[i]; a[i] = a[k]; a[k] = t; }
    return a;
  }

  function pick(data, me, n) {
    var skip = {}; skip[me.id] = 1; me.add.forEach(function (a) { skip[a] = 1; });
    var ok = data.items.filter(function (it) { return !skip[it.id] && it.s && !it.gift && (me.card || !it.card) && it.img.length; });
    var day = new Date().toISOString().slice(0, 10) + me.id;
    // specific tags (not gift/occasion/maker/merch tags) say what a product actually is
    var GENERIC = /^(gift|for-|author-|bestseller|popular|new|sale|kristins-pick|not-restocking|ships-|stocking|birthday|housewarming|wedding|host|hostess|holiday|christmas|small-batch|independent|artisan|made-in|family-made|modern|contemporary|minimalist|unique|cool|fun|cute)/;
    var mine = me.tags.filter(function (t) { return !GENERIC.test(t) && !/-gift$|gifts?-/.test(t); });
    function overlap(it) { var n = 0; for (var i = 0; i < it.tags.length; i++) if (mine.indexOf(it.tags[i]) >= 0) n++; return n; }
    function order(list) {
      var mixed = seeded(list, day);
      var rank = {}; mixed.forEach(function (it, i) { rank[it.id] = i; });
      return mixed.sort(function (a, b) {
        var oa = Math.min(overlap(a), 4), ob = Math.min(overlap(b), 4);
        if (oa !== ob) return ob - oa;
        var ba = a.tags.indexOf('bestseller') >= 0 ? 1 : 0, bb = b.tags.indexOf('bestseller') >= 0 ? 1 : 0;
        if (ba !== bb) return bb - ba;
        return rank[a.id] - rank[b.id];
      });
    }
    var used = {}, out = [];
    function take(list) { order(list).forEach(function (it) { if (out.length < n && !used[it.id]) { used[it.id] = 1; out.push(it); } }); }
    take(ok.filter(function (it) { return it.c.some(function (x) { return me.c.indexOf(x) >= 0; }); }));
    take(ok.filter(function (it) { return it.p.some(function (x) { return me.p.indexOf(x) >= 0; }); }));
    take(ok.filter(function (it) { return it.tags.indexOf('bestseller') >= 0; }));
    take(ok);
    return out;
  }

  function img(url, alt, cls, hidden) {
    var set = [300, 500, 750, 1000].map(function (w) { return esc(url) + '?format=' + w + 'w ' + w + 'w'; }).join(', ');
    return '<img class="grid-item-image ' + cls + '" src="' + esc(url) + '?format=750w" srcset="' + set + '" sizes="(max-width: 767px) 50vw, 20vw" alt="' + esc(alt) +
      '" loading="lazy" decoding="async" style="display:block;object-position:50% 50%;' + (hidden ? 'display:none;' : '') + '">';
  }
  function card(it, i) {
    var price = it.min !== it.max ? 'from ' + money(it.min) : money(it.min);
    if (it.sale) price = '<span class="visually-hidden">Sale Price:</span> <span class="sale-price"> ' + money(it.min) + ' </span> <span class="visually-hidden">Original Price:</span> <span class="original-price"> ' + money(it.sale) + ' </span>';
    var hover = it.img[1];
    return '<div class="product-list-item is-loaded nt-rel-item ' + it.tags.map(function (t) { return 'tag-' + t; }).join(' ') + '" data-nt-rel="' + i + '">' +
      '<a class="product-list-item-link" href="' + esc(it.u) + '" aria-label="' + esc(it.t) + '">' +
      '<div class="product-list-image-wrapper"><figure class="product-list-item-image" data-test="plp-grid-image">' +
      '<div class="grid-image-wrapper' + (hover ? ' has-hover-img' : '') + '">' +
      img(it.img[0], it.t, 'grid-image-cover', false) + (hover ? img(hover, '', 'grid-image-hover', true) : '') +
      '</div></figure></div>' +
      '<section class="product-list-item-meta"><div class="product-list-title-price">' +
      '<div class="product-list-item-title"> ' + esc(it.t) + ' </div>' +
      '<div class="product-list-item-price"> ' + price + ' </div></div>' +
      '<div class="product-list-item-status"></div></section></a></div>';
  }

  function run(section) {
    var box = section.querySelector('.product-list-container');
    if (!box || box.getAttribute('data-nt-rel')) return;
    box.setAttribute('data-nt-rel', 'loading');
    var n = Math.max(4, Math.min(8, box.querySelectorAll('.product-list-item').length || 5));
    load().then(function (data) {
      var path = location.pathname.replace(/\/$/, '');
      var me = data.items.filter(function (it) { return it.u === path; })[0];
      if (!me) { box.removeAttribute('data-nt-rel'); return; }
      var picks = pick(data, me, n);
      if (picks.length < 3) { box.setAttribute('data-nt-rel', 'native'); return; }
      box.innerHTML = picks.map(card).join('');
      box.setAttribute('data-nt-rel', 'done');
      section.style.display = ''; section.hidden = false; section.classList.add('nt-rel-on');
      // hover photo swap (desktop)
      box.querySelectorAll('.has-hover-img').forEach(function (w) {
        var a = w.querySelector('.grid-image-cover'), b = w.querySelector('.grid-image-hover');
        if (!a || !b) return;
        var c = w.closest('.product-list-item');
        c.addEventListener('mouseenter', function () { if (matchMedia('(hover: hover)').matches) { a.style.display = 'none'; b.style.display = 'block'; } });
        c.addEventListener('mouseleave', function () { a.style.display = 'block'; b.style.display = 'none'; });
      });
      box.addEventListener('click', function (e) {
        var c = e.target.closest('.nt-rel-item'); if (!c || e.target.closest('.nt-plus, .nt-tray')) return;
        var it = picks[+c.getAttribute('data-nt-rel')];
        if (window.gtag && it) window.gtag('event', 'related_click', { item_name: it.t, from_item: me.t, transport_type: 'beacon' });
      });
    }).catch(function () { box.setAttribute('data-nt-rel', 'native'); });
  }

  function init() {
    var section = document.querySelector('.related-products-section');
    if (!section) return;
    if (!('IntersectionObserver' in window)) { run(section); return; }
    var io = new IntersectionObserver(function (es) {
      if (es.some(function (e) { return e.isIntersecting; })) { io.disconnect(); run(section); }
    }, { rootMargin: '900px 0px' });
    io.observe(section);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
