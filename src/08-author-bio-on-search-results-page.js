/*
Author bio on search results page
*/
(function () {
  if (location.pathname.indexOf('/search') !== 0) return;

  function slugify(s) {
    return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  }

  function findAuthor() {
    var q = new URLSearchParams(location.search).get('q');
    if (!q) return null;
    var key = slugify(q);
    var authors = window.AUTHORS || {};
    if (authors[key]) return { slug: key, info: authors[key] };
    for (var slug in authors) {
      if (authors[slug].name && slugify(authors[slug].name) === key) {
        return { slug: slug, info: authors[slug] };
      }
    }
    return null;
  }

  function addStyles() {
    if (document.getElementById('author-search-styles')) return;
    var style = document.createElement('style');
    style.id = 'author-search-styles';
    style.textContent = [
      '.author-search-bio { margin: 1.5em 0; padding: 1em 0; border-top: 1px solid rgba(128,128,128,0.4); border-bottom: 1px solid rgba(128,128,128,0.4); }',
      '.author-search-bio h2 { margin: 0 0 0.25em; text-transform: uppercase; }',
      '.author-search-origin { margin: 0 0 0.75em; opacity: 0.8; font-style: italic; }',
      '.author-search-text { white-space: pre-line; }'
    ].join('\n');
    document.head.appendChild(style);
  }

  function addBio(force) {
    if (document.querySelector('.author-search-bio')) return true;

    var match = findAuthor();
    if (!match) return true; // not an author search, nothing to do

    // Prefer to sit just under the search box; fall back to the top of the main content
    var anchor = document.querySelector('.sqs-search-page-input');
    var fallback = document.querySelector('main');
    if (!anchor && !force) return false;
    if (!anchor && !fallback) return true;

    var info = match.info;
    var name = info.name || match.slug.split('-').map(function (w) {
      return w.charAt(0).toUpperCase() + w.slice(1);
    }).join(' ');

    var box = document.createElement('div');
    box.className = 'author-search-bio';

    var h = document.createElement('h2');
    h.textContent = name;
    box.appendChild(h);

    if (info.country) {
      var origin = document.createElement('p');
      origin.className = 'author-search-origin';
      origin.textContent = info.country;
      box.appendChild(origin);
    }

    if (info.bio) {
      var text = document.createElement('div');
      text.className = 'author-search-text';
      text.textContent = info.bio;
      box.appendChild(text);
    }

    if (anchor) {
      anchor.insertAdjacentElement('afterend', box);
    } else {
      fallback.insertAdjacentElement('afterbegin', box);
    }
    return true;
  }

  function init() {
    addStyles();
    if (addBio(false)) return;
    var obs = new MutationObserver(function () {
      if (addBio(false)) obs.disconnect();
    });
    obs.observe(document.body, { childList: true, subtree: true });
    setTimeout(function () {
      obs.disconnect();
      addBio(true);
    }, 3000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
