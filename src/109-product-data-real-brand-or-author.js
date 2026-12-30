/* Product pages: Squarespace's product data (JSON-LD) says the brand is "Nice Try" on everything.
   This swaps in the real maker from the product's "author-..." tag. When the tag is a person who wrote a book,
   it is labeled as the book's author and the wrong brand is removed. Runs in the browser, so Google sees it
   (it renders pages); crawlers that only read raw page code still see Squarespace's version.
   New book writer? Add the slug to WRITERS. */
(function () {
  var WRITERS = ['alison-roman', 'anastasia-miari', 'anthony-bourdain', 'cha-mccoy', 'david-shrigley', 'georgia-freedman',
    'jim-meehan', 'joshua-sims', 'maori-murota', 'matty-matheson', 'melanie-masarin', 'morgan-eckroth', 'rick-rubin',
    'sam-sifton', 'stefan-sagmeister', 'vaughn-vreeland'];
  function run() {
    if (!/^\/shop\/p\//.test(location.pathname)) return;
    var t = document.querySelector('.product-title'), h = t && t.closest('[class*="tag-author-"]');
    if (!h) return;
    var c = Array.prototype.filter.call(h.classList, function (x) { return x.indexOf('tag-author-') === 0; })[0];
    if (!c) return;
    var slug = c.slice(11).toLowerCase(), info = (window.AUTHORS || {})[slug];
    var name = (info && info.name) || slug.split('-').map(function (w) { return w.charAt(0).toUpperCase() + w.slice(1); }).join(' ');
    document.querySelectorAll('script[type="application/ld+json"]').forEach(function (s) {
      var d;
      try { d = JSON.parse(s.textContent); } catch (e) { return; }
      if (!d || d['@type'] !== 'Product') return;
      if (WRITERS.indexOf(slug) > -1) {
        delete d.brand;
        d['@type'] = ['Product', 'Book'];
        d.author = { '@type': 'Person', name: name.replace(/ & .*$/, '') };
      } else d.brand = { '@type': 'Brand', name: name };
      s.textContent = JSON.stringify(d);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
