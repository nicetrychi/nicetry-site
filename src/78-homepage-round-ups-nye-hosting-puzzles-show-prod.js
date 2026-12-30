(function () {
  var SECTIONS = ['6b1d890eda79ce4ccc44aa19', '6b346206056e9c6b91704ed9', '6ab2f2ddb59c901e34f1d1ee', '6a2b14db35046d6b4eb7ad61'];
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function plural(n, w) { w = w.toLowerCase(); if (n === 1) return '1 ' + w; if (/(s|x|ch|sh)$/.test(w)) return n + ' ' + w + 'es'; if (/[^aeiou]y$/.test(w)) return n + ' ' + w.slice(0, -1) + 'ies'; return n + ' ' + w + 's'; }
  function money(cents) { var d = cents / 100; return '$' + (d % 1 ? d.toFixed(2) : String(d)); }
  function inStock(v) { return v.unlimited || v.qtyInStock > 0; }
  function vPrice(v) { var p = v.onSale ? (v.salePriceMoney || v.salePrice) : (v.priceMoney || v.price); if (p && typeof p === 'object') return Math.round(parseFloat(p.value) * 100); return p || 0; }
  function vImage(v) { var m = v.mainImage || v.image || null; return m && (m.assetUrl || m.url) ? (m.assetUrl || m.url) + '?format=100w' : ''; }
  var cache = {};
  function getProduct(href) { if (!cache[href]) { cache[href] = fetch(href + (href.indexOf('?') > -1 ? '&' : '?') + 'format=json').then(function (r) { return r.json(); }).then(function (j) { return j.item; }); } return cache[href]; }
  // on phones the tray opens as a sheet from the bottom of the screen, same as the shop page (61)
  var PHONE = window.matchMedia('(max-width: 767px)'), backdrop = null;
  function openTray(block) {
    block.classList.add('nt-tray-open');
    var tray = block._ntTray;
    if (!tray || !PHONE.matches) return;
    if (!backdrop) { backdrop = el('div', 'nt-sheet-backdrop'); backdrop.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); closeAll(null); }); }
    document.body.appendChild(backdrop);
    tray.classList.add('nt-sheet');
    document.body.appendChild(tray);
    document.body.classList.add('nt-sheet-on');
  }
  function closeTray(block) {
    block.classList.remove('nt-tray-open');
    var tray = block._ntTray;
    if (!tray || !tray.classList.contains('nt-sheet')) return;
    tray.classList.remove('nt-sheet');
    block._ntWrap.appendChild(tray);
    if (backdrop && backdrop.parentNode) backdrop.parentNode.removeChild(backdrop);
    document.body.classList.remove('nt-sheet-on');
  }
  function closeAll(except) { document.querySelectorAll('.product-block.nt-hp-opts.nt-tray-open').forEach(function (b) { if (b !== except) closeTray(b); }); }
  function setup(block) {
    if (block.classList.contains('nt-hp-opts')) return;
    var selects = block.querySelectorAll('.product-variants select'); if (!selects.length) return;
    var title = block.querySelector('.product-title'); var href = title && title.getAttribute('href');
    var atc = block.querySelector('.sqs-add-to-cart-button'); var imgWrap = block.querySelector('.image-container');
    if (!href || !atc || !imgWrap) return;
    block.classList.add('nt-hp-opts');
    var opts = [].map.call(selects, function (s) { return { select: s, name: s.name, values: [].filter.call(s.options, function (o) { return o.value; }).map(function (o) { return o.value; }) }; });
    var price = block.querySelector('.product-price');
    if (price && !block.querySelector('.nt-optcount')) { var main = opts.reduce(function (a, b) { return b.values.length > a.values.length ? b : a; }); price.parentNode.insertBefore(el('span', 'nt-optcount', plural(main.values.length, main.name)), price.nextSibling); }
    var tray = null, chosen = {}, bypass = false;
    function build(item) {
      var variants = (item.structuredContent && item.structuredContent.variants) || item.variants || [];
      var first = opts[0];
      tray = el('div', 'nt-tray'); tray.tabIndex = -1; tray.style.outline = 'none'; tray.setAttribute('role', 'dialog'); tray.setAttribute('aria-label', 'Pick a ' + first.name.toLowerCase());
      var top = el('div', 'nt-tray-top'); top.appendChild(el('p', 'nt-tray-h', 'Pick a ' + (opts.length > 1 ? 'option' : first.name.toLowerCase())));
      var x = el('button', 'nt-tray-x', '×'); x.type = 'button'; x.setAttribute('aria-label', 'Close');
      x.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); closeTray(block); atc.focus(); });
      top.appendChild(x); tray.appendChild(top);
      // photo + name row (only shown in the phone sheet)
      var prod = el('div', 'nt-tray-prod'), pic = imgWrap.querySelector('img'), thumb = null;
      if (pic) { thumb = el('img'); thumb.alt = ''; thumb.src = pic.currentSrc || pic.src || pic.getAttribute('data-src') || ''; prod.appendChild(thumb); }
      prod.appendChild(el('span', '', title.textContent.trim())); tray.appendChild(prod);
      var box = el('div', 'nt-opts'), add = el('button', 'nt-tray-add'), nudge = el('p', 'nt-tray-nudge', ''); add.type = 'button';
      function match() { return variants.filter(function (v) { return opts.every(function (o) { return !chosen[o.name] || (v.attributes || {})[o.name] === chosen[o.name]; }); }); }
      function full() { return opts.every(function (o) { return chosen[o.name]; }); }
      function refresh() {
        var m = match(); add.textContent = 'Add to cart · ' + money(m.length ? vPrice(m[0]) : vPrice(variants[0] || {}));
        opts.forEach(function (o) {
          o.buttons.forEach(function (b) {
            var val = b.getAttribute('data-value');
            var avail = variants.some(function (v) { var a = v.attributes || {}; if (a[o.name] !== val || !inStock(v)) return false; return opts.every(function (q) { return q === o || !chosen[q.name] || a[q.name] === chosen[q.name]; }); });
            b.classList.toggle('is-out', !avail); b.disabled = !avail;
            var sel = chosen[o.name] === val; b.classList.toggle('is-selected', sel); b.setAttribute('aria-checked', sel ? 'true' : 'false');
          });
          if (o.label) o.label.textContent = chosen[o.name] || '';
        });
      }
      opts.forEach(function (o) {
        var withImg = o.values.map(function (val) { var v = variants.filter(function (v) { return (v.attributes || {})[o.name] === val; })[0]; return v ? vImage(v) : ''; });
        var swatches = opts.length === 1 && !/size/i.test(o.name) && withImg.every(Boolean) && new Set(withImg).size === withImg.length;
        var row = el('div', 'nt-opt-row' + (swatches ? ' nt-opt-swatches' : '')); row.setAttribute('role', 'radiogroup'); row.setAttribute('aria-label', o.name);
        o.buttons = o.values.map(function (val, i) {
          var b = el('button', swatches ? 'nt-swatch' : 'nt-swatch nt-swatch-text', swatches ? null : val); b.type = 'button';
          b.setAttribute('role', 'radio'); b.setAttribute('data-value', val); b.setAttribute('title', val); b.setAttribute('aria-label', o.name + ': ' + val);
          if (swatches) { var im = el('img'); im.alt = ''; im.loading = 'lazy'; im.src = withImg[i]; b.appendChild(im); }
          b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); chosen[o.name] = val; nudge.textContent = ''; if (thumb && withImg[i]) thumb.src = withImg[i]; refresh(); });
          row.appendChild(b); return b;
        });
        box.appendChild(row); o.label = el('p', 'nt-opt-label', ''); box.appendChild(o.label);
      });
      tray.appendChild(box); tray.appendChild(add); tray.appendChild(nudge);
      add.addEventListener('click', function (e) {
        e.preventDefault(); e.stopPropagation();
        if (!full()) { nudge.textContent = 'Pick a ' + opts.filter(function (o) { return !chosen[o.name]; })[0].name.toLowerCase() + ' first.'; return; }
        opts.forEach(function (o) { o.select.value = chosen[o.name]; o.select.dispatchEvent(new Event('change', { bubbles: true })); });
        closeTray(block);
        setTimeout(function () { bypass = true; atc.click(); bypass = false; }, 60);
      });
      tray.addEventListener('click', function (e) { e.stopPropagation(); });
      imgWrap.appendChild(tray); block._ntTray = tray; block._ntWrap = imgWrap; refresh();
    }
    atc.addEventListener('click', function (e) {
      if (bypass) return; e.preventDefault(); e.stopImmediatePropagation(); closeAll(block);
      if (block.classList.contains('nt-tray-open')) { closeTray(block); return; }
      getProduct(href).then(function (item) { if (!tray) build(item); openTray(block); var f = PHONE.matches ? tray : tray.querySelector('button:not([disabled]):not(.nt-tray-x)'); if (f) f.focus({ preventScroll: true }); /* phones: focus the sheet itself so no color looks pre-picked */ });
    }, true);
    atc.setAttribute('aria-label', 'Choose ' + opts[0].name.toLowerCase() + ' and add to cart');
  }
  function run() { if (document.body.classList.contains('sqs-edit-mode-active')) return; SECTIONS.forEach(function (id) { document.querySelectorAll('section[data-section-id="' + id + '"] .product-block').forEach(setup); }); }
  document.addEventListener('click', function () { closeAll(null); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeAll(null); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
  window.addEventListener('load', run);
})();
