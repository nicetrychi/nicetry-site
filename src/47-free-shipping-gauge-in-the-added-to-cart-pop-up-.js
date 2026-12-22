(function () {
  var THRESHOLD = window.NT_FS || 100;
  var COLORS = ['#FF5E3D', '#5C111E', '#F8C9CD', '#F7E6D3', '#FFFFFF'];
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function money(n) { return '$' + n.toFixed(2).replace(/\.00$/, ''); }

  // ---------- confetti ----------
  function confetti(originEl) {
    if (reduceMotion || !document.body.animate) return;
    var r = originEl.getBoundingClientRect();
    var x0 = r.left + r.width / 2, y0 = r.top + r.height / 2;
    for (var i = 0; i < 46; i++) {
      var p = document.createElement('div');
      p.className = 'nt-confetti';
      p.style.background = COLORS[i % COLORS.length];
      if (i % 3 === 0) { p.style.width = '6px'; p.style.height = '12px'; }
      document.body.appendChild(p);
      var ang = Math.random() * Math.PI * 2;
      var dist = 70 + Math.random() * 130;
      var dx = Math.cos(ang) * dist, dy = Math.sin(ang) * dist - 60;
      var rot = (Math.random() * 720 - 360) + 'deg';
      var anim = p.animate([
        { transform: 'translate(' + x0 + 'px,' + y0 + 'px) rotate(0deg)', opacity: 1 },
        { transform: 'translate(' + (x0 + dx) + 'px,' + (y0 + dy) + 'px) rotate(' + rot + ')', opacity: 1, offset: .55 },
        { transform: 'translate(' + (x0 + dx * 1.15) + 'px,' + (y0 + dy + 160) + 'px) rotate(' + rot + ')', opacity: 0 }
      ], { duration: 1300 + Math.random() * 500, easing: 'cubic-bezier(.15,.7,.3,1)' });
      anim.onfinish = (function (el) { return function () { el.remove(); }; })(p);
    }
  }
  window.__ntConfetti = confetti;

  // ---------- prices: sku -> unit price (sale-aware), cached for 10 minutes ----------
  var priceCache = null;
  function loadPrices() {
    if (priceCache) return Promise.resolve(priceCache);
    try {
      var c = JSON.parse(sessionStorage.getItem('nt_prices3') || 'null');
      if (c && Date.now() - c.t < 600000) { priceCache = c.m; return Promise.resolve(priceCache); }
    } catch (e) {}
    var map = {};
    function page(url, n) {
      return fetch(url, { credentials: 'same-origin' }).then(function (r) { return r.json(); }).then(function (j) {
        (j.items || []).forEach(function (it) {
          (it.variants || []).forEach(function (v) {
            var m = v.onSale && v.salePriceMoney ? v.salePriceMoney : v.priceMoney;
            if (v.sku && m) map[v.sku] = { p: parseFloat(m.value), w: parseFloat(v.weight) || 0, g: /gift card/i.test(it.title || '') };
          });
        });
        var pg = j.pagination;
        if (pg && pg.nextPage && n < 20) return page(pg.nextPageUrl + (pg.nextPageUrl.indexOf('?') < 0 ? '?' : '&') + 'format=json', n + 1);
      });
    }
    return page('/shop?format=json', 0).then(function () {
      priceCache = map;
      try { sessionStorage.setItem('nt_prices3', JSON.stringify({ t: Date.now(), m: map })); } catch (e) {}
      return map;
    });
  }
  // US shipping tiers (max lb, price), copied from Standard Shipping in Commerce > Shipping. Update both if rates change.
  var SHIP_TIERS = [[0.5, 5], [1.5, 7], [3, 10], [5, 14]], SHIP_OVER = 20;
  function shipFor(lb) { for (var i = 0; i < SHIP_TIERS.length; i++) if (lb <= SHIP_TIERS[i][0]) return SHIP_TIERS[i][1]; return SHIP_OVER; }
  // Returns { sub: cart subtotal, ship: US shipping in dollars, or null when free or when any item has no weight }
  function cartSubtotal() {
    return Promise.all([
      fetch('/api/commerce/shopping-cart', { credentials: 'same-origin', cache: 'no-store' }).then(function (r) { return r.json(); }),
      loadPrices()
    ]).then(function (res) {
      var cart = res[0], prices = res[1], sum = 0, lb = 0, known = true;
      (cart.entries || []).forEach(function (e) {
        var sku = e.chosenVariant && e.chosenVariant.sku, q = e.quantity || 1, it = sku && prices[sku];
        if (it) { sum += it.p * q; lb += it.w * q; if (!(it.w > 0) && !it.g) known = false; } else { known = false; }
      });
      return { sub: sum, ship: known && lb > 0 && sum < THRESHOLD ? shipFor(lb) : null };
    });
  }
  window.__ntShipQuote = cartSubtotal;
  function parseMoney(t) { var m = (t || '').replace(/,/g, '').match(/(\d+(?:\.\d+)?)/); return m ? parseFloat(m[1]) : 0; }

  // ---------- "Added to cart!" pop-up ----------
  function enhancePopup(root) {
    var footer = root.querySelector('.commerce-mini-cart-footer');
    if (!footer || footer.querySelector('.nt-mc-ship')) return;
    var box = document.createElement('div');
    box.className = 'nt-mc-ship';
    box.innerHTML = '<p class="nt-mc-msg">&nbsp;</p><div class="nt-mc-track"><div class="nt-mc-fill"></div></div>';
    footer.insertBefore(box, footer.firstChild);
    var title = root.querySelector('.commerce-mini-cart-header-title');
    if (title) box.style.color = getComputedStyle(title).color;
    var addedEach = parseMoney((root.querySelector('.commerce-mini-cart-item-price') || {}).textContent);
    var addedQty = parseMoney((root.querySelector('.commerce-mini-cart-item-quantity') || {}).textContent) || 1;
    cartSubtotal().then(function (q) {
      var sub = q.sub;
      if (!box.isConnected) return;
      var left = Math.max(0, THRESHOLD - sub);
      var msg = box.querySelector('.nt-mc-msg');
      if (left > 0) {
        msg.innerHTML = 'Add <strong>' + money(left) + '</strong> more for free shipping' + (q.ship != null ? '<span class="nt-ship-now">US shipping on this order: ' + money(q.ship) + '</span>' : '');
      } else {
        msg.innerHTML = '🎉 <strong>You unlocked free shipping!</strong>';
        box.classList.add('is-free');
      }
      requestAnimationFrame(function () {
        box.querySelector('.nt-mc-fill').style.width = Math.min(100, sub / THRESHOLD * 100).toFixed(1) + '%';
      });
      var before = sub - addedEach * addedQty;
      if (sub >= THRESHOLD && before < THRESHOLD) setTimeout(function () { confetti(box); }, 350);
    }).catch(function () { box.remove(); });
  }
  new MutationObserver(function () {
    var root = document.querySelector('.commerce-mini-cart-root .commerce-mini-cart-footer');
    if (root) enhancePopup(root.closest('.commerce-mini-cart-root'));
  }).observe(document.documentElement, { childList: true, subtree: true });

  // ---------- cart page: celebrate when a quantity change crosses the line ----------
  if (/^\/cart\/?$/.test(location.pathname)) {
    var last = null;
    new MutationObserver(function () {
      var bar = document.getElementById('ntc-ship-bar');
      var msg = bar && bar.querySelector('.ntc-msg');
      if (!msg) return;
      var free = /unlocked/i.test(msg.textContent);
      if (last === false && free) confetti(bar);
      last = free;
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
  }
})();
