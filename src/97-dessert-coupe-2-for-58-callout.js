/* Nice Try: Italian Dessert Coupe page. Callout for the automatic discount
   "Coupes are better in pairs: 2 for $58" (buy 1, get the 2nd $6 off, repeats per pair).
   Reuses the peach .nt-nb-deal box styles from src/95. */
(function () {
  if (location.pathname.replace(/\/$/, '') !== '/shop/p/italian-stainless-steel-dessert-cup') return;
  var ONE = 32, PAIR = 58, line, btn;
  function qtyInput() { return document.querySelector('.product-detail .product-quantity-input input, .ProductItem-details .product-quantity-input input'); }
  function qty() { var el = qtyInput(); return Math.max(1, parseInt(el && el.value, 10) || 1); }
  function render() {
    if (!line) return;
    var q = qty(), pairs = Math.floor(q / 2), total = pairs * PAIR + (q % 2) * ONE;
    if (q < 2) { line.textContent = 'Add a second and save $6. The pair price comes off at checkout.'; btn.hidden = false; }
    else { line.textContent = q + ' coupes for $' + total + ' after the pair discount at checkout.'; btn.hidden = true; }
  }
  function build() {
    var ac = document.querySelector('.product-detail .product-add-to-cart, .ProductItem-details .product-add-to-cart');
    if (!ac) return false;
    if (document.querySelector('.nt-coupe-deal')) return true;
    var box = document.createElement('div'); box.className = 'nt-nb-deal nt-coupe-deal';
    var h = document.createElement('p'); h.className = 'nt-nb-deal-head'; h.textContent = 'Better in pairs: 2 for $58';
    line = document.createElement('p'); line.className = 'nt-nb-deal-line';
    btn = document.createElement('button'); btn.type = 'button'; btn.className = 'nt-nb-peek nt-coupe-two'; btn.textContent = 'Make it 2';
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      var el = qtyInput(); if (!el) return;
      var set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
      set.call(el, '2');
      el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true }));
      render();
    });
    box.appendChild(h); box.appendChild(line); box.appendChild(btn);
    ac.parentNode.insertBefore(box, ac);
    document.addEventListener('input', function (e) { if (e.target.closest && e.target.closest('.product-quantity-input')) render(); }, true);
    document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('.product-quantity-input')) setTimeout(render, 30); }, true);
    render();
    return true;
  }
  var tries = 0;
  (function wait() { if (!build() && ++tries < 40) setTimeout(wait, 150); })();
})();
