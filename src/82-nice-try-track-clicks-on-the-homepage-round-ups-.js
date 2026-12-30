/* Nice Try: track clicks on the homepage round-ups, category links, the sale filter and restock signups (GA4 events) */
(function () {
  var ROUNDUPS = {
    '6b1d890eda79ce4ccc44aa19': 'hosting_nye',
    '6b346206056e9c6b91704ed9': 'staying_in',
    '6ab2f2ddb59c901e34f1d1ee': 'fresh_start',
    '6a2b14db35046d6b4eb7ad61': 'stuff_we_love'
  };
  function send(name, params) {
    if (typeof window.gtag !== 'function') return;
    params = params || {};
    params.transport_type = 'beacon';
    window.gtag('event', name, params);
  }
  function txt(el) { return el ? el.textContent.replace(/\s+/g, ' ').trim().slice(0, 100) : ''; }
  function itemName(el) {
    var card = el.closest('.fe-block, .sqs-block-product, .product-block, .nt-tray');
    if (!card) return '';
    return txt(card.querySelector('.product-title, .nt-tray-prod span, h1, h2, h3, h4'));
  }
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;

    // Homepage round-ups
    var sec = t.closest('section[data-section-id]');
    var name = sec && ROUNDUPS[sec.getAttribute('data-section-id')];
    if (name) {
      var action = null;
      if (t.closest('.nt-swatch')) action = 'choose_option';
      else if (t.closest('.sqs-add-to-cart-button, .product-add-to-cart, [class*="add-to-cart"]')) action = 'add_to_cart';
      else if (t.closest('.sqs-block-button, .sqs-button-element--primary, .sqs-button-element--secondary')) action = 'section_button';
      else if (t.closest('a[href]')) action = 'product_link';
      if (action) {
        send('roundup_click', {
          roundup: name,
          click_type: action,
          product_name: action === 'section_button' ? '' : itemName(t),
          link_text: action === 'section_button' ? txt(t.closest('a, button')) : '',
          link_url: t.closest('a[href]') ? t.closest('a[href]').getAttribute('href') : ''
        });
      }
    }

    // Sale: shop page "On sale" toggle and the menu link
    if (t.closest('.nt-sale-btn')) {
      var on = !t.closest('.nt-sale-btn').classList.contains('is-selected');
      send('sale_filter_click', { click_type: on ? 'filter_on' : 'filter_off', page_path: location.pathname });
    } else {
      var a = t.closest('a[href]');
      if (a && /[?&]sale=1/.test(a.getAttribute('href') || '')) {
        send('sale_filter_click', { click_type: 'menu_link', page_path: location.pathname });
      }
    }

    // Category pages: any link to /shop/<category> (not a product page)
    var ca = t.closest('a[href]');
    if (ca) {
      var cm = (ca.getAttribute('href') || '').match(/^(?:https?:\/\/(?:www\.)?nicetrychi\.com)?\/shop\/([a-z0-9-]+)\/?(?:[?#].*)?$/i);
      if (cm && cm[1] !== 'p') {
        var from = 'other';
        var csec = ca.closest('section[data-section-id]');
        if (ca.closest('.header-menu, .header-menu-nav, [class*="nt-mm"]')) from = 'mobile_menu';
        else if (ca.closest('.header-nav, header, #header')) from = 'header_menu';
        else if (ca.closest('.nt-foot, footer, #footer-sections')) from = 'footer';
        else if (csec && /^6a31e8/.test(csec.getAttribute('data-section-id') || '')) from = 'homepage_collections';
        else if (ca.closest('.product-list-category-subnav-container, .nested-category-tree-wrapper, .nt-cats-panel')) from = 'shop_category_list';
        else if (location.pathname === '/') from = 'homepage_other';
        send('category_click', { category: cm[1].toLowerCase(), click_location: from, page_path: location.pathname });
      }
    }

    // Restock ("Notify me") signups on product pages
    var rs = t.closest('.product-restock-notification');
    if (rs && t.closest('button, [type="submit"]')) {
      var em = rs.querySelector('input[type="email"], input[name*="email" i]');
      if (em && /\S+@\S+\.\S+/.test(em.value || '')) {
        send('restock_signup', { product_name: txt(document.querySelector('.product-title, .ProductItem-details-title, h1')), page_path: location.pathname });
      }
    }
  }, true);
})();
