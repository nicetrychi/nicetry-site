(function () {
  var MAP = [
    [/breakfast/i, 'breakfast-person', 'The breakfast person'],
    [/game.?night/i, 'game-night-regular', 'The game-night regular'],
    [/home.?cook/i, 'home-cook', 'The home cook'],
    [/\bhost\b/i, 'host', 'The host'],
    [/ringleader|list.?maker/i, 'list-maker', 'The list-maker'],
    [/anti.?beige|life.?of.?the.?party/i, 'life-of-the-party', 'The life of the party'],
    [/eclectic|shelf.?stylist/i, 'shelf-stylist', 'The shelf stylist']
  ];
  function match(s) {
    for (var i = 0; i < MAP.length; i++) if (MAP[i][0].test(s)) return MAP[i];
    return null;
  }

  // Homepage (and anywhere else): point gift-guide links at stable anchors, update labels
  function links() {
    document.querySelectorAll('a[href*="gift-guide#"]').forEach(function (a) {
      if (a.dataset.ntgg) return;
      var href = a.getAttribute('href'), parts = href.split('#');
      var frag = parts.slice(1).join('#');
      try { frag = decodeURIComponent(frag); } catch (e) {}
      var m = match(frag);
      if (!m) return;
      a.dataset.ntgg = '1';
      a.setAttribute('href', parts[0] + '#' + m[1]);
      if (!a.children.length && a.closest('.fe-block-12d37fd3322cabb5bd4b')) a.textContent = m[2];
    });
  }

  function headerOffset() {
    var hd = document.querySelector('#header, header.header');
    if (!hd) return 0;
    var pos = getComputedStyle(hd).position;
    return (pos === 'fixed' || pos === 'sticky') ? hd.getBoundingClientRect().height : 0;
  }
  function goTo(id, smooth) {
    var el = document.getElementById(id);
    if (!el) return false;
    var top = el.getBoundingClientRect().top + window.pageYOffset - headerOffset();
    window.scrollTo({ top: Math.max(0, top), behavior: smooth ? 'smooth' : 'auto' });
    return true;
  }

  // Gift guide page: give each persona section a stable id
  function anchors() {
    if (!/gift-guide/.test(location.pathname)) return;
    document.querySelectorAll('article section[data-section-id]').forEach(function (s) {
      if (s.id) return;
      if (s.getAttribute('data-section-id') === '6af20ec8af79682fd80a58e5') { s.id = 'letter'; return; }
      var h = s.querySelector('h3');
      if (!h || !/^\s*for\s/i.test(h.textContent)) return;
      var m = match(h.textContent);
      if (m) s.id = m[1];
    });
    var id = location.hash.slice(1);
    if (id && /^[\w-]+$/.test(id)) {
      goTo(id, false);
      setTimeout(function () { goTo(id, false); }, 600); // after images settle
    }
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href^="#"]');
      if (!a) return;
      var hid = a.getAttribute('href').slice(1);
      if (hid && document.getElementById(hid)) {
        e.preventDefault();
        history.replaceState(null, '', '#' + hid);
        goTo(hid, true);
      }
    });
  }

  function run() { links(); anchors(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
})();
