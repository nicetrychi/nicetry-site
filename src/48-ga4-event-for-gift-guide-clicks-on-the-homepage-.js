/*
Nice Try: GA4 event for gift-guide clicks on the homepage hero, the "Who are you shopping for?" strip and the header Gifts menu
*/
(function () {
  function where(a) {
    if (a.closest('.nt-gifts-nav')) return 'nav_gifts_menu';
    if (a.closest('.nt-mm-gifts')) return 'mobile_menu_gifts';
    if (location.pathname !== '/') return null;
    if (a.closest('.fe-block-f6f526fdef0099fa4471')) return 'hero_button';
    if (a.closest('.fe-block-12d37fd3322cabb5bd4b')) {
      var h = a.getAttribute('href') || '';
      if (/[?&]price=|gift-cards/.test(h)) return 'budget_chip';
      if (/#/.test(h)) return 'persona_chip';
      return 'see_whole_guide';
    }
    if (a.closest('section[data-section-id="6af24ef3e30c0e3170e11e17"]') && /gift-guide|\/shop/.test(a.getAttribute('href') || '')) return 'hero_button';
    return null;
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var loc = where(a);
    if (!loc || typeof window.gtag !== 'function') return;
    window.gtag('event', 'gift_guide_click', {
      click_location: loc,
      link_text: (a.textContent || '').trim().slice(0, 100),
      link_url: a.getAttribute('href'),
      page_path: location.pathname,
      transport_type: 'beacon'
    });
  }, true);
})();
