/* Nice Try 2027 redesign, homepage pieces. Only runs when <html> has .nt-rd (see 000c switch).
   Builds the new hero, the gift card strip and "Who's picking", and lays the puzzles round-up on the 4-column grid.
   Copy lives here; Stuff We Love, Shop by collection, the puzzles round-up and the newsletter stay editable in Squarespace. */
(function () {
  if (window.self !== window.top) return;
  // hero photo in three sizes (4:3 crop of the kitchen photo, from img/ in this repo). The preload script in Header Code Injection must list the same files.
  var HERO_BASE = 'https://cdn.jsdelivr.net/gh/nicetrychi/nicetry-site@90fbc08741ed1d31a43cd102851de3302a83be28/img/hero-kitchen-';
  var HERO_IMG = HERO_BASE + '1104.webp';
  var HERO_SET = HERO_BASE + '640.webp 640w, ' + HERO_BASE + '828.webp 828w, ' + HERO_BASE + '1104.webp 1104w';
  var WHO_IMG = 'https://static1.squarespace.com/static/67b1089d1a3ae9357cfc065e/t/6b340df85708b369dae8127e/1798573560796/nt-who-boxes.jpg';
  var SHOW_WHO = false; // "Who's picking" is off for now; true builds it (also needs display:block back in 104)
  var COPY = {
    h1: 'Cool stuff for coolish people.',
    intro: 'Home goods, accessories and gifts from small makers and studios, hand-picked by and for people who notice the details.',
    pictured: [['Upton Record + Book Stand, Pale Yellow', '/shop/p/upton-lp-book-stand']],
    strip: ['Gift cards, emailed instantly.', 'For the one you remembered at 11pm.', 'Buy a gift card →', '/shop/p/nice-try-e-gift-card'],
    whoEb: "Who's picking",
    whoH: 'Small shop. Big opinions.',
    whoP: "Hi, I'm Kristin. Nice Try is my shop of home goods and gifts from small studios, chosen in Chicago with unreasonable care. If it's here, I'd put it in my own home, and I probably already have.",
    whoNote: 'Online for now. A Chicago storefront is coming soon.'
  };
  function on() { return document.documentElement.classList.contains('nt-rd'); }
  function isHome() { return location.pathname === '/' || location.pathname === ''; }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function sec(id) { return document.querySelector('section[data-section-id^="' + id + '"]'); }

  function hero() {
    if (document.querySelector('.nt-rd-hero')) return;
    var old = sec('6af24ef3'); if (!old) return;
    var pic = COPY.pictured.map(function (p) { return '<a href="' + p[1] + '">' + esc(p[0]) + '</a>'; }).join(', ');
    var s = el('section', 'nt-rd-hero');
    s.setAttribute('aria-label', 'Intro');
    s.innerHTML = '<div class="nt-rd-wrap"><div class="nt-rd-top"><h1>' + esc(COPY.h1) + '</h1><div class="nt-rd-side"><p>' + esc(COPY.intro) +
      '</p><div class="nt-rd-btns"><a class="nt-rd-btn is-solid" href="/shop?best=1">Shop bestsellers</a><a class="nt-rd-btn is-line" href="/shop">Shop everything</a></div></div></div>' +
      '<figure><img src="' + HERO_IMG + '" srcset="' + HERO_SET + '" sizes="(max-width: 767px) 88vw, 95vw" width="1104" height="828" alt="A cookbook open on the Upton Record + Book Stand in pale yellow, on a sunny kitchen counter" fetchpriority="high"><figcaption>Pictured: ' + pic + '</figcaption></figure></div>';
    old.parentNode.insertBefore(s, old);
    // the site header floats over the first section, so push the hero down by its height
    var hd = document.querySelector('#header, header.header');
    function pad() { if (!hd) return; var cs = getComputedStyle(hd); var over = cs.position === 'absolute' || cs.position === 'fixed'; s.style.paddingTop = over ? Math.round(hd.getBoundingClientRect().bottom + (cs.position === 'fixed' ? 0 : window.scrollY)) + 'px' : ''; }
    pad(); window.addEventListener('resize', pad); setTimeout(pad, 800);
    // the old hero's h1 is hidden with its section; keep one h1 on the page
    var oh = old.querySelector('h1'); if (oh) oh.setAttribute('aria-hidden', 'true');
  }

  function roundup(id, want, count) {
    var s = sec(id); if (!s || s.classList.contains('nt-rd-ru-done')) return;
    var fe = s.querySelector('.fluid-engine'); if (!fe) return;
    var blocks = Array.prototype.slice.call(fe.children).filter(function (b) { return b.classList.contains('fe-block'); });
    if (!blocks.length) return;
    var prods = blocks.filter(function (b) { return b.querySelector('.product-block'); });
    if (prods.length < 3) return;
    var texts = blocks.filter(function (b) { return !b.querySelector('.product-block') && (b.querySelector('.sqs-html-content') || b.querySelector('.sqs-block-button-element')); });
    var grid = el('div', 'nt-rd-ru'), col = el('div', 'nt-rd-ru-text');
    texts.sort(function (a, b) { return a.getBoundingClientRect().top - b.getBoundingClientRect().top; });
    texts.forEach(function (b) { col.appendChild(b); });
    grid.appendChild(col);
    // want: [[exact product slug, 'desktop' | 'mobile' | ''], ...]
    function slug(b) { var a = b.querySelector('a[href*="/p/"]'); return a ? a.getAttribute('href').split('/p/')[1].split(/[?#/]/)[0] : ''; }
    var pick = [];
    want.forEach(function (w) { var b = prods.filter(function (x) { return slug(x) === w[0]; })[0]; if (b) { if (w[1]) b.setAttribute('data-nt-only', w[1]); pick.push(b); } });
    if (pick.length < count) pick = prods.slice(0, count);
    pick.forEach(function (b) { grid.appendChild(b); });
    var wrap = el('div', 'nt-rd-wrap'); wrap.appendChild(grid);
    fe.parentNode.insertBefore(wrap, fe);
    s.classList.add('nt-rd-ru-done');
  }

  function strip() {
    if (document.querySelector('.nt-rd-strip')) return;
    var news = sec('6a8cc1e3'); if (!news) return;
    var s = el('section', 'nt-rd-strip');
    s.setAttribute('aria-label', 'Gift cards');
    s.innerHTML = '<div class="nt-rd-wrap"><p><strong>' + esc(COPY.strip[0]) + '</strong> ' + esc(COPY.strip[1]) + '</p><a href="' + COPY.strip[3] + '">' + esc(COPY.strip[2]) + '</a></div>';
    news.parentNode.insertBefore(s, news);
    if (!SHOW_WHO) return;
    var w = el('section', 'nt-rd-who');
    w.setAttribute('aria-label', 'About Nice Try');
    w.innerHTML = '<div class="nt-rd-wrap"><img src="' + WHO_IMG + '" alt="Two white mailer boxes stacked on a white table" loading="lazy"><div class="nt-rd-copy"><p class="nt-rd-eb">' + esc(COPY.whoEb) +
      '</p><h2>' + esc(COPY.whoH) + '</h2><p>' + esc(COPY.whoP) + '</p><p class="nt-rd-note">' + esc(COPY.whoNote) +
      '</p><div class="nt-rd-btns"><a class="nt-rd-btn is-line" href="/about">More about us</a></div></div></div>';
    news.parentNode.insertBefore(w, news);
  }

  // line the built sections up with Squarespace's own content edges (measured from the Stuff We Love heading block)
  function gutters() {
    var b = document.querySelector('section[data-section-id^="6a2b14db"] .fe-block-84abbab0f1e0b36aaf52');
    if (!b) return;
    var r = b.getBoundingClientRect(), W = document.documentElement.clientWidth;
    if (!r.width) return;
    var L = Math.round(r.left), R = Math.round(W - r.right);
    if (L < 8 || L > 200 || R < 8 || R > 200) return;
    document.documentElement.style.setProperty('--nt-gl', L + 'px');
    document.documentElement.style.setProperty('--nt-gr', R + 'px');
  }
  window.addEventListener('resize', function () { clearTimeout(window.__ntG); window.__ntG = setTimeout(function () { if (on() && isHome()) gutters(); }, 150); });

  // newsletter copy to match the design (the form itself still lives in Squarespace)
  function newsletter() {
    var s = sec('6a8cc1e3'); if (!s || s.getAttribute('data-nt-nl')) return;
    var d = s.querySelector('.newsletter-form-header-description'), b = s.querySelector('.newsletter-form-button-label'), e = s.querySelector('input[name="email"]');
    if (!d || !b) return;
    d.innerHTML = '<p>Join the list for new arrivals, restocks and the occasional strong opinion.</p>';
    b.textContent = 'Join \u2192';
    if (e) e.setAttribute('placeholder', 'Your email');
    s.setAttribute('data-nt-nl', '1');
  }

  // SEO + accessibility tidy-up for the homepage
  function semantics() {
    // "Shop by collection" is a styled paragraph in the editor: announce it as a level-2 heading
    var c = sec('6a31e836');
    if (c) Array.prototype.forEach.call(c.querySelectorAll('p'), function (p) { if (/^shop by collection$/i.test(p.textContent.trim())) { p.setAttribute('role', 'heading'); p.setAttribute('aria-level', '2'); } });
    // round-up eyebrows are H4s sitting above an H2: they're labels, not headings
    Array.prototype.forEach.call(document.querySelectorAll('.nt-rd-ru-text > .fe-block:first-child h4'), function (h) { h.setAttribute('role', 'none'); });
    Array.prototype.forEach.call(document.querySelectorAll('.product-block'), function (b) {
      var t = b.querySelector('.product-title'); if (!t) return;
      Array.prototype.forEach.call(b.querySelectorAll('.image-container img'), function (i) { if (!i.closest('.nt-tray') && !(i.getAttribute('alt') || '').trim()) i.setAttribute('alt', t.textContent.trim()); });
      // empty Squarespace overlay links: skip them for screen readers and keyboards
      Array.prototype.forEach.call(b.querySelectorAll('a.product-status-link'), function (a) { if (!a.textContent.trim()) { a.setAttribute('aria-hidden', 'true'); a.setAttribute('tabindex', '-1'); } });
    });
  }

  function go() {
    if (!on() || !isHome()) return;
    try { gutters(); } catch (e) {}
    try { hero(); } catch (e) {}
    try { newsletter(); } catch (e) {}
    try { strip(); } catch (e) {}
    // "Get your year together" round-up (replaced the Editions Sulo puzzles on Dec 29); 6 products, 2 rows
    try { roundup('6ab2f2dd', [['commonplace-notebook-set', ''], ['2027-gradient-floral-risograph-small-hanging-calendar', ''], ['act-of-keeping-notebook-cover', ''], ['the-to-do-notebook', ''], ['dumbo-bookend-architect-series-medium', ''], ['pretti-cool-concrete-terrazzo-catch-all', '']], 6); } catch (e) {}
    try { roundup('6b1d890e', [], 6); } catch (e) {}
    try { roundup('6b346206', [['dumont-throw', ''], ['sunburnt-soy-blend-wax-candle-8-oz-srh39-ef3pb', ''], ['emma-french-press-in-steel-1l', ''], ['espresso-cup-in-glow', ''], ['welcome-to-influences-1000-piece-jigsaw-puzzle-2mr8b', ''], ['coffee-for-here', '']], 6); } catch (e) {} // winter round-up (shows from Jan 1)
    try { semantics(); } catch (e) {}
  }
  // this script loads at the end of the page, so the old hero is already there: build the new one right away instead of waiting
  try { if (on() && isHome()) { gutters(); hero(); } } catch (e) {}
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  window.addEventListener('load', function () { go(); setTimeout(go, 1500); });
})();
