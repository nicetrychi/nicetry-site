/*
Nice Try: delivery estimate below Add to Cart
*/
(function () {
  // ---- Settings ----
  var SHOW = false;           // Off since Dec 23, 2026 (Kristin): no ship/arrival line under Add to Cart. Set true to bring it back.
  if (!SHOW) return;
  var MIN_DAYS = 4;          // earliest arrival
  var MAX_DAYS = 6;          // latest arrival
  var BUSINESS_DAYS = false; // true = skip Saturdays and Sundays
  var NO_SUNDAY = true;      // a date that lands on a Sunday moves to Monday (no Sunday deliveries)
  var EXCLUDE_TAGS = ['special-order']; // products with any of these tags get no message
  // -------------------

  function addDays(start, n) {
    var d = new Date(start), added = 0;
    while (added < n) {
      d.setDate(d.getDate() + 1);
      var day = d.getDay();
      if (BUSINESS_DAYS && (day === 0 || day === 6)) continue;
      added++;
    }
    return d;
  }

  function noSunday(d) {
    if (NO_SUNDAY && d.getDay() === 0) d.setDate(d.getDate() + 1);
    return d;
  }

  function buildMessage() {
    var fmt = { weekday: 'short', month: 'short', day: 'numeric' };
    var today = new Date();
    // Holiday break: Dec 23, 12:00am Central until Jan 2, 12:00am Central. Nothing ships until Sat, Jan 2 (changed from Jan 4 on 12/25).
    var BREAK_START = Date.UTC(2026, 11, 23, 6, 0, 0), BREAK_END = Date.UTC(2027, 0, 2, 6, 0, 0);
    var onBreak = Date.now() >= BREAK_START && Date.now() < BREAK_END;
    if (onBreak) today = new Date(2027, 0, 2);
    var from = noSunday(addDays(today, MIN_DAYS)).toLocaleDateString('en-US', fmt);
    var to = noSunday(addDays(today, MAX_DAYS)).toLocaleDateString('en-US', fmt);
    var el = document.createElement('div');
    el.id = 'nt-ship-estimate';
    // Through Christmas Eve (until Dec 25, 12:00am Central) the holiday line replaces the delivery dates
    el.innerHTML = onBreak
      ? '📦 In stock. Ships <strong>Sat, Jan 2</strong>, after our holiday break, and arrives around <strong>' + from + ' – ' + to + '</strong>.'
      : Date.now() < BREAK_START
      ? '📦 In stock and ready to ship.'
      : '📦 In stock and ready to ship. Order today and expect delivery <strong>' + from + ' – ' + to + '</strong>.';
    return el;
  }

  function insert() {
    var target = document.querySelector(
      '.product-detail .product-add-to-cart, .product-detail .sqs-add-to-cart-button-wrapper'
    );
    var existing = document.getElementById('nt-ship-estimate');
    if (existing && target && existing.previousElementSibling === target) return true;
    // clear any leftovers from an older version
    document.querySelectorAll('#nt-ship-estimate').forEach(function (e) { e.remove(); });
    if (!target) return false;
    // skip products tagged with an excluded tag (Squarespace adds "tag-..." classes)
    var product = target.closest('.product-detail') || document.body;
    for (var i = 0; i < EXCLUDE_TAGS.length; i++) {
      if (product.classList.contains('tag-' + EXCLUDE_TAGS[i])) return true;
    }
    target.insertAdjacentElement('afterend', buildMessage());
    return true;
  }

  function start() {
    if (insert()) return;
    // Squarespace sometimes renders the button late, so watch for it
    var obs = new MutationObserver(function () { if (insert()) obs.disconnect(); });
    obs.observe(document.body, { childList: true, subtree: true });
    setTimeout(function () { obs.disconnect(); }, 10000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
