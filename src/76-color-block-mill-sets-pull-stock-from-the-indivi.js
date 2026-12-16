/*
Nice Try: Color Block mill sets pull stock from the individual Medium + Large mills.
*/
(function () {
  var ENTRIES = '/api/commerce/shopping-cart/entries';
  var PRODUCT_PATH = '/shop/p/color-block-salt-pepper-mill-maegen';
  // Set SKU -> [Medium SKU, Large SKU]
  var SETS = {
    'SQ9827932': ['SQ2226255', 'SQ5434565'], // Olive + Red
    'SQ3407454': ['SQ7333430', 'SQ4945110'], // Light Blue + Burgundy
    'SQ3832789': ['SQ5930509', 'SQ6250693'], // Lilac + Red
    'SQ0893548': ['SQ7745731', 'SQ5813966'], // Green + Gold
    'SQ7698855': ['SQ0067415', 'SQ4464190'], // Orange + Blue
    'SQ4724217': ['SQ5911876', 'SQ6548886']  // Blue + Red
  };
  var COLOR_TO_SET = {
    'Olive + Red': 'SQ9827932', 'Light Blue + Burgundy': 'SQ3407454', 'Lilac + Red': 'SQ3832789',
    'Green + Gold': 'SQ0893548', 'Orange + Blue': 'SQ7698855', 'Blue + Red': 'SQ4724217'
  };

  // Live stock for the mill: sku -> units available (Infinity if not tracked)
  function getStock() {
    return fetch(PRODUCT_PATH + '?format=json', { credentials: 'same-origin' })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        var s = {};
        ((j.item && j.item.variants) || []).forEach(function (v) {
          s[v.sku] = v.unlimited ? Infinity : (v.qtyInStock || 0);
        });
        return s;
      })
      .catch(function () { return null; });
  }
  function hasStock(s, parts, qty) {
    return !s || (s[parts[0]] >= qty && s[parts[1]] >= qty);
  }
  function bodyFor(data, sku) {
    var d = {}; for (var k in data) d[k] = data[k]; d.sku = sku; return JSON.stringify(d);
  }
  function postEntry(url, data, sku) {
    return window.__ntOrigFetch(url, {
      method: 'POST', credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' }, body: bodyFor(data, sku)
    });
  }
  function parseSet(url, body) {
    if (String(url).indexOf(ENTRIES) === -1 || typeof body !== 'string') return null;
    try { var d = JSON.parse(body); } catch (e) { return null; }
    var parts = d && SETS[d.sku];
    return parts ? { data: d, parts: parts, qty: d.quantity || 1 } : null;
  }

  // 1) Squarespace's own Add to Cart (and anything that clicks it) sends an XHR.
  var xOpen = XMLHttpRequest.prototype.open, xSend = XMLHttpRequest.prototype.send;
  XMLHttpRequest.prototype.open = function (m, u) { this.__ntUrl = u; return xOpen.apply(this, arguments); };
  XMLHttpRequest.prototype.send = function (body) {
    var xhr = this, set = parseSet(xhr.__ntUrl, body);
    if (!set) return xSend.apply(xhr, arguments);
    getStock().then(function (s) {
      if (!hasStock(s, set.parts, set.qty)) { soldOutNote(true); return xSend.call(xhr, bodyFor(set.data, 'SET-SOLD-OUT')); }
      return postEntry(xhr.__ntUrl, set.data, set.parts[0]).then(function (r) {
        if (!r.ok) throw new Error('medium');
        xSend.call(xhr, bodyFor(set.data, set.parts[1]));
      });
    }).catch(function () { xSend.call(xhr, bodyFor(set.data, 'SET-ERROR')); });
  };

  // 2) Custom quick-add buttons that use fetch.
  window.__ntOrigFetch = window.__ntOrigFetch || window.fetch.bind(window);
  window.fetch = function (input, opts) {
    var url = typeof input === 'string' ? input : (input && input.url);
    var set = opts && parseSet(url, opts.body);
    if (!set) return window.__ntOrigFetch.apply(window, arguments);
    return getStock().then(function (s) {
      if (!hasStock(s, set.parts, set.qty)) return postEntry(url, set.data, 'SET-SOLD-OUT');
      return postEntry(url, set.data, set.parts[0]).then(function (r) {
        if (!r.ok) return r;
        return postEntry(url, set.data, set.parts[1]);
      });
    });
  };

  // 3) On the mill page: if the chosen set color is out in either size, say so and disable Add to Cart.
  var note, disabledByUs = false, lastKey = '';
  function soldOutNote(show) {
    var btn = document.querySelector('.product-add-to-cart-button-wrapper .sqs-add-to-cart-button');
    if (!btn) return;
    if (!note) {
      note = document.createElement('p');
      note.className = 'nt-set-note';
      note.style.cssText = 'margin:.6em 0 0;font-size:.85em;color:hsla(350,69%,21%,1);';
      note.textContent = "This color's set is sold out right now. Try another color, or buy the sizes separately.";
      btn.parentNode.appendChild(note);
    }
    note.hidden = !show;
    if (show) { btn.disabled = true; disabledByUs = true; }
    else if (disabledByUs) { btn.disabled = false; disabledByUs = false; }
  }
  if (location.pathname.indexOf(PRODUCT_PATH) === 0) {
    setInterval(function () {
      var size = document.querySelector('select[name="variant-option-Size-select"]');
      var color = document.querySelector('.product-variants select[name="variant-option-Color-select"]');
      if (!size || !color) return;
      var key = size.value + '|' + color.value;
      if (key === lastKey) return;
      lastKey = key;
      var setSku = size.value === 'Set' && COLOR_TO_SET[color.value];
      if (!setSku) { soldOutNote(false); return; }
      getStock().then(function (s) { soldOutNote(!hasStock(s, SETS[setSku], 1)); });
    }, 400);
  }
})();
