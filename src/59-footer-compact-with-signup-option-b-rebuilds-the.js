(function () {
  var COLS = [
    ['Shop', [['/shop', 'Shop all'], ['/shop?best=1', 'Bestsellers'], ['/shop/decor', 'Home Accessories'], ['/shop/books', 'Books'], ['/shop/games-activities', 'Games + Activities']]],
    ['Gifts', [['/2026-holiday-gift-guide', 'The gift guide'], ['/shop?price=under-25', 'Under $25'], ['/shop/p/nice-try-e-gift-card', 'Gift cards'], ['/shop/greeting-cards', 'Greeting cards']]],
    ['Help', [['/faq', 'Shipping + FAQ'], ['/return-policy', 'Return policy'], ['/privacy-policy', 'Privacy policy'], ['mailto:k@nicetrychi.com', 'k@nicetrychi.com'], ['/about', 'About Nice Try']]]
  ];
  var TAGLINE = 'Cool stuff for coolish people.';
  var NOTE = 'Online only (for now). Chicago storefront coming soon.';
  function build() {
    if (document.body.classList.contains('sqs-edit-mode-active')) return;
    var footer = document.querySelector('footer.sections');
    if (!footer || footer.querySelector('.nt-foot')) return;
    var sec = footer.querySelector('section[data-section-id]');
    var fe = sec && sec.querySelector('.fluid-engine');
    if (!fe) return;
    var isHome = location.pathname === '/' || location.pathname === '';
    var logo = fe.querySelector('.sqs-block-image img');
    var logoSrc = logo ? (logo.getAttribute('data-src') || logo.src) : '';
    var social = fe.querySelector('.sqs-block-socialaccountlinks');
    var news = fe.querySelector('.sqs-block-newsletter');
    var wrap = document.createElement('div');
    wrap.className = 'nt-foot' + ((isHome || !news) ? ' nt-foot-nosignup' : '');
    var html = '<div class="nt-foot-row"><div class="nt-foot-brand">' +
      (logoSrc ? '<a href="/" aria-label="Nice Try home"><img class="nt-foot-logo" src="' + logoSrc + (logoSrc.indexOf('?') < 0 ? '?format=300w' : '') + '" alt="Nice Try"></a>' : '') +
      '<p class="nt-foot-tag">' + TAGLINE + '</p></div>';
    COLS.forEach(function (c) {
      html += '<nav class="nt-foot-col nt-foot-col-' + c[0].toLowerCase() + '" aria-label="' + c[0] + '"><p class="nt-foot-h">' + c[0] + '</p><ul>' +
        c[1].map(function (l) { return '<li><a href="' + l[0] + '">' + l[1].replace(/&/g, '&amp;') + '</a></li>'; }).join('') + '</ul></nav>';
    });
    if (!isHome && news) html += '<div class="nt-foot-signup"><p class="nt-foot-h">Get 10% off your first order</p></div>';
    html += '</div><div class="nt-foot-bottom"><span>© ' + new Date().getFullYear() + ' Nice Try · Chicago, IL</span><span>' + NOTE + '</span></div>';
    wrap.innerHTML = html;
    if (social) wrap.querySelector('.nt-foot-brand').appendChild(social);
    if (!isHome && news) wrap.querySelector('.nt-foot-signup').appendChild(news);
    fe.parentNode.insertBefore(wrap, fe);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
  window.addEventListener('load', build);
})();
