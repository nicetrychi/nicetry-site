/*
Product pages (Dec 2026): option buttons instead of dropdowns, one tidy shipping box, bold intro line, sticky add-to-cart bar on phones. Styles are in Custom CSS.
*/
(function () {
  function ready(fn) { if (document.readyState !== 'loading') fn(); else document.addEventListener('DOMContentLoaded', fn); }

  ready(function () {
    var detail = document.querySelector('.product-detail');
    if (!detail || document.body.classList.contains('sqs-edit-mode-active')) return;
    var meta = detail.querySelector('.product-meta');
    if (!meta) return;

    meta.querySelectorAll('.product-variants .variant-option').forEach(function (fs) {
      var sel = fs.querySelector('select.variant-select');
      if (!sel || fs.closest('.product-add-ons') || fs.querySelector('.nt-variant-buttons')) return;
      var opts = Array.prototype.filter.call(sel.options, function (o) { return o.value !== ''; });
      if (opts.length < 2) return;
      var wrap = document.createElement('div');
      wrap.className = 'nt-variant-buttons';
      wrap.setAttribute('role', 'radiogroup');
      var label = fs.querySelector('.variant-option-title');
      if (label) wrap.setAttribute('aria-label', label.textContent.replace(':', '').trim());
      opts.forEach(function (o) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'nt-variant-btn';
        b.textContent = o.textContent.trim();
        b.setAttribute('role', 'radio');
        b.dataset.value = o.value;
        b.addEventListener('click', function () {
          sel.value = o.value;
          sel.dispatchEvent(new Event('change', { bubbles: true }));
          sync();
        });
        wrap.appendChild(b);
      });
      function sync() {
        wrap.querySelectorAll('.nt-variant-btn').forEach(function (b) {
          var on = sel.value === b.dataset.value;
          b.classList.toggle('is-selected', on);
          b.setAttribute('aria-checked', on ? 'true' : 'false');
          var o = Array.prototype.find.call(sel.options, function (x) { return x.value === b.dataset.value; });
          b.classList.toggle('is-unavailable', !!(o && o.disabled));
        });
      }
      sel.addEventListener('change', sync);
      fs.classList.add('nt-has-buttons');
      fs.appendChild(wrap);
      sync();
      setTimeout(sync, 800);
    });

    function tidyShipping() {
      var est = meta.querySelector('#nt-ship-estimate');
      var free = meta.querySelector('.shipping-callout');
      if (!est && !free) return false;
      if (est) {
        var t = est.firstChild;
        if (t && t.nodeType === 3) t.textContent = t.textContent.replace(/^\s*📦\s*/, '');
      }
      if (meta.querySelector('.nt-ship-box')) return true;
      var box = document.createElement('div');
      box.className = 'nt-ship-box';
      var first = est || free;
      first.parentNode.insertBefore(box, first);
      if (est) box.appendChild(est);
      if (free) box.appendChild(free);
      return true;
    }
    if (!tidyShipping()) {
      var tries = 0, iv = setInterval(function () { if (tidyShipping() || ++tries > 20) clearInterval(iv); }, 250);
    }

    detail.querySelectorAll('.product-description').forEach(function (d) {
      var p = d.querySelector(':scope > p');
      if (p && p.textContent.trim().length > 0 && p.textContent.trim().length <= 90) p.classList.add('nt-intro');
    });

    var realBtn = Array.prototype.find.call(meta.querySelectorAll('.sqs-add-to-cart-button'), function (b) { return !b.closest('.product-add-ons'); });
    var titleEl = meta.querySelector('.product-title');
    var priceEl = meta.querySelector('.product-price');
    if (realBtn && 'IntersectionObserver' in window) {
      var bar = document.createElement('div');
      bar.className = 'nt-sticky-atc';
      bar.setAttribute('aria-hidden', 'true');
      bar.innerHTML = '<div class="nt-sticky-info"><div class="nt-sticky-title"></div><div class="nt-sticky-price"></div></div><button type="button" class="nt-sticky-btn" tabindex="-1">Add to cart</button>';
      document.body.appendChild(bar);
      document.body.classList.add('nt-has-sticky');
      var tEl = bar.querySelector('.nt-sticky-title'), pEl = bar.querySelector('.nt-sticky-price');
      function fill() {
        if (titleEl) tEl.textContent = titleEl.textContent.trim();
        if (priceEl) pEl.textContent = (priceEl.querySelector('.product-price-value') || priceEl).textContent.trim();
      }
      fill();
      if (priceEl && 'MutationObserver' in window) new MutationObserver(fill).observe(priceEl, { childList: true, subtree: true, characterData: true });
      bar.querySelector('.nt-sticky-btn').addEventListener('click', function () {
        var missing = Array.prototype.some.call(meta.querySelectorAll('select.variant-select'), function (s) { return !s.closest('.product-add-ons') && !s.value; });
        if (missing) {
          var v = meta.querySelector('.product-variants');
          if (v) v.scrollIntoView({ behavior: 'smooth', block: 'center' });
          return;
        }
        realBtn.click();
      });
      new IntersectionObserver(function (entries) {
        var e = entries[0];
        var past = !e.isIntersecting && e.boundingClientRect.top < 0;
        bar.classList.toggle('is-visible', past);
        bar.setAttribute('aria-hidden', past ? 'false' : 'true');
      }).observe(realBtn);
    }
  });
})();
