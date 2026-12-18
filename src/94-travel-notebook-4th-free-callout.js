/* Nice Try: Travel Notebook (Pocket Plus) page. Callout for the "4th notebook free" automatic discount
   (Squarespace discount "Your 4th notebook's on us": buy 3, get 1 free, any styles). Cross-links the covers. */
(function () {
  if (location.pathname.replace(/\/$/, '') !== '/shop/p/travel-notebook-pocket-plus') return;
  var FREE4 = false; // true when the Squarespace "Your 4th notebook's on us" discount is active
  var box, line;
  function qty() {
    var el = document.querySelector('.product-detail .product-quantity-input input, .ProductItem-details .product-quantity-input input');
    return Math.max(1, parseInt(el && el.value, 10) || 1);
  }
  function render() {
    if (!line) return;
    var q = qty();
    line.textContent = q === 3 ? 'Make it 4 and the 4th is on us.'
      : q >= 4 ? 'Your free notebook' + (q >= 8 ? 's come' : ' comes') + ' off at checkout.'
      : 'Mix any styles. The discount comes off at checkout.';
  }
  function build() {
    var ac = document.querySelector('.product-detail .product-add-to-cart, .ProductItem-details .product-add-to-cart');
    if (!ac) return false;
    if (document.querySelector('.nt-nb-deal')) return true;
    box = document.createElement('div'); box.className = 'nt-nb-deal';
    var h = document.createElement('p'); h.className = 'nt-nb-deal-head'; h.textContent = 'Buy 3, get your 4th free';
    line = document.createElement('p'); line.className = 'nt-nb-deal-line';
    var more = document.createElement('p'); more.className = 'nt-nb-deal-more';
    more.innerHTML = 'Need somewhere to keep them? The <a href="/shop/p/clear-vinyl-travel-notebook-cover">Clear Vinyl</a> and <a href="/shop/p/act-of-keeping-notebook-cover">Act of Keeping</a> covers hold four.';
    if (FREE4) { box.appendChild(h); box.appendChild(line); } else { box.classList.add('is-plain'); line = null; }
    box.appendChild(more);
    ac.parentNode.insertBefore(box, ac);
    document.addEventListener('input', function (e) { if (e.target.closest && e.target.closest('.product-quantity-input')) render(); }, true);
    document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('.product-quantity-input')) setTimeout(render, 30); }, true);
    render();
    return true;
  }
  var tries = 0;
  (function wait() { if (!build() && ++tries < 40) setTimeout(wait, 150); })();
})();
