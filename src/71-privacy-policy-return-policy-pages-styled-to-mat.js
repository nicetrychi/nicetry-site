(function () {
  var PAGES = {
    '/privacy-policy': { short: 'The short version: we never sell your data. Want to see, fix or delete what we have? Email k@nicetrychi.com.', cta: 'Questions about your data?', ctaText: 'Ask us anything about how we handle your information and we’ll get back to you.' },
    '/return-policy': { short: 'The short version: you have 30 days to return unopened items, and if something arrives damaged, we’ll make it right.', cta: 'Need to start a return?', ctaText: 'Email us your order number and what’s going on, and we’ll send you instructions.' }
  };
  var cfg = PAGES[location.pathname.replace(/\/$/, '')];
  if (!cfg || window.self !== window.top) return; // not inside the Squarespace editor
  document.documentElement.classList.add('nt-legal');
  var EMAIL = 'k@nicetrychi.com';
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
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
    var sec = art.querySelector('.page-section');
    if (!sec) return;
    var title = sec.querySelector('h1, h2'), titleText = title ? title.textContent.trim() : document.title.split('|')[0].trim();
    // the small "Effective ..." line and the title live in their own blocks; hide those and rebuild them in the header
    var date = '';
    Array.prototype.forEach.call(sec.querySelectorAll('.fe-block'), function (b) {
      var t = (b.querySelector('.sqs-html-content') || b).textContent.trim();
      if (title && b.contains(title)) b.classList.add('ntL-hide');
      else if (/^effective\b/i.test(t) && t.length < 60) { date = t; b.classList.add('ntL-hide'); }
    });
    var heads = sec.querySelectorAll('.sqs-html-content h3'), toc = [];
    Array.prototype.forEach.call(heads, function (h, i) {
      var num = ('0' + (i + 1)).slice(-2);
      h.id = h.id || 'section-' + h.textContent.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      var eb = document.createElement('p'); eb.className = 'ntF-eyebrow'; eb.textContent = num;
      h.parentNode.insertBefore(eb, h);
      toc.push('<li><a href="#' + h.id + '"><span>' + num + '</span>' + esc(h.textContent.trim().replace(/\?$/, '')) + '</a></li>');
    });
    var hero = document.createElement('section');
    hero.className = 'ntL-hero';
    hero.innerHTML = '<div><p class="ntF-eyebrow">Legal</p><h1>' + esc(titleText) + '</h1>' + (date ? '<p class="ntL-date">' + esc(date) + '</p>' : '') +
      '<p class="ntL-short">' + esc(cfg.short) + '</p></div>' +
      (toc.length ? '<nav class="ntL-toc" aria-label="On this page"><p class="ntF-eyebrow">On this page</p><ol>' + toc.join('') + '</ol></nav>' : '');
    sec.parentNode.insertBefore(hero, sec);
    // the site header sits on top of the first section: give the new header room for it, and take that room off the old one
    var hdr = document.querySelector('#header, header');
    var hh = hdr ? Math.round(hdr.getBoundingClientRect().bottom) : 0;
    var secPad = parseFloat(getComputedStyle(sec).paddingTop) || 0;
    hero.style.paddingTop = (hh + (window.matchMedia('(max-width: 767px)').matches ? 40 : 64)) + 'px';
    if (secPad > 40) sec.style.paddingTop = '0px';
    // typed "●" bullets become the same orange squares as real lists
    Array.prototype.forEach.call(sec.querySelectorAll('.sqs-html-content p'), function (p) {
      var f = p.firstChild;
      if (f && f.nodeType === 3 && /^\s*[●•▪◦]\s*/.test(f.nodeValue)) { f.nodeValue = f.nodeValue.replace(/^\s*[●•▪◦]\s*/, ''); p.classList.add('ntL-bullet'); }
    });
    linkEmails(art);
    sec.insertAdjacentHTML('afterend',
      '<section class="ntF-cta"><p class="ntF-eyebrow">' + esc(cfg.cta) + '</p><h2>Say hi.</h2><p>' + esc(cfg.ctaText) + '</p>' +
      '<a class="ntF-btn" href="mailto:' + EMAIL + '">Email us</a></section>');
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
