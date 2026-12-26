(function () {
  var CUTOFF = Date.UTC(2026, 11, 17, 6, 0, 0);   // Dec 17, 12:00am Central = end of Dec 16
  var BREAK_START = Date.UTC(2026, 11, 23, 6, 0, 0); // Dec 23, 12:00am Central: holiday break starts
  var BREAK_END = Date.UTC(2027, 0, 2, 6, 0, 0);     // Jan 2, 12:00am Central: holiday-break bar message ends (Kristin, 12/23). Shipping resumes Sat, Jan 2 (Kristin, 12/25).
  var now = Date.now();
  if (now >= BREAK_END) return;
  var before = now < CUTOFF;
  var onBreak = now >= BREAK_START;

  // Count down the days left to order (Central time)
  function ntCountdown() {
    var now2 = new Date();
    var m = +new Intl.DateTimeFormat('en-US', { timeZone: 'America/Chicago', month: 'numeric' }).format(now2);
    var d = +new Intl.DateTimeFormat('en-US', { timeZone: 'America/Chicago', day: 'numeric' }).format(now2);
    var left = m === 12 ? 16 - d : 99;
    if (left <= 0) return '<strong>Last day</strong> to order for delivery by Christmas! · ';
    if (left === 1) return 'Order by <strong>tomorrow</strong> (Wed, Dec 16) for delivery by Christmas · ';
    if (left <= 7) return '<strong>' + left + ' days left</strong> to order for delivery by Christmas (order by Wed, Dec 16) · ';
    return 'Order by Wed, Dec 16 for delivery by Christmas · ';
  }
  var BAR_HTML = onBreak
    ? 'We\u2019re on holiday break! Orders placed now ship Sat, Jan 2. <a href="/shop/p/nice-try-e-gift-card">Gift cards</a> are emailed instantly. · '
    : before
    ? ntCountdown()
    : 'Too late to ship? <a href="/shop/p/nice-try-e-gift-card">Gift cards</a> are emailed instantly · ';
  var PDP_HTML = before
    ? ' Arrives by Christmas if you order by Wed, Dec 16.'
    : ' May not arrive by Christmas. <a href="/shop/p/nice-try-e-gift-card">Gift cards</a> are emailed instantly.';

  function bar() {
    var p = document.querySelector('.sqs-announcement-bar-text-inner p');
    if (!p || p.querySelector('.nt-xmas-bar')) return;
    var host = p.querySelector('em') || p;
    var s = document.createElement('span');
    s.className = 'nt-xmas-bar';
    s.innerHTML = BAR_HTML;
    host.insertBefore(s, host.firstChild);
  }
  function pdp() {
    var est = document.getElementById('nt-ship-estimate');
    if (onBreak) return; // during the break the line under Add to Cart says when it ships (25-delivery-estimate)
    if (!est || est.querySelector('.nt-xmas-pdp') || !est.textContent.trim()) return;
    if (getComputedStyle(est).display === 'none') return;
    var s = document.createElement('span');
    s.className = 'nt-xmas-pdp';
    s.innerHTML = PDP_HTML;
    est.appendChild(s);
  }
  function run() { bar(); pdp(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
  var n = 0;
  new MutationObserver(function () { if (n++ < 400) run(); }).observe(document.documentElement, { childList: true, subtree: true });
})();
