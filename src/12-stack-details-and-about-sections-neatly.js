/*
Stack "Details" and "About" sections neatly
*/
(function () {
  var GAP = 0; // space (px) between the two sections; 0 = stacked flush
  var timer;

  function addStyles() {
    if (document.getElementById('stack-sections-styles')) return;
    var style = document.createElement('style');
    style.id = 'stack-sections-styles';
    style.textContent = '.product-details-section.stack-with-bio { border-bottom: 0; margin-bottom: 0; }';
    document.head.appendChild(style);
  }

  function visible(el) {
    return !!(el && el.offsetParent !== null);
  }

  function tidy() {
    // Start clean each time (handles resizing between mobile and desktop)
    document.querySelectorAll('.stack-with-bio').forEach(function (el) {
      el.classList.remove('stack-with-bio');
    });

    var bio = document.querySelector('.author-bio');
    if (!bio) return;
    bio.style.marginTop = '';

    // The last visible Details section that comes before the About section
    var target = null;
    document.querySelectorAll('.product-details-section').forEach(function (d) {
      if (!visible(d)) return;
      if (d.compareDocumentPosition(bio) & Node.DOCUMENT_POSITION_FOLLOWING) target = d;
    });
    if (!target || target.nextElementSibling) return; // other content follows Details

    target.classList.add('stack-with-bio');

    // Only stack if the two are close together (nothing else sits between them)
    var gap = bio.getBoundingClientRect().top - target.getBoundingClientRect().bottom;
    if (gap < 0 || gap > 120) {
      target.classList.remove('stack-with-bio');
      return;
    }

    // Close the gap down to GAP, checking the result a few times
    var m = parseFloat(getComputedStyle(bio).marginTop) || 0;
    for (var i = 0; i < 3; i++) {
      gap = bio.getBoundingClientRect().top - target.getBoundingClientRect().bottom - GAP;
      if (Math.abs(gap) < 0.5) break;
      m -= gap;
      bio.style.marginTop = m + 'px';
    }
  }

  function schedule(delay) {
    clearTimeout(timer);
    timer = setTimeout(tidy, delay);
  }

  function init() {
    addStyles();
    tidy();
    // The About section can appear a moment after the page loads
    new MutationObserver(function () { schedule(150); }).observe(document.body, {
      childList: true,
      subtree: true
    });
    window.addEventListener('resize', function () { schedule(400); });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
