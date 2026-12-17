(function () {
  if (location.pathname.replace(/\/$/, '') !== '/about') return;
  var TEST = [
    ['Does it earn its spot?', 'Useful, beautiful or just plain delightful. It has to be really good at at least one of those.'],
    ['Will someone ask about it?', 'The best objects start conversations. If it’s forgettable, it’s out.'],
    ['Would we keep it?', 'The true test, and honestly the biggest risk to inventory.'],
    ['Is it from someone small?', 'Independent studios and makers first, wherever possible.']
  ];
  var MAKERS = [['union-made','Union Made'],['one-and-only-paper','One & Only Paper'],['editions-sulo','Editions Sulo'],['nose-dive','Nose Dive'],['studio-cravo','Studio Cravo'],['the-cocktail-cabinet','The Cocktail Cabinet'],['cloth-and-paper','Cloth & Paper'],['hindbag','Hindbag'],['summer-solace','Summer Solace'],['dahlia-press','Dahlia Press'],['casa-clara','Casa Clara'],['slowdown-studio','Slowdown Studio'],['54-celsius','54 Celsius'],['encasa','Encasa'],['areaware','Areaware'],['hoptimist','Hoptimist'],['magda-made','Magda Made'],['three-plumes','Three Plumes'],['yamato-indigo','Yamato Indigo'],['bd-barcelona','BD Barcelona'],['soda-glass-house','Soda Glass House'],['holmbacknordentoft','HolmbäckNordentoft'],['break-the-mould-magasin','Break The Mould'],['maegen','MÆGEN'],['pretti-cool','Pretti.Cool'],['dusk','Dusk'],['back-of-beyond-press','Back of Beyond Press'],['art-of-play','Art of Play'],['phaidon','Phaidon'],['upton','Upton'],['ep-design-studio','EP Design Studio'],['holcomb','Holcomb'],['choice-blooms','Choice Blooms'],['luxe-b-co','Luxe B Co'],['guten-co','Guten Co.'],['gry-mattr-by-joe-mimran','Gry Mattr'],['botanica','Botanica'],['tutu-home','Tutu Home'],['brass-monkey','Brass Monkey'],['jonathan-adler','Jonathan Adler']];
  var HERO_BLOCK = '.fe-block-ef7632c8add6961cf330';
  var S_INTRO = '67b10a5d000b0715d9193b84', S_PEOPLE = '6a5a3f053feaf73d039431bb', S_CONTACT = '67b10a5e000b0715d9193b89';
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
  // a product's first real photo (the "main image" setting can point at an empty placeholder)
  function pic(i) { var a = (i.items && i.items[0] && i.items[0].assetUrl) || i.assetUrl || ''; return /\/$/.test(a) ? '' : a; }
  function sec(id) { return document.querySelector('section[data-section-id="' + id + '"]'); }
  function loadItems() {
    var all = [];
    function page(u) { return fetch(u).then(function (r) { return r.json(); }).then(function (j) { all = all.concat(j.items || []); var p = j.pagination; if (p && p.nextPage) return page(p.nextPageUrl + '&format=json'); }); }
    return page('/shop?format=json').then(function () { return all; }).catch(function () { return all; });
  }
  function collage(items) {
    var blk = document.querySelector(HERO_BLOCK);
    if (!blk || blk.querySelector('.ntA-collage')) return;
    // skip products that are sold out for good (sold out + tagged "not-restocking")
    function gone(i) { return (i.tags || []).indexOf('not-restocking') > -1 && !(i.variants || []).some(function (v) { return v.unlimited || v.qtyInStock > 0; }); }
    var list = items.filter(function (i) { return pic(i) && !gone(i) && !/gift card|greeting card|blank/i.test(i.title); });
    list = list.filter(function (i) { return (i.tags || []).indexOf('bestseller') > -1; }).concat(list.filter(function (i) { return (i.tags || []).indexOf('bestseller') < 0; }));
    // deal products out round-robin by maker, so puzzles, throws, recipe cards etc. never sit together
    var groups = {}, order = [];
    list.forEach(function (i) { var m = ((i.tags || []).filter(function (t) { return /^author-/.test(t); })[0] || i.id).toLowerCase(); if (!groups[m]) { groups[m] = []; order.push(m); } groups[m].push(i); });
    var pool = [], left = true;
    while (left) { left = false; order.forEach(function (m) { if (groups[m].length) { pool.push(groups[m].shift()); left = true; } }); }
    var grid = document.createElement('div');
    grid.className = 'ntA-collage';
    blk.style.position = 'relative'; blk.style.overflow = 'hidden'; blk.style.background = '#F7E6D3';
    Array.prototype.forEach.call(blk.querySelectorAll('img'), function (im) { im.style.visibility = 'hidden'; });
    blk.appendChild(grid);
    var DESK_COLS = 4;
    function layout() {
      var w = blk.clientWidth, h = blk.clientHeight;
      if (!w || !h) return;
      var cols, tile, rows;
      if (window.matchMedia('(min-width: 768px)').matches) {
        // desktop: the section is sized to whole rows of square photos (see deskFit), so fill it top to bottom
        cols = DESK_COLS; tile = w / cols; rows = Math.max(1, Math.ceil(h / tile - 0.02));
      } else {
        // pick 3 or 4 columns, whichever lets whole square tiles fill the height most exactly
        var best = null;
        [3, 4].forEach(function (c) { var t = w / c, r = Math.max(1, Math.round(h / t)), miss = Math.abs(r * t - h); if (!best || miss < best.miss) best = { c: c, t: t, r: r, miss: miss }; });
        cols = best.c; tile = best.t; rows = best.r;
      }
      grid.style.gridTemplateColumns = 'repeat(' + cols + ', 1fr)';
      var need = rows * cols;
      if (grid.children.length !== need) {
        grid.innerHTML = pool.slice(0, need).map(function (i) {
          return '<a href="' + i.fullUrl + '" aria-label="' + esc(i.title) + '"><img loading="lazy" alt="" src="' + pic(i) + '?format=500w"></a>';
        }).join('');
      }
      grid.style.top = window.matchMedia('(min-width: 768px)').matches ? '0px' : Math.round((h - rows * tile) / 2) + 'px';
    }
    // phones: shrink the photo block to 2 rows of square photos (moving the content below it up) so the headline shows without scrolling
    var fe = blk.closest('.fluid-engine'), orig = null;
    function phoneFit() {
      if (!fe) return;
      var kids = Array.prototype.filter.call(fe.children, function (c) { return c.classList && c.classList.contains('fe-block'); });
      if (!orig) orig = { rows: fe.style.gridTemplateRows, col: blk.style.gridColumn, row: blk.style.gridRow, kids: kids.map(function (c) { return [c, c.style.gridRow]; }) };
      fe.style.gridTemplateRows = orig.rows; blk.style.gridColumn = orig.col; blk.style.gridRow = orig.row; orig.kids.forEach(function (k) { k[0].style.gridRow = k[1]; });
      if (!window.matchMedia('(max-width: 767px)').matches) return;
      blk.style.gridColumn = '1 / -1'; // full width, edge to edge
      var cs = getComputedStyle(fe), rows = cs.gridTemplateRows.split(' ').map(parseFloat), gap = parseFloat(cs.rowGap) || 0;
      var bs = getComputedStyle(blk), start = parseInt(bs.gridRowStart, 10), end = parseInt(bs.gridRowEnd, 10);
      if (!start || !end || end - start < 3) return;
      var target = blk.clientWidth / 3 * 2, n = 0, h = 0;
      while (start - 1 + n < rows.length && h < target - 1) { h += rows[start - 1 + n] + (n ? gap : 0); n++; }
      var k = (end - start) - n - 1; if (k <= 0) return; // one empty row stays as space under the photos
      kids.forEach(function (c) {
        if (c === blk) { c.style.gridRow = start + ' / ' + (start + n); return; }
        var s = getComputedStyle(c), a = parseInt(s.gridRowStart, 10), b = parseInt(s.gridRowEnd, 10);
        if (a >= end) c.style.gridRow = (a - k) + ' / ' + (b - k);
      });
      rows.splice(start - 1 + n, k);
      fe.style.gridTemplateRows = rows.map(function (r) { return r + 'px'; }).join(' ');
    }
    // desktop: stack the text blocks snugly (one row apart), then make the section exactly N rows of square photos tall,
    // with the text centred in it, so no peach shows and there's no extra height
    function deskFit() {
      if (!fe || !window.matchMedia('(min-width: 768px)').matches) return;
      var kids = orig.kids.map(function (k) { return k[0]; }).filter(function (c) { return c !== blk; });
      if (!kids.length) return;
      var cs = getComputedStyle(fe), gap = parseFloat(cs.rowGap) || 0;
      var rowH = parseFloat(cs.gridTemplateRows.split(' ')[0]) || 30, pitch = rowH + gap;
      kids.sort(function (x, y) { return parseInt(getComputedStyle(x).gridRowStart, 10) - parseInt(getComputedStyle(y).gridRowStart, 10); });
      var spans = kids.map(function (c) { var inner = c.querySelector('.sqs-html-content') || c; return Math.max(1, Math.ceil((inner.scrollHeight + gap) / pitch)); });
      var textRows = spans.reduce(function (a, b) { return a + b; }, 0) + (kids.length - 1); // one empty row between blocks
      var tile = blk.clientWidth / DESK_COLS;
      var minRows = textRows + 2; // at least a row of breathing room above and below
      var H = Math.ceil((minRows * pitch - gap) / tile - 0.02) * tile;
      var total = Math.max(minRows, Math.floor((H + gap) / pitch));
      var row = 1 + Math.max(1, Math.floor((total - textRows) / 2));
      kids.forEach(function (c, i) { c.style.gridRow = row + ' / ' + (row + spans[i]); row += spans[i] + 1; });
      var rows = []; for (var i = 0; i < total; i++) rows.push(rowH);
      rows[total - 1] = Math.max(0, H - (total - 1) * pitch); // last row soaks up the remainder so the height is exact
      fe.style.gridTemplateRows = rows.map(function (r) { return r + 'px'; }).join(' ');
      blk.style.gridRow = '1 / ' + (total + 1);
    }
    phoneFit(); deskFit(); layout();
    var t; window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(function () { phoneFit(); deskFit(); layout(); }, 150); });
  }
  function sections() {
    var s1 = sec(S_INTRO);
    if (s1 && !document.getElementById('ntA-quote')) {
      s1.insertAdjacentHTML('afterend',
        '<div class="ntA ntA-quote" id="ntA-quote"><p>Good taste isn’t worth a damn if it doesn’t make you happy.</p><small>The whole idea, more or less</small></div>' +
        '<div class="ntA ntA-test"><p class="ntA-eyebrow on-cream">Our (very scientific) process</p><h2 class="ntA-h">How stuff gets in here</h2><p class="ntA-sub">There’s no buying team and no algorithm. Everything passes the same four questions before it makes the shelf.</p><div class="ntA-grid4">' +
        TEST.map(function (c, i) { return '<div class="ntA-card"><b>0' + (i + 1) + '</b><h3>' + c[0] + '</h3><p>' + c[1] + '</p></div>'; }).join('') + '</div></div>');
    }
    // "Our (coolish) people" -> "Our coolish people"
    var ps = sec(S_PEOPLE);
    if (ps) Array.prototype.forEach.call(ps.querySelectorAll('h1, h2, h3'), function (hd) {
      var w = document.createTreeWalker(hd, NodeFilter.SHOW_TEXT), tn;
      while ((tn = w.nextNode())) tn.nodeValue = tn.nodeValue.replace(/\((coolish)\)/i, '$1');
    });
    // "Our coolish people" is a Heading 3 in the editor; make it an H2 (heading order for search engines) that still looks like an H3
    if (ps) Array.prototype.forEach.call(ps.querySelectorAll('h3'), function (h3) {
      if (!/our \(?coolish\)? people/i.test(h3.textContent)) return;
      var h2 = document.createElement('h2');
      Array.prototype.forEach.call(h3.attributes, function (a) { h2.setAttribute(a.name, a.value); });
      h2.innerHTML = h3.innerHTML;
      function look() {
        var probe = document.createElement('h3');
        probe.textContent = 'x';
        probe.style.cssText = 'position:absolute;visibility:hidden;left:-9999px';
        h2.parentNode.appendChild(probe);
        var cs = getComputedStyle(probe);
        ['fontFamily', 'fontSize', 'fontWeight', 'lineHeight', 'letterSpacing', 'textTransform'].forEach(function (k) { h2.style[k] = cs[k]; });
        probe.remove();
      }
      h3.parentNode.replaceChild(h2, h3);
      look();
      var t; window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(look, 200); });
    });
    // eyebrows above the page's own headings
    [[S_INTRO, /coolish people/i, 'About Nice Try', ''], [S_PEOPLE, /our \(?coolish\)? people/i, 'Meet the (whole) team', 'on-ink'], [S_CONTACT, /contact us|say hi/i, 'Contact', 'on-cream']].forEach(function (e) {
      var s = sec(e[0]); if (!s) return;
      var hh = Array.prototype.filter.call(s.querySelectorAll('h1, h2, h3'), function (x) { return e[1].test(x.textContent); })[0];
      if (!hh || (hh.previousElementSibling && hh.previousElementSibling.classList.contains('ntA-eyebrow'))) return;
      var eb = document.createElement('p'); eb.className = 'ntA-eyebrow ' + e[3]; eb.textContent = e[2];
      hh.parentNode.insertBefore(eb, hh);
    });
    var sc = sec(S_CONTACT);
    if (sc) {
      var h = sc.querySelector('h1, h2');
      if (h && /contact us/i.test(h.textContent)) h.textContent = 'Say hi.';
      var p = Array.prototype.filter.call(sc.querySelectorAll('p'), function (x) { return /working together/i.test(x.textContent); })[0];
      if (p) { p.textContent = 'Question about an order? A maker we should know about? Press, or just want to talk shop? Send a note and we’ll get back to you soon.'; p.style.color = '#5A111D'; }
    }
  }
  function people(items) {
    var sp = sec(S_PEOPLE);
    if (!sp || sp.querySelector('.ntA-picks')) return;
    var bio = Array.prototype.filter.call(sp.querySelectorAll('p'), function (x) { return /Lake View/.test(x.textContent); })[0];
    if (!bio) return;
    var picks = items.filter(function (i) { return (i.tags || []).indexOf('kristins-pick') > -1; }).slice(0, 4);
    var html = '<div class="ntA ntA-picks">';
    if (picks.length) {
      html += '<p class="lab">Kristin’s picks right now</p><div class="row">' + picks.map(function (i) {
        return '<a href="' + i.fullUrl + '"><img loading="lazy" alt="" src="' + pic(i) + '?format=300w">' + esc(i.title) + '</a>';
      }).join('') + '</div>';
    }
    html += '</div>';
    bio.insertAdjacentHTML('afterend', html);
  }
  function note() {
    var sp = sec(S_PEOPLE);
    if (!sp) return;
    var fe = sp.querySelector('.fluid-engine');
    var photo = Array.prototype.filter.call(sp.querySelectorAll('.fe-block'), function (b) { return b.querySelector('img') && !b.querySelector('.ntA-picks'); })[0];
    if (!fe || !photo) return;
    var n = fe.querySelector('.ntA-note');
    if (!n) {
      n = document.createElement('div'); n.className = 'ntA-note'; n.setAttribute('aria-hidden', 'true');
      n.innerHTML = '<span>This is all her fault.</span><svg viewBox="0 0 150 110"><path d="M140 6 C 130 55, 85 92, 18 96" fill="none" stroke="#FF5D3D" stroke-width="3.5" stroke-linecap="round"/><path d="M34 84 L 18 96 L 36 106" fill="none" stroke="#FF5D3D" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      fe.style.position = 'relative';
      fe.appendChild(n);
    }
    var pr = photo.getBoundingClientRect(), fr = fe.getBoundingClientRect();
    var room = fr.right - pr.right;
    n.classList.toggle('is-small', room < 260);
    n.style.left = Math.round(pr.right - fr.left + (room < 260 ? 6 : 14)) + 'px';
    n.style.top = Math.round(pr.top - fr.top + (room < 260 ? 6 : 24)) + 'px';
  }
  function makers(items) {
    var sc = sec(S_CONTACT);
    if (!sc || document.getElementById('ntA-makers')) return;
    var tags = {};
    items.forEach(function (i) { (i.tags || []).forEach(function (t) { if (/^author-/.test(t)) { t = t.toLowerCase(); (tags[t] = tags[t] || []).push(i.id); } }); });
    var nMakers = Object.keys(tags).length;
    // the wall builds itself from the author- tags: names in MAKERS keep their spelling and order, any new studio is added
    // at the end automatically, and a maker with nothing in the shop drops off. Book authors stay out (they're in the count).
    fetch('/shop/books?format=json').then(function (r) { return r.json(); }).then(function (j) { return (j.items || []).map(function (i) { return i.id; }); }).catch(function () { return []; }).then(function (bookIds) {
      if (document.getElementById('ntA-makers')) return;
      var books = {}; bookIds.forEach(function (id) { books[id] = 1; });
      var known = {}, wall = [], A = window.AUTHORS || {}, names = {};
      Object.keys(A).forEach(function (k) { if (A[k] && A[k].name) names[k.toLowerCase()] = A[k].name; }); // display names from the AUTHORS list
      MAKERS.forEach(function (m) { known[m[0]] = 1; if (tags['author-' + m[0]]) wall.push([m[0], names[m[0]] || m[1]]); });
      Object.keys(tags).forEach(function (t) {
        var slug = t.replace(/^author-/, '');
        if (known[slug] || tags[t].every(function (id) { return books[id]; })) return;
        wall.push([slug, names[slug] || slug.split('-').map(function (w) { return w.charAt(0).toUpperCase() + w.slice(1); }).join(' ')]);
      });
      sc.insertAdjacentHTML('beforebegin',
        '<div class="ntA ntA-makers" id="ntA-makers"><p class="ntA-eyebrow">Makers + brands</p><h2 class="ntA-h">Who we stock</h2><p class="ntA-sub">The studios, makers and authors behind everything on our shelves. Tap a name to see what we’ve got from each.</p><div class="ntA-wall">' +
        wall.map(function (m) { return '<a href="/shop?maker=' + m[0] + '">' + esc(m[1]) + '</a>'; }).join('') +
        '</div><div class="ntA-nums"><div><b>' + items.length + '</b>things we’d happily keep</div><div><b>' + nMakers + '</b>makers, studios + authors</div><div><b>1</b>chief try-hard</div><div><b>0</b>private equity firms</div></div></div>');
    });
  }

  function run() {
    if (document.body.classList.contains('sqs-edit-mode-active')) return;
    document.body.classList.add('nt-about');
    if (!document.getElementById('nt-about-fonts')) {
      var l = document.createElement('link'); l.id = 'nt-about-fonts'; l.rel = 'stylesheet';
      l.href = 'https://fonts.googleapis.com/css2?family=Permanent+Marker&family=Reenie+Beanie&display=swap';
      document.head.appendChild(l);
    }
    sections();
    note();
    window.addEventListener('load', note);
    var nt; window.addEventListener('resize', function () { clearTimeout(nt); nt = setTimeout(note, 150); });
    loadItems().then(function (items) { collage(items); people(items); makers(items); note(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
