/*
AUTHOR BIO, product page (placement adapts to mobile / desktop)
*/
(function () {
  var prefix = 'tag-author-';

  // Styles live here so they always travel with the script
  function addStyles() {
    if (document.getElementById('author-bio-styles')) return;
    var css = [
      '.author-bio { margin: 1.5em 0; border-top: 1px solid rgba(128,128,128,0.4); border-bottom: 1px solid rgba(128,128,128,0.4); }',
      '.author-bio summary { cursor: pointer; padding: 0.75em 0; list-style: none; text-transform: uppercase; display: flex; justify-content: space-between; }',
      '.author-bio summary::-webkit-details-marker { display: none; }',
      ".author-bio summary::after { content: '+'; }",
      ".author-bio[open] summary::after { content: '\\2212'; }",
      '.author-bio-text { padding: 0 0 1em; white-space: pre-line; }',
      '.author-bio-origin { margin: 0 0 0.5em; opacity: 0.8; font-style: italic; }'
    ].join('\n');
    var style = document.createElement('style');
    style.id = 'author-bio-styles';
    style.textContent = css;
    document.head.appendChild(style);
  }

  function isVisible(el) {
    return !!(el && el.offsetParent !== null);
  }

  // Puts the bio in the right spot for the current screen size.
  // Returns false if the page isn't ready yet (unless force is true).
  function place(details, title, force) {
    var mobileDesc = document.querySelector('.product-description.hidden-up-md');
    var deskDesc = document.querySelector('.product-description:not(.hidden-up-md)');
    if (isVisible(mobileDesc)) {
      // Mobile: just below the description, so it stays in the product
      // section and reviews sit right above "More stuff you might love".
      // (If there are add-ons, block 14 keeps it right above them.)
      if (details.previousElementSibling !== mobileDesc) {
        mobileDesc.insertAdjacentElement('afterend', details);
      }
      return true;
    }

    // Desktop: just below the description
    var desc = deskDesc || mobileDesc;
    if (desc) {
      desc.insertAdjacentElement('afterend', details);
      return true;
    }
    if (!force) return false;
    title.insertAdjacentElement('afterend', details);
    return true;
  }

  function addBio(force) {
    if (document.querySelector('.author-bio')) return true;

    var title = document.querySelector('.product-title');
    if (!title) return false; // page not ready yet

    var holder = title.closest('[class*="' + prefix + '"]');
    if (!holder) return true; // no author tag on this product

    var cls = Array.from(holder.classList).find(function (c) {
      return c.indexOf(prefix) === 0;
    });
    if (!cls) return true;

    var slug = cls.slice(prefix.length);
    var info = (window.AUTHORS || {})[slug];
    if (!info) return true; // no entry for this author

    var name = info.name || slug.split('-').map(function (w) {
      return w.charAt(0).toUpperCase() + w.slice(1);
    }).join(' ');

    var details = document.createElement('details');
    details.className = 'author-bio';

    var summary = document.createElement('summary');
    summary.textContent = 'About ' + name;
    details.appendChild(summary);

    var body = document.createElement('div');
    body.className = 'author-bio-text';

    if (info.country) {
      var origin = document.createElement('p');
      origin.className = 'author-bio-origin';
      origin.textContent = info.country;
      body.appendChild(origin);
    }

    if (info.bio) {
      var bio = document.createElement('div');
      bio.textContent = info.bio;
      body.appendChild(bio);
    }

    details.appendChild(body);

    if (!place(details, title, force)) return false;

    // Re-place if the screen size changes (rotating a phone, resizing a window)
    var timer;
    window.addEventListener('resize', function () {
      clearTimeout(timer);
      timer = setTimeout(function () {
        place(details, title, true);
      }, 200);
    });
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
