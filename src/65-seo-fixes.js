(function () {
  if (document.body && document.body.classList.contains('sqs-edit-mode-active')) return;
  var path = location.pathname.replace(/\/$/, '') || '/';
  function swapTag(el, tag) {
    if (!el || el.tagName.toLowerCase() === tag) return;
    var cs = getComputedStyle(el), keep = ['font-family', 'font-size', 'font-weight', 'line-height', 'letter-spacing', 'text-transform', 'color', 'margin-top', 'margin-bottom', 'text-align', 'font-style'];
    var n = document.createElement(tag);
    Array.prototype.forEach.call(el.attributes, function (a) { n.setAttribute(a.name, a.value); });
    keep.forEach(function (p) { n.style.setProperty(p, cs.getPropertyValue(p), 'important'); });
    while (el.firstChild) n.appendChild(el.firstChild);
    el.parentNode.replaceChild(n, el);
  }
  function giftGuideAlts() {
    if (path !== '/2026-holiday-gift-guide') return;
    var imgs = Array.prototype.filter.call(document.querySelectorAll('img'), function (i) { return !(i.getAttribute('alt') || '').trim(); });
    if (!imgs.length) return;
    var all = [];
    function page(u) { return fetch(u).then(function (r) { return r.json(); }).then(function (j) { all = all.concat(j.items || []); var p = j.pagination; if (p && p.nextPage) return page(p.nextPageUrl + '&format=json'); }); }
    page('/shop?format=json').then(function () {
      var byUrl = {};
      all.forEach(function (i) { byUrl[i.fullUrl] = i.title; });
      imgs.forEach(function (img) {
        var a = img.closest('a');
        var href = a ? (a.getAttribute('href') || '').replace(/^https?:\/\/[^/]+/, '').replace(/\/$/, '') : '';
        var src = img.getAttribute('data-src') || img.src || '';
        var alt = byUrl[href] || '';
        if (!alt && /stanislav-rozhkov/.test(src)) alt = 'Wrapped holiday gifts piled under a dried-flower Christmas tree';
        if (!alt && /^\/shop\//.test(href)) alt = href.split('/').pop().replace(/-/g, ' ').replace(/\b\w/g, function (c) { return c.toUpperCase(); });
        img.setAttribute('alt', alt); // stays empty for the little 1-2-3 number badges, which are decoration
      });
    }).catch(function () {});
  }
  // one H1 per page: the first stays, any later H1s become H2s (look unchanged)
  function homeHeadings() {
    Array.prototype.forEach.call(document.querySelectorAll('h1'), function (h, i) { if (i > 0) swapTag(h, 'h2'); });
  }
  function shopH1() {
    if (!/^\/shop(\/[^p][^/]*)*$/.test(path) || document.querySelector('h1')) return;
    var h4 = document.querySelector('.fe-block-yui_3_17_2_1_1787863511724_1952 h4');
    if (!h4) return;
    var h1 = document.createElement('h1');
    h1.className = 'nt-sr-only';
    h4.setAttribute('aria-hidden', 'true');
    h4.parentNode.insertBefore(h1, h4);
    function sync() { h1.textContent = h4.textContent.replace(/\s+/g, ' ').trim(); }
    sync();
    new MutationObserver(sync).observe(h4, { childList: true, characterData: true, subtree: true });
  }
  function run() { giftGuideAlts(); homeHeadings(); shopH1(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(run, 0); }); else setTimeout(run, 0);
})();
