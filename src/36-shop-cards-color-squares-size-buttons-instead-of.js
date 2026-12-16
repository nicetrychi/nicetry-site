/*
Shop cards (Dec 2026): color squares + size buttons instead of dropdowns. Styles are in Custom CSS.
*/
(function () {
  /* Shop cards: colors as little photo squares, sizes as small buttons (instead of the dropdowns).
     The original dropdowns stay underneath, hidden, so add-to-cart works exactly as before. Styles are in Custom CSS. */
  var MAX_SWATCHES = window.matchMedia('(max-width: 767px)').matches ? 4 : 5;
  var COLORISH = /colou?r|style|finish|print|pattern/i;

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function isPlaceholder(o) { return !o.value || /^select\b/i.test(o.text); }
  function img(url, w) { return url ? url + (url.indexOf('?') === -1 ? '?' : '&') + 'format=' + w + 'w' : ''; }

  function build(card, product) {
    if (card.dataset.ntSwatches) return;
    var sets = Array.prototype.slice.call(card.querySelectorAll('fieldset.variant-option'));
    if (!sets.length) return;
    card.dataset.ntSwatches = '1';
    var holder = el('div', 'nt-opts');
    var imgWrap = card.querySelector('.grid-image-wrapper') || card.querySelector('.product-list-image-wrapper');
    var overlay = null;

    sets.forEach(function (fs) {
      var sel = fs.querySelector('select');
      if (!sel) return;
      var name = fs.getAttribute('data-variant-option-name') || '';
      /* Nothing chosen until the shopper picks: Squarespace pre-selects the first option, which doesn't match the pinned photo. */
      if (!Array.prototype.some.call(sel.options, isPlaceholder)) { sel.insertBefore(new Option('Select ' + name, ''), sel.firstChild); sel.selectedIndex = 0; }
      var opts = Array.prototype.filter.call(sel.options, function (o) { return !isPlaceholder(o); });
      /* photo squares for color-type options, and for any non-size option where every choice has its own photo (e.g. Material: Walnut / Oak) */
      var swatch = !!product && (COLORISH.test(name) || (!/size/i.test(name) && (function () {
        var urls = opts.map(function (o) { var v = (product.variants || []).filter(function (x) { return x.attributes && x.attributes[name] === o.value && x.mainImage; })[0]; return v ? v.mainImage.assetUrl : ''; });
        return urls.length > 1 && urls.every(Boolean) && urls.filter(function (u, i) { return urls.indexOf(u) === i; }).length === urls.length;
      })()));
      var row = el('div', 'nt-opt-row ' + (swatch ? 'nt-opt-swatches' : 'nt-opt-chips'));
      row.setAttribute('role', 'radiogroup');
      row.setAttribute('aria-label', name);
      var btns = [];

      opts.forEach(function (o, i) {
        var b = el('button', swatch ? 'nt-swatch' : 'nt-chip');
        b.type = 'button';
        b.setAttribute('role', 'radio');
        b.setAttribute('aria-label', name + ': ' + o.text);
        b.title = o.text;
        b.dataset.value = o.value;
        var url = '';
        if (swatch) {
          var v = (product.variants || []).filter(function (x) { return x.attributes && x.attributes[name] === o.value && x.mainImage; })[0];
          url = v && v.mainImage && v.mainImage.assetUrl;
          if (url) { var im = el('img'); im.src = img(url, 100); im.alt = ''; im.loading = 'lazy'; b.appendChild(im); }
          else { b.classList.add('nt-swatch-text'); b.textContent = o.text.slice(0, 2); }
        } else {
          b.textContent = o.text.replace(/\.00$/, '');
        }
        var soldOut = o.disabled;
        if (!soldOut && product && product.variants) {
          var vs = product.variants.filter(function (x) { return x.attributes && x.attributes[name] === o.value; });
          soldOut = vs.length > 0 && vs.every(function (x) { return !x.unlimited && x.qtyInStock <= 0; });
        }
        if (soldOut) { b.disabled = true; b.classList.add('is-out'); b.title = o.value + ' (sold out)'; b.setAttribute('aria-label', name + ': ' + o.value + ', sold out'); }
        b.addEventListener('click', function (e) {
          e.preventDefault(); e.stopPropagation();
          sel.value = o.value;
          sel.dispatchEvent(new Event('change', { bubbles: true }));
          sync();
          card.classList.remove('nt-opts-missing');
          if (swatch && url && imgWrap) {
            if (!overlay) { overlay = el('img', 'nt-var-img'); overlay.alt = ''; imgWrap.appendChild(overlay); }
            overlay.src = img(url, 750);
            card.classList.add('nt-var-shown');
          }
        });
        if (swatch && i >= MAX_SWATCHES) b.classList.add('nt-more-hidden');
        btns.push(b);
        row.appendChild(b);
      });

      if (swatch && opts.length > MAX_SWATCHES) {
        var more = el('button', 'nt-swatch-more', '+' + (opts.length - MAX_SWATCHES));
        more.type = 'button';
        more.setAttribute('aria-label', 'Show ' + (opts.length - MAX_SWATCHES) + ' more');
        more.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); row.classList.add('is-expanded'); more.remove(); });
        row.appendChild(more);
      }

      var label = el('p', 'nt-opt-label');
      function sync() {
        var cur = isPlaceholder(sel.options[sel.selectedIndex] || {}) ? '' : sel.value;
        btns.forEach(function (b) {
          var on = b.dataset.value === cur;
          b.classList.toggle('is-selected', on);
          b.setAttribute('aria-checked', on ? 'true' : 'false');
          if (on) b.classList.remove('nt-more-hidden');
        });
        label.textContent = cur ? (swatch ? cur : '') : '';
      }
      sync();
      fs.classList.add('nt-opt-native');
      holder.appendChild(row);
      if (swatch) holder.appendChild(label);
    });

    var form = sets[0].parentNode;
    form.parentNode.insertBefore(holder, form);
    card.classList.add('nt-has-opts');

    /* Add to cart without a choice: show a friendly nudge instead of the hidden dropdown's error */
    var atc = card.querySelector('.sqs-add-to-cart-button');
    if (atc) atc.addEventListener('click', function (e) {
      var missing = sets.some(function (fs) { var s = fs.querySelector('select'); return s && isPlaceholder(s.options[s.selectedIndex] || {}); });
      if (!missing) return;
      e.preventDefault(); e.stopImmediatePropagation();
      card.classList.remove('nt-opts-missing'); void card.offsetWidth; card.classList.add('nt-opts-missing');
      var n = holder.querySelector('.nt-opts-nudge');
      if (!n) { n = el('p', 'nt-opts-nudge', 'Pick one first ↑'); holder.appendChild(n); }
    }, true);
  }

  function start() {
    if (document.body.classList.contains('sqs-edit-mode-active')) return;
    var cards = Array.prototype.filter.call(document.querySelectorAll('.product-list-item'), function (c) { return c.querySelector('fieldset.variant-option select'); });
    if (!cards.length) return;
    var base = '/' + location.pathname.split('/')[1];
    fetch(base + '?format=json').then(function (r) { return r.json(); }).catch(function () { return {}; }).then(function (j) {
      var byUrl = {};
      (j.items || []).forEach(function (it) { byUrl[it.fullUrl] = it; });
      cards.forEach(function (c) {
        var a = c.querySelector('a.product-list-item-link, a[href*="/p/"]');
        build(c, a ? byUrl[a.getAttribute('href').split('?')[0]] : null);
      });
    });
  }
  if (document.readyState !== 'loading') start(); else document.addEventListener('DOMContentLoaded', start);
})();
