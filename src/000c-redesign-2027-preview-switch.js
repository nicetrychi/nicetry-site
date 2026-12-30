/* Nice Try: 2027 redesign switch.
   LAUNCHED = false: only people who opened any page with ?nt_preview=1 see the redesign (remembered on that browser).
   ?nt_preview=0 turns the preview off again. Set LAUNCHED = true to show it to everyone.
   A copy of the check also sits at the top of Header Code Injection so the page doesn't flash the old look. */
(function () {
  var LAUNCHED = true;
  try {
    var q = location.search;
    if (/[?&]nt_preview=1/.test(q)) localStorage.setItem('nt_rd', '1');
    if (/[?&]nt_preview=0/.test(q)) localStorage.removeItem('nt_rd');
    if (LAUNCHED || localStorage.getItem('nt_rd') === '1') document.documentElement.classList.add('nt-rd');
    else document.documentElement.classList.remove('nt-rd');
  } catch (e) { if (LAUNCHED) document.documentElement.classList.add('nt-rd'); }
  // winter round-up replaced the NYE one on Dec 29, 2026 (Kristin moved it up from Jan 1). Set WINTER = false to bring NYE back.
  var WINTER = true;
  try { if (WINTER || /[?&]nt_winter=1/.test(location.search)) document.documentElement.classList.add('nt-winter'); } catch (e) {}
  window.NT_RD_LAUNCHED = LAUNCHED;
})();
