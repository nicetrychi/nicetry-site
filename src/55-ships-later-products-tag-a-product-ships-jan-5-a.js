(function () {
  var MONTHS = { jan:0, january:0, feb:1, february:1, mar:2, march:2, apr:3, april:3, may:4, jun:5, june:5,
                 jul:6, july:6, aug:7, august:7, sep:8, sept:8, september:8, oct:9, october:9,
                 nov:10, november:10, dec:11, december:11 };
  var XMAS_END = Date.UTC(2026, 11, 23, 6, 0, 0); // Dec 23, 12:00am Central (holiday break starts; Christmas line no longer needed)
  var BREAK_START = XMAS_END, BREAK_END = Date.UTC(2027, 0, 2, 6, 0, 0); // during the break everything ships Sat, Jan 2 (changed from Jan 4 on 12/25); later 'ships' tags still show

  function shipDate(el) {
    if (!el) return null;
    var m = null;
    for (var i = 0; i < el.classList.length; i++) {
      m = el.classList[i].match(/^tag-ships-([a-z]+)-(\d{1,2})$/);
      if (m) break;
    }
    if (!m || !(m[1] in MONTHS)) return null;
    var today = new Date(); today.setHours(0, 0, 0, 0);
    var d = new Date(today.getFullYear(), MONTHS[m[1]], +m[2]);
    if (d < today && (today - d) > 60 * 864e5) d.setFullYear(d.getFullYear() + 1);
    if (d < today) return null;
    if (Date.now() >= BREAK_START && Date.now() < BREAK_END && d <= new Date(2027, 0, 2)) return null;
    return d;
  }
  function fmt(d, weekday) {
    return d.toLocaleDateString('en-US', weekday ? { weekday: 'short', month: 'short', day: 'numeric' } : { month: 'short', day: 'numeric' });
  }

  function productPage() {
    var pd = document.querySelector('.product-detail');
    var d = shipDate(pd);
    if (!d) return;
    var est = document.getElementById('nt-ship-estimate');
    if (!est || est.getAttribute('data-nt-later')) return;
    est.setAttribute('data-nt-later', '1');
    var html = 'Coming soon! This one ships around <strong>' + fmt(d, true) + '</strong>.';
    if (Date.now() < XMAS_END) {
      html += '<span class="nt-xmas-pdp nt-later-xmas"> It won’t arrive by Christmas. Need a gift sooner? <a href="/shop/p/nice-try-e-gift-card">Gift cards</a> are emailed instantly.</span>';
    }
    est.innerHTML = html;
  }

  function shopCards() {
    document.querySelectorAll('.product-list-item').forEach(function (li) {
      if (li.classList.contains('nt-ships-later')) return;
      var d = shipDate(li);
      if (!d) return;
      var img = li.querySelector('.product-list-image-wrapper');
      if (!img) return;
      img.setAttribute('data-nt-ships', 'Ships ' + fmt(d, false));
      li.classList.add('nt-ships-later');
    });
  }

  function run() { productPage(); shopCards(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
  var n = 0;
  new MutationObserver(function () { if (n++ < 600) run(); }).observe(document.documentElement, { childList: true, subtree: true });
})();
