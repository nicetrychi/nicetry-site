/* Nice Try: Rocket Taper Candle Holder + optional 4-pack of Rocket Taper Candles, chosen on the holder page.
   The holder keeps its own stock; the candles are added to the cart as a second line item.
   The candles' own listing is hidden from the shop and its page sends visitors to the holder. */
(function () {
  var HOLDER_PATH = '/shop/p/rocket-taper-candle-holder-by-lex-pott';
  var HOLDER_ID = '6a95ca9f546eb9508c274c0e';
  var TAPER_PATH = '/shop/p/54-celsius-taper-candles-4-pack';
  var TAPER_ID = '6a95d834c90e0742ca2b79bd';
  var TAPER_PRICE = 15;
  var TAPERS = [['None', null], ['Cream', 'SQ6284393'], ['Orange', 'SQ3450563'], ['Lavender', 'SQ4139046'], ['Black', 'SQ6597460']];
  var path = location.pathname.replace(/\/$/, '');

  // 1) The candles' own page: send people to the holder
  if (path === TAPER_PATH && !/[?&]keep=1/.test(location.search)) {
    location.replace(HOLDER_PATH);
    return;
  }

  // 2) Hide the candles listing from shop grids, search results and product blocks
  function hideTaper() {
    var links = document.querySelectorAll('a[href*="54-celsius-taper-candles-4-pack"]');
    for (var i = 0; i < links.length; i++) {
      var card = links[i].closest('.product-list-item, .grid-item, .summary-item, .sqs-search-page-item, .search-result, .nt-tray-prod, li');
      if (card && !card.closest('.header, header, nav')) card.classList.add('nt-gone-taper');
    }
  }
  var hideQueued = false;
  function queueHide() {
    if (hideQueued) return;
    hideQueued = true;
    requestAnimationFrame(function () { hideQueued = false; hideTaper(); });
  }
  document.addEventListener('DOMContentLoaded', hideTaper);
  new MutationObserver(queueHide).observe(document.documentElement, { childList: true, subtree: true });

  if (path !== HOLDER_PATH) return;

  // 3) Holder page: add a "Candles" choice under Color
  var choice = null; // null = not chosen yet, 'None' or a color
  var prices = null; // holder Color -> price
  var tStock = null; // candle Color -> packs in stock
  fetch(TAPER_PATH + '?format=json', { credentials: 'same-origin' }).then(function (r) { return r.json(); }).then(function (j) {
    tStock = {};
    (j.item.variants || []).forEach(function (v) { tStock[v.attributes.Color] = v.unlimited ? Infinity : (v.qtyInStock || 0); });
    markStock();
  }).catch(function () {});
  function markStock() {
    if (!tStock) return;
    document.querySelectorAll('.nt-rocket-candles .nt-variant-btn').forEach(function (b) {
      var c = b.textContent.replace(/ \(sold out\)$/, '');
      if (c === 'None') return;
      var out = !(tStock[c] > 0);
      b.disabled = out; b.setAttribute('aria-disabled', out ? 'true' : 'false');
      b.title = out ? 'Sold out' : '';
      if (out && choice === c) { choice = null; b.classList.remove('is-selected'); updatePrice(); }
    });
  }
  function qtyWanted() {
    var q = document.querySelector('.product-detail .product-quantity-input input, .ProductItem-details .product-quantity-input input');
    return Math.max(1, parseInt(q && q.value, 10) || 1);
  }
  function money(n) { return '$' + n.toFixed(2); }
  fetch(HOLDER_PATH + '?format=json', { credentials: 'same-origin' }).then(function (r) { return r.json(); }).then(function (j) {
    prices = {};
    (j.item.variants || []).forEach(function (v) {
      prices[v.attributes.Color] = { p: parseFloat(v.priceMoney.value), sale: !!v.onSale };
    });
    updatePrice();
  }).catch(function () {});

  function priceEl() { return document.querySelector('.ProductItem-details .product-price, .product-details .product-price, .product-price'); }
  function updatePrice() {
    var el = priceEl();
    var sel = document.querySelector('select[name="variant-option-Color-select"]');
    if (!el || !prices || !sel) return;
    var info = prices[sel.value];
    if (!info || info.sale) return; // leave sale prices to Squarespace
    var want = money(info.p + ((choice && choice !== 'None') ? TAPER_PRICE : 0));
    if (el.textContent.trim() !== want) { el.__ntSet = true; el.textContent = want; setTimeout(function () { el.__ntSet = false; }, 0); }
  }

  function build() {
    // Kept outside Squarespace's own variant form so its Add to Cart checks don't see it
    var variants = document.querySelector('.product-detail .product-variants, .ProductItem-details .product-variants');
    var colorSet = variants && variants.querySelector('fieldset.variant-option[data-variant-option-name="Color"]');
    if (!colorSet || !colorSet.querySelector('.nt-variant-buttons')) return false; // wait for the Color buttons
    if (document.querySelector('.nt-rocket-candles')) return true;
    var fs = document.createElement('div');
    fs.className = 'nt-rocket-candles';
    var t = document.createElement('div');
    t.className = 'variant-option-title title';
    t.textContent = 'Candles (4-pack, +$15):';
    fs.appendChild(t);
    var row = document.createElement('div');
    row.className = 'nt-variant-buttons';
    row.setAttribute('role', 'radiogroup');
    row.setAttribute('aria-label', 'Candles');
    TAPERS.forEach(function (tp) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'nt-variant-btn';
      b.textContent = tp[0];
      b.setAttribute('role', 'radio');
      b.setAttribute('aria-checked', 'false');
      b.addEventListener('click', function (e) {
        e.preventDefault();
        choice = tp[0];
        row.querySelectorAll('.nt-variant-btn').forEach(function (x) {
          var on = x === b; x.classList.toggle('is-selected', on); x.setAttribute('aria-checked', on ? 'true' : 'false');
        });
        if (nudge) nudge.hidden = true;
        updatePrice();
      });
      row.appendChild(b);
    });
    fs.appendChild(row);
    variants.parentNode.insertBefore(fs, variants.nextSibling);
    markStock();
    return true;
  }

  var nudge = null;
  function showNudge() {
    var wrap = document.querySelector('.product-add-to-cart-button-wrapper') || document.querySelector('.sqs-add-to-cart-button');
    if (!wrap) return;
    if (!nudge) {
      nudge = document.createElement('p');
      nudge.className = 'nt-rocket-nudge';
      nudge.textContent = 'Pick your candles (or None) ↑';
      var row = wrap.parentNode; // the quantity + button row
      row.parentNode.insertBefore(nudge, row.nextSibling);
    }
    nudge.hidden = false;
  }

  // Block Add to Cart until candles are chosen
  document.addEventListener('click', function (e) {
    var btn = e.target.closest && e.target.closest('.product-add-to-cart-button-wrapper .sqs-add-to-cart-button, .ProductItem-details .sqs-add-to-cart-button');
    if (!btn || !document.querySelector('.nt-rocket-candles')) return;
    if (choice === null) { e.preventDefault(); e.stopImmediatePropagation(); showNudge(); return; }
    if (choice !== 'None' && tStock && qtyWanted() > tStock[choice]) {
      e.preventDefault(); e.stopImmediatePropagation(); showNudge();
      nudge.textContent = 'Only ' + tStock[choice] + ' pack' + (tStock[choice] === 1 ? '' : 's') + ' of ' + choice.toLowerCase() + ' candles left. Lower the quantity or pick another color.';
      return;
    }
    if (nudge) nudge.textContent = 'Pick your candles (or None) \u2191';
  }, true);

  // After the holder is added, add the chosen candles
  function crumb() { return (document.cookie.match(/(?:^|; )crumb=([^;]+)/) || [])[1] || ''; }
  function bumpCart(n) {
    document.querySelectorAll('.header-actions .cart-quantity, .sqs-cart-quantity, .icon-cart-quantity').forEach(function (el) {
      var v = parseInt(el.textContent, 10);
      if (!isNaN(v)) el.textContent = String(v + n);
    });
  }
  function addTapers(qty) {
    var sku = null;
    TAPERS.forEach(function (tp) { if (tp[0] === choice) sku = tp[1]; });
    if (!sku) return;
    var f = window.__ntOrigFetch || window.fetch;
    f('/api/commerce/shopping-cart/entries?crumb=' + encodeURIComponent(crumb()), {
      method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ itemId: TAPER_ID, sku: sku, quantity: qty, additionalFields: 'null' })
    }).then(function (r) {
      if (r.ok) {
        bumpCart(qty);
        if (window.gtag) window.gtag('event', 'cart_add', { product_name: 'Rocket Taper Candles (4 Pack)', item_variant: choice, transport_type: 'beacon' });
      }
    });
  }
  var xOpen = XMLHttpRequest.prototype.open, xSend = XMLHttpRequest.prototype.send;
  XMLHttpRequest.prototype.open = function (m, u) { this.__ntRocketUrl = u; return xOpen.apply(this, arguments); };
  XMLHttpRequest.prototype.send = function (body) {
    var xhr = this;
    try {
      if (String(xhr.__ntRocketUrl).indexOf('/api/commerce/shopping-cart/entries') > -1 && typeof body === 'string') {
        var d = JSON.parse(body);
        if (d && d.itemId === HOLDER_ID && choice && choice !== 'None') {
          var qty = d.quantity || 1;
          xhr.addEventListener('load', function () { if (xhr.status >= 200 && xhr.status < 300) addTapers(qty); });
        }
      }
    } catch (e) {}
    return xSend.apply(xhr, arguments);
  };
  var oFetch = window.fetch;
  window.fetch = function (url, opts) {
    var p = oFetch.apply(this, arguments);
    try {
      if (String(url).indexOf('/api/commerce/shopping-cart/entries') > -1 && opts && typeof opts.body === 'string') {
        var d = JSON.parse(opts.body);
        if (d && d.itemId === HOLDER_ID && choice && choice !== 'None') {
          var qty = d.quantity || 1;
          p.then(function (r) { if (r && r.ok) addTapers(qty); });
        }
      }
    } catch (e) {}
    return p;
  };

  // The candles are chosen above now, so drop them from 'Pairs well with' on this page
  function hideTaperAddOn() {
    document.querySelectorAll('.product-add-ons .add-on-card').forEach(function (c) {
      if (/rocket taper candles/i.test(c.textContent)) c.classList.add('nt-gone-taper');
    });
  }
  function init() {
    hideTaperAddOn();
    if (build()) {
      hideTaperAddOn();
      setTimeout(hideTaperAddOn, 1500);
      updatePrice();
      var el = priceEl();
      if (el) new MutationObserver(function () { if (!el.__ntSet) updatePrice(); }).observe(el, { childList: true, characterData: true, subtree: true });
      document.addEventListener('change', function () { setTimeout(updatePrice, 30); }, true);
      document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('.nt-variant-btn')) setTimeout(updatePrice, 30); }, true);
      return;
    }
    setTimeout(init, 300);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
