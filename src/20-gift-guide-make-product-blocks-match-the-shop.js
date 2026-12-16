(function () {
  var PAGES = ['/2026-holiday-gift-guide'];  // add '/' to apply this to the homepage too
  var LABEL = 'Choose options';
  var prefix = 'tag-author-';
  var cache = {};

  var path = location.pathname.replace(/\/+$/, '') || '/';
  if (PAGES.indexOf(path) === -1) return;
  document.documentElement.classList.add('match-shop');

  function displayName(slug) {
    var info = (window.AUTHORS || {})[slug];
    return (info && info.name) || slug.split('-').map(function (w) {
      return w.charAt(0).toUpperCase() + w.slice(1);
    }).join(' ');
  }

  // Reads the author tag from the product's own page
  function authorFromPage(p) {
    if (!cache[p]) {
      cache[p] = fetch(p, { credentials: 'same-origin' })
        .then(function (r) { return r.text(); })
        .then(function (html) {
          var doc = new DOMParser().parseFromString(html, 'text/html');
          var title = doc.querySelector('.product-title');
          if (title) {
            var holder = title.closest('[class*="' + prefix + '"]');
            if (!holder) return null;
            var cls = Array.from(holder.classList).find(function (c) {
              return c.indexOf(prefix) === 0;
            });
            return cls ? cls.slice(prefix.length) : null;
          }
          return fetch(p + '?format=json', { credentials: 'same-origin' })
            .then(function (r) { return r.json(); })
            .then(function (data) {
              var tags = ((data.item || {}).tags) || [];
              for (var i = 0; i < tags.length; i++) {
                var s = tags[i].toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
                if (s.indexOf('author-') === 0) return s.slice(7);
              }
              return null;
            });
        })
        .catch(function () { return null; });
    }
    return cache[p];
  }

  function addAuthor(block, titleLink) {
    if (block.getAttribute('data-brand-done')) return;
    block.setAttribute('data-brand-done', '1');
    authorFromPage(titleLink.pathname).then(function (slug) {
      if (!slug) return;
      var prev = titleLink.previousElementSibling;
      if (prev && prev.classList.contains('block-author')) return;
      var el = document.createElement('p');
      el.className = 'block-author';
      el.textContent = displayName(slug);
      titleLink.insertAdjacentElement('beforebegin', el);
    });
  }

  function convertOptions(block, titleLink) {
    if (block.getAttribute('data-options-done')) return;
    var select = block.querySelector('select');
    var controls = block.querySelector('.product-purchase-controls-wrapper');
    var details = block.querySelector('.productDetails');
    var button = controls && controls.querySelector('.sqs-add-to-cart-button');
    if (!select || !details || !button) return;
    block.setAttribute('data-options-done', '1');

    // Borrow the real button's typography and padding so the new one matches
    var cs = getComputedStyle(button);
    var link = document.createElement('a');
    link.className = 'choose-options-button';
    link.href = titleLink.href;
    link.textContent = LABEL;
    ['fontFamily', 'fontSize', 'fontWeight', 'letterSpacing', 'textTransform', 'lineHeight',
     'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft', 'borderRadius'].forEach(function (p) {
      link.style[p] = cs[p];
    });

    var dropdown = select.closest('.form-inner-wrapper') || select.closest('fieldset') || select.parentElement;
    dropdown.style.display = 'none';
    controls.style.display = 'none';
    details.appendChild(link);
  }

  function process() {
    document.querySelectorAll('.product-block').forEach(function (block) {
      var titleLink = block.querySelector('a.product-title');
      if (!titleLink) return;
      addAuthor(block, titleLink);
      convertOptions(block, titleLink);
    });
  }

  function init() {
    process();
    new MutationObserver(process).observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
