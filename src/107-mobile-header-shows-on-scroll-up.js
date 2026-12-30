/* Phones: the header slides away while scrolling down and comes back as soon as you scroll up,
   so the menu is always one small scroll away. Mid-page it shows just the logo/menu row (the announcement bar stays tucked up). */
(function () {
  if (window.self !== window.top) return;
  var mq = window.matchMedia('(max-width: 767px)');
  var hd, bar, last = 0, ticking = false;
  function setBar() { if (bar) document.documentElement.style.setProperty('--nt-bar-h', bar.offsetHeight + 'px'); }
  function update() {
    ticking = false;
    if (!hd || !mq.matches) return;
    var y = window.pageYOffset || 0, h = hd.offsetHeight;
    if (document.body.classList.contains('header--menu-open')) { last = y; return; }
    if (y <= h) { hd.classList.remove('nt-hh-hide', 'nt-hh-peek'); }
    else if (y > last + 6) { hd.classList.add('nt-hh-hide'); hd.classList.remove('nt-hh-peek'); }
    else if (y < last - 6) { hd.classList.remove('nt-hh-hide'); hd.classList.add('nt-hh-peek'); }
    if (Math.abs(y - last) > 6 || y <= h) last = y;
  }
  function init() {
    hd = document.getElementById('header'); if (!hd) return;
    bar = hd.querySelector('.header-announcement-bar-wrapper');
    document.documentElement.classList.add('nt-hh');
    setBar(); last = window.pageYOffset || 0;
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    window.addEventListener('resize', function () { setBar(); update(); });
    // the bar can be closed with its ×
    if (bar) new MutationObserver(setBar).observe(bar, { attributes: true, childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
