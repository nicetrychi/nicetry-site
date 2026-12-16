/*
Make it a set
*/
document.addEventListener('DOMContentLoaded', function () {
  function addHeading() {
    var addOns = document.querySelector('.product-add-ons');
    if (!addOns || document.querySelector('.addons-heading')) return;

    var heading = document.createElement('h4');
    heading.className = 'addons-heading';
    heading.textContent = 'Pairs well with:';
    addOns.parentNode.insertBefore(heading, addOns);
  }

  addHeading();

  // In case the add-ons load after the page does
  new MutationObserver(addHeading).observe(document.body, {
    childList: true,
    subtree: true
  });
});
