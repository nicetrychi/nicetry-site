/*
Product pages (Dec 2026): pinned photo gallery on desktop. Styles are in Custom CSS.
*/
(function () {
  /* Desktop: pin the product photos while the text column scrolls. Photos taller than the window pin at their bottom edge. */
  function ready(fn) { if (document.readyState !== 'loading') fn(); else document.addEventListener('DOMContentLoaded', fn); }
  ready(function () {
    var pd = document.querySelector('.product-detail');
    if (!pd || document.body.classList.contains('sqs-edit-mode-active')) return;
    var g = pd.querySelector('.product-gallery'), m = pd.querySelector('.product-meta');
    if (!g || !m) return;
    function check() {
      /* Pin on desktop whenever the text column is longer than the photos.
         If the photos are taller than the window, they scroll until their bottom edge shows, then pin there. */
      var gh = g.offsetHeight;
      var ok = window.innerWidth >= 768 && m.offsetHeight > gh + 40;
      pd.classList.toggle('nt-sticky-gallery', ok);
      if (ok) g.style.setProperty('top', Math.min(24, window.innerHeight - gh - 24) + 'px', 'important');
      else g.style.removeProperty('top');
    }
    check();
    window.addEventListener('resize', check);
    window.addEventListener('load', check);
    setTimeout(check, 1500);
    if (window.ResizeObserver) { var ro = new ResizeObserver(check); ro.observe(m); ro.observe(g); }
  });
})();
