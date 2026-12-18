/* Nice Try: "1 / Set of 2" option buttons on products people buy in pairs (same look as other option buttons).
   Set of 2 sets the quantity to 2 and shows the pair price.
   - Dessert coupe: Squarespace automatic discount "Coupes are better in pairs: 2 for $58" (buy 1, get the 2nd $6 off) applies at checkout.
   - Carretto Aperitivo Glass: no discount, just a one-tap pair (Dec 2026). Button reads plain "Set of 2" (plainLabel), matching the mill set. */
(function () {
  var CFG = {
    '/shop/p/italian-stainless-steel-dessert-cup': { one: '1 coupe', pair: 58, save: 6 },
    '/shop/p/carretto-aperitivo-glass': { one: '1 glass', pair: 0, save: 0, plainLabel: true }
  };
  var cfg = CFG[location.pathname.replace(/\/$/, '')];
  if (!cfg) return;
  var PAIR, row, basePrice;
  function qtyInput() { return document.querySelector('.product-detail .product-quantity-input input, .ProductItem-details .product-quantity-input input'); }
  function qty() { var el = qtyInput(); return Math.max(1, parseInt(el && el.value, 10) || 1); }
  function setQty(n) {
    var el = qtyInput(); if (!el) return;
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, String(n));
    el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true }));
  }
  function priceEl() { return document.querySelector('.product-detail .product-price, .ProductItem-details .product-price'); }
  function render() {
    if (!row) return;
    var q = qty();
    row.querySelectorAll('.nt-variant-btn').forEach(function (b) {
      var on = +b.getAttribute('data-q') === q;
      b.classList.toggle('is-selected', on); b.setAttribute('aria-checked', on ? 'true' : 'false');
    });
    var p = priceEl(); if (!p) return;
    if (basePrice == null) basePrice = p.innerHTML;
    var want = q === 2 ? '$' + PAIR.toFixed(2) + (!cfg.save ? '' : ' <span class="nt-coupe-save" style="font-size:.55em !important;color:#FF5D3D !important;font-weight:700 !important;vertical-align:middle;margin-left:.4em">You save $' + cfg.save + '</span>') : basePrice;
    if (p.innerHTML !== want) p.innerHTML = want;
  }
  function build() {
    var ac = document.querySelector('.product-detail .product-add-to-cart, .ProductItem-details .product-add-to-cart');
    if (!ac) return false;
    if (document.querySelector('.nt-coupe-opts')) return true;
    var p0 = priceEl(); var one = p0 ? parseFloat(p0.textContent.replace(/[^0-9.]/g, '')) : 0;
    if (!one || !qtyInput()) return false;
    PAIR = cfg.pair || one * 2;
    var box = document.createElement('div'); box.className = 'nt-coupe-opts';
    var t = document.createElement('div'); t.className = 'variant-option-title title'; t.textContent = 'Buy:';
    row = document.createElement('div'); row.className = 'nt-variant-buttons';
    row.setAttribute('role', 'radiogroup'); row.setAttribute('aria-label', 'How many');
    [[1, cfg.one], [2, cfg.plainLabel ? 'Set of 2' : 'Set of 2 ($' + (PAIR % 1 ? PAIR.toFixed(2) : PAIR) + ')']].forEach(function (o) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'nt-variant-btn';
      b.setAttribute('role', 'radio'); b.setAttribute('data-q', o[0]); b.textContent = o[1];
      b.addEventListener('click', function (e) { e.preventDefault(); setQty(o[0]); render(); });
      row.appendChild(b);
    });
    box.appendChild(t); box.appendChild(row);
    ac.parentNode.insertBefore(box, ac);
    document.addEventListener('input', function (e) { if (e.target.closest && e.target.closest('.product-quantity-input')) render(); }, true);
    document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('.product-quantity-input')) setTimeout(render, 30); }, true);
    render();
    return true;
  }
  var tries = 0;
  (function wait() { if (!build() && ++tries < 40) setTimeout(wait, 150); })();
})();
