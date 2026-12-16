/* Low-stock note on product pages. Shows "Only 1 left in stock!" when the selected variant (or the only variant) has exactly 1 left.
   Adds "More on their way soon." unless the product is tagged "not-restocking". Reads live stock from the product's JSON. */
(function () {
  var THRESHOLD = 1;
  var NO_RESTOCK_TAG = 'not-restocking';
  if (!/^\/shop\/p\//.test(location.pathname)) return;

  var item, note;
  function detail() { return document.querySelector('.product-detail, .ProductItem-details'); }
  function variants() { return ((item && (item.structuredContent || item).variants) || []); }
  function selectedVariant() {
    var vs = variants(); if (!vs.length) return null;
    if (vs.length === 1) return vs[0];
    var d = detail(); if (!d) return null;
    var chosen = {}, complete = true;
    var pv = d.querySelector('.product-meta .product-variants') || d.querySelector('.product-variants');
    if (!pv) return null;
    pv.querySelectorAll('select').forEach(function (s) {
      var name = s.getAttribute('data-variant-option-name') || s.getAttribute('aria-label') || '';
      if (!s.value) complete = false; else chosen[name] = s.value;
    });
    if (!complete) return null;
    var vals = Object.keys(chosen).map(function (k) { return chosen[k]; });
    for (var i = 0; i < vs.length; i++) {
      var a = vs[i].attributes || {};
      var av = Object.keys(a).map(function (k) { return a[k]; });
      if (vals.length === av.length && vals.every(function (v) { return av.indexOf(v) > -1; })) return vs[i];
    }
    return null;
  }
  function refresh() {
    if (!note) return;
    var v = selectedVariant();
    var low = v && !v.unlimited && v.qtyInStock > 0 && v.qtyInStock <= THRESHOLD;
    if (!low) { note.hidden = true; return; }
    var restocking = (item.tags || []).indexOf(NO_RESTOCK_TAG) === -1;
    note.textContent = 'Only ' + v.qtyInStock + ' left in stock!' + (restocking ? ' More on their way soon.' : '');
    note.hidden = false;
  }
  function build() {
    var d = detail(); var atc = d && (d.querySelector('.product-meta .product-add-to-cart') || d.querySelector('.product-add-to-cart'));
    if (!atc) return false;
    if (d.querySelector('.nt-low-stock')) return true;
    note = document.createElement('p'); note.className = 'nt-low-stock'; note.hidden = true;
    note.setAttribute('role', 'status');
    atc.parentNode.insertBefore(note, atc);
    d.addEventListener('change', function () { setTimeout(refresh, 0); });
    d.addEventListener('click', function () { setTimeout(refresh, 50); });
    refresh();
    return true;
  }
  function init() {
    fetch(location.pathname + String.fromCharCode(63) + 'format=json', { credentials: 'same-origin' })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        item = j.item; if (!item) return;
        var tries = 0;
        (function wait() { if (build() || ++tries > 40) return; setTimeout(wait, 150); })();
      })
      .catch(function () {});
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
