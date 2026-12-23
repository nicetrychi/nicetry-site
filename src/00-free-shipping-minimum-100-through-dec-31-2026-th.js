/*
Free-shipping minimum: $100. (Dec 23, 2026: Kristin decided to keep $100; the planned Jan 1 switch to $125 is cancelled.) To change it, set NT_FS below AND the checkout discount in Squarespace. When NT_FS isn't 100, this also swaps '$100' in the announcement bar and FAQ text.
*/
window.NT_FS = 100;
(function () {
if (window.NT_FS === 100) return;
function swap(root) {
if (!root) return;
var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), n;
while ((n = w.nextNode())) { if (/(over|of) \$100\b/.test(n.data)) n.data = n.data.replace(/(over|of) \$100\b/g, function (m, w) { return w + ' $' + window.NT_FS; }); }
}
function run() {
document.querySelectorAll('.sqs-announcement-bar, .sqs-announcement-bar-dropzone').forEach(swap);
if (/^\/faq/.test(location.pathname)) swap(document.querySelector('main, #page, body'));
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
setTimeout(run, 1500);
})();
