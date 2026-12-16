/*
nt-alt-fallback: product photos with no alt text get the product's name (for screen readers and image search).
     Alt text set on the image in Squarespace always wins.
*/
(function () {
  function nameFor(img) {
    var card = img.closest('.product-block, .product-list-item, .summary-item, .nt-tray');
    if (card) {
      var t = card.querySelector('.product-title, .product-list-item-title, .summary-title, .nt-tray-prod span');
      if (t && t.textContent.trim()) return t.textContent.trim();
    }
    if (img.closest('.ProductItem-gallery, .product-gallery, .ProductItem')) {
      var h = document.querySelector('.ProductItem-details-title, .product-title, h1');
      if (h && h.textContent.trim()) return h.textContent.trim();
    }
    return '';
  }
  function fix() {
    document.querySelectorAll('img:not([alt]), img[alt=""]').forEach(function (img) {
      if (img.closest('.nt-swatch')) return;
      var n = nameFor(img);
      if (n) img.setAttribute('alt', n);
    });
  }
  var t = null;
  function soon() { clearTimeout(t); t = setTimeout(fix, 200); }
  function start() { fix(); new MutationObserver(soon).observe(document.body, { childList: true, subtree: true }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
