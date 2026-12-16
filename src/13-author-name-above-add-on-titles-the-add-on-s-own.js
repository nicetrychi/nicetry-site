/*
Author name above add-on titles (the add-on's own author)
*/
(function () {
  var prefix = 'tag-author-';
  var cache = {};

  function addStyles() {
    if (document.getElementById('add-on-author-styles')) return;
    var style = document.createElement('style');
    style.id = 'add-on-author-styles';
    style.textContent = '.add-on-author { margin: 0 0 0.25em; text-transform: uppercase; }';
    document.head.appendChild(style);
  }

  function displayName(slug) {
    var info = (window.AUTHORS || {})[slug];
    return (info && info.name) || slug.split('-').map(function (w) {
      return w.charAt(0).toUpperCase() + w.slice(1);
    }).join(' ');
  }

  // Reads the author tag from the add-on's product page.
  // Falls back to the page's JSON tags if the title isn't in the fetched HTML.
  function authorFromPage(path) {
    if (!cache[path]) {
      cache[path] = fetch(path, { credentials: 'same-origin' })
        .then(function (r) { return r.text(); })
        .then(function (html) {
          var doc = new DOMParser().parseFromString(html, 'text/html');
          var title = doc.querySelector('.product-title');
          if (title) {
            var holder = title.closest('[class*="' + prefix + '"]');
            if (!holder) return null; // product has no author tag
            var cls = Array.from(holder.classList).find(function (c) {
              return c.indexOf(prefix) === 0;
            });
            return cls ? cls.slice(prefix.length) : null;
          }
          // Title not in the raw HTML: read tags from the JSON data instead
          return fetch(path + '?format=json', { credentials: 'same-origin' })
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
    return cache[path];
  }

  // The product link belonging to this add-on
  function findPath(details) {
    var card = details.closest('.add-on-card');
    var link = card && card.querySelector('a[href*="/shop/p/"]');
    if (link) return link.pathname;

    // Fallback: walk up until exactly one product link is found
    var node = details;
    for (var i = 0; i < 4 && node && node !== document.body; i++) {
      var paths = {};
      node.querySelectorAll('a[href*="/shop/p/"]').forEach(function (a) {
        paths[a.pathname] = 1;
      });
      var keys = Object.keys(paths);
      if (keys.length === 1) return keys[0];
      if (keys.length > 1) return null;
      node = node.parentElement;
    }
    return null;
  }

  function process() {
    document.querySelectorAll('.add-on-details').forEach(function (details) {
      if (details.getAttribute('data-author-done')) return;
      var titleEl = details.querySelector('.add-on-title');
      if (!titleEl) return;

      var path = findPath(details);
      if (!path) return;
      details.setAttribute('data-author-done', '1');

      authorFromPage(path).then(function (slug) {
        if (!slug) return;
        var prev = titleEl.previousElementSibling;
        if (prev && prev.classList.contains('add-on-author')) return;
        var el = document.createElement('p');
        el.className = 'add-on-author';
        el.textContent = displayName(slug);
        titleEl.insertAdjacentElement('beforebegin', el);
      });
    });
  }

  function init() {
    addStyles();
    process();
    // Add-ons can load after the page does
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
