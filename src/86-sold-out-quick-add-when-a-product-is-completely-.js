(function () {
  function isOut(p) {
    if (!p) return false;
    if (p.soldOut) return true;
    var v = p.variants || [];
    return v.length > 0 && v.every(function (x) { return !x.unlimited && x.qtyInStock <= 0; });
  }
  function mark(btn) {
    if (!btn || btn.classList.contains('nt-out-btn')) return;
    btn.classList.add('nt-out-btn');
    btn.disabled = true;
    btn.setAttribute('aria-disabled', 'true');
    btn.setAttribute('aria-label', 'Sold out');
    btn.title = 'Sold out';
    btn.setAttribute('data-nt-label', 'Sold out');
    if (btn.classList.contains('nt-plus')) btn.textContent = 'Sold out';
    else if (btn.parentElement && getComputedStyle(btn.parentElement).position === 'absolute') {
      var css = { width: 'auto', 'min-width': '0', 'max-width': 'none', height: 'auto', 'white-space': 'nowrap',
        position: 'absolute', right: '0', left: 'auto', top: '50%', transform: 'translateY(-50%)' };
      Object.keys(css).forEach(function (k) { btn.style.setProperty(k, css[k], 'important'); });
    }
  }
  function scan() {
    document.querySelectorAll('.product-list-item.sold-out .nt-plus').forEach(function (btn) {
      mark(btn);
      if (btn.closest('.product-list-item').classList.contains('tag-not-restocking')) return; // hidden from listings anyway
      if (btn.textContent !== 'More on their way') btn.textContent = 'More on their way';
      if (btn.getAttribute('aria-label') !== 'More on their way') btn.setAttribute('aria-label', 'More on their way');
    });
    document.querySelectorAll('[data-product].product-block, .product-block [data-product]').forEach(function (el) {
      var p; try { p = JSON.parse(el.getAttribute('data-product')); } catch (e) { return; }
      if (!isOut(p)) return;
      var block = el.closest('.product-block') || el;
      block.classList.add('nt-block-out');
      block.querySelectorAll('.sqs-add-to-cart-button, .nt-plus').forEach(mark);
      block.querySelectorAll('.sqs-add-to-cart-button.nt-out-btn').forEach(function (btn) {
        var lab = (p.tags || []).indexOf('not-restocking') > -1 ? 'Sold out' : 'More on their way';
        if (btn.getAttribute('data-nt-label') !== lab) btn.setAttribute('data-nt-label', lab);
      });
    });
  }
  function start() {
    if (document.body.classList.contains('sqs-edit-mode-active')) return;
    scan();
    var t; new MutationObserver(function () { clearTimeout(t); t = setTimeout(scan, 150); })
      .observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
