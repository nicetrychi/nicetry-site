(function () {
  if (window.self !== window.top) return; // not in the page editor
  if (location.pathname.replace(/\/+$/, '') !== '') return; // homepage only

  var TEXT = {
    eyebrow: 'An independent shop in Chicago',
    headline: 'Small shop. Big opinions.',
    body: 'Everything here is picked by hand, mostly from small studios and makers we love. No warehouse, no algorithm, no corporate buyers. Just cool stuff we’d happily keep for ourselves.',
    stats: [
      ['50+', 'independent makers + studios'],
      ['100%', 'picked by hand'],
      ['0', 'private equity firms']
    ],
    button: 'More about us',
    link: '/about'
  };
  var BEFORE = 'section[data-section-id="6a8cc1e372676961a942a90b"]'; // the newsletter sign-up section

  function build() {
    if (document.querySelector('.nt-hi')) return true;
    var target = document.querySelector(BEFORE);
    if (!target) return false;
    var s = document.createElement('section');
    s.className = 'nt-hi';
    s.setAttribute('aria-labelledby', 'nt-hi-h');
    s.innerHTML =
      '<div class="nt-hi-in">' +
        '<p class="nt-hi-eyebrow">' + TEXT.eyebrow + '</p>' +
        '<h2 class="nt-hi-h" id="nt-hi-h">' + TEXT.headline + '</h2>' +
        '<p class="nt-hi-p">' + TEXT.body + '</p>' +
        '<ul class="nt-hi-stats">' +
          TEXT.stats.map(function (x) { return '<li><b>' + x[0] + '</b>' + x[1] + '</li>'; }).join('') +
        '</ul>' +
        '<a class="nt-hi-btn" href="' + TEXT.link + '">' + TEXT.button + '</a>' +
      '</div>';
    target.parentNode.insertBefore(s, target);
    return true;
  }
  if (!build()) {
    var obs = new MutationObserver(function () { if (build()) obs.disconnect(); });
    obs.observe(document.documentElement, { childList: true, subtree: true });
  }
})();
