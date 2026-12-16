/*
Product blocks (Dec 2026): hover photo swap on desktop, like the shop page. Styles are in Custom CSS.
*/
(function () {
  /* Product blocks (homepage, gift guide): on desktop, fade to the product's second photo on hover, like the shop page. */
  if (!window.matchMedia || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  function ready(fn) { if (document.readyState !== 'loading') fn(); else document.addEventListener('DOMContentLoaded', fn); }
  ready(function () {
    if (document.body.classList.contains('sqs-edit-mode-active')) return;
    var cache = {};
    function photos(href) {
      if (!cache[href]) cache[href] = fetch(href.split('?')[0] + '?format=json').then(function (r) { return r.json(); })
        .then(function (j) { return ((j.item && j.item.items) || []).map(function (x) { return x.assetUrl; }).filter(Boolean); })
        .catch(function () { return []; });
      return cache[href];
    }
    function setup(block) {
      if (block.dataset.ntHover) return;
      block.dataset.ntHover = '1';
      var link = block.querySelector('.image-container a.image-styles-wrapper[href*="/p/"]');
      var main = link && link.querySelector('img.sqs-product-block-main-image');
      if (!main) return;
      photos(link.getAttribute('href')).then(function (list) {
        if (list.length < 2) return;
        var img = document.createElement('img');
        img.className = 'nt-hover-img';
        img.alt = '';
        img.setAttribute('aria-hidden', 'true');
        img.decoding = 'async';
        img.src = list[1] + '?format=750w';
        link.appendChild(img);
        block.classList.add('nt-has-hover');
      });
    }
    var blocks = document.querySelectorAll('.product-block');
    if (!blocks.length) return;
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); setup(e.target); } });
      }, { rootMargin: '400px 0px' });
      blocks.forEach(function (b) { io.observe(b); });
    } else {
      blocks.forEach(setup);
    }
  });
})();
