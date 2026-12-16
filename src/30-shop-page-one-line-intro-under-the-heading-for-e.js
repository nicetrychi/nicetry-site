/*
Shop page (Dec 2026): one-line intro under the heading for each category. Edit the text in INTROS below.
*/
(function () {
  /* Short intro under the shop heading, per category. Edit the text here; a page not listed shows no intro. */
  var INTROS = {
    '/shop': 'Every cool thing we’ve got, in one place. Narrow it down by category, price or maker, or just scroll and see what grabs you.',
    '/shop/decor': 'Objects that make your place look like someone interesting lives there.',
    '/shop/decor/candles-room-scents': 'Candles and room scents that nail the vibe.',
    '/shop/decor/decor-1': 'Shelf-worthy objects with personality to spare.',
    '/shop/decor/lighting': 'Lamps and lights that look as good off as they do on.',
    '/shop/decor/bar-table': 'For the host who wants the table to be part of the party.',
    '/shop/decor/blankets-throws': 'Blankets and throws good enough to show off, whether they’re on the couch, the bed or the wall.',
    '/shop/decor/bar-table/linens': 'Napkins, towels and linens that make an everyday table feel like an occasion.',
    '/shop/books': 'Books for the coffee table, the kitchen counter and the person who has everything.',
    '/shop/books/lifestyle': 'For armchair travelers and people who plan the whole trip around where to eat.',
    '/shop/books/art-design': 'Art and design books we have zero chill about.',
    '/shop/books/food-drink': 'Cookbooks and drink books for people who actually cook and pour from them.',
    '/shop/office-organization': 'Notebooks, desk things and stationery that make getting organized feel less like a chore.',
    '/shop/bath-body': 'Little luxuries for the bath, the sink and the self-care shelf.',
    '/shop/games-activities': 'Puzzles, games and things to do with your hands that aren’t scrolling.',
    '/shop/accessories-bags': 'Bags and accessories that get compliments.',
    '/shop/accessories-bags/jewelry-accessories': 'Small things, big compliments.',
    '/shop/accessories-bags/bags': 'Totes and bags you’ll actually carry.',
    '/shop/greeting-cards': 'Cards that say it better than you would have.',
    '/shop/gift-cards': 'Can’t decide? Let them pick. Our gift cards land in their inbox instantly.'
  };
  function start() {
    if (document.body.classList.contains('sqs-edit-mode-active')) return;
    var h = document.querySelector('section[data-section-id="6a678259928ae57491edbd11"] .fe-block-yui_3_17_2_1_1787863511724_1952 h4');
    var text = INTROS[location.pathname.replace(/\/$/, '')];
    if (!h || !text || h.parentNode.querySelector('.nt-cat-intro')) return;
    var p = document.createElement('p');
    p.className = 'nt-cat-intro';
    p.textContent = text;
    h.parentNode.insertBefore(p, h.nextSibling);
  }
  if (document.readyState !== 'loading') start(); else document.addEventListener('DOMContentLoaded', start);
})();
