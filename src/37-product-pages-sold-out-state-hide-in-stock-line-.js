/*
Product pages (Dec 2026): sold-out state (hide "In stock" line, grey sticky bar). Styles are in Custom CSS.
*/
(function () {
  /* Product pages: when the selected item is sold out, hide the "In stock and ready to ship" line
     and keep the phone sticky "Add to cart" bar in sync (greyed out, "Sold out"). */
  function ready(fn) { if (document.readyState !== 'loading') fn(); else document.addEventListener('DOMContentLoaded', fn); }
  ready(function () {
    var detail = document.querySelector('.product-detail');
    if (!detail || document.body.classList.contains('sqs-edit-mode-active')) return;
    var main = Array.prototype.filter.call(detail.querySelectorAll('.product-meta .sqs-add-to-cart-button'), function (b) { return !b.closest('.product-add-ons'); })[0];
    if (!main) return;
    var sticky = null, label = '';
    function inStockLine() {
      var box = detail.querySelector('.nt-ship-box');
      if (!box) return null;
      return Array.prototype.filter.call(box.querySelectorAll('li, p, div'), function (e) { return /^\s*in stock/i.test(e.textContent) && !e.querySelector('li, p'); })[0] || null;
    }
    function sync() {
      var off = main.disabled;
      detail.classList.toggle('nt-is-soldout', off);
      var line = inStockLine();
      if (line) line.style.display = off ? 'none' : '';
      if (sticky) {
        sticky.disabled = off;
        sticky.classList.toggle('is-soldout', off);
        sticky.textContent = off ? 'Sold out' : label;
      }
    }
    new MutationObserver(sync).observe(main, { attributes: true, attributeFilter: ['disabled'], childList: true, subtree: true });
    var tries = 0;
    (function wait() {
      sticky = document.querySelector('.nt-sticky-atc .nt-sticky-btn');
      if (sticky && !label) label = sticky.textContent;
      sync();
      if ((!sticky || !inStockLine()) && ++tries < 40) setTimeout(wait, 250);
    })();
  });
})();
