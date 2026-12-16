(function () {
  var CATS = [
    ['/shop', 'All'],
    ['/shop?best=1', 'Bestsellers'],
    ['/shop/decor', 'Home Accessories'],
    ['/shop/books', 'Books'],
    ['/shop/office-organization', 'Office + Stationery'],
    ['/shop/bath-body', 'Bath + Body'],
    ['/shop/games-activities', 'Games + Activities'],
    ['/shop/accessories-bags', 'Accessories + Bags'],
    ['/shop/greeting-cards', 'Greeting Cards'],
    ['/shop/gift-cards', 'Gift Cards'],
    ['/shop?sale=1', 'Sale']
  ];
  function links() { return CATS.map(function (c) { return '<a href="' + c[0] + '">' + c[1] + '</a>'; }).join(''); }
  function track(where, a) {
    if (!window.gtag || !a) return;
    window.gtag('event', 'shop_menu_click', {
      click_location: where, link_text: (a.textContent || '').replace(/[→+]/g, '').trim(),
      link_url: a.getAttribute('href'), page_path: location.pathname, transport_type: 'beacon'
    });
  }
  function desktop() {
    var top = null;
    document.querySelectorAll('.header-display-desktop .header-nav-list .header-nav-item > a').forEach(function (a) {
      if ((a.getAttribute('href') || '').replace(/\/$/, '') === '/shop') top = a;
    });
    if (!top) return;
    var item = top.parentElement;
    if (item.classList.contains('nt-shop-nav')) return;
    item.classList.add('nt-gifts-nav', 'nt-shop-nav');
    top.setAttribute('aria-haspopup', 'true'); top.setAttribute('aria-expanded', 'false');
    var caret = document.createElement('span');
    caret.className = 'nt-caret'; caret.setAttribute('aria-hidden', 'true'); caret.textContent = '▾';
    top.appendChild(caret);
    var panel = document.createElement('div');
    panel.className = 'nt-gifts-panel';
    panel.innerHTML = '<div class="nt-gifts-inner"><div class="nt-gp-col"><p class="nt-gp-h">Shop by category</p>' + links() + '</div></div>';
    item.appendChild(panel);
    panel.addEventListener('click', function (e) { track('shop_menu', e.target.closest('a')); });
    top.addEventListener('click', function (e) {
      if (window.matchMedia('(hover: none)').matches && !item.classList.contains('is-open')) {
        e.preventDefault(); item.classList.add('is-open'); top.setAttribute('aria-expanded', 'true');
      }
    });
    item.addEventListener('mouseenter', function () { top.setAttribute('aria-expanded', 'true'); });
    item.addEventListener('mouseleave', function () { item.classList.remove('is-open'); top.setAttribute('aria-expanded', 'false'); });
    document.addEventListener('click', function (e) { if (!item.contains(e.target)) item.classList.remove('is-open'); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') item.classList.remove('is-open'); });
  }
  function mobile() {
    var wrap = document.querySelector('.header-menu .header-menu-nav-wrapper');
    if (!wrap || wrap.querySelector('.nt-mm-shop')) return;
    var old = null;
    wrap.querySelectorAll(':scope > .header-menu-nav-item > a').forEach(function (a) {
      if ((a.getAttribute('href') || '').replace(/\/$/, '') === '/shop') old = a.parentElement;
    });
    if (!old) return;
    var item = document.createElement('div');
    item.className = 'container header-menu-nav-item nt-mm-shop';
    item.innerHTML =
      '<button type="button" class="nt-mm-toggle" aria-expanded="false">Shop<span class="nt-mm-plus" aria-hidden="true">+</span></button>' +
      '<div class="nt-mm-sub">' + links() + '</div>';
    old.parentNode.replaceChild(item, old);
    var btn = item.querySelector('.nt-mm-toggle');
    btn.addEventListener('click', function () {
      var open = item.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    item.querySelector('.nt-mm-sub').addEventListener('click', function (e) { track('mobile_menu_shop', e.target.closest('a')); });
  }
  function run() {
    if (document.body.classList.contains('sqs-edit-mode-active')) return;
    desktop(); mobile();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
  window.addEventListener('load', run);
})();
