/* Nice Try (Dec 2026): Clear Vinyl + Act of Keeping travel notebook covers, Commonplace Notebook Set, Hoptimist Bumble Oak, Hoptimist Lamp Chrome. "Watch how it works" link after the description's last paragraph, before the Product Details sections (both desktop and phone copies).
   Video starts at 1:58, where the cover setup begins.
   Opens Cloth & Paper's YouTube video in a pop-up. Nothing from YouTube loads until it's tapped (page stays fast);
   closing the pop-up removes the player so it stops. Uses youtube-nocookie and rel=0 (end suggestions limited to
   the same channel). Swap VIDEO for a self-hosted file later if Cloth & Paper shares one. */
(function () {
  var PAGES = {
    '/shop/p/clear-vinyl-travel-notebook-cover': { id: '2sFfFPae-js', start: 118 },
    '/shop/p/act-of-keeping-notebook-cover': { id: '2sFfFPae-js', start: 118 }, // same mechanism; video shows the plain clear cover
    '/shop/p/commonplace-notebook-set': { id: 'DnoKFyySlIM', start: 0 },
    '/shop/p/hoptimist-bumble-oak': { id: 'cathJGmWU-A', start: 0, label: 'Watch it bobble' }, // Hoptimist Bumble, Oak
    '/shop/p/hoptimist-lamp-chrome': { id: 'P4qDmahbF-A', start: 0, label: 'See it light up' } // shown in brown; chrome appears in the lineup ~0:14
  };
  var CFG = PAGES[location.pathname.replace(/\/$/, '')];
  if (!CFG) return;
  var VIDEO = CFG.id;
  var box, last;
  function close() {
    if (!box) return;
    box.hidden = true; box.querySelector('.nt-vid-frame').innerHTML = '';
    document.documentElement.classList.remove('nt-nb-noscroll');
    if (last) last.focus();
  }
  function open(from) {
    last = from;
    if (!box) {
      box = document.createElement('div'); box.className = 'nt-vid-box'; box.hidden = true;
      box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'How the cover works');
      box.innerHTML = '<div class="nt-vid-card"><button type="button" class="nt-vid-close" aria-label="Close">\u00d7</button><div class="nt-vid-frame"></div></div>';
      document.body.appendChild(box);
      box.addEventListener('click', function (e) { if (e.target === box || e.target.closest('.nt-vid-close')) close(); });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && box && !box.hidden) close(); });
    }
    box.querySelector('.nt-vid-frame').innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + VIDEO +
      '?autoplay=1&rel=0&modestbranding=1&playsinline=1&start=' + (CFG.start || 0) + '" title="How it works" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>';
    box.hidden = false; document.documentElement.classList.add('nt-nb-noscroll');
    box.querySelector('.nt-vid-close').focus();
    if (window.gtag) window.gtag('event', 'video_open', { item_name: document.title.split('|')[0].trim(), video_id: VIDEO });
  }
  function build() {
    var descs = document.querySelectorAll('.product-detail .product-description, .ProductItem-details .product-description');
    if (!descs.length) return false;
    if (document.querySelector('.nt-vid-link')) return true;
    descs.forEach(function (d) {
      // after the last paragraph of the description text (not inside the Product Details / About accordions)
      // [details] ... [/details] markers become accordions (src/11); stop at the first marker in case they aren't built yet
      var ps = [], hitMarker = false;
      [].forEach.call(d.querySelectorAll('p'), function (x) {
        var t = x.textContent.trim();
        if (/^\[\/?details/i.test(t)) hitMarker = true;
        if (!hitMarker && t && !x.closest('details, .accordion-item, [class*="accordion"]')) ps.push(x);
      });
      var first = ps[ps.length - 1];
      var acc = d.querySelector('details.product-details-section');
      if (acc && (!first || (first.compareDocumentPosition(acc) & Node.DOCUMENT_POSITION_PRECEDING))) first = null;
      var b = document.createElement('button'); b.type = 'button'; b.className = 'nt-vid-link';
      b.innerHTML = '<span class="nt-vid-play" aria-hidden="true">\u25B6\uFE0E</span><span class="nt-vid-text">' + (CFG.label || 'Watch how it works') + '</span>';
      b.addEventListener('click', function (e) { e.preventDefault(); open(b); });
      if (first && first.parentNode) first.parentNode.insertBefore(b, first.nextSibling); else if (acc) acc.parentNode.insertBefore(b, acc); else d.appendChild(b);
    });
    return true;
  }
  var tries = 0;
  (function wait() { if (!build() && ++tries < 40) setTimeout(wait, 150); })();
})();
