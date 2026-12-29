/* 2027 redesign: one eyebrow-to-headline gap everywhere (20px, the "Who's picking" spacing). Only runs under .nt-rd. */
(function () {
  if (window.self !== window.top) return;
  var GAP = 20;
  function on() { return document.documentElement.classList.contains('nt-rd'); }
  function isHead(e) { return e && /^H[1-4]$/.test(e.tagName); }
  function looksEyebrow(el) {
    if (/eyebrow|nt-rd-eb/.test(el.className)) return true;
    var cs = getComputedStyle(el), t = el.textContent.trim();
    return t && t.length <= 40 && cs.textTransform === 'uppercase' && parseFloat(cs.fontSize) <= 15;
  }
  function visible(e) { var r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; }
  function run() {
    if (!on()) return;
    var main = document.querySelector('main, article') || document.body;
    // reset earlier fluid-engine nudges so we measure the real layout
    Array.prototype.forEach.call(document.querySelectorAll('[data-nt-ebshift]'), function (b) { b.style.removeProperty('transform'); b.removeAttribute('data-nt-ebshift'); });
    var cands = main.querySelectorAll('p, div[class*="eyebrow"], span[class*="eyebrow"]');
    Array.prototype.forEach.call(cands, function (el) {
      if (el.closest('.product-block, .product-list-item, .nt-rd-ru-text, nav, header, footer, form, button, a') || !visible(el) || !looksEyebrow(el)) return;
      // 1) headline right after it in the same block
      var n = el.nextElementSibling;
      if (isHead(n)) {
        el.style.setProperty('margin-bottom', GAP + 'px', 'important');
        n.style.setProperty('margin-top', '0', 'important');
        return;
      }
      // 2) eyebrow in its own fluid-engine block sitting above a headline block: nudge the eyebrow block
      var fe = el.closest('.fluid-engine'), blk = el.closest('.fe-block');
      if (!fe || !blk) return;
      var r = el.getBoundingClientRect(), best = null, bestD = 1e9;
      Array.prototype.forEach.call(fe.querySelectorAll('h1, h2, h3, h4'), function (h) {
        if (blk.contains(h) || !visible(h)) return;
        var q = h.getBoundingClientRect(), d = q.top - r.bottom;
        if (d > -4 && d < 120 && q.left < r.right && q.right > r.left && d < bestD) { best = h; bestD = d; }
      });
      if (!best) return;
      var shift = Math.round(bestD - GAP);
      if (Math.abs(shift) < 2) return;
      blk.style.setProperty('transform', 'translateY(' + shift + 'px)', 'important');
      blk.setAttribute('data-nt-ebshift', shift);
    });
  }
  var t;
  function later() { clearTimeout(t); t = setTimeout(run, 250); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
  window.addEventListener('load', function () { run(); setTimeout(run, 1600); });
  window.addEventListener('resize', later);
})();
