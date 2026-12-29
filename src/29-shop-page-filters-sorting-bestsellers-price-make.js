/*
Shop page (Dec 2026): filters + sorting. Bestsellers, price, maker, sort, product count, gift guide line. Desktop: styled sort/maker menus. Phones: "Filter & sort" panel. Choices are kept in the address (?best=1 &price= &maker= &sort=). Styles are in Custom CSS.
*/
(function () {
  var PRICES = [
    { key: '', label: 'Any price', min: 0, max: Infinity },
    { key: 'under-25', label: 'Under $25', min: 0, max: 25 },
    { key: '25-50', label: '$25–$50', min: 25, max: 50 },
    { key: '50-up', label: '$50 & up', min: 50, max: Infinity }
  ];
  var SORTS = [
    { key: '', label: 'Featured' },
    { key: 'price-asc', label: 'Price: low to high' },
    { key: 'price-desc', label: 'Price: high to low' },
    { key: 'newest', label: 'Newest' }
  ];
  var SHOW_GIFT_LINE = false; // gift guide line above the grid (and after row 1 on phones); retired Dec 29, 2026
  var GIFT_GUIDE = { text: 'Not sure what to get them?', link: 'See the 2026 gift guide', href: '/2026-holiday-gift-guide' };
  var PHONE = window.matchMedia('(max-width: 767px)');
  var FINE = window.matchMedia('(min-width: 768px) and (pointer: fine)');
  var CHEV = '<svg width="14" height="9" viewBox="0 0 14 9" aria-hidden="true"><path d="M1 1l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2"/></svg>';

  function priceOf(item) {
    var el = item.querySelector('.product-list-item-price');
    if (!el) return null;
    var nums = (el.textContent.replace(/,/g, '').match(/\d+(\.\d+)?/g) || []).map(Number);
    return nums.length ? Math.min.apply(null, nums) : null;
  }
  function makerOf(item) {
    var c = Array.prototype.filter.call(item.classList, function (x) { return x.indexOf('tag-author-') === 0; })[0];
    return c ? c.slice(11) : '';
  }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

  /* Desktop: replace the browser's open list with a styled menu. The real <select> stays underneath and keeps the value. */
  function makeMenu(sel, opts) {
    opts = opts || {};
    var wrap = el('div', 'nt-menu');
    var btn = el('button', 'nt-menu-btn');
    btn.type = 'button'; btn.setAttribute('aria-haspopup', 'listbox'); btn.setAttribute('aria-expanded', 'false');
    btn.innerHTML = '<span class="nt-menu-value"></span>' + CHEV;
    var lab = sel.id && document.querySelector('label[for="' + sel.id + '"]');
    if (lab) btn.setAttribute('aria-label', lab.textContent + ': ' + (sel.options[sel.selectedIndex] || {}).text);
    var pop = el('div', 'nt-menu-pop');
    var search = null;
    if (opts.search) {
      search = el('input', 'nt-menu-search');
      search.type = 'text'; search.placeholder = opts.search; search.setAttribute('aria-label', opts.search);
      pop.appendChild(search);
    }
    var list = el('div', 'nt-menu-list'); list.setAttribute('role', 'listbox');
    pop.appendChild(list);
    var rows = Array.prototype.map.call(sel.options, function (o, i) {
      var r = el('button', 'nt-menu-opt', o.text);
      r.type = 'button'; r.setAttribute('role', 'option'); r.tabIndex = -1; r.dataset.i = i;
      r.addEventListener('click', function () { choose(i); });
      list.appendChild(r);
      return r;
    });
    sel.parentNode.insertBefore(wrap, sel);
    wrap.appendChild(btn); wrap.appendChild(pop); wrap.appendChild(sel);
    sel.classList.add('nt-native'); sel.tabIndex = -1; sel.setAttribute('aria-hidden', 'true');
    function visible() { return rows.filter(function (r) { return !r.hidden; }); }
    function open() {
      if (wrap.classList.contains('is-open')) return;
      document.querySelectorAll('.nt-menu.is-open').forEach(function (m) { if (m !== wrap) m.classList.remove('is-open'); });
      wrap.classList.add('is-open'); btn.setAttribute('aria-expanded', 'true');
      if (search) { search.value = ''; filter(); search.focus(); }
      var cur = rows[sel.selectedIndex] || rows[0];
      cur.scrollIntoView({ block: 'nearest' });
      if (!search) cur.focus();
    }
    function close(refocus) { wrap.classList.remove('is-open'); btn.setAttribute('aria-expanded', 'false'); if (refocus) btn.focus(); }
    function choose(i) {
      close(true);
      if (sel.selectedIndex === i) return;
      sel.selectedIndex = i;
      sel.dispatchEvent(new Event('change', { bubbles: true }));
      sync();
    }
    function filter() {
      var q = search.value.trim().toLowerCase();
      rows.forEach(function (r, i) { r.hidden = !!q && i > 0 && r.textContent.toLowerCase().indexOf(q) === -1; });
    }
    function sync() {
      var o = sel.options[sel.selectedIndex];
      btn.querySelector('.nt-menu-value').textContent = o ? o.text : '';
      if (lab) btn.setAttribute('aria-label', lab.textContent + ': ' + (o ? o.text : ''));
      rows.forEach(function (r, i) { var on = i === sel.selectedIndex; r.classList.toggle('is-selected', on); r.setAttribute('aria-selected', on ? 'true' : 'false'); });
    }
    btn.addEventListener('click', function () { if (wrap.classList.contains('is-open')) close(); else open(); });
    btn.addEventListener('keydown', function (e) { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); open(); } });
    if (search) {
      search.addEventListener('input', filter);
      search.addEventListener('keydown', function (e) {
        var v = visible();
        if (e.key === 'ArrowDown' && v[0]) { e.preventDefault(); (v[1] && !search.value ? v[1] : v[0]).focus(); }
        if (e.key === 'Enter') { e.preventDefault(); var hit = search.value ? v.filter(function (r) { return r.dataset.i !== '0'; })[0] : null; if (hit) choose(+hit.dataset.i); }
        if (e.key === 'Escape') close(true);
      });
    }
    list.addEventListener('keydown', function (e) {
      var v = visible(), i = v.indexOf(document.activeElement);
      if (e.key === 'ArrowDown') { e.preventDefault(); (v[i + 1] || v[i]).focus(); }
      if (e.key === 'ArrowUp') { e.preventDefault(); if (i <= 0 && search) search.focus(); else (v[i - 1] || v[0]).focus(); }
      if (e.key === 'Escape') close(true);
      if (e.key === 'Tab') close();
    });
    document.addEventListener('click', function (e) { if (!wrap.contains(e.target)) close(); });
    sync();
    return { sync: sync };
  }

  function start() {
    if (document.body.classList.contains('sqs-edit-mode-active')) return;
    var box = document.querySelector('.product-list .product-list-category-subnav-container');
    var grid = document.querySelector('.product-list .product-list-layout-container');
    if (!box || !grid || box.querySelector('.nt-price-filter')) return;
    var items = Array.prototype.slice.call(grid.querySelectorAll('.product-list-item'));
    items.forEach(function (it, i) { it.dataset.ntOrder = i; it.dataset.ntPrice = priceOf(it); it.dataset.ntMaker = makerOf(it); });
    var hasBest = items.some(function (it) { return it.classList.contains('tag-bestseller'); });

    var params = new URLSearchParams(location.search);
    var state = { price: params.get('price') || '', maker: params.get('maker') || '', sort: params.get('sort') || '', best: params.get('best') === '1' ? '1' : '', sale: params.get('sale') === '1' ? '1' : '' };
    if (!PRICES.some(function (r) { return r.key === state.price; })) state.price = '';
    if (!SORTS.some(function (r) { return r.key === state.sort; })) state.sort = '';

    /* --- bestsellers: its own category (a row under "All"). Only applies on the main shop page, never combined with other categories. --- */
    var base0 = '/' + location.pathname.split('/')[1];
    var atBase = location.pathname.replace(/\/$/, '') === base0;
    if (!atBase) state.best = '';
    var bestLink = null, bestRow = null;
    var allLi = Array.prototype.filter.call(box.querySelectorAll('.product-list-nav li'), function (li) { var a = li.querySelector(':scope > a.category-link'); return a && a.getAttribute('href').replace(/\/$/, '') === base0; })[0];
    if (allLi) {
      var li = el('li', 'category-item nt-best-item');
      bestLink = el('a', 'category-link nt-best-link', 'Bestsellers');
      bestLink.href = base0 + '?best=1';
      bestLink.addEventListener('click', function (e) { if (!atBase) return; e.preventDefault(); state.best = '1'; apply(); });
      li.appendChild(bestLink);
      allLi.parentNode.insertBefore(li, allLi.nextSibling);
      var allA = allLi.querySelector(':scope > a.category-link');
      allA.addEventListener('click', function (e) { if (atBase && state.best) { e.preventDefault(); state.best = ''; apply(); } });
    }

    /* --- price --- */
    var pw = el('div', 'nt-price-filter');
    pw.appendChild(el('div', 'nt-price-label', 'Price'));
    var plist = el('div', 'nt-price-options');
    plist.setAttribute('role', 'radiogroup'); plist.setAttribute('aria-label', 'Price');
    PRICES.forEach(function (r) {
      var b = el('button', 'nt-price-btn' + (r.key ? '' : ' nt-price-any'), r.label);
      b.type = 'button'; b.dataset.key = r.key; b.setAttribute('role', 'radio');
      b.addEventListener('click', function () { state.price = (state.price === r.key && r.key) ? '' : r.key; apply(); });
      plist.appendChild(b);
    });
    pw.appendChild(plist);
    box.appendChild(pw);

    /* --- maker --- */
    var names = {};
    items.forEach(function (it) {
      var slug = it.dataset.ntMaker; if (!slug || names[slug]) return;
      var info = (window.AUTHORS || {})[slug];
      var a = it.querySelector('.product-list-author');
      names[slug] = (info && info.name) || (a && a.textContent.trim()) || slug.replace(/-/g, ' ');
    });
    var slugs = Object.keys(names).sort(function (a, b) { return names[a].localeCompare(names[b]); });
    if (state.maker && !names[state.maker]) state.maker = '';
    var mw = el('div', 'nt-maker-filter');
    var mlab = el('label', 'nt-price-label', 'Maker'); mlab.setAttribute('for', 'nt-maker-select');
    mw.appendChild(mlab);
    var msel = el('select', 'nt-select'); msel.id = 'nt-maker-select';
    msel.appendChild(new Option('All makers', ''));
    slugs.forEach(function (s) { msel.appendChild(new Option(names[s], s)); });
    msel.addEventListener('change', function () { state.maker = msel.value; apply(); });
    mw.appendChild(msel);
    var hasMakers = slugs.length > 1;
    if (hasMakers) box.appendChild(mw);

    /* --- sale: one link at the bottom of the price list (turn on / off) --- */
    var saleBtn = el('button', 'nt-price-btn nt-sale-btn', 'On sale');
    saleBtn.type = 'button';
    saleBtn.addEventListener('click', function () { state.sale = state.sale ? '' : '1'; apply(); });
    var saleRow = el('div', 'nt-price-options nt-sale-row');
    saleRow.appendChild(saleBtn);
    if (state.sale || items.some(function (it) { return it.classList.contains('on-sale'); })) pw.appendChild(saleRow);

    /* --- above the grid: gift guide line + count/sort toolbar --- */
    var top = el('div', 'nt-shop-top');
    var gg = el('p', 'nt-gift-line');
    gg.appendChild(document.createTextNode(GIFT_GUIDE.text + ' '));
    var gl = el('a', '', GIFT_GUIDE.link + ' →'); gl.href = GIFT_GUIDE.href;
    gg.appendChild(gl);
    if (!SHOW_GIFT_LINE) gg.style.display = 'none';
    top.appendChild(gg);
    var bar = el('div', 'nt-toolbar');
    var count = el('p', 'nt-count'); count.setAttribute('aria-live', 'polite');
    bar.appendChild(count);
    var sw = el('div', 'nt-sort');
    var slab = el('label', 'nt-sort-label', 'Sort'); slab.setAttribute('for', 'nt-sort-select');
    var ssel = el('select', 'nt-select'); ssel.id = 'nt-sort-select';
    SORTS.forEach(function (s) { ssel.appendChild(new Option(s.label, s.key)); });
    ssel.addEventListener('change', function () { state.sort = ssel.value; apply(); });
    sw.appendChild(slab); sw.appendChild(ssel);
    bar.appendChild(sw);
    top.appendChild(bar);
    grid.parentNode.insertBefore(top, grid);

    var empty = el('p', 'nt-price-empty', 'Nothing matches here yet. Try another price, maker or category.');
    grid.parentNode.insertBefore(empty, grid.nextSibling);

    /* --- desktop: styled menus for sort + maker --- */
    var menus = [];
    if (FINE.matches) {
      menus.push(makeMenu(ssel));
      if (hasMakers) menus.push(makeMenu(msel, { search: 'Type to find a maker' }));
      document.body.classList.add('nt-menus-on');
    }

    /* --- phones: "Filter & sort" button + panel --- */
    var fbtn = el('button', 'nt-filter-btn');
    fbtn.type = 'button'; fbtn.setAttribute('aria-haspopup', 'dialog');
    fbtn.innerHTML = '<svg width="18" height="14" viewBox="0 0 18 14" aria-hidden="true"><path d="M0 2h18M0 7h18M0 12h18" stroke="currentColor" stroke-width="2"/><circle cx="5" cy="2" r="2" fill="#F9F4F0" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="7" r="2" fill="#F9F4F0" stroke="currentColor" stroke-width="2"/><circle cx="7" cy="12" r="2" fill="#F9F4F0" stroke="currentColor" stroke-width="2"/></svg><span>Filter</span><span class="nt-filter-n"></span>';
    var ctoggle = box.querySelector('.nt-cats-toggle');
    if (ctoggle) ctoggle.parentNode.insertBefore(fbtn, ctoggle.nextSibling); else box.insertBefore(fbtn, box.firstChild);

    var drawer = el('div', 'nt-drawer');
    drawer.setAttribute('role', 'dialog'); drawer.setAttribute('aria-modal', 'true'); drawer.setAttribute('aria-label', 'Filter and sort');
    var dbg = el('div', 'nt-drawer-bg');
    var sheet = el('div', 'nt-drawer-sheet');
    var head = el('div', 'nt-drawer-head');
    head.appendChild(el('p', 'nt-drawer-title', 'Filter & sort'));
    var xb = el('button', 'nt-drawer-x'); xb.type = 'button'; xb.setAttribute('aria-label', 'Close'); xb.innerHTML = '<svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M2 2l14 14M16 2L2 16" stroke="currentColor" stroke-width="2"/></svg>';
    head.appendChild(xb);
    var dbody = el('div', 'nt-drawer-body');
    var foot = el('div', 'nt-drawer-foot');
    var clear = el('button', 'nt-drawer-clear', 'Clear all'); clear.type = 'button';
    var show = el('button', 'nt-drawer-show'); show.type = 'button';
    foot.appendChild(clear); foot.appendChild(show);
    sheet.appendChild(head); sheet.appendChild(dbody); sheet.appendChild(foot);
    drawer.appendChild(dbg); drawer.appendChild(sheet);
    document.body.appendChild(drawer);

    function openDrawer() {
      box.classList.remove('nt-cats-open');
      drawer.classList.add('is-open'); document.documentElement.classList.add('nt-drawer-lock');
      xb.focus();
    }
    function closeDrawer() {
      if (!drawer.classList.contains('is-open')) return;
      drawer.classList.remove('is-open'); document.documentElement.classList.remove('nt-drawer-lock');
      fbtn.focus({ preventScroll: true });
    }
    fbtn.addEventListener('click', openDrawer);
    xb.addEventListener('click', closeDrawer);
    dbg.addEventListener('click', closeDrawer);
    show.addEventListener('click', function () {
      closeDrawer();
      window.scrollTo({ top: Math.max(0, top.getBoundingClientRect().top + window.scrollY - 100), behavior: 'smooth' });
    });
    clear.addEventListener('click', function () { state.price = ''; state.maker = ''; state.sort = ''; state.sale = ''; apply(); });
    drawer.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeDrawer(); });

    /* move the controls between the sidebar (desktop) and the panel (phones) */
    function layout() {
      if (PHONE.matches) {
        if (bestRow && bestRow.parentNode !== dbody) dbody.appendChild(bestRow);
        dbody.appendChild(pw);
        if (hasMakers) dbody.appendChild(mw);
        dbody.appendChild(sw);
      } else {
        closeDrawer();
        box.appendChild(pw);
        if (hasMakers) box.appendChild(mw);
        bar.appendChild(sw);
      }
      placeGift();
    }
    /* phones: the gift guide line sits after the first row of products */
    function placeGift() {
      if (PHONE.matches) {
        var vis = items.filter(function (it) { return !it.classList.contains('nt-price-hidden'); });
        var after = vis[1] || vis[vis.length - 1];
        if (after) after.parentNode.insertBefore(gg, after.nextSibling); else top.insertBefore(gg, bar);
        gg.classList.add('nt-gift-in-grid');
      } else {
        top.insertBefore(gg, bar);
        gg.classList.remove('nt-gift-in-grid');
      }
    }

    /* brand names on cards filter by that maker */
    items.forEach(function (it) {
      var a = it.querySelector('.product-list-author');
      if (!a || !it.dataset.ntMaker) return;
      a.classList.add('nt-maker-link');
      a.setAttribute('role', 'button'); a.setAttribute('tabindex', '0');
      a.setAttribute('aria-label', 'Show everything from ' + a.textContent.trim());
      function go(e) { e.preventDefault(); e.stopPropagation(); state.maker = it.dataset.ntMaker; apply(); window.scrollTo({ top: Math.max(0, top.getBoundingClientRect().top + window.scrollY - 120), behavior: 'smooth' }); }
      a.addEventListener('click', go);
      a.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') go(e); });
    });

    /* newest needs publish dates */
    var dates = {};
    var base = '/' + location.pathname.split('/')[1];
    fetch(base + '?format=json').then(function (r) { return r.json(); }).then(function (j) {
      (j.items || []).forEach(function (x) { dates[x.fullUrl] = x.publishOn || x.addedOn || 0; });
      if (state.sort === 'newest') apply();
    }).catch(function () {});
    function dateOf(it) { var a = it.querySelector('a.product-list-item-link'); return (a && dates[a.getAttribute('href')]) || 0; }

    function apply() {
      var pr = PRICES.filter(function (x) { return x.key === state.price; })[0] || PRICES[0];
      var shown = 0;
      items.forEach(function (it) {
        var p = it.dataset.ntPrice === 'null' ? null : Number(it.dataset.ntPrice);
        var ok = (!state.price || (p !== null && p >= pr.min && p < pr.max)) &&
          (!state.maker || it.dataset.ntMaker === state.maker) &&
          (!state.best || it.classList.contains('tag-bestseller')) &&
          (!state.sale || it.classList.contains('on-sale')) &&
          !(it.classList.contains('tag-not-restocking') && it.classList.contains('sold-out'));
        it.classList.toggle('nt-price-hidden', !ok);
        if (ok) shown++;
      });
      var sorted = items.slice().sort(function (a, b) {
        var pa = Number(a.dataset.ntPrice), pb = Number(b.dataset.ntPrice);
        if (state.sort === 'price-asc') return (pa - pb) || (a.dataset.ntOrder - b.dataset.ntOrder);
        if (state.sort === 'price-desc') return (pb - pa) || (a.dataset.ntOrder - b.dataset.ntOrder);
        if (state.sort === 'newest') return (dateOf(b) - dateOf(a)) || (a.dataset.ntOrder - b.dataset.ntOrder);
        return a.dataset.ntOrder - b.dataset.ntOrder;
      });
      sorted.forEach(function (it) { grid.appendChild(it); });
      var label = shown + (shown === 1 ? ' product' : ' products');
      count.textContent = label;
      show.textContent = 'Show ' + label;
      empty.classList.toggle('is-visible', shown === 0);
      plist.querySelectorAll('.nt-price-btn').forEach(function (b) {
        var on = b.dataset.key === state.price;
        b.classList.toggle('is-selected', on); b.setAttribute('aria-checked', on ? 'true' : 'false');
      });
      saleBtn.classList.toggle('is-selected', !!state.sale); saleBtn.setAttribute('aria-pressed', state.sale ? 'true' : 'false');
      msel.value = state.maker; mw.classList.toggle('is-active', !!state.maker);
      ssel.value = state.sort;
      menus.forEach(function (m) { m.sync(); });
      if (bestLink) { bestLink.classList.toggle('nt-on', !!state.best); bestLink.setAttribute('aria-pressed', state.best ? 'true' : 'false'); }
      if (bestRow) { bestRow.classList.toggle('nt-on', !!state.best); bestRow.setAttribute('aria-checked', state.best ? 'true' : 'false'); }
      var n = (state.price ? 1 : 0) + (state.maker ? 1 : 0) + (state.sort ? 1 : 0) + (state.sale ? 1 : 0);
      fbtn.querySelector('.nt-filter-n').textContent = n ? '(' + n + ')' : '';
      fbtn.classList.toggle('is-active', n > 0);
      clear.disabled = n === 0;
      placeGift();
      document.body.classList.toggle('nt-best-on', !!state.best);
      var u = new URL(location.href);
      ['price', 'maker', 'sort', 'best', 'sale'].forEach(function (k) { if (state[k]) u.searchParams.set(k, state[k]); else u.searchParams.delete(k); });
      history.replaceState(null, '', u.pathname + u.search + u.hash);
      if (window.__ntSetTitle) { window.__ntSetTitle(); setTimeout(window.__ntSetTitle, 400); }
    }
    layout();
    apply();
    if (PHONE.addEventListener) PHONE.addEventListener('change', layout); else PHONE.addListener(layout);

    /* keep price, sort + bestsellers when switching categories (maker resets, since makers differ by category) */
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('.product-list .category-link[href], .nt-cats-row[href]');
      if (!a) return;
      var u = new URL(a.href, location.href);
      ['price', 'sort', 'sale'].forEach(function (k) { if (state[k]) u.searchParams.set(k, state[k]); else u.searchParams.delete(k); });
      if (!/[?&]best=1/.test(a.getAttribute('href') || '')) u.searchParams.delete('best');
      a.href = u.pathname + u.search;
    }, true);
  }
  if (document.readyState !== 'loading') start(); else document.addEventListener('DOMContentLoaded', start);
})();
