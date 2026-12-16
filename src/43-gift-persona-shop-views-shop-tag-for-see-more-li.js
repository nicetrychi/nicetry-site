(function () {
  var NAMES = {
    'for-breakfast-person': 'For the breakfast person',
    'for-game-night-regular': 'For the game-night regular',
    'for-home-cook': 'For the home cook',
    'for-host': 'For the host',
    'for-list-maker': 'For the list-maker',
    'for-life-of-the-party': 'For the life of the party',
    'for-shelf-stylist': 'For the shelf stylist'
  };
  var GUIDE = '/2026-holiday-gift-guide';
  var BLURBS = {
    'for-breakfast-person': 'They have opinions about coffee and they’re not wrong. Gifts for the person whose favorite meal is the first one, and who’d like to make it look as good as it tastes.',
    'for-game-night-regular': 'First to suggest “one more round,” last to admit they’re losing. Cards, puzzles and dominoes for the friend who turns a quiet night into a tournament.',
    'for-home-cook': 'They’ve never followed a recipe exactly, and dinner is better for it. Tools and cookbooks for the person who feeds everyone and would love a little credit for it.',
    'for-host': 'Their door is always open and their glassware is always full. A thank-you for the person who sets the table, mixes the drinks and still remembers your coat on the way out.',
    'for-list-maker': 'Every list has a list, and every list gets checked off. Notebooks, calendars and carry-alls for the organized friend who keeps the group chat (and everyone in it) on schedule.',
    'for-life-of-the-party': 'They don’t arrive; they make an entrance. Gifts with a little personality, for the friend who brings the fun and probably the playlist.',
    'for-shelf-stylist': 'Every bookshelf is a chance to tell a story. Small, strange and beautiful objects for the person who rearranges their apartment for fun.'
  };

  // Gift guide: "See all gifts for ..." under each persona section
  function guideLinks() {
    if (location.pathname.replace(/\/$/, '') !== GUIDE) return;
    document.querySelectorAll('article section[data-section-id][id]').forEach(function (s) {
      var tag = 'for-' + s.id;
      if (!NAMES[tag] || s.querySelector('.nt-gg-more')) return;
      var h = s.querySelector('h3');
      var color = h ? getComputedStyle(h.querySelector('span') || h).color : '';
      var host = null, lowest = -1;
      s.querySelectorAll('.sqs-html-content a[href]').forEach(function (l) {
        var c = l.closest('.sqs-html-content');
        var b = c.getBoundingClientRect().bottom;
        if (b > lowest) { lowest = b; host = c; }
      });
      if (!host) return;
      var box = document.createElement('p');
      box.className = 'nt-gg-more';
      box.innerHTML = '<a href="/shop?tag=' + tag + '">See all gifts ' + NAMES[tag].toLowerCase() + ' →</a>';
      if (color) { box.style.color = color; box.style.setProperty('--nt-more-fg', color); }
      var bgEl = s.querySelector('.section-background');
      box.style.setProperty('--nt-more-bg', bgEl ? getComputedStyle(bgEl).backgroundColor : '#fff');
      host.appendChild(box);
      if (h && BLURBS[tag] && !s.querySelector('.nt-persona-blurb')) {
        var price = host.querySelector('p:not(.nt-gg-more)');
        var bp = document.createElement('p');
        bp.className = 'nt-persona-blurb';
        bp.textContent = BLURBS[tag];
        if (color) bp.style.color = color;
        bp.classList.add('nt-pb-desk');
        h.after(bp);
        var firstHost = null, topmost = Infinity;
        s.querySelectorAll('.sqs-html-content a[href]').forEach(function (l) {
          var c = l.closest('.sqs-html-content');
          var t = c.getBoundingClientRect().top;
          if (!c.contains(h) && t < topmost) { topmost = t; firstHost = c; }
        });
        if (firstHost) {
          var bm = bp.cloneNode(true);
          bm.classList.remove('nt-pb-desk');
          bm.classList.add('nt-pb-mob');
          firstHost.insertBefore(bm, firstHost.firstChild);
        }
      }
    });
  }

  // Shop: title + intro for a persona view
  function shopView() {
    if (location.pathname.replace(/\/$/, '') !== '/shop') return;
    var m = location.search.match(/[?&]tag=([^&]+)/);
    var tag = m ? decodeURIComponent(m[1]).toLowerCase() : '';
    var title = NAMES[tag];
    if (!title) return;
    document.body.classList.add('nt-tag-view');
    var intro = 'Gift ideas ' + title.toLowerCase() + ', picked from our 2026 holiday gift guide.';
    function apply() {
      var h = document.querySelector('section[data-section-id="6a678259928ae57491edbd11"] .fe-block-yui_3_17_2_1_1787863511724_1952 h4');
      if (h && h.textContent !== title) h.textContent = title;
      var cur = document.querySelector('.nt-cats-current');
      if (cur && cur.textContent !== title) cur.textContent = title;
      var p = document.querySelector('.nt-cat-intro');
      if (p && p.textContent.indexOf(intro) !== 0) {
        p.textContent = intro + ' ';
        var a = document.createElement('a');
        a.className = 'nt-tag-back';
        a.href = GUIDE + '#' + tag.slice(4);
        a.textContent = '← Back to the gift guide';
        p.appendChild(a);
      }
      document.querySelectorAll('.product-list .category-link.active').forEach(function (l) {
        if (/^all$/i.test(l.textContent.trim())) l.classList.remove('active');
      });
      document.title = title + ' | Nice Try';
    }
    apply();
    var n = 0, iv = setInterval(function () { apply(); if (++n > 20) clearInterval(iv); }, 250);
    new MutationObserver(function () { apply(); }).observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  // Phones: give each persona heading + write-up its own row so photos never sit on top of the text
  // The visible part of a photo (product photos are drawn 'contain' inside their frame)
  function visibleBox(b) {
    var r = b.getBoundingClientRect(), img = b.querySelector('img');
    if (!img || !img.naturalWidth) return r;
    var ir = img.getBoundingClientRect(), cs = getComputedStyle(img);
    if (cs.objectFit !== 'contain') return ir;
    var sc = Math.min(ir.width / img.naturalWidth, ir.height / img.naturalHeight);
    var dw = img.naturalWidth * sc, dh = img.naturalHeight * sc;
    var pos = cs.objectPosition.split(' ').map(function (p) { return parseFloat(p) / 100; });
    var left = ir.left + (ir.width - dw) * (isNaN(pos[0]) ? .5 : pos[0]);
    var top = ir.top + (ir.height - dh) * (isNaN(pos[1]) ? .5 : pos[1]);
    return { left: left, top: top, right: left + dw, bottom: top + dh, width: dw, height: dh };
  }
  var lastW = 0;
  function mobileGrid(force) {
    if (location.pathname.replace(/\/$/, '') !== GUIDE) return;
    if (force !== true && window.innerWidth === lastW) return;
    lastW = window.innerWidth;
    document.querySelectorAll('article section[data-section-id][id]').forEach(function (s) {
      var h = s.querySelector('h3'), fe = s.querySelector('.fluid-engine');
      if (!h || !fe || !s.querySelector('.nt-pb-desk')) return;
      var hb = h.closest('.fe-block');
      fe.style.removeProperty('grid-template-rows');
      [].forEach.call(fe.children, function (b) { b.style.removeProperty('grid-row'); });
      if (window.innerWidth >= 768) return;
      var e0 = parseInt(getComputedStyle(hb).gridRowEnd, 10);
      if (isNaN(e0)) return;
      var rows = getComputedStyle(fe).gridTemplateRows.split(' ');
      var feTop = fe.getBoundingClientRect().top;
      var content = hb.querySelector('.sqs-html-content').getBoundingClientRect();
      var cb = content.bottom - feTop, H = 0;
      [].forEach.call(fe.children, function (b) {
        if (b === hb || !b.classList.contains('fe-block')) return;
        var r = visibleBox(b);
        if (r.width < 2 || r.height < 2) return;
        if (r.right > content.left + 4 && r.left < content.right - 4) {
          var need = cb + 20 - (r.top - feTop);
          if (need > H) H = need;
        }
      });
      H = Math.ceil(H);
      if (H <= 0) return;
      [].forEach.call(fe.children, function (b) {
        if (!b.classList.contains('fe-block')) return;
        var cs = getComputedStyle(b), a = parseInt(cs.gridRowStart, 10), e = parseInt(cs.gridRowEnd, 10);
        if (isNaN(a) || isNaN(e)) return;
        b.style.setProperty('grid-row', (b === hb ? 1 : a + 1) + ' / ' + (e + 1), 'important');
      });
      fe.style.setProperty('grid-template-rows', H + 'px ' + rows.map(function (r) { return 'minmax(' + r + ', auto)'; }).join(' '), 'important');
    });
  }
  function run() { guideLinks(); shopView(); mobileGrid(true); }
  var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(mobileGrid, 150); });
  window.addEventListener('load', function () { mobileGrid(true); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { mobileGrid(true); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
})();
