(function () {
  var THRESHOLD = window.NT_FS || 100;          // free shipping minimum, in dollars
  var BAR_ID = 'ntc-ship-bar';

  // Only run on the cart page
  if (!/^\/cart\/?$/.test(location.pathname)) return;

  // Find the "Subtotal" label and read the price that follows it.
  function findSubtotal() {
    var all = document.body.getElementsByTagName('*');
    for (var i = 0; i < all.length; i++) {
      var el = all[i];
      if (el.closest('#' + BAR_ID)) continue;
      if (el.children.length === 0 && /^\s*subtotal\s*:?\s*$/i.test(el.textContent)) {
        var row = el.parentElement;
        for (var d = 0; d < 3 && row; d++) {
          var m = row.textContent.replace(/,/g, '').match(/subtotal[^$]*\$\s*(\d+(?:\.\d{1,2})?)/i);
          if (m) return { amount: parseFloat(m[1]), row: row };
          row = row.parentElement;
        }
      }
    }
    return null;
  }

  function money(n) {
    return '$' + n.toFixed(2).replace(/\.00$/, '');
  }

  // Shipping cost line, from the quote in the pop-up gauge script (window.__ntShipQuote)
  var shipQ = null, shipAmt = null;
  function shipLine(amt) {
    if (shipAmt !== amt) {
      shipAmt = amt; shipQ = null;
      if (window.__ntShipQuote) window.__ntShipQuote().then(function (q) { if (shipAmt === amt) { shipQ = q; render(); } }).catch(function () {});
    }
    return shipQ && shipQ.ship != null && Math.abs(shipQ.sub - amt) < 0.01
      ? '<span class="nt-ship-now">US shipping on this order: ' + money(shipQ.ship) + '</span>' : '';
  }

  function render() {
    var found = findSubtotal();
    var bar = document.getElementById(BAR_ID);

    // Empty cart or subtotal not on the page yet: hide the bar
    if (!found) {
      if (bar) bar.style.display = 'none';
      return;
    }

    if (!bar) {
      bar = document.createElement('div');
      bar.id = BAR_ID;
      bar.innerHTML = '<div class="ntc-msg"></div><div class="ntc-track"><div class="ntc-fill"></div></div>';
    }
    if (!bar.isConnected) found.row.parentNode.insertBefore(bar, found.row);
    bar.style.display = '';

    var left = Math.max(0, THRESHOLD - found.amount);
    var html = left > 0
      ? 'Add <strong>' + money(left) + '</strong> more for free shipping' + shipLine(found.amount)
      : '<strong>Free shipping</strong> unlocked';
    var pct = Math.min(100, (found.amount / THRESHOLD) * 100).toFixed(1) + '%';

    // Only touch the DOM when something changed (avoids observer loops)
    var msgEl = bar.querySelector('.ntc-msg');
    var fill = bar.querySelector('.ntc-fill');
    if (msgEl.getAttribute('data-html') !== html) {
      msgEl.innerHTML = html;
      msgEl.setAttribute('data-html', html);
    }
    if (fill.style.width !== pct) fill.style.width = pct;
  }

  // The cart updates without reloading (quantity changes, removals),
  // so re-check whenever the page changes.
  var timer;
  new MutationObserver(function () {
    clearTimeout(timer);
    timer = setTimeout(render, 150);
  }).observe(document.body, { childList: true, subtree: true, characterData: true });

  render();
})();
