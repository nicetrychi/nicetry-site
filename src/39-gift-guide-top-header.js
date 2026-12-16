(function () {
  if (!/\/2026-holiday-gift-guide\/?$/.test(location.pathname)) return;
  function build() {
    if (document.querySelector('.nt-gg-head') || document.body.classList.contains('sqs-edit-mode-active')) return;
    var first = document.querySelector('article section[data-section-id]');
    if (!first) return;
    var chips = [
      ['breakfast-person', 'The breakfast person'],
      ['game-night-regular', 'The game-night regular'],
      ['home-cook', 'The home cook'],
      ['host', 'The host'],
      ['list-maker', 'The list-maker'],
      ['life-of-the-party', 'The life of the party'],
      ['shelf-stylist', 'The shelf stylist']
    ].map(function (c) { return '<a href="#' + c[0] + '">' + c[1] + '</a>'; }).join('');
    var el = document.createElement('div');
    el.className = 'nt-gg-head';
    el.innerHTML =
      '<p class="nt-gg-eyebrow">Holiday 2026</p>' +
      '<h1>The Gift Guide</h1>' +
      '<p class="nt-gg-sub">Gifts for everyone on your list, from the coffee snob to the friend who alphabetizes their spices. Pick your person below.</p>' +
      '<nav class="nt-gg-chips" aria-label="Jump to a gift guide section">' + chips + '</nav>' +
      '<p class="nt-gg-ps"><a href="#letter">P.S. A note from our chief try-hard \u2193</a></p>';
    first.parentNode.insertBefore(el, first);
    if (!document.querySelector('link[href*="Reenie+Beanie"]')) {
      var fl = document.createElement('link');
      fl.rel = 'stylesheet';
      fl.href = 'https://fonts.googleapis.com/css2?family=Reenie+Beanie&display=swap';
      document.head.appendChild(fl);
    }
    var letter = document.querySelector('section[data-section-id="6af20ec8af79682fd80a58e5"]');
    if (letter) letter.querySelectorAll('.sqs-html-content p').forEach(function (p) {
      if (p.textContent.trim() === 'Kristin') p.classList.add('nt-gg-signature');
    });
    first.classList.add('nt-gg-first');
    function pad() {
      var h = document.querySelector('#header');
      var b = h ? Math.round(h.getBoundingClientRect().bottom + window.pageYOffset) : 0;
      el.style.paddingTop = (b + (window.innerWidth <= 640 ? 22 : 30)) + 'px';
    }
    pad();
    window.addEventListener('resize', pad);
    setTimeout(pad, 800);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build);
  else build();
})();
