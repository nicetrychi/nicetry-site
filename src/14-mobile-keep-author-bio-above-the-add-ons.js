/*
Mobile: keep author bio above the add-ons
*/
(function () {
  var timer;

  function arrange() {
    var bio = document.querySelector('.author-bio');
    var mobileDesc = document.querySelector('.product-description.hidden-up-md');
    if (!bio || !mobileDesc || mobileDesc.offsetParent === null) return; // desktop or no bio

    var before = document.querySelector('.addons-heading') || document.querySelector('.product-add-ons');
    if (!before) return; // product has no add-ons

    if (bio.nextElementSibling !== before) {
      before.insertAdjacentElement('beforebegin', bio);
    }
  }

  function schedule(delay) {
    clearTimeout(timer);
    timer = setTimeout(arrange, delay);
  }

  function init() {
    arrange();
    // The bio, heading and add-ons can all appear after the page loads
    new MutationObserver(function () { schedule(100); }).observe(document.body, {
      childList: true,
      subtree: true
    });
    window.addEventListener('resize', function () { schedule(300); });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
