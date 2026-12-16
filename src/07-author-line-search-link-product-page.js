/*
Author line + search link, product page
*/
(function () {
  var prefix = 'tag-author-';
  var collectionId = '67b10a5d000b0715d9193af4'; // set to '' to search the whole site

  function addStyles() {
    if (document.getElementById('product-author-styles')) return;
    var style = document.createElement('style');
    style.id = 'product-author-styles';
    style.textContent = [
      '.product-author { margin: 0 0 0.5em; text-transform: uppercase; }',
      '.product-author a { color: inherit; text-decoration: none; }',
      '.product-author a:hover { text-decoration: underline; }'
    ].join('\n');
    document.head.appendChild(style);
  }

  function addAuthor() {
    if (document.querySelector('.product-author')) return true;

    var title = document.querySelector('.product-title');
    if (!title) return false; // page not ready yet

    var holder = title.closest('[class*="' + prefix + '"]');
    if (!holder) return true; // no author tag on this product

    var cls = Array.from(holder.classList).find(function (c) {
      return c.indexOf(prefix) === 0;
    });
    if (!cls) return true;

    var slug = cls.slice(prefix.length);
    var derived = slug.split('-').map(function (w) {
      return w.charAt(0).toUpperCase() + w.slice(1);
    }).join(' ');

    var info = (window.AUTHORS || {})[slug];
    var name = (info && info.name) || derived;

    var url = '/shop?maker=' + encodeURIComponent(slug); // same maker page the About page links to

    var link = document.createElement('a');
    link.href = url;
    link.textContent = name;

    var el = document.createElement('p');
    el.className = 'product-author';
    el.appendChild(link);
    title.insertAdjacentElement('beforebegin', el);
    return true;
  }

  function init() {
    addStyles();
    if (addAuthor()) return;
    var obs = new MutationObserver(function () {
      if (addAuthor()) obs.disconnect();
    });
    obs.observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
