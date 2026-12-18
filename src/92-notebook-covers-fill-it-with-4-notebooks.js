/* Nice Try: Travel notebook covers. Choose "Cover only" or "Cover + notebooks".
   With notebooks, the shopper picks 1 to 4 Pocket Plus notebooks (the cover holds four). Each one is added to the cart
   as its own line item from the Travel Notebook (Pocket Plus) listing, so its stock is the real stock. */
(function () {
  var COVERS = {
    '/shop/p/clear-vinyl-travel-notebook-cover': '6ab6e18aae14e00b87af166c',
    '/shop/p/act-of-keeping-notebook-cover': '6a677c472863cf53bc4a1e12'
  };
  var NB_PATH = '/shop/p/travel-notebook-pocket-plus';
  var NB_ID = '6ab6e3c70c65b027d6f3e64b';
  var NEED = 4;
  var FREE4 = false; // true when the Squarespace "Your 4th notebook's on us" discount is active
  var path = location.pathname.replace(/\/$/, '');
  var COVER_ID = COVERS[path];
  if (!COVER_ID) return;

  var mode = null;          // null = not chosen yet, 'cover' or 'kit'
  var styles = [];          // [{name, sku, stock}]
  var picks = {};           // sku -> count per cover
  var nbPrice = 14;
  var box, picker, countLine, nudge, basePriceText;

  function q(sel) { return document.querySelector(sel); }
  function money(n) { return '$' + n.toFixed(2); }
  function picked() { var n = 0; for (var k in picks) n += picks[k]; return n; }
  function qtyWanted() {
    var el = q('.product-detail .product-quantity-input input, .ProductItem-details .product-quantity-input input');
    return Math.max(1, parseInt(el && el.value, 10) || 1);
  }
  function short(name) { return name; }

  function priceEl() { return q('.product-detail .product-price, .ProductItem-details .product-price'); }
  function updatePrice() {
    var el = priceEl(); if (!el) return;
    if (basePriceText == null) basePriceText = el.textContent.trim();
    var base = parseFloat(basePriceText.replace(/[^0-9.]/g, '')) || 0;
    var paid = FREE4 && picked() === NEED ? NEED - 1 : picked();
    var want = mode === 'kit' && picked() > 0 ? money(base + paid * nbPrice) : basePriceText;
    if (el.textContent.trim() !== want) { el.__ntSet = true; el.textContent = want; setTimeout(function () { el.__ntSet = false; }, 0); }
  }

  function render() {
    if (!box) return;
    box.querySelectorAll('.nt-nb-mode .nt-variant-btn').forEach(function (b) {
      var on = b.getAttribute('data-mode') === mode;
      b.classList.toggle('is-selected', on); b.setAttribute('aria-checked', on ? 'true' : 'false');
    });
    picker.hidden = mode !== 'kit';
    var n = picked(), qty = qtyWanted();
    countLine.textContent = !FREE4 ? (n === 0 ? 'The cover holds up to 4 travel notebooks, so mix, match or double up.' : n === NEED ? 'Fully loaded: 4 notebooks picked.' : n + ' picked. Room for ' + (NEED - n) + ' more, or add to cart as is.') : n === 0 ? 'The cover holds up to 4 travel notebooks, so mix, match or double up. Pick 4 and the 4th is on us.' : n === NEED ? 'Fully loaded. Your 4th notebook is on us.' : n === NEED - 1 ? '3 picked. Add a 4th, it\u2019s on us.' : n + ' picked. Room for ' + (NEED - n) + ' more, and the 4th is free.';
    countLine.classList.toggle('is-done', n > 0);
    picker.querySelectorAll('.nt-nb-row').forEach(function (row) {
      var sku = row.getAttribute('data-sku'); var st = styles.filter(function (s) { return s.sku === sku; })[0];
      var c = picks[sku] || 0;
      row.querySelector('.nt-nb-count').textContent = c;
      var out = !st || st.stock < qty;
      row.classList.toggle('is-out', out);
      row.querySelector('.nt-nb-minus').disabled = c === 0;
      row.querySelector('.nt-nb-plus').disabled = n >= NEED || !st || (c + 1) * qty > st.stock;
      row.querySelector('.nt-nb-name').title = out ? 'Sold out' : '';
    });
    updatePrice();
  }

  function build() {
    var ac = q('.product-detail .product-add-to-cart, .ProductItem-details .product-add-to-cart');
    if (!ac) return false;
    if (q('.nt-nb-kit')) return true;
    box = document.createElement('div'); box.className = 'nt-nb-kit';

    var t = document.createElement('div'); t.className = 'variant-option-title title';
    t.textContent = 'Notebooks:';
    var row = document.createElement('div'); row.className = 'nt-variant-buttons nt-nb-mode';
    row.setAttribute('role', 'radiogroup'); row.setAttribute('aria-label', 'Notebooks');
    [['cover', 'Cover only'], ['kit', FREE4 ? 'Cover + notebooks (4th one free)' : 'Cover + notebooks ($' + nbPrice + ' each)']].forEach(function (m) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'nt-variant-btn';
      b.setAttribute('role', 'radio'); b.setAttribute('data-mode', m[0]); b.textContent = m[1];
      b.addEventListener('click', function (e) {
        e.preventDefault(); mode = m[0];
        if (nudge) nudge.hidden = true;
        render();
      });
      row.appendChild(b);
    });

    picker = document.createElement('div'); picker.className = 'nt-nb-picker'; picker.hidden = true;
    countLine = document.createElement('p'); countLine.className = 'nt-nb-countline';
    picker.appendChild(countLine);
    styles.forEach(function (s) {
      var r = document.createElement('div'); r.className = 'nt-nb-row'; r.setAttribute('data-sku', s.sku);
      var name = document.createElement('span'); name.className = 'nt-nb-name'; name.textContent = short(s.name);
      var lab = document.createElement('span'); lab.className = 'nt-nb-label';
      if (s.img) { var im = document.createElement('img'); im.className = 'nt-nb-thumb'; im.src = s.img; im.alt = ''; im.loading = 'lazy'; im.width = 40; im.height = 40; lab.appendChild(im); }
      var txt = document.createElement('span'); txt.className = 'nt-nb-txt'; txt.appendChild(name);
      if (s.inside) {
        var pk = document.createElement('button'); pk.type = 'button'; pk.className = 'nt-nb-peek'; pk.textContent = 'Peek inside';
        pk.setAttribute('aria-label', 'Peek inside ' + s.name);
        pk.addEventListener('click', function (e) { e.preventDefault(); peek(s, pk); });
        txt.appendChild(pk);
        if (lab.firstChild) { lab.firstChild.style.cursor = 'zoom-in'; lab.firstChild.addEventListener('click', function () { peek(s, pk); }); }
      }
      lab.appendChild(txt);
      var ctl = document.createElement('span'); ctl.className = 'nt-nb-ctl';
      var minus = document.createElement('button'); minus.type = 'button'; minus.className = 'nt-nb-minus'; minus.textContent = '\u2212';
      minus.setAttribute('aria-label', 'One fewer ' + s.name);
      var count = document.createElement('span'); count.className = 'nt-nb-count'; count.setAttribute('aria-live', 'polite');
      var plus = document.createElement('button'); plus.type = 'button'; plus.className = 'nt-nb-plus'; plus.textContent = '+';
      plus.setAttribute('aria-label', 'One more ' + s.name);
      minus.addEventListener('click', function (e) { e.preventDefault(); if (picks[s.sku] > 0) picks[s.sku]--; render(); });
      plus.addEventListener('click', function (e) { e.preventDefault(); if (picked() < NEED) picks[s.sku] = (picks[s.sku] || 0) + 1; if (nudge) nudge.hidden = true; render(); });
      ctl.appendChild(minus); ctl.appendChild(count); ctl.appendChild(plus);
      r.appendChild(lab); r.appendChild(ctl);
      picker.appendChild(r);
    });

    box.appendChild(t); box.appendChild(row); box.appendChild(picker);
    ac.parentNode.insertBefore(box, ac);
    document.addEventListener('input', function (e) { if (e.target.closest && e.target.closest('.product-quantity-input')) render(); }, true);
    document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('.product-quantity-input')) setTimeout(render, 30); }, true);
    render();
    return true;
  }


  var peekBox, lastFocus;
  function peek(s, from) {
    lastFocus = from;
    if (!peekBox) {
      peekBox = document.createElement('div'); peekBox.className = 'nt-nb-peekbox'; peekBox.hidden = true;
      peekBox.setAttribute('role', 'dialog'); peekBox.setAttribute('aria-modal', 'true');
      peekBox.innerHTML = '<div class="nt-nb-peekcard"><button type="button" class="nt-nb-peekclose" aria-label="Close">\u00d7</button><p class="nt-nb-peektitle"></p><div class="nt-nb-peekimgs"></div></div>';
      document.body.appendChild(peekBox);
      peekBox.addEventListener('click', function (e) { if (e.target === peekBox || e.target.closest('.nt-nb-peekclose')) closePeek(); });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !peekBox.hidden) closePeek(); });
    }
    peekBox.querySelector('.nt-nb-peektitle').textContent = s.name;
    var wrap = peekBox.querySelector('.nt-nb-peekimgs'); wrap.innerHTML = '';
    [[s.inside, 'Inside pages of ' + s.name], [s.big, s.name + ' cover']].forEach(function (p) {
      if (!p[0]) return; var im = document.createElement('img'); im.src = p[0]; im.alt = p[1]; wrap.appendChild(im);
    });
    peekBox.hidden = false; document.documentElement.classList.add('nt-nb-noscroll');
    peekBox.querySelector('.nt-nb-peekclose').focus();
    if (window.gtag) window.gtag('event', 'notebook_peek', { item_variant: s.name });
  }
  function closePeek() { peekBox.hidden = true; document.documentElement.classList.remove('nt-nb-noscroll'); if (lastFocus) lastFocus.focus(); }

  function showNudge(msg) {
    var wrap = q('.product-detail .product-add-to-cart-button-wrapper, .ProductItem-details .product-add-to-cart-button-wrapper');
    if (!wrap) return;
    if (!nudge) {
      nudge = document.createElement('p'); nudge.className = 'nt-nb-nudge';
      var row = wrap.parentNode; row.parentNode.insertBefore(nudge, row.nextSibling);
    }
    nudge.textContent = msg; nudge.hidden = false;
  }

  // Block Add to Cart until the choice is complete
  document.addEventListener('click', function (e) {
    var btn = e.target.closest && e.target.closest('.product-detail .sqs-add-to-cart-button, .ProductItem-details .sqs-add-to-cart-button');
    if (!btn || !q('.nt-nb-kit')) return;
    if (mode === null) { e.preventDefault(); e.stopImmediatePropagation(); showNudge('Cover only, or cover + notebooks? Pick one above \u2191'); return; }
    if (mode === 'kit' && picked() === 0) { e.preventDefault(); e.stopImmediatePropagation(); showNudge('Pick at least 1 notebook above \u2191 (or choose Cover only)'); return; }
    if (mode === 'kit') {
      var qty = qtyWanted(), short = null;
      styles.forEach(function (s) { if ((picks[s.sku] || 0) * qty > s.stock) short = s; });
      if (short) { e.preventDefault(); e.stopImmediatePropagation(); showNudge('Only ' + short.stock + ' ' + short.name + ' left. Lower the quantity or swap one out.'); return; }
    }
    if (nudge) nudge.hidden = true;
  }, true);

  // After the cover is added, add the chosen notebooks as their own line items
  function crumb() { return (document.cookie.match(/(?:^|; )crumb=([^;]+)/) || [])[1] || ''; }
  function bumpCart(n) {
    document.querySelectorAll('.header-actions .cart-quantity, .sqs-cart-quantity, .icon-cart-quantity').forEach(function (el) {
      var v = parseInt(el.textContent, 10); if (!isNaN(v)) el.textContent = String(v + n);
    });
  }
  var oFetch = window.fetch;
  function addNotebooks(coverQty) {
    var f = window.__ntOrigFetch || oFetch;
    var list = styles.filter(function (s) { return picks[s.sku] > 0; });
    var chain = Promise.resolve();
    list.forEach(function (s) {
      var n = picks[s.sku] * coverQty;
      chain = chain.then(function () {
        return f('/api/commerce/shopping-cart/entries?crumb=' + encodeURIComponent(crumb()), {
          method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ itemId: NB_ID, sku: s.sku, quantity: n, additionalFields: 'null' })
        }).then(function (r) {
          if (r.ok) {
            bumpCart(n); s.stock -= n;
            if (window.gtag) window.gtag('event', 'cart_add', { product_name: 'Travel Notebook (Pocket Plus)', item_variant: s.name, transport_type: 'beacon' });
          }
        }).catch(function () {});
      });
    });
    chain.then(function () { picks = {}; render(); });
  }
  function watch(url, body, ok) {
    try {
      if (String(url).indexOf('/api/commerce/shopping-cart/entries') > -1 && typeof body === 'string') {
        var d = JSON.parse(body);
        if (d && d.itemId === COVER_ID && mode === 'kit' && picked() > 0) { var qty = d.quantity || 1; ok(function () { addNotebooks(qty); }); }
      }
    } catch (e) {}
  }
  var xOpen = XMLHttpRequest.prototype.open, xSend = XMLHttpRequest.prototype.send;
  XMLHttpRequest.prototype.open = function (m, u) { this.__ntNbUrl = u; return xOpen.apply(this, arguments); };
  XMLHttpRequest.prototype.send = function (body) {
    var xhr = this;
    watch(xhr.__ntNbUrl, body, function (go) { xhr.addEventListener('load', function () { if (xhr.status >= 200 && xhr.status < 300) go(); }); });
    return xSend.apply(xhr, arguments);
  };
  window.fetch = function (url, opts) {
    var p = oFetch.apply(this, arguments);
    watch(url, opts && opts.body, function (go) { p.then(function (r) { if (r && r.ok) go(); }); });
    return p;
  };

  function init() {
    (window.__ntOrigFetch || oFetch)(NB_PATH + '?format=json', { credentials: 'same-origin' })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        var it = j.item || {};
        var imgs = it.items || [];
        (it.variants || []).forEach(function (v) {
          var name = v.attributes && v.attributes.Style;
          if (!name || !v.sku) return;
          var img = v.mainImage && v.mainImage.assetUrl;
          var inside = '';
          var mid = v.mainImage && v.mainImage.id;
          for (var x = 0; x < imgs.length; x++) { if (imgs[x].id === mid) { var nx = imgs[x + 1]; if (nx && /^open\b/i.test(nx.title || '') && nx.assetUrl) inside = nx.assetUrl; break; } }
          styles.push({ name: name, sku: v.sku, stock: v.unlimited ? Infinity : (v.qtyInStock || 0), img: img ? img + '?format=100w' : '', big: img ? img + '?format=750w' : '', inside: inside ? inside + '?format=750w' : '' });
          if (v.priceMoney && v.priceMoney.value) nbPrice = parseFloat(v.priceMoney.value) || nbPrice;
        });
        if (!styles.some(function (s) { return s.stock >= NEED; }) && styles.reduce(function (a, s) { return a + Math.max(0, s.stock); }, 0) < NEED) return; // not enough notebooks: leave the page as it is
        var tries = 0;
        (function wait() {
          if (build()) {
            var el = priceEl();
            if (el) new MutationObserver(function () { if (!el.__ntSet) { basePriceText = null; updatePrice(); } }).observe(el, { childList: true, characterData: true, subtree: true });
            return;
          }
          if (++tries < 40) setTimeout(wait, 150);
        })();
      })
      .catch(function () {});
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
