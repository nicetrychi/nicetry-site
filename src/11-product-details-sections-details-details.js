/*
Product details sections: [details] ... [/details]
*/
(function () {
  var OPEN = /^\[details(?:\s*[:=]?\s*([^\]]*))?\]$/i;  // [details] or [details Title]
  var CLOSE = /^\[\/details\]$/i;
  var CLOSE_ANY = /\[\/details\]/i;

  function norm(el) {
    return (el.textContent || '').replace(/[\u00a0\u200b]/g, ' ').replace(/\s+/g, ' ').trim();
  }

  function addStyles() {
    if (document.getElementById('product-details-styles')) return;
    var css = [
      '.product-details-section { margin: 1.5em 0; border-top: 1px solid rgba(128,128,128,0.4); border-bottom: 1px solid rgba(128,128,128,0.4); }',
      '.product-details-section summary { cursor: pointer; padding: 0.75em 0; list-style: none; text-transform: uppercase; display: flex; justify-content: space-between; }',
      '.product-details-section summary::-webkit-details-marker { display: none; }',
      ".product-details-section summary::after { content: '+'; }",
      ".product-details-section[open] summary::after { content: '\\2212'; }",
      '.product-details-body { padding: 0 0 1em; }'
    ].join('\n');
    var style = document.createElement('style');
    style.id = 'product-details-styles';
    style.textContent = css;
    document.head.appendChild(style);
  }

  // Remove any "[/details]" text inside root and tidy what it leaves behind
  function stripMarker(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    var nodes = [], n;
    while ((n = walker.nextNode())) nodes.push(n);

    var touched = [];
    nodes.forEach(function (t) {
      if (CLOSE_ANY.test(t.nodeValue)) {
        t.nodeValue = t.nodeValue.replace(/\s*\[\/details\]\s*/gi, '');
        if (t.parentElement) touched.push(t.parentElement);
      }
    });

    touched.forEach(function (el) {
      var last = el.lastChild;
      while (last && (last.nodeName === 'BR' || (last.nodeType === 3 && !last.nodeValue.trim()))) {
        el.removeChild(last);
        last = el.lastChild;
      }
      if (!el.textContent.replace(/[\s\u00a0\u200b]/g, '') && !el.querySelector('img') && el !== root) {
        el.remove();
      }
    });
  }

  function convert() {
    document.querySelectorAll('.product-description p').forEach(function (opener) {
      if (!opener.isConnected) return;
      var m = norm(opener).match(OPEN);
      if (!m) return;

      var parent = opener.parentElement;
      var content = [];
      var closer = null;
      var node = opener.nextElementSibling;
      while (node) {
        var t = norm(node);
        if (CLOSE.test(t)) { closer = node; break; }
        if (CLOSE_ANY.test(t)) { content.push(node); break; }
        content.push(node);
        node = node.nextElementSibling;
      }

      var details = document.createElement('details');
      details.className = 'product-details-section';

      var summary = document.createElement('summary');
      summary.textContent = m[1] && m[1].trim() ? m[1].trim() : 'Product Details';
      details.appendChild(summary);

      var body = document.createElement('div');
      body.className = 'product-details-body';
      content.forEach(function (n) { body.appendChild(n); });
      stripMarker(body);
      details.appendChild(body);

      parent.insertBefore(details, opener);
      parent.removeChild(opener);
      if (closer) parent.removeChild(closer);
    });
  }

  function init() {
    addStyles();
    convert();
    new MutationObserver(convert).observe(document.body, {
      childList: true,
      subtree: true
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
