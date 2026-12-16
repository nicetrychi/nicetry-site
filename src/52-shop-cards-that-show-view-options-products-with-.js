(function () {
  var MAX = window.matchMedia('(max-width: 767px)').matches ? 4 : 5;
  var COLORISH = /colou?r|style|finish|print|pattern/i;
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function img(u, w) { return u + (u.indexOf('?') < 0 ? '?' : '&') + 'format=' + w + 'w'; }

  function build(card, item) {
    var vs = item.variants || [];
    var name = (item.variantOptionOrdering || []).filter(function (n) { return COLORISH.test(n); })[0];
    if (!name) { var a0 = vs[0] && vs[0].attributes; name = a0 && Object.keys(a0).filter(function (n) { return COLORISH.test(n); })[0]; }
    if (!name) return;
    var seen = {}, colors = [];
    vs.forEach(function (v) {
      var val = v.attributes && v.attributes[name];
      if (!val) return;
      if (!seen[val]) { seen[val] = { value: val, image: null, variants: [] }; colors.push(seen[val]); }
      seen[val].variants.push(v);
      var isSet = Object.keys(v.attributes).some(function (k) { return k !== name && /\b(set|pair|bundle)\b/i.test(v.attributes[k]); });
      if (v.mainImage && v.mainImage.assetUrl && (!seen[val].image || (isSet && !seen[val].isSet))) { seen[val].image = v.mainImage.assetUrl; seen[val].isSet = isSet; }
    });
    if (colors.length < 2) return;
    var holder = el('div', 'nt-opts nt-opts-preview');
    var row = el('div', 'nt-opt-row nt-opt-swatches');
    row.setAttribute('aria-label', name);
    var label = el('p', 'nt-opt-label');
    var imgWrap = card.querySelector('.grid-image-wrapper') || card.querySelector('.product-list-image-wrapper');
    var overlay = null, btns = [];
    colors.forEach(function (c, i) {
      var b = el('button', 'nt-swatch');
      b.type = 'button';
      b.title = c.value;
      b.setAttribute('aria-label', name + ': ' + c.value);
      if (c.image) { var im = el('img'); im.src = img(c.image, 100); im.alt = ''; im.loading = 'lazy'; b.appendChild(im); }
      else { b.classList.add('nt-swatch-text'); b.textContent = c.value.slice(0, 2); }
      var out = c.variants.every(function (v) { return !v.unlimited && v.qtyInStock <= 0; });
      if (out) { b.classList.add('is-out'); b.title = c.value + ' (sold out)'; }
      if (i >= MAX) b.classList.add('nt-more-hidden');
      b.addEventListener('click', function (e) {
        e.preventDefault(); e.stopPropagation();
        btns.forEach(function (x) { x.classList.toggle('is-selected', x === b); });
        label.textContent = c.value;
        if (c.image && imgWrap) {
          if (!overlay) { overlay = el('img', 'nt-var-img'); overlay.alt = ''; imgWrap.appendChild(overlay); }
          overlay.src = img(c.image, 750);
          card.classList.add('nt-var-shown');
        }
      });
      btns.push(b); row.appendChild(b);
    });
    if (colors.length > MAX) {
      var more = el('button', 'nt-swatch-more', '+' + (colors.length - MAX));
      more.type = 'button';
      more.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); row.classList.add('is-expanded'); more.remove(); });
      row.appendChild(more);
    }
    holder.appendChild(row); holder.appendChild(label);
    var box = card.querySelector('.product-list-item-add-to-cart');
    box.insertBefore(holder, box.firstChild);
    card.classList.add('nt-has-opts');
  }

  function start() {
    if (document.body.classList.contains('sqs-edit-mode-active')) return;
    Array.prototype.forEach.call(document.querySelectorAll('.product-list-item'), function (card) {
      if (card.dataset.ntVo || !card.querySelector('.sqs-view-options-button') || card.querySelector('fieldset.variant-option select')) return;
      card.dataset.ntVo = '1';
      var a = card.querySelector('a[href*="/p/"]');
      if (!a) return;
      fetch(a.getAttribute('href').split('?')[0] + '?format=json', { credentials: 'same-origin' })
        .then(function (r) { return r.json(); })
        .then(function (j) { if (j && j.item) build(card, j.item); })
        .catch(function () {});
    });
  }
  if (document.readyState !== 'loading') start(); else document.addEventListener('DOMContentLoaded', start);
})();
