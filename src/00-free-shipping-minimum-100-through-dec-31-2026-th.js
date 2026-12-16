/*
Free-shipping minimum: $100 through Dec 31, 2026, then $125 from Jan 1, 2027 (Chicago time). The checkout discounts are scheduled to match. After Jan 1 this also swaps '$100' to '$125' in the announcement bar and FAQ text.
*/
window.NT_FS = Date.now() >= Date.parse('2027-01-01T06:00:00Z') ? 125 : 100;
(function () {
if (window.NT_FS !== 125) return;
function swap(root) {
if (!root) return;
var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), n;
while ((n = w.nextNode())) { if (/(over|of) \$100\b/.test(n.data)) n.data = n.data.replace(/(over|of) \$100\b/g, function (m, w) { return w + ' $' + '125'; }); }
}
function run() {
document.querySelectorAll('.sqs-announcement-bar, .sqs-announcement-bar-dropzone').forEach(swap);
if (/^\/faq/.test(location.pathname)) swap(document.querySelector('main, #page, body'));
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
setTimeout(run, 1500);
})();
