/* Homepage: sections that are hidden from shoppers were still downloading photos. Take them out of the page as it loads.
   They stay in the Squarespace editor. Must run after 02 (it moves backup products out of the backup section first).
   6b1d890e = NYE round-up (only while the winter round-up is on), 6b1f4fc7 = Stuff We Love backups. */
(function () {
  if (window.self !== window.top || document.body.classList.contains('sqs-edit-mode-active')) return;
  if (location.pathname !== '/') return;
  var c = document.documentElement.classList, ids = ['6b1f4fc7'];
  if (c.contains('nt-rd') && c.contains('nt-winter')) ids.push('6b1d890e');
  ids.forEach(function (id) { var s = document.querySelector('section[data-section-id^="' + id + '"]'); if (s) s.remove(); });
})();
