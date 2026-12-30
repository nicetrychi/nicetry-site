(function () {
  if (window.self !== window.top) return; // not inside the Squarespace editor
  var MAROON = '#5C111E', CREAM = '#F9F4F0', ORANGE = '#FF5E3D', DEEP = '#BE3517';
  var RULES = {
    light:  { eb: ORANGE, h: MAROON, b: MAROON },
    pink:   { eb: MAROON, h: MAROON, b: MAROON },
    orange: { eb: MAROON, h: CREAM,  b: CREAM },
    maroon: { eb: ORANGE, h: CREAM,  b: CREAM }
  };
  if (document.documentElement.classList.contains('nt-rd')) { RULES.maroon = { eb: ORANGE, h: '#FFFFFF', b: '#FFFFFF' }; } // 2027 redesign: white on maroon
  function rgb(c) { var m = String(c).match(/[\d.]+/g); if (!m) return null; if (m.length > 3 && +m[3] === 0) return null; return m.slice(0, 3).map(Number); }
  function hsla(v) { // Squarespace section color comes as hsla(h,s%,l%,a)
    var m = String(v).match(/hsla?\(([\d.]+),\s*([\d.]+)%,\s*([\d.]+)%/); if (!m) return null;
    var h = +m[1] / 360, s = +m[2] / 100, l = +m[3] / 100;
    function f(n) { var k = (n + h * 12) % 12, a = s * Math.min(l, 1 - l); return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))); }
    return [f(0), f(8), f(4)];
  }
  function kind(c) {
    if (!c) return null;
    var near = function (r, g, b) { return Math.abs(c[0] - r) + Math.abs(c[1] - g) + Math.abs(c[2] - b) < 30; };
    if (near(92, 17, 30)) return 'maroon';
    if (near(255, 94, 61)) return 'orange';
    if (near(248, 201, 205)) return 'pink';
    if (near(249, 244, 240) || near(247, 230, 211) || near(255, 255, 255)) return 'light';
    return null;
  }
  function bgOf(el) {
    for (var e = el; e && e !== document.body; e = e.parentElement) {
      var c = rgb(getComputedStyle(e).backgroundColor);
      if (c) return kind(c);
      if (e.classList && e.classList.contains('page-section')) {
        var sb = e.querySelector(':scope > .section-background');
        if (sb && sb.querySelector('img, video')) return null; // photo behind the whole section
        var cs = sb && rgb(getComputedStyle(sb).backgroundColor);
        return kind(cs || hsla(getComputedStyle(e).getPropertyValue('--siteBackgroundColor')));
      }
    }
    return null;
  }
  function onPhoto(el) { // a photo block placed behind the text in the same grid
    var fe = el.closest('.fluid-engine'); if (!fe) return false;
    var r = el.getBoundingClientRect(), x = r.left + Math.min(20, r.width / 2), y = r.top + r.height / 2;
    return Array.prototype.some.call(fe.children, function (b) {
      if (b.contains(el) || !b.querySelector('img, video')) return false;
      var q = b.getBoundingClientRect(); return x >= q.left && x <= q.right && y >= q.top && y <= q.bottom;
    });
  }
  function skip(el) {
    if (document.documentElement.classList.contains('nt-rd') && el.closest('section[data-section-id^="6a2b14db"], section[data-section-id^="6ab2f2dd"], section[data-section-id^="6a8cc1e3"], section[data-section-id^="6b1d890e"], section[data-section-id^="6b346206"]')) return true; // 2027 redesign colors these in CSS
    return el.closest('section[data-section-id="6b1d890eda79ce4ccc44aa19"], section[data-section-id="6b346206056e9c6b91704ed9"], section[data-section-id="6ab2f2ddb59c901e34f1d1ee"], a, button, .product-list-item, .list-item, .summary-item, .ntF-facts, .ntL-toc, .accordion-item__title, .nt-tray, .nt-sheet, form, footer, header') ||
      el.closest('.fe-block') && parseFloat(getComputedStyle(el.closest('.fe-block')).borderTopWidth) > 0;
  }
  function isEyebrow(el) {
    if (/eyebrow/.test(el.className)) return true;
    var n = el.nextElementSibling, cs = getComputedStyle(el);
    if (cs.textTransform !== 'uppercase' || parseFloat(cs.fontSize) > 15 || el.textContent.trim().length > 40) return false;
    if (n && /^H[1-4]$/.test(n.tagName)) return true;
    // or a small label in its own text block sitting right above a headline block
    var fe = el.closest('.fluid-engine'); if (!fe) return false;
    var r = el.getBoundingClientRect();
    return Array.prototype.some.call(fe.querySelectorAll('h1, h2, h3, h4'), function (h) {
      var q = h.getBoundingClientRect();
      return q.top >= r.bottom - 2 && q.top - r.bottom < 60 && q.left < r.right && q.right > r.left;
    });
  }
  function paint(el, color) {
    if (!color) return;
    el.style.setProperty('color', color, 'important'); el.setAttribute('data-ntc', '1');
    // text colors picked in the editor sit on spans inside the line; bring those along (links keep their own color)
    Array.prototype.forEach.call(el.querySelectorAll('span, strong, em, b, i'), function (k) { if (!k.closest('a')) k.style.setProperty('color', color, 'important'); });
  }
  function run() {
    var art = document.querySelector('article'); if (!art) return;
    var els = art.querySelectorAll('h1, h2, h3, h4, p, .ntA-nums div, [class*="eyebrow"]');
    Array.prototype.forEach.call(els, function (el) {
      if (el.hasAttribute('data-ntc') || skip(el) || !el.textContent.trim()) return;
      if (el.tagName === 'P' && (el.matches('.sqsrte-large, .sqsrte-larger') || parseFloat(getComputedStyle(el).fontSize) >= 28)) return; // big headline-style lines (like Shop by collection) keep their own color, phones included (their font shrinks below 28px there)
      var k = bgOf(el); if (!k || onPhoto(el)) return;
      var r = RULES[k];
      if (isEyebrow(el)) paint(el, r.eb);
      else if (/^H[1-4]$/.test(el.tagName)) paint(el, r.h);
      else if (el.tagName === 'P' && el.closest('.sqs-html-content, .ntL-hero, .ntF-cta, .ntA, [class*="ntA-"]')) paint(el, r.b);
      else if (el.matches('.ntA-nums div')) paint(el, r.b);
    });
  }
  function go() { run(); setTimeout(run, 1200); setTimeout(run, 3000); }
  if (document.readyState === 'complete') go(); else window.addEventListener('load', go);
})();
