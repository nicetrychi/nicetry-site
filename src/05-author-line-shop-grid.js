/*
Author line, shop grid
*/
(function () {
  var prefix = 'tag-author-';

  function addStyles() {
    if (document.getElementById('product-list-author-styles')) return;
    var style = document.createElement('style');
    style.id = 'product-list-author-styles';
    style.textContent = '.product-list-author { margin: 0 0 0.25em; text-transform: uppercase; }';
    document.head.appendChild(style);
  }

  function addListAuthors() {
    document.querySelectorAll('.product-list-item-title').forEach(function (title) {
      var prev = title.previousElementSibling;
      if (prev && prev.classList.contains('product-list-author')) return; // already added

      var holder = title.closest('[class*="' + prefix + '"]');
      if (!holder) return; // no author tag on this product

      var cls = Array.from(holder.classList).find(function (c) {
        return c.indexOf(prefix) === 0;
      });
      if (!cls) return;

      var slug = cls.slice(prefix.length);
      var info = (window.AUTHORS || {})[slug];
      var name = (info && info.name) || slug.split('-').map(function (w) {
        return w.charAt(0).toUpperCase() + w.slice(1);
      }).join(' ');

      var el = document.createElement('p');
      el.className = 'product-list-author';
      el.textContent = name;
      title.insertAdjacentElement('beforebegin', el);
    });
  }

  addStyles();
  addListAuthors();
  new MutationObserver(addListAuthors).observe(document.body, {
    childList: true,
    subtree: true
  });
})();
