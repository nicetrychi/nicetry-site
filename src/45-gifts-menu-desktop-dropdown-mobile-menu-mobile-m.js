(function () {
  // Dec 25, 2026: gift guide retired after Christmas. Set to true to bring the Gifts menu and budget chips back next season.
  var SHOW_GIFTS = false;
  var GUIDE = '/2026-holiday-gift-guide';
  var PEOPLE = [
    ['breakfast-person', 'The breakfast person'],
    ['game-night-regular', 'The game-night regular'],
    ['home-cook', 'The home cook'],
    ['host', 'The host'],
    ['list-maker', 'The list-maker'],
    ['life-of-the-party', 'The life of the party'],
    ['shelf-stylist', 'The shelf stylist']
  ];
  var BUDGET = [
    ['/shop?price=under-25', 'Under $25'],
    ['/shop?price=25-50', '$25–$50'],
    ['/shop?price=50-up', '$50 & up']
  ];
  function esc(s) { return s.replace(/&/g, '&amp;'); }
  function peopleLinks() { return PEOPLE.map(function (p) { return '<a href="/shop?tag=for-' + p[0] + '">' + p[1] + '</a>'; }).join(''); }
  function budgetLinks() { return BUDGET.map(function (b) { return '<a href="' + b[0] + '">' + esc(b[1]) + '</a>'; }).join(''); }

  function desktop() {
    var list = document.querySelector('.header-display-desktop .header-nav-list');
    if (!list || list.querySelector('.nt-gifts-nav')) return;
    var item = document.createElement('div');
    item.className = 'header-nav-item nt-gifts-nav';
    item.innerHTML =
      '<a href="' + GUIDE + '" aria-haspopup="true" aria-expanded="false">Gifts<span class="nt-caret" aria-hidden="true">▾</span></a>' +
      '<div class="nt-gifts-panel"><div class="nt-gifts-inner">' +
        '<div class="nt-gp-col"><p class="nt-gp-h">Who’s it for?</p>' + peopleLinks() + '</div>' +
        '<div class="nt-gp-col"><p class="nt-gp-h">By budget</p>' + budgetLinks() +
          '<p class="nt-gp-h">Last-minute</p><a href="/shop/p/nice-try-e-gift-card">Gift cards</a><p class="nt-gp-note">Emailed instantly</p>' +
          '<a class="nt-gp-all" href="' + GUIDE + '">The full gift guide →</a></div>' +
      '</div></div>';
    list.insertBefore(item, list.firstElementChild);
    var top = item.querySelector(':scope > a');
    // Touch: first tap opens the menu, second tap follows the link
    top.addEventListener('click', function (e) {
      if (window.matchMedia('(hover: none)').matches && !item.classList.contains('is-open')) {
        e.preventDefault(); item.classList.add('is-open'); top.setAttribute('aria-expanded', 'true');
      }
    });
    item.addEventListener('mouseenter', function () { top.setAttribute('aria-expanded', 'true'); });
    item.addEventListener('mouseleave', function () { item.classList.remove('is-open'); top.setAttribute('aria-expanded', 'false'); });
    document.addEventListener('click', function (e) { if (!item.contains(e.target)) item.classList.remove('is-open'); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { item.classList.remove('is-open'); } });
  }

  function mobile() {
    var wrap = document.querySelector('.header-menu .header-menu-nav-wrapper');
    if (!wrap || wrap.querySelector('.nt-mm-gifts') || wrap.parentElement.querySelector('.nt-mm-foot')) return;
    if (SHOW_GIFTS) {
    var item = document.createElement('div');
    item.className = 'container header-menu-nav-item nt-mm-gifts';
    item.innerHTML =
      '<button type="button" class="nt-mm-toggle" aria-expanded="false">Gifts<span class="nt-mm-plus" aria-hidden="true">+</span></button>' +
      '<div class="nt-mm-sub">' +
        '<div class="nt-mm-group"><p class="nt-gp-h">Who’s it for?</p>' + peopleLinks() + '</div>' +
        '<div class="nt-mm-group"><p class="nt-gp-h">By budget</p><div class="nt-mm-chips">' + budgetLinks() + '<a href="/shop/p/nice-try-e-gift-card">Gift cards</a></div></div>' +
        '<a class="nt-mm-all" href="' + GUIDE + '">See the full gift guide →</a>' +
      '</div>';
    wrap.insertBefore(item, wrap.firstElementChild);
    var btn = item.querySelector('.nt-mm-toggle');
    btn.addEventListener('click', function () {
      var open = item.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    }
    var content = wrap.parentElement;
    if (content && !content.querySelector('.nt-mm-foot')) {
      var foot = document.createElement('p');
      foot.className = 'nt-mm-foot';
      foot.textContent = 'Free shipping on orders over $' + (window.NT_FS || 100) + '.';
      content.appendChild(foot);
    }
  }

  function budgetChips() {
    // Gift guide header
    var head = document.querySelector('.nt-gg-head');
    if (head && !head.querySelector('.nt-budget-row')) {
      var row = document.createElement('nav');
      row.className = 'nt-budget-row';
      row.setAttribute('aria-label', 'Shop by budget');
      row.innerHTML = '<span class="nt-budget-label">Or by budget:</span>' + budgetLinks() + '<a href="/shop/p/nice-try-e-gift-card">Gift cards</a>';
      var ps = head.querySelector('.nt-gg-ps');
      head.insertBefore(row, ps || null);
    }
    // Homepage "Who are you shopping for?" block
    var hc = document.querySelector('.fe-block-12d37fd3322cabb5bd4b .sqs-html-content');
    if (hc && !hc.querySelector('.nt-hp-budget-h')) {
      var h = hc.querySelector('h3');
      var lastP = hc.querySelector('p:last-of-type');
      if (!h || !lastP) return;
      var nh = h.cloneNode(false);
      nh.classList.add('nt-hp-budget-h');
      nh.textContent = 'Or shop by budget';
      hc.insertBefore(nh, lastP);
      BUDGET.concat([['/shop/p/nice-try-e-gift-card', 'Gift cards']]).forEach(function (b) {
        var p = document.createElement('p');
        p.className = 'nt-hp-budget-p';
        p.style.whiteSpace = 'pre-wrap';
        var a = document.createElement('a');
        a.href = b[0]; a.textContent = b[1];
        p.appendChild(a);
        hc.insertBefore(p, lastP);
      });
      // Phones: the persona row scrolls sideways, so budget gets its own row underneath
      var mob = document.createElement('div');
      mob.className = 'nt-hp-budget-mob';
      mob.innerHTML = '<p class="nt-hp-budget-mob-h">Or shop by budget</p><div class="nt-hp-budget-mob-row">' + BUDGET.concat([['/shop/p/nice-try-e-gift-card', 'Gift cards']]).map(function (b) { return '<a href="' + b[0] + '">' + esc(b[1]) + '</a>'; }).join('') + '</div>';
      hc.parentNode.insertBefore(mob, hc.nextSibling);
    }
  }

  function run() {
    if (document.body.classList.contains('sqs-edit-mode-active')) return;
    if (SHOW_GIFTS) { desktop(); budgetChips(); }
    mobile();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
  if (SHOW_GIFTS) window.addEventListener('load', budgetChips);
})();
