/*
Announcement bar (Dec 2026): "join our list" scrolls to the signup form on the current page. Styles are in Custom CSS.
*/
(function () {
  /* Announcement bar: "join our list" scrolls to the signup form on the current page (homepage Welcome offer, or the footer form elsewhere) and focuses the email field. */
  function ready(fn) { if (document.readyState !== 'loading') fn(); else document.addEventListener('DOMContentLoaded', fn); }
  function findForm() {
    var forms = Array.prototype.filter.call(document.querySelectorAll('.newsletter-form'), function (f) {
      return f.offsetParent !== null && f.getBoundingClientRect().height > 0;
    });
    var main = forms.filter(function (f) { return !f.closest('footer'); });
    return main[0] || forms[0] || null;
  }
  function go(e) {
    var form = findForm();
    if (!form) { return; }
    if (e) { e.preventDefault(); e.stopPropagation(); }
    var box = form.closest('.newsletter-form-wrapper') || form;
    box.scrollIntoView({ behavior: 'smooth', block: 'center' });
    var email = form.querySelector('input[type="email"], input[name="email"]');
    setTimeout(function () { if (email) email.focus({ preventScroll: true }); }, 700);
    if (typeof window.gtag === 'function') window.gtag('event', 'join_list_click', { page_path: location.pathname });
  }
  ready(function () {
    if (document.body.classList.contains('sqs-edit-mode-active')) return;
    var bar = document.querySelector('.sqs-announcement-bar-text-inner');
    if (bar && !bar.querySelector('.nt-join-link')) {
      var walker = document.createTreeWalker(bar, NodeFilter.SHOW_TEXT, null), node;
      while ((node = walker.nextNode())) {
        var m = node.nodeValue.match(/join our (mailing )?list/i);
        if (!m) continue;
        var after = node.splitText(m.index);
        after.splitText(m[0].length);
        var a = document.createElement('a');
        a.className = 'nt-join-link';
        a.href = '/#nt-join';
        a.textContent = after.nodeValue;
        after.parentNode.replaceChild(a, after);
        a.addEventListener('click', go);
        break;
      }
    }
    if (location.hash === '#nt-join') setTimeout(function () { go(null); history.replaceState(null, '', location.pathname + location.search); }, 600);
  });
})();
