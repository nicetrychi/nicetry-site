/*
Fallback to track Add to Cart conversions on meta
*/
document.addEventListener('click', function (e) {
  var btn = e.target.closest('.sqs-add-to-cart-button');
  if (!btn || typeof fbq !== 'function') return;

  var title = document.querySelector('.product-title');
  var priceEl = document.querySelector('.product-price');
  var price = priceEl ? parseFloat(priceEl.textContent.replace(/[^0-9.]/g, '')) : 0;
  var slug = location.pathname.split('/').filter(Boolean).pop() || '';

  fbq('track', 'AddToCart', {
    content_ids: [slug],
    content_name: title ? title.textContent.trim() : '',
    content_type: 'product',
    value: price || 0,
    currency: 'USD'
  });
});
