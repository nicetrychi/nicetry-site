(function () {
  if (!/^\/faq\/?$/.test(location.pathname) || window.self !== window.top) return; // not inside the Squarespace editor
  document.documentElement.classList.add('nt-faq');
  var EMAIL = 'k@nicetrychi.com';
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function eyebrow(text) { var p = document.createElement('p'); p.className = 'ntF-eyebrow'; p.textContent = text; return p; }
  function linkEmails(root) {
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n, hits = [];
    while ((n = w.nextNode())) if (n.nodeValue.indexOf(EMAIL) > -1 && !(n.parentNode.closest && n.parentNode.closest('a'))) hits.push(n);
    hits.forEach(function (t) {
      var parts = t.nodeValue.split(EMAIL), frag = document.createDocumentFragment();
      parts.forEach(function (s, i) { if (i) { var a = document.createElement('a'); a.href = 'mailto:' + EMAIL; a.textContent = EMAIL; frag.appendChild(a); } if (s) frag.appendChild(document.createTextNode(s)); });
      t.parentNode.replaceChild(frag, t);
    });
  }
  function run() {
    var art = document.querySelector('article');
    if (!art || art.querySelector('.ntL-hero')) return;
    var secs = art.querySelectorAll('.page-section');
    if (!secs.length) return;
    // header in the same layout as the policy pages: title + short version + quick facts on the left, "On this page" on the right
    var top = secs[0], h1 = top.querySelector('h1, h2');
    var title = h1 ? h1.textContent.trim() : 'Shipping & FAQ';
    var introP = Array.prototype.filter.call(top.querySelectorAll('.sqs-html-content p'), function (p) { return p.textContent.trim().length > 20; })[0];
    var intro = introP ? introP.textContent.trim() : '';
    var hot = new Date() <= new Date(2026, 11, 16, 23, 59);
    var facts = ['Free US shipping over $' + (window.NT_FS || 100), 'Delivery in 4\u20136 days', '30-day returns', 'Ships from Chicago'];
    var toc = [], n = 0;
    Array.prototype.forEach.call(secs, function (s, i) {
      if (!i) return;
      var h = s.querySelector('h3, h2');
      if (!h) return;
      var num = ('0' + (++n)).slice(-2);
      h.id = h.id || 'section-' + h.textContent.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      if (!(h.previousElementSibling && h.previousElementSibling.className === 'ntF-eyebrow')) h.parentNode.insertBefore(eyebrow(num), h);
      toc.push('<li><a href="#' + h.id + '"><span>' + num + '</span>' + esc(h.textContent.trim()) + '</a></li>');
    });
    var hero = document.createElement('section');
    hero.className = 'ntL-hero';
    hero.innerHTML = '<div><p class="ntF-eyebrow">Help</p><h1>' + esc(title) + '</h1>' +
      (intro ? '<p class="ntL-short">' + esc(intro) + '</p>' : '') +
      '<ul class="ntF-facts">' + (Date.now() >= Date.UTC(2026, 11, 23, 6, 0, 0) && Date.now() < Date.UTC(2026, 11, 31, 23, 0, 0) ? '<li class="is-hot">Holiday break: orders ship Sat, Jan 2</li>' : '') + (hot ? '<li class="is-hot">Order by Wed, Dec 16 for Christmas</li>' : '') + facts.map(function (f) { return '<li>' + f + '</li>'; }).join('') + '</ul></div>' +
      (toc.length ? '<nav class="ntL-toc" aria-label="On this page"><p class="ntF-eyebrow">On this page</p><ol>' + toc.join('') + '</ol></nav>' : '');
    top.parentNode.insertBefore(hero, top);
    top.classList.add('ntF-hidden');
    var hdr = document.querySelector('#header, header');
    var hh = hdr ? Math.round(hdr.getBoundingClientRect().bottom) : 0;
    hero.style.paddingTop = (hh + (window.matchMedia('(max-width: 767px)').matches ? 40 : 64)) + 'px';
    linkEmails(art);
    var last = secs[secs.length - 1];
    if (last) last.insertAdjacentHTML('afterend',
      '<section class="ntF-cta"><p class="ntF-eyebrow">Still stuck?</p><h2>Say hi.</h2>' +
      '<p>Questions about an order, a gift or a product? Send us a note and we\u2019ll get back to you.</p>' +
      '<a class="ntF-btn" href="mailto:' + EMAIL + '">Email us</a></section>');
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
