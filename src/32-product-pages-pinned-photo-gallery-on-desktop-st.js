/*
Product pages (Dec 2026): pinned photo gallery on desktop. Styles are in Custom CSS.
*/
(function () {
  /* Desktop: pin the product photos while the text column scrolls. Only when the photos fit in the window. */
  function ready(fn) { if (document.readyState !== 'loading') fn(); else document.addEventListener('DOMContentLoaded', fn); }
  ready(function () {
    var pd = document.querySelector('.product-detail');
    if (!pd || document.body.classList.contains('sqs-edit-mode-active')) return;
    var g = pd.querySelector('.product-gallery'), m = pd.querySelector('.product-meta');
    if (!g || !m) return;
    function check() {
      var ok = window.innerWidth >= 768 && g.offsetHeight + 48 <= window.innerHeight && m.offsetHeight > g.offsetHeight + 40;
      pd.classList.toggle('nt-sticky-gallery', ok);
    }
    check();
    window.addEventListener('resize', check);
    window.addEventListener('load', check);
    setTimeout(check, 1500);
    if (window.ResizeObserver) new ResizeObserver(check).observe(m);
  });
})();
