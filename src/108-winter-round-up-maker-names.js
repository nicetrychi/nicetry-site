/* Winter round-up (section 6b346206, shows from Jan 1 2027): maker name above each product title and the bestseller flag,
   same as the inline "addAuthors" script in the homepage's own header code does for the other round-ups. */
(function () {
  if (window.self !== window.top) return;
  var SEL = 'section[data-section-id^="6b346206"] .product-block .product-title';
  function run() {
    if (document.body.classList.contains('sqs-edit-mode-active')) return;
    document.querySelectorAll(SEL).forEach(function (t) {
      var prev = t.previousElementSibling;
      if (prev && prev.classList.contains('nt-card-author')) return;
      var href = (t.getAttribute('href') || '').split('?')[0];
      if (!href || t.getAttribute('data-nt-auth')) return;
      t.setAttribute('data-nt-auth', '1');
      fetch(href + '?format=json').then(function (r) { return r.json(); }).then(function (j) {
        var tags = (j.item && j.item.tags) || [];
        if (tags.some(function (x) { return String(x).toLowerCase() === 'bestseller'; })) { var pb = t.closest('.product-block'); if (pb) pb.classList.add('nt-bestseller'); }
        var tag = tags.filter(function (x) { return x.indexOf('author-') === 0; })[0];
        if (!tag) return;
        var slug = tag.slice(7), info = (window.AUTHORS || {})[slug];
        var p = document.createElement('p');
        p.className = 'nt-card-author';
        p.textContent = info && info.name ? info.name : slug.replace(/-/g, ' ');
        if (!(t.previousElementSibling && t.previousElementSibling.classList.contains('nt-card-author'))) t.parentNode.insertBefore(p, t);
      }).catch(function () {});
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
  window.addEventListener('load', function () { run(); setTimeout(run, 1500); });
})();
