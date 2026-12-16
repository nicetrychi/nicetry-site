/*
Product stickers: tag -> label
*/
(function () {
  // One entry per sticker. "tag" is the product tag, lowercased with hyphens.
  var STICKERS = [
    // { tag: 'limited-edition', label: 'Limited Edition', bg: '#5c0e1a', color: '#fff' }  // turned off Dec 2026: replaced by the "Bestseller" call-out
  ];
  var SIZE = 72; // diameter in px

  function addStyles() {
    if (document.getElementById('product-sticker-styles')) return;
    var style = document.createElement('style');
    style.id = 'product-sticker-styles';
    style.textContent = [
      '.product-stickers { position: absolute; top: 10px; left: 10px; z-index: 5; display: flex; gap: 6px; pointer-events: none; }',
      '.product-sticker {',
      '  flex: none; width: ' + SIZE + 'px; height: ' + SIZE + 'px; box-sizing: border-box; padding: 6px;',
      '  border-radius: 50%; display: flex; align-items: center; justify-content: center;',
      '  text-align: center; text-transform: uppercase;',
      '  font-size: 10px; line-height: 1.15; letter-spacing: 0.04em;',
      '  transform: rotate(-8deg);',
      '}'
    ].join('\n');
    document.head.appendChild(style);
  }

  function addStickers(title) {
    var matches = [];
    var holder = null;
    STICKERS.forEach(function (s) {
      var h = title.closest('.tag-' + s.tag);
      if (h) {
        matches.push(s);
        holder = holder || h;
      }
    });
    if (!matches.length) return; // no sticker tags on this product

    var img = holder.querySelector('img');
    if (!img || !img.parentElement) return;

    var host = img.parentElement;
    if (host.querySelector('.product-stickers')) return; // already added

    if (getComputedStyle(host).position === 'static') host.style.position = 'relative';

    var wrap = document.createElement('div');
    wrap.className = 'product-stickers';
    matches.forEach(function (s) {
      var el = document.createElement('div');
      el.className = 'product-sticker';
      el.style.background = s.bg;
      el.style.color = s.color;
      el.textContent = s.label;
      wrap.appendChild(el);
    });
    host.appendChild(wrap);
  }

  function process() {
    document.querySelectorAll('.product-list-item-title').forEach(addStickers);
  }

  function init() {
    addStyles();
    process();
    new MutationObserver(process).observe(document.body, {
      childList: true,
      subtree: true
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
