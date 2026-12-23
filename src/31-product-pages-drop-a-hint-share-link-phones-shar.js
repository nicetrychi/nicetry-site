/*
Product pages (Dec 2026): "Drop a hint" share link (phones: share menu, desktop: copy link). Styles are in Custom CSS.
*/
(function () {
  /* "Drop a hint" share link on product pages. Phones: opens the share menu. Desktop: copies the link.
     Nov + Dec it says "Drop a hint", the rest of the year "Send to a friend". Shared links are tagged for GA4 (utm_source=share).
     GA4 events: drop_a_hint_click on every click, share when a link is actually copied or shared. */
  function ready(fn) { if (document.readyState !== 'loading') fn(); else document.addEventListener('DOMContentLoaded', fn); }
  ready(function () {
    var detail = document.querySelector('.product-detail');
    if (!detail || document.body.classList.contains('sqs-edit-mode-active')) return;
    var meta = detail.querySelector('.product-meta');
    if (!meta || meta.querySelector('.nt-share')) return;
    var m = new Date().getMonth();
    var hint = (m === 10 || m === 11) && Date.now() < Date.UTC(2026, 11, 23, 6, 0, 0); // "Send to a friend" from Dec 23 (too late for hints)
    var label = hint ? 'Drop a hint' : 'Send to a friend';
    var touch = !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches && navigator.share);
    var helper = hint
      ? (touch ? 'Send this to whoever’s shopping for you' : 'Copy a link for whoever’s shopping for you')
      : (touch ? 'Share a link to this item' : 'Copy a link to this item');
    var titleEl = meta.querySelector('.product-title');
    var title = titleEl ? titleEl.textContent.trim() : document.title;
    var icon = touch
      ? '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12"/><path d="M7 8l5-5 5 5"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>'
      : '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/></svg>';

    var wrap = document.createElement('div');
    wrap.className = 'nt-share';
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'nt-share-btn';
    btn.innerHTML = '<span class="nt-share-icon">' + icon + '</span><span class="nt-share-copy"><span class="nt-share-text"></span><span class="nt-share-sub"></span></span>';
    btn.querySelector('.nt-share-text').textContent = label;
    var sub = btn.querySelector('.nt-share-sub');
    sub.textContent = helper;
    var status = document.createElement('span');
    status.className = 'nt-share-status';
    status.setAttribute('role', 'status');
    wrap.appendChild(btn);
    wrap.appendChild(status);

    function shareUrl() {
      var u = new URL(location.origin + location.pathname);
      u.searchParams.set('utm_source', 'share');
      u.searchParams.set('utm_medium', 'product_share');
      u.searchParams.set('utm_campaign', hint ? 'drop_a_hint' : 'send_to_a_friend');
      return u.toString();
    }
    function ga(name, params) {
      params.product_name = title;
      params.page_path = location.pathname;
      params.link_text = label;
      if (typeof window.gtag === 'function') window.gtag('event', name, params);
      else { window.dataLayer = window.dataLayer || []; window.dataLayer.push(Object.assign({ event: name }, params)); }
    }
    function flash(text) {
      sub.textContent = text;
      wrap.classList.add('is-done');
      status.textContent = text;
      clearTimeout(flash.t);
      flash.t = setTimeout(function () { sub.textContent = helper; wrap.classList.remove('is-done'); status.textContent = ''; }, 3000);
    }
    function fallback(url) {
      var t = document.createElement('textarea');
      t.value = url; t.setAttribute('readonly', ''); t.style.position = 'absolute'; t.style.left = '-9999px';
      document.body.appendChild(t); t.select();
      try { document.execCommand('copy'); } catch (e) {}
      document.body.removeChild(t);
    }
    function copy(url) {
      var done = function () {
        flash('Link copied! Paste it into a text or email.');
        ga('share', { method: 'copy_link', content_type: 'product', item_id: location.pathname });
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(done, function () { fallback(url); done(); });
      } else { fallback(url); done(); }
    }
    btn.addEventListener('click', function () {
      var url = shareUrl();
      ga('drop_a_hint_click', { method: touch ? 'share_sheet' : 'copy_link' });
      if (touch) {
        navigator.share({ title: title + ' | Nice Try', text: (hint ? 'Hint, hint: ' : 'Look what I found at Nice Try: ') + title, url: url })
          .then(function () { ga('share', { method: 'share_sheet', content_type: 'product', item_id: location.pathname }); })
          .catch(function (err) { if (!err || err.name !== 'AbortError') copy(url); });
      } else {
        copy(url);
      }
    });

    function place() {
      var box = meta.querySelector('.nt-ship-box');
      if (box) { box.parentNode.insertBefore(wrap, box.nextSibling); return true; }
      return false;
    }
    if (!place()) {
      var tries = 0, iv = setInterval(function () {
        if (place() || ++tries > 20) {
          clearInterval(iv);
          if (!wrap.parentNode) {
            var real = Array.prototype.filter.call(meta.querySelectorAll('.product-add-to-cart-button-wrapper'), function (w) { return !w.closest('.product-add-ons'); })[0];
            if (real) real.parentNode.insertBefore(wrap, real.nextSibling);
          }
        }
      }, 250);
    }
  });
})();
