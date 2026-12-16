/*
Free shipping callout, product page
*/
(function () {
  var MESSAGE = 'Enjoy free domestic shipping when you spend $' + (window.NT_FS || 100) + '. (Discount applied automatically at checkout.)';

  function addStyles() {
    if (document.getElementById('shipping-callout-styles')) return;
    var style = document.createElement('style');
    style.id = 'shipping-callout-styles';
    style.textContent = [
      '.shipping-callout {',
      '  margin: 12px 0 24px !important;',
      '  font-size: 0.9em;',
      '  line-height: 1.4;',
      '  opacity: 1;',
      '  font-weight: 500;',
      '}'
    ].join('\n');
    document.head.appendChild(style);
  }

  // Ignore anything inside the add-ons section
  function isMain(el) {
    return !el.closest('.product-add-ons');
  }

  // Climb out of any quantity/button row so the callout sits below the whole thing
  function belowRow(el) {
    var meta = el.closest('.product-meta');
    if (!meta) return el;
    var node = el;
    while (node.parentElement && node.parentElement !== meta) {
      node = node.parentElement;
    }
    return node;
  }

  function addCallout() {
    if (document.querySelector('.shipping-callout')) return true;
    if (location.pathname.indexOf('/shop/p/') === -1) return true; // product pages only

    var title = document.querySelector('.product-title');
    if (!title) return false; // page not ready yet

    var button = Array.from(document.querySelectorAll('.sqs-add-to-cart-button-wrapper')).find(isMain);
    var price = Array.from(document.querySelectorAll('.product-price')).find(isMain);
    var anchor = button ? belowRow(button) : (price || title);

    var el = document.createElement('p');
    el.className = 'shipping-callout';
    el.textContent = MESSAGE;

    anchor.insertAdjacentElement('afterend', el);
    return true;
  }

  function init() {
    addStyles();
    if (addCallout()) return;
    var obs = new MutationObserver(function () {
      if (addCallout()) obs.disconnect();
    });
    obs.observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
