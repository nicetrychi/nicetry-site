/*
Shop page (Dec 2026): heading shows "Shop all" or the current category name; on phones a "Category" bar opens a category list you can step into (subcategories) and back out of. Styles are in Custom CSS.
*/
(function () {
  function setTitle() {
    var h = document.querySelector('section[data-section-id="6a678259928ae57491edbd11"] .fe-block-yui_3_17_2_1_1787863511724_1952 h4');
    if (!h || document.body.classList.contains('sqs-edit-mode-active')) return;
    var active = document.querySelector('.product-list .category-link.active');
    var name = active ? active.textContent.trim() : '';
    var base = '/' + location.pathname.split('/')[1];
    var best = location.pathname.replace(/\/$/, '') === base && /[?&]best=1(&|$)/.test(location.search);
    // Filtered by maker (?maker=slug): show the maker's name and where they're based
    var mk = new URLSearchParams(location.search).get('maker') || '';
    var mInfo = mk ? (window.AUTHORS || {})[mk] : null;
    var mName = mk ? ((mInfo && mInfo.name) || mk.split('-').map(function (w) { return w.charAt(0).toUpperCase() + w.slice(1); }).join(' ')) : '';
    var text = mName || (best ? 'Bestsellers' : ((!name || /^all$/i.test(name)) ? 'Shop all' : name));
    if (h.textContent !== text) h.textContent = text;
    var cur = document.querySelector('.nt-cats-current');
    if (cur) cur.textContent = best ? 'Bestsellers' : ((!name || /^all$/i.test(name)) ? 'All' : name);
    var intro = document.querySelector('.nt-cat-intro');
    if (intro) {
      if (!intro.dataset.orig) intro.dataset.orig = intro.textContent;
      var t2 = mName ? ((mInfo && mInfo.country ? 'Based in ' + mInfo.country + '. ' : '') + 'Everything we carry from ' + mName + ', in one place.') : (best ? 'Our most-loved finds: the things people keep coming back for (and keep giving as gifts).' : intro.dataset.orig);
      if (intro.textContent !== t2) intro.textContent = t2;
    }
  }
  window.__ntSetTitle = setTitle;
  function buildPanel(box) {
    if (box.querySelector('.nt-cats-panel')) return;
    var panel = document.createElement('div');
    panel.className = 'nt-cats-panel';
    box.appendChild(panel);
    var base = '/' + location.pathname.split('/')[1];
    var here = location.pathname.replace(/\/$/, '');
    function name(n) { return n.displayName || n.name || ''; }
    function url(n) { return n.fullUrl || ''; }
    function kids(n) { return n.subcategories || n.children || []; }
    function contains(n) { return url(n) === here || kids(n).some(contains); }
    function render(list, parent, trail) {
      panel.innerHTML = '';
      if (parent) {
        var back = document.createElement('button');
        back.type = 'button';
        back.className = 'nt-cats-back';
        back.innerHTML = '<span aria-hidden="true">‹</span> Back';
        back.addEventListener('click', function () {
          var up = trail.slice(0, -1);
          var p = up.length ? up[up.length - 1] : null;
          render(p ? kids(p) : window.__ntCats, p, up);
        });
        panel.appendChild(back);
        var all = document.createElement('a');
        all.className = 'nt-cats-row nt-cats-all' + (url(parent) === here ? ' is-current' : '');
        all.href = url(parent);
        all.innerHTML = '<span>All ' + name(parent) + '</span>';
        panel.appendChild(all);
      } else {
        var shopAll = document.createElement('a');
        var bestOn = here === base && /[?&]best=1(&|$)/.test(location.search);
        shopAll.className = 'nt-cats-row' + (here === base && !bestOn ? ' is-current' : '');
        shopAll.href = base;
        shopAll.innerHTML = '<span>All</span>';
        panel.appendChild(shopAll);
        var bestRow = document.createElement('a');
        bestRow.className = 'nt-cats-row' + (bestOn ? ' is-current' : '');
        bestRow.href = base + '?best=1';
        bestRow.innerHTML = '<span>Bestsellers</span>';
        panel.appendChild(bestRow);
      }
      list.forEach(function (n) {
        var hasKids = kids(n).length > 0;
        var el = document.createElement(hasKids ? 'button' : 'a');
        el.className = 'nt-cats-row' + (hasKids ? ' has-kids' : '') + (url(n) === here || (hasKids && contains(n)) ? ' is-current' : '');
        if (hasKids) {
          el.type = 'button';
          el.addEventListener('click', function () { render(kids(n), n, trail.concat([n])); });
        } else {
          el.href = url(n);
        }
        el.innerHTML = '<span>' + name(n) + '</span>' + (hasKids ? '<span class="nt-cats-more" aria-hidden="true">›</span>' : '');
        panel.appendChild(el);
      });
    }
    fetch(base + '?format=json').then(function (r) { return r.json(); }).then(function (j) {
      var cats = (j.nestedCategories && j.nestedCategories.categories) || [];
      window.__ntCats = cats;
      /* open at the level that holds the current category */
      function chain(list, path) {
        for (var i = 0; i < list.length; i++) {
          var n = list[i], p = path.concat([n]);
          if (url(n) === here) return p;
          var r = chain(kids(n), p);
          if (r) return r;
        }
        return null;
      }
      var trail = chain(cats, []) || [];
      if (trail.length && !kids(trail[trail.length - 1]).length) trail = trail.slice(0, -1);
      var parent = trail.length ? trail[trail.length - 1] : null;
      render(parent ? kids(parent) : cats, parent, trail);
    }).catch(function () {});
  }
  function addToggle() {
    var box = document.querySelector('.product-list .product-list-category-subnav-container');
    var nav = box && box.querySelector('.product-list-nav');
    if (!nav || box.querySelector('.nt-cats-toggle')) return;
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'nt-cats-toggle';
    b.setAttribute('aria-expanded', 'false');
    b.innerHTML = '<span>Category</span><span class="nt-cats-current"></span><svg class="nt-cats-chev" width="14" height="9" viewBox="0 0 14 9" aria-hidden="true"><path d="M1 1l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
    b.addEventListener('click', function () {
      var open = box.classList.toggle('nt-cats-open');
      b.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    box.insertBefore(b, nav);
    buildPanel(box);
  }
  function start() {
    addToggle();
    setTitle();
    var list = document.querySelector('.product-list');
    if (list && 'MutationObserver' in window) {
      var t;
      new MutationObserver(function () { clearTimeout(t); t = setTimeout(setTitle, 50); }).observe(list, { subtree: true, attributes: true, attributeFilter: ['class'] });
    }
  }
  if (document.readyState !== 'loading') start(); else document.addEventListener('DOMContentLoaded', start);
})();
