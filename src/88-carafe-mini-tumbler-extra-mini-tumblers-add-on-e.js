/* Carafe + Mini Tumbler: "Extra mini tumblers" add-on. Extras match the carafe color and come out of the Mini Tumbler listing's stock. */
(function () {
  var CARAFE_PATH = '/shop/p/handblown-glass-bedside-carafe-tumblers';
  var TUMBLER = {
    path: '/shop/p/handblown-glass-bedside-carafe-tumblers-3769f',
    itemId: '6abd6c91cbc922516bf84250',
    price: 16,
    skus: { 'Sunflower': 'SQ5286724', 'Seaglass': 'SQ6163978' }
  };
  var CHOICES = [0, 1, 2, 3];
  if (location.pathname.replace(/\/$/, '') !== CARAFE_PATH) return;

  var stock = {};      // color -> units available (Infinity if unlimited)
  var wanted = 0;      // extra tumblers chosen
  var box, nudge, basePriceText;

  function variantsBlock() { return document.querySelector('.product-detail .product-variants, .ProductItem-details .product-variants'); }
  function carafeColor() {
    var pv = variantsBlock(); var s = pv && pv.querySelector('select');
    return s && s.value ? s.value : null;
  }
  function money(n) { return '$' + n.toFixed(2); }
  function priceEl() { return document.querySelector('.product-detail .product-price, .ProductItem-details .product-price'); }
  function updatePrice() {
    var el = priceEl(); if (!el) return;
    if (basePriceText == null) basePriceText = el.textContent.trim();
    var base = parseFloat(basePriceText.replace(/[^0-9.]/g, '')) || 0;
    el.textContent = wanted > 0 ? money(base + wanted * TUMBLER.price) : basePriceText;
  }
  function refresh() {
    if (!box) return;
    var avail = stock[carafeColor()]; if (avail == null) avail = 0;
    if (wanted > avail) wanted = 0;
    box.querySelectorAll('.nt-variant-btn').forEach(function (b) {
      var n = +b.getAttribute('data-qty');
      var off = n > 0 && n > avail;
      b.disabled = off; b.setAttribute('aria-disabled', off ? 'true' : 'false');
      var on = n === wanted;
      b.classList.toggle('is-selected', on); b.setAttribute('aria-checked', on ? 'true' : 'false');
    });
    nudge.textContent = avail === 0 ? 'Extra tumblers in this color are sold out.' : '';
    updatePrice();
  }
  function build() {
    var pv = variantsBlock(); if (!pv || document.querySelector('.nt-carafe-tumblers')) return !!pv;
    box = document.createElement('div'); box.className = 'nt-carafe-tumblers';
    var title = document.createElement('div'); title.className = 'variant-option-title title';
    title.textContent = 'Extra mini tumblers (+$16 each):';
    var group = document.createElement('div'); group.className = 'nt-variant-buttons';
    group.setAttribute('role', 'radiogroup'); group.setAttribute('aria-label', 'Extra mini tumblers');
    CHOICES.forEach(function (n) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'nt-variant-btn';
      b.setAttribute('role', 'radio'); b.setAttribute('data-qty', n);
      b.textContent = n === 0 ? 'None' : '+' + n;
      b.addEventListener('click', function () { if (!b.disabled) { wanted = n; refresh(); } });
      group.appendChild(b);
    });
    nudge = document.createElement('p'); nudge.className = 'nt-carafe-nudge';
    box.appendChild(title); box.appendChild(group); box.appendChild(nudge);
    pv.parentNode.insertBefore(box, pv.nextSibling);
    // follow carafe color changes (select or the site's color buttons)
    pv.addEventListener('change', function () { setTimeout(refresh, 0); });
    pv.addEventListener('click', function () { setTimeout(refresh, 50); });
    refresh();
    return true;
  }
  function loadStock() {
    return fetch(TUMBLER.path + String.fromCharCode(63) + 'format=json', { credentials: 'same-origin' })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        var it = j.item || {}; var vs = (it.structuredContent || it).variants || [];
        vs.forEach(function (v) {
          var c = v.attributes && v.attributes.Color;
          if (c && TUMBLER.skus[c] === v.sku) stock[c] = v.unlimited ? Infinity : (v.qtyInStock || 0);
        });
      })
      .catch(function () {});
  }
  function crumbValue() {
    var m = document.cookie.match(/(?:^|;\s*)crumb=([^;]+)/); return m ? m[1] : '';
  }
  function cartCount() {
    var el = document.querySelector('.sqs-cart-quantity'); return el ? (parseInt(el.textContent, 10) || 0) : 0;
  }
  function bumpCart(n) {
    document.querySelectorAll('.sqs-cart-quantity').forEach(function (el) {
      var cur = parseInt(el.textContent, 10) || 0; el.textContent = cur + n;
    });
  }
  function addTumblers(color, n) {
    var sku = TUMBLER.skus[color]; if (!sku || n < 1) return Promise.resolve();
    return fetch('/api/commerce/shopping-cart/entries' + String.fromCharCode(63) + 'crumb=' + encodeURIComponent(crumbValue()), {
      method: 'POST', credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ itemId: TUMBLER.itemId, sku: sku, quantity: n, additionalFields: 'null' })
    }).then(function (r) {
      if (r.ok) { bumpCart(n); stock[color] = (stock[color] || 0) - n; wanted = 0; refresh(); }
    }).catch(function () {});
  }
  function hookAddToCart() {
    document.addEventListener('click', function (e) {
      var btn = e.target.closest && e.target.closest('.product-detail .sqs-add-to-cart-button, .ProductItem-details .sqs-add-to-cart-button');
      if (!btn || wanted < 1) return;
      var color = carafeColor(); var n = wanted;
      if (!color || btn.classList.contains('cart-adding') || btn.getAttribute('aria-disabled') === 'true') return;
      // let Squarespace add the carafe first; add the extra tumblers only once the cart count goes up
      var startCount = cartCount(), waited = 0;
      (function poll() {
        if (cartCount() > startCount) { addTumblers(color, n); return; }
        if ((waited += 200) < 8000) setTimeout(poll, 200);
      })();
    }, true);
  }
  function init() {
    loadStock().then(function () {
      var tries = 0;
      (function wait() { if (build() || ++tries > 40) return; setTimeout(wait, 150); })();
    });
    hookAddToCart();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
