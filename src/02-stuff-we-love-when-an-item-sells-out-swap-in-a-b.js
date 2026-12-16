(function () {
if (window.top !== window) return; // never rearrange inside the page editor
var MAIN = '6a2b14db35046d6b4eb7ad61';
var BACK = '6b1f4fc73489bb6c50cdfcbf';
var BACKUPS = ['6a6125ed3c21e430d68fd8b6', '6a3d9054ac41db618c445df6', '6a26ed40dbedb812c323fd0b', '6a69065998f72327f7934830', '6a95e4c2ca363210440db884', '6a398d4a21dbe14148bbaa08'];
function product(block) {
var el = block.querySelector('[data-product]');
if (!el) return null;
try { return JSON.parse(el.getAttribute('data-product')); } catch (e) { return null; }
}
function isOut(p) {
if (!p) return false;
if (p.soldOut) return true;
var v = p.variants || [];
return v.length > 0 && v.every(function (x) { return !x.unlimited && x.qtyInStock <= 0; });
}
function run() {
var main = document.querySelector('section[data-section-id="' + MAIN + '"] .fluid-engine');
var back = document.querySelector('section[data-section-id="' + BACK + '"]');
if (!main || !back || main.getAttribute('data-nt-swapped')) return;
main.setAttribute('data-nt-swapped', '1');
var pool = [];
BACKUPS.forEach(function (id) {
[].forEach.call(back.querySelectorAll('.fe-block'), function (b) {
var p = product(b);
if (p && p.id === id && !isOut(p)) pool.push(b);
});
});
var shown = {};
[].forEach.call(main.querySelectorAll(':scope > .fe-block'), function (b) {
var p = product(b);
if (p) shown[p.id] = true;
});
pool = pool.filter(function (b) { return !shown[product(b).id]; });
[].forEach.call(main.querySelectorAll(':scope > .fe-block'), function (b) {
if (!pool.length) return;
if (getComputedStyle(b).display === 'none') return; // slots hidden on purpose stay hidden
if (!isOut(product(b))) return;
var sub = pool.shift();
sub.style.order = getComputedStyle(b).order;
sub.classList.add('nt-swapped-in');
b.parentNode.insertBefore(sub, b.nextSibling);
b.style.setProperty('display', 'none', 'important');
b.classList.add('nt-swapped-out');
});
}
run();
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
})();
