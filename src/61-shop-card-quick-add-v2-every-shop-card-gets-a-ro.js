(function () {
  var COLORISH = /colou?r|style|finish|print|pattern|material/i;
  var PHONE = window.matchMedia('(max-width: 767px)');
  var shopData = null;
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function plural(n, w) { w = (w || 'option').toLowerCase(); if (n === 1) return n + ' ' + w; return n + ' ' + (/s$/.test(w) ? w : (/[^aeiou]y$/.test(w) ? w.slice(0, -1) + 'ies' : w + 's')); }
  function img(url, w) { return url ? url + (url.indexOf('?') === -1 ? '?' : '&') + 'format=' + w + 'w' : ''; }
  function stop(e) { e.preventDefault(); e.stopPropagation(); }
  function priceOf(v) { var m = v && (v.onSale && v.salePriceMoney ? v.salePriceMoney : v.priceMoney); return m ? +m.value : null; }
  function money(v) { var n = priceOf(v); if (n == null) return ''; return '$' + (n % 1 ? n.toFixed(2) : String(n)); }
  function addLabel(vs) {
    var p = vs.map(priceOf).filter(function (x) { return x != null; });
    if (!p.length) return 'Add to cart';
    if (p.every(function (x) { return x === p[0]; })) return 'Add to cart · ' + money(vs[0]);
    var min = vs.reduce(function (a, b) { return priceOf(a) <= priceOf(b) ? a : b; });
    return 'Add to cart · from ' + money(min);
  }
  function done(plus) { plus.textContent = '✓'; plus.classList.add('is-done'); setTimeout(function () { plus.textContent = '+'; plus.classList.remove('is-done'); }, 1600); }
  function loadShop() {
    if (shopData) return shopData;
    var map = {};
    function page(u) {
      return fetch(u).then(function (r) { return r.json(); }).then(function (j) {
        (j.items || []).forEach(function (i) { map[i.id] = i; });
        var p = j.pagination; if (p && p.nextPage) return page(p.nextPageUrl + '&format=json');
      });
    }
    shopData = page('/' + location.pathname.split('/')[1] + '?format=json').then(function () { return map; }).catch(function () { return map; });
    return shopData;
  }
  var backdrop = null;
  function open(card) {
    closeAll(card);
    card.classList.add('nt-tray-open');
    var tray = card._ntTray;
    if (tray && PHONE.matches) {
      if (!backdrop) { backdrop = el('div', 'nt-sheet-backdrop'); backdrop.addEventListener('click', function (e) { stop(e); closeAll(null); }); }
      document.body.appendChild(backdrop);
      tray.classList.add('nt-sheet');
      document.body.appendChild(tray);
      document.body.classList.add('nt-sheet-on');
    }
  }
  function close(card) {
    card.classList.remove('nt-tray-open');
    var tray = card._ntTray;
    if (tray && tray.classList.contains('nt-sheet')) {
      tray.classList.remove('nt-sheet');
      card._ntWrap.appendChild(tray);
      if (backdrop && backdrop.parentNode) backdrop.remove();
      document.body.classList.remove('nt-sheet-on');
    }
  }
  function closeAll(except) { document.querySelectorAll('.product-list-item.nt-tray-open').forEach(function (c) { if (c !== except) close(c); }); }
  function makeTray(card, wrap, plus, heading) {
    var tray = el('div', 'nt-tray');
    tray.setAttribute('role', 'dialog'); tray.setAttribute('aria-label', heading);
    var top = el('div', 'nt-tray-top');
    top.appendChild(el('p', 'nt-tray-h', heading));
    var x = el('button', 'nt-tray-x', '×'); x.type = 'button'; x.setAttribute('aria-label', 'Close');
    x.addEventListener('click', function (e) { stop(e); close(card); plus.focus(); });
    top.appendChild(x);
    tray.appendChild(top);
    var prod = el('div', 'nt-tray-prod');
    var t = card.querySelector('.product-list-item-title');
    var pic = wrap.querySelector('img');
    if (pic) { var im = el('img'); im.alt = ''; im.src = pic.currentSrc || pic.src; prod.appendChild(im); }
    prod.appendChild(el('span', '', t ? t.textContent.trim() : ''));
    tray.appendChild(prod);
    tray.addEventListener('click', function (e) { if (!e.target.closest('a')) e.preventDefault(); e.stopPropagation(); });
    plus.addEventListener('click', function (e) { stop(e); open(card); });
    card._ntTray = tray; card._ntWrap = wrap;
    return tray;
  }
  function countLine(card, text) {
    if (card.querySelector('.nt-optcount') || /value|amount/i.test(text)) return;
    var price = card.querySelector('.product-list-item-price');
    if (price) price.insertAdjacentElement('afterend', el('span', 'nt-optcount', text));
  }
  function single(card, wrap, plus, real) {
    var opts = card.querySelector('.nt-opts:not(.nt-opts-preview)');
    if (!opts) return false;
    var fs = Array.prototype.slice.call(card.querySelectorAll('fieldset.variant-option'));
    var names = fs.map(function (f) { return f.getAttribute('data-variant-option-name') || 'option'; });
    var tray = makeTray(card, wrap, plus, 'Pick a ' + names.join(' + ').toLowerCase());
    tray.appendChild(opts);
    var add = el('button', 'nt-tray-add', 'Add to cart'); add.type = 'button';
    add.addEventListener('click', function (e) {
      stop(e);
      var missing = fs.some(function (f) { var s = f.querySelector('select'); return s && !s.value; });
      real.click();
      if (!missing) setTimeout(function () { close(card); done(plus); }, 350);
    });
    tray.appendChild(add);
    wrap.appendChild(tray);
    var rows = opts.querySelectorAll('.nt-opt-row');
    countLine(card, Array.prototype.map.call(rows, function (r, i) { return plural(r.querySelectorAll('button:not(.nt-swatch-more)').length, names[i]); }).join(' · '));
    plus.setAttribute('aria-label', 'Choose ' + names.join(' and ').toLowerCase() + ' and add to cart');
    var pid = card.getAttribute('data-product-id') || card.dataset.productId;
    loadShop().then(function (map) {
      var item = map[pid];
      if (!item || !item.variants) return;
      function update() {
        var vs = item.variants.filter(function (v) {
          return fs.every(function (f, i) { var s = f.querySelector('select'); return !s || !s.value || (v.attributes && v.attributes[names[i]] === s.value); });
        });
        add.textContent = addLabel(vs.length ? vs : item.variants);
      }
      update();
      fs.forEach(function (f) { var s = f.querySelector('select'); if (s) s.addEventListener('change', update); });
      opts.addEventListener('click', function () { setTimeout(update, 0); });
    });
    return true;
  }
  function multi(card, wrap, plus) {
    var link = card.querySelector('a.product-list-item-link, a[href*="/p/"]');
    if (!link) return;
    var href = link.getAttribute('href');
    fetch(href + (href.indexOf('?') < 0 ? '?' : '&') + 'format=json').then(function (r) { return r.json(); }).then(function (j) {
      var item = j.item, variants = item.variants || [];
      if (!variants.length) return;
      var names = item.variantOptionOrdering && item.variantOptionOrdering.length ? item.variantOptionOrdering : Object.keys(variants[0].attributes || {});
      var values = names.map(function (n) { var seen = []; variants.forEach(function (v) { var a = v.attributes && v.attributes[n]; if (a != null && seen.indexOf(a) < 0) seen.push(a); }); return seen; });
      if (!names.length) {
        // no options (e.g. "More stuff you might love" cards, which have no Squarespace add button): + adds directly
        plus.addEventListener('click', function (e) {
          stop(e);
          var v0 = variants[0];
          if (!(v0.unlimited || v0.qtyInStock > 0)) { location.href = href; return; }
          postAdd(item, v0, '').then(function () { done(plus); }).catch(function () { location.href = href; });
        });
        return;
      }
      var pick = {}, overlay = null;
      function inStock(v) { return v.unlimited || v.qtyInStock > 0; }
      function match(sel) { return variants.filter(function (v) { return names.every(function (n) { return !sel[n] || v.attributes[n] === sel[n]; }); }); }
      function imageFor(n, val) {
        var sel = {}; names.forEach(function (k) { if (pick[k]) sel[k] = pick[k]; }); sel[n] = val;
        var v = match(sel).filter(function (x) { return x.mainImage; })[0] || variants.filter(function (x) { return x.attributes[n] === val && x.mainImage; })[0];
        return v && v.mainImage ? v.mainImage.assetUrl : '';
      }
      function isSwatch(n, vals) {
        if (/size/i.test(n)) return false;
        if (COLORISH.test(n)) return true;
        var urls = vals.map(function (val) { var v = variants.filter(function (x) { return x.attributes[n] === val && x.mainImage; })[0]; return v ? v.mainImage.assetUrl : ''; });
        return urls.every(Boolean) && urls.filter(function (u, i) { return urls.indexOf(u) === i; }).length === urls.length;
      }
      var tray = makeTray(card, wrap, plus, 'Pick a ' + names.join(' + ').toLowerCase());
      var label = el('p', 'nt-opt-label');
      var nudge = el('p', 'nt-tray-nudge');
      var groups = [];
      names.forEach(function (n, gi) {
        var sw = isSwatch(n, values[gi]);
        tray.appendChild(el('p', 'nt-tray-sub', n));
        var row = el('div', 'nt-opt-row ' + (sw ? 'nt-opt-swatches' : 'nt-opt-chips'));
        row.setAttribute('role', 'radiogroup'); row.setAttribute('aria-label', n);
        var btns = values[gi].map(function (val) {
          var b = el('button', sw ? 'nt-swatch' : 'nt-chip'); b.type = 'button'; b.title = val; b.dataset.value = val;
          b.setAttribute('role', 'radio'); b.setAttribute('aria-label', n + ': ' + val);
          if (sw) {
            var u = variants.filter(function (x) { return x.attributes[n] === val && x.mainImage; })[0];
            if (u) { var im = el('img'); im.src = img(u.mainImage.assetUrl, 100); im.alt = ''; im.loading = 'lazy'; b.appendChild(im); }
            else { b.classList.add('nt-swatch-text'); b.textContent = val.slice(0, 2); }
          } else b.textContent = val;
          b.addEventListener('click', function (e) {
            stop(e);
            if (b.classList.contains('is-off')) return;
            pick[n] = val; nudge.textContent = '';
            if (sw) {
              var url = imageFor(n, val);
              if (url) {
                if (!overlay) { overlay = el('img', 'nt-qa-var-img'); overlay.alt = ''; wrap.appendChild(overlay); }
                overlay.src = img(url, 750);
                var thumb = tray.querySelector('.nt-tray-prod img'); if (thumb) thumb.src = img(url, 100);
              }
            }
            sync();
          });
          row.appendChild(b);
          return b;
        });
        tray.appendChild(row);
        groups.push({ name: n, btns: btns });
      });
      tray.appendChild(label);
      var add = el('button', 'nt-tray-add', 'Add to cart'); add.type = 'button';
      tray.appendChild(add); tray.appendChild(nudge);
      function sync() {
        groups.forEach(function (g) {
          g.btns.forEach(function (b) {
            var val = b.dataset.value, sel = {};
            names.forEach(function (k) { if (pick[k] && k !== g.name) sel[k] = pick[k]; }); sel[g.name] = val;
            var off = !match(sel).some(inStock);
            b.classList.toggle('is-off', off); b.setAttribute('aria-disabled', off ? 'true' : 'false');
            var on = pick[g.name] === val;
            b.classList.toggle('is-selected', on); b.setAttribute('aria-checked', on ? 'true' : 'false');
          });
        });
        label.textContent = names.filter(function (k) { return pick[k]; }).map(function (k) { return pick[k]; }).join(' · ');
        var avail = match(pick).filter(inStock);
        add.textContent = addLabel(avail.length ? avail : match(pick));
      }
      sync();
      add.addEventListener('click', function (e) {
        stop(e);
        var missing = names.filter(function (k) { return !pick[k]; });
        if (missing.length) { nudge.textContent = 'Pick a ' + missing[0].toLowerCase() + ' ↑'; return; }
        var v = match(pick).filter(inStock)[0];
        if (!v) { nudge.textContent = 'That combination is sold out.'; return; }
        var crumb = (document.cookie.match(/(?:^|; )crumb=([^;]+)/) || [])[1] || '';
        add.disabled = true;
        fetch('/api/commerce/shopping-cart/entries?crumb=' + encodeURIComponent(crumb), {
          method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'same-origin',
          body: JSON.stringify({ itemId: item.id, sku: v.sku, quantity: 1, additionalFields: 'null' })
        }).then(function (r) {
          if (!r.ok) throw new Error(r.status);
          close(card); done(plus); bumpCount(1);
          toast(item, v, names.map(function (k) { return pick[k]; }).join(' · '));
        }).catch(function () { location.href = href; }).then(function () { add.disabled = false; });
      });
      wrap.appendChild(tray);
      countLine(card, names.map(function (n, i) { return plural(values[i].length, n); }).join(' · '));
      plus.setAttribute('aria-label', 'Choose ' + names.join(' and ').toLowerCase() + ' and add to cart');
    }).catch(function () { plus.addEventListener('click', function (e) { stop(e); location.href = href; }); });
  }
  function postAdd(item, v, opts) {
    var crumb = (document.cookie.match(/(?:^|; )crumb=([^;]+)/) || [])[1] || '';
    return fetch('/api/commerce/shopping-cart/entries?crumb=' + encodeURIComponent(crumb), {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'same-origin',
      body: JSON.stringify({ itemId: item.id, sku: v.sku, quantity: 1, additionalFields: 'null' })
    }).then(function (r) { if (!r.ok) throw new Error(r.status); bumpCount(1); toast(item, v, opts); });
  }
  function bumpCount(n) {
    document.querySelectorAll('.sqs-cart-quantity, .cart-quantity').forEach(function (q) { q.textContent = q.textContent.replace(/\d+/, function (d) { return String(+d + n); }); });
  }
  function toast(item, v, opts) {
    var old = document.querySelector('.nt-qa-toast'); if (old) old.remove();
    var t = el('div', 'nt-qa-toast'); t.setAttribute('role', 'status');
    var pic = (v.mainImage && v.mainImage.assetUrl) || item.assetUrl || '';
    t.innerHTML = '<div class="nt-qa-toast-h"><span>Added to cart!</span><button type="button" aria-label="Close">×</button></div>' +
      '<div class="nt-qa-toast-item">' + (pic ? '<img alt="" src="' + img(pic, 100) + '">' : '') +
      '<span>' + item.title.replace(/</g, '&lt;') + (opts ? '<small>' + opts.replace(/</g, '&lt;') + '</small>' : '') + '</span><b>' + money(v) + '</b></div>' +
      '<div class="nt-qa-toast-btns"><a href="/cart">View cart</a><a class="is-solid" href="/cart">Checkout</a></div>';
    t.querySelector('button').addEventListener('click', function () { t.remove(); });
    document.body.appendChild(t);
    setTimeout(function () { if (t.parentNode) t.remove(); }, 7000);
  }
  function setup(card) {
    if (card.dataset.ntQa === 'done') return;
    var wrap = card.querySelector('.product-list-image-wrapper');
    if (!wrap) return;
    var real = card.querySelector('.sqs-add-to-cart-button');
    var view = card.querySelector('.sqs-view-options-button');
    var hasSelect = !!card.querySelector('fieldset.variant-option select');
    var plus = el('button', 'nt-plus', '+'); plus.type = 'button'; plus.setAttribute('aria-label', 'Add to cart');
    if (real && hasSelect) { if (!single(card, wrap, plus, real)) return; }
    else if (real) { plus.addEventListener('click', function (e) { stop(e); real.click(); done(plus); }); }
    else { multi(card, wrap, plus); }
    wrap.appendChild(plus);
    card.classList.add('nt-qa');
    card.dataset.ntQa = 'done';
  }
  function run() { if (document.body.classList.contains('sqs-edit-mode-active')) return; document.querySelectorAll('.product-list-item').forEach(setup); }
  document.addEventListener('click', function (e) { if (!e.target.closest('.nt-tray, .nt-plus')) closeAll(null); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeAll(null); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
  window.addEventListener('load', run);
  var n = 0;
  new MutationObserver(function () { if (n++ < 300) run(); }).observe(document.documentElement, { childList: true, subtree: true });
  var tries = 0, iv = setInterval(function () { run(); if (++tries > 20) clearInterval(iv); }, 500);
})();
