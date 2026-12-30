/* Nice Try site code. Built from src/ by build.js. Edit src/, not this file. */

/* ==== 000c-redesign-2027-preview-switch.js ==== */
try {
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

} catch (e) { console.error('[Nice Try] 000c-redesign-2027-preview-switch.js', e); }

/* ==== 000-shared-shop-data-one-download-per-page.js ==== */
try {
/* Nice Try (Dec 2026): one download of the full product list per page.
   Several features (restock tags, cart-add analytics, free-shipping gauge, quick add, "More stuff you might love",
   search, About, SEO) each fetch '/shop?format=json' (about 2 MB). This must run first: it answers every request
   for that exact URL from a single shared download, so the page fetches it once instead of 2-4 times.
   It also answers single-product requests ('/shop/p/<slug>?format=json', about 25 KB each; the homepage made 45 of
   them for quick add and hover photos) from that same list, as { item: ... }. A product that isn't in the list
   falls back to the network. Other URLs, and other methods, pass straight through. */
(function () {
  if (!window.fetch || window.__ntShopShare) return;
  window.__ntShopShare = 1;
  var orig = window.fetch, pending = {};
  function key(input) {
    var u = typeof input === 'string' ? input : (input && input.url) || '';
    try { u = new URL(u, location.href); } catch (e) { return null; }
    if (u.origin !== location.origin || u.pathname !== '/shop') return null;
    if (u.searchParams.get('format') !== 'json') return null;
    var o = u.searchParams.get('offset') || '';
    var rest = Array.from(u.searchParams.keys()).filter(function (k) { return k !== 'format' && k !== 'offset'; });
    return rest.length ? null : 'shop|' + o;
  }
  function productSlug(input) {
    var u = typeof input === 'string' ? input : (input && input.url) || '';
    try { u = new URL(u, location.href); } catch (e) { return null; }
    if (u.origin !== location.origin) return null;
    var m = u.pathname.match(/^\/shop\/p\/([^\/]+)\/?$/);
    if (!m || u.searchParams.get('format') !== 'json') return null;
    if (Array.from(u.searchParams.keys()).some(function (k) { return k !== 'format'; })) return null;
    return decodeURIComponent(m[1]);
  }
  var bySlug = null, productAsks = 0;
  function listMap() {
    if (!bySlug) bySlug = window.fetch('/shop?format=json').then(function (r) { return r.ok ? r.json() : {}; }).then(function (j) {
      var map = {};
      (j.items || []).forEach(function (it) { if (it.urlId) map[it.urlId] = it; });
      return map;
    }).catch(function () { bySlug = null; return {}; });
    return bySlug;
  }
  window.fetch = function (input, init) {
    var method = (init && init.method) || (input && input.method) || 'GET';
    var get = String(method).toUpperCase() === 'GET';
    var slug = get ? productSlug(input) : null;
    // Use the list when it's already downloading/downloaded, or once a page has asked for 4+ products
    // (a page needing only 1-3 products is cheaper fetched one by one).
    if (slug && !bySlug && !pending['shop|'] && ++productAsks < 4) slug = null;
    if (slug) {
      var self = this, args = arguments;
      return listMap().then(function (map) {
        var it = map[slug];
        if (!it) return orig.apply(self, args);
        return new Response(JSON.stringify({ item: it }), { status: 200, headers: { 'Content-Type': 'application/json' } });
      });
    }
    var k = get ? key(input) : null;
    if (!k) return orig.apply(this, arguments);
    if (!pending[k]) {
      pending[k] = orig.call(window, input, init).then(function (r) {
        if (!r.ok) { delete pending[k]; return { res: r }; }
        return r.text().then(function (t) { return { text: t, status: r.status, type: r.headers.get('content-type') || 'application/json' }; });
      }).catch(function (e) { delete pending[k]; throw e; });
    }
    return pending[k].then(function (d) {
      if (d.res) return d.res;
      return new Response(d.text, { status: d.status, headers: { 'Content-Type': d.type } });
    });
  };
})();

} catch (e) { console.error('[Nice Try] 000-shared-shop-data-one-download-per-page.js', e); }

/* ==== 000b-january-draft-preview-use-live-homepage-ids.js ==== */
try {
/* Nice Try (Dec 2026): PREVIEW HELPER for the hidden January draft (/home-1-2) only.
   Copying the homepage gave every section and block a new ID, so the homepage styling and scripts
   (which point at the live homepage's IDs) skipped the draft. This gives the copied sections and blocks
   the live IDs as well, so the draft previews with the full current look.
   Skips the new hero and the rebuilt "Small shop" teaser (they have their own styles in 102).
   Delete this file at go-live, after the new sections are on the real homepage. */
(function () {
  if (location.pathname.replace(/\/+$/, '') !== '/home-1-2') return;
  var MAP = [["6b255fe3149d825cfa8382f0","6a2b14db35046d6b4eb7ad61",[["68a4c7a65b618c081517","84abbab0f1e0b36aaf52"],["f241223344115da30ae7","yui_3_17_2_1_1781705030567_14893"],["3d4a738244994f41feb3","31963db3bf0092eb62be"],["c853293e86edea84d49c","4e035cc5cdb3b4eb08a8"],["01cc5a509de57256cd67","15346d03627b7c53c13d"],["c97256ba8917935e0561","yui_3_17_2_1_1788374566482_9758"],["a96bf4a6e89a31bb6e3c","f79be732f58f456a8f01"],["9579422e845a2d36fab0","a301c2d9ac5cbd11df48"],["da9adeee61dfedbb0038","7ece7e484fd754bbec6a"],["430827a994fc9f966689","8cab046b9422efdcccdf"],["d8d0ea37977ff7ef1f91","dee7e471c4f90bf7f963"],["9bd7bb4eb371095f5f28","924a2011b70c9bf8db21"],["3a50727a05b3e4f26f2a","33d792f9521d466edd4b"]]],["6b255fe3149d825cfa8382f4","6b1f4fc73489bb6c50cdfcbf",[["f29f50562a855ecc5500","352dbb64100b414112d6"],["e42e69e367cb85e943a3","4f724f61fa6af70affb4"],["b940f84accc0ed4f02b1","b6c7d46d11bfa9f49d7f"],["4439627ba0c31287d367","6f69c02c318844bc5d86"],["78ce2a762d8178c755d2","5cc17581e837f4001bc1"],["03c34d5fe05ab5bc7658","e1b0724f8bade5ed16d0"],["cd0e95ecebea175f01d6","5331c2822d619a29321a"]]],["6b255fe3149d825cfa8382f8","6a31e8363a1b0f25d1c22687",[["198bc943ba9953222fa2","yui_3_17_2_1_1781720410703_9259"],["f8714ebc7312fd9d4775","042e9e25096a8fd540eb"],["9cf0e26c74938b53b7f3","69bb1b639ef32c256c22"],["1c12d3a484155258bafe","32dfa8f217386d26d6c6"],["ccabd6db10b439b6bb8b","8d5e43ad004c73dd511b"],["06fdbaca99c3285be31e","ba94da823e967e694b3e"],["22eedc2e99be3a16fbc9","8cedb5d6ae835292c879"],["f60a907b3a2544b8cae1","77e2806bb5c9995f4004"],["a96bfe5e60433f0f8c2d","41fc3124b956eaa502d5"],["1588e66f64fc4e58ad53","3ed06ecc668b9e6275f0"]]],["6b255fe3149d825cfa838300","6ab2f2ddb59c901e34f1d1ee",[["fc9fe6aab1b071353d3a","6c4da82e95fb7e0f2b94"],["a1eb6026cde498588796","a4ce06a729f9eac9d6a0"],["267378ded2c2fee17634","9f74c632d7484254d92c"],["424106e9e9aa5a3de886","2b4b5504e07621945e52"],["7a3faa50d2ce9dd8c86a","yui_3_17_2_1_1794273570278_10753"],["d2ac2d84ee86ca159e67","950dd4890a94a392f28c"],["92fead9fd9c142475f27","6b4d894e79dcfa5d52bb"],["351e174c7fa54186880b","c51d103eed38446445e2"],["b9c2618636560791ea21","daae4717d6eda889ffe1"],["e4f4052a40116df2740f","c48e1df1a09feb52193a"],["baf7180946045317ac74","68a6f06d94eabf298d5c"]]],["6b255fe3149d825cfa838304","6b11be41f055aa29821934d2",[["560984a0723eb396800f","yui_3_17_2_1_1796324896647_11784"],["a9690693a4dc480e3162","yui_3_17_2_1_1796324896647_10271"],["e39c4dd26e1877285583","89a401a491693b408b03"],["dd2e2cd7e330abb3b4ec","yui_3_17_2_1_1796324896647_10541"]]],["6b255fe3149d825cfa83830c","6a8cc1e372676961a942a90b",[["838548bff26c0999d01d","yui_3_17_2_1_1787608959946_2868"],["b020554afb1d51e088d9","badb9f2e736d31be2db4"],["cc1b804eb22396662bdc","5c89d711357a05ffb678"]]]];
  document.body.classList.add('homepage');
  MAP.forEach(function (m) {
    var s = document.querySelector('section[data-section-id="' + m[0] + '"]');
    if (!s) return;
    s.setAttribute('data-nt-draft-id', m[0]);
    s.setAttribute('data-section-id', m[1]);
    m[2].forEach(function (p) {
      var b = s.querySelector('.fe-block-' + p[0]);
      if (b) b.classList.add('fe-block-' + p[1]);
    });
  });
})();

} catch (e) { console.error('[Nice Try] 000b-january-draft-preview-use-live-homepage-ids.js', e); }

/* ==== 00-free-shipping-minimum-100-through-dec-31-2026-th.js ==== */
try {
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

} catch (e) { console.error('[Nice Try] 00-free-shipping-minimum-100-through-dec-31-2026-th.js', e); }

/* ==== 02-stuff-we-love-when-an-item-sells-out-swap-in-a-b.js ==== */
try {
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

} catch (e) { console.error('[Nice Try] 02-stuff-we-love-when-an-item-sells-out-swap-in-a-b.js', e); }

/* ==== 03-author-bios-data.js ==== */
try {
window.AUTHORS = {
  				'cha-mccoy': {name: 'Cha McCoy', bio: `Cha McCoy, MBA, is an entrepreneur, educator, and a NAACP-nominated author. As a certified sommelier with the Court of Master Sommeliers, she developed The Communion, a wine dinner series that offers an inviting, accessible approach to gathering and learning about wine. This experience inspired her to open her first brick-and-mortar, The Communion Wine & Spirits, and her debut book, Wine Pairing for the People: The Communion of Wine, Food, and Culture from Africa and Beyond.`},
               'slowdown-studio':   {name: 'Slowdown Studio', country: 'Los Angeles, California, USA', bio: `Slowdown Studio is the brainchild of Australian designer Marc Hendrick. Discovering emerging and established artists from across the globe, collaboration is at the heart of Slowdown Studio. The modern lifestyle brand celebrates individuality and artistry, and the result is a collection of living, breathing works of art that are both functional and beautiful. Slowdown Studio invites you to embrace the slower moments in life. Slow it down.` },
             'bd-barcelona':   {name: 'BD Barcelona', country: 'Barcelona, Spain', bio: `BD is a furniture design company from Barcelona, comprised of architects, publishers, and designers unbound by conventional market rules. Since 1972, it has been fostering progress and generating awareness about the potential of design, expressing the diversity of the world and its values.` },
           'morgan-eckroth':   {name: 'Morgan Eckroth', bio: `Morgan Eckroth (they/she) is an internationally awarded barista and video creator with the handle MorganDrinksCoffee on TikTok, Instagram, and YouTube. They specialize in signature coffee drink recipes and coffee education with an approach that’s grounded in warm hospitality and inventive flavors. They currently live in Portland, Oregon, and have the titles of 2022 US Barista Champion, World Barista Runner-Up, and two-time US Barista Runner-Up.` },
  		'union-made':   {name: 'Union Made', country: 'Ventura, California, USA', bio: `Named after the good ol' union of marriage, Union Made celebrates the creative partnership of a husband-and-wife dream team with a roll-up-your-sleeves work ethic. Their designs are inspired by their travels, infused with blue-collar roots, and driven by a love for the outdoors. Union Made is all about having fun, getting our hands dirty, and bringing that passion to every product they create.` },
          'soda-glass-house':   {name: 'Soda Glass House', country: 'Pawtucket, Rhode Island, USA', bio: `Soda Glass House is a design studio established by Alessia Arregui and Jon Watanabe, located in Pawtucket, RI. Their work, primarily in hand blown glass, refreshes centuries old tools and techniques to bring fresh color, shape and feel to bespoke tableware. Soda has a unique approach to the process of hand blown vessels. This begins with the custom design and build of an innovative and energy efficient electric furnace, exquisite hand forged glassworking tools and custom 3D rendered molds all designed or fabricated in house to bring their multifaceted attentiveness to every step of the design process. The vessel work of Soda’s efforts in 2026 brings classic color ways to modern production friendly techniques like mold blowing and hot-popping for consistency. They comb through archives of Italian modern and late roman forms, textures, colors and bit work. These Italian influences merge with northern European tooling techniques to create a modern and well rounded feel. The work of Soda Glass House provides a unique range of classic, innovative and whimsical designs to brighten any gathering or adorn any space.` },
          'areaware':   {name: 'Areaware', country: 'New York, New York, USA', bio: `Areaware creates objects and gifts for home, work, and play in collaboration with independent designers. Our small team is dedicated to creating functional and uplifting objects, designed with integrity. Above all else, our designers are at the heart of what we do.` },
        'vaughn-vreeland':   {name: 'Vaughn Vreeland & NYT Cooking', bio: `Vaughn Vreeland is a writer, recipe developer, video series host, and producer for NYT Cooking, as well as the co-creator of Cookie Week. He is the delightfully charming voice behind Cookies, the New York Times cookbook published by Ten Speed Press in 2025. A voracious baker and home cook hailing from North Carolina, Vaughn can be seen making his latest creations on the NYT Cooking YouTube channel, Instagram, and TikTok.` },
          'jim-meehan':   {name: 'Jim Meehan', bio: `Jim Meehan is a renowned bartender and author of The PDT Cocktail Book. He worked at some of New York City’s most revered restaurants and bars, including Gramercy Tavern and Pegu Club, before opening the James Beard Award–winning bar PDT in 2007. In addition to writing for Tasting Table, Lucky Peach, and Sommelier Journal, Meehan served as an editor for Food & Wine magazine’s annual cocktail book and Mr. Boston Official Bartender’s Guide. He and his family reside in Portland, Oregon, where he runs the consulting firm Mixography, Inc.` },
      'holmbacknordentoft':   {name: 'HolmbäckNordentoft', country: 'Denmark', bio: `HolmbäckNordentoft is a Danish design duo, consisting in Sebastian Holmbäck (b. 1971) and Ulrik Nordentoft (b. 1974). The two designers met at the Danish Design School, while they were doing their apprenticeship. Ten years after graduating, they founded the HolmbäckNordentoft Studio. Their main principle and the basis of their work is the esthetic.

HolmbäckNordentoft works within the classic understanding of design; giving shape and identity to products, based on the understanding of the customers needs and by challenging the manufacturer to understand and hopefully push its limits. The studio works in various design areas, interior, furniture, light industry and product design as major focus.

For Sebastian Holmbäck and Ulrik Nordentoft the design process can be compared to the making of a diamond: the finer the detail, the better the product - all of which requires knowledge, understanding, focus and the will to improve our surroundings. The Pure Black knife series designed by HolmbäckNordentoft for Stelton was awarded the Formland Design Award Spring 2011 and the Accent on Design Award at the New York International Gift Fair 2011.` },
    'anastasia-miari':   {name: 'Anastasia Miari', bio: `Anastasia Miari is a writer based between Athens and London. She loves playing with words. When she's not doing that, she's cooking for friends or out in the world, getting to know new people and places.

For her decade-long project Matriarch Eats, Anastasia has travelled the Mediterranean to cook with and interview grandmothers. The result is her new book, MEDITERRANEA: Life-perfected Recipes from Grandmothers of the Mediterranean.

Her other books are γιαγια : Regional recipes and stories from Greece's grandmothers, published by Hardie Grant in 2023 and shortlisted for Best Cookbook in the Fortnum & Mason Awards 2024, and Grand Dishes: time perfected recipes and stories from grandmothers of the world, published in 2021.

Her writing on food and travel has appeared in Konfekt, Monocle, The Telegraph, The Independent, The Guardian, The Sunday Times and The New York Times.` },
      'editions-sulo':   {name: 'Editions Sulo', country: 'France', bio: `In 2020, Sulo was born from a desire to confront a traditional game, the puzzle, with contemporary and vibrant iconography. Sulo offers enthusiasts and the curious a range of puzzles with varied aesthetics and showcases the creations of emerging and renowned artists from around the world. Each collaboration results in an exclusive work, produced in a limited edition, with manufacturing that ensures the sustainable management of our forests.` },
    'botanica':   {name: 'Botanica', country: 'Vero Beach, Florida, USA', bio: `Botanica is a boutique manufacturer of candles, incense, perfume, & coordinating home products. By utilizing the highest quality of ingredients & materials, they aim to produce luxurious products customers feel good using themselves, as well as purchasing for friends and family. In addition to ethical production practices, Botanica simultaneously contributes a portion of profits to charities across the globe. In these efforts, they hope to work together toward the goal of ecological, societal, and environmental sustainability.` },
  'georgia-freedman':   {name: 'Georgia Freedman', bio: `Georgia Freedman is a freelance journalist, editor, and cookbook author based in Oakland. Her writing has appeared in the Wall Street Journal, Food & Wine, Saveur, Martha Stewart Living, and other food and travel publications including Saveur magazine, where she was previously the managing editor. She is the author of Cooking South of the Clouds—Recipes and Stories from China’s Yunnan Province (Kyle Books, 2018), and the co-author of The Ranch Table (William Morrow, 2023) and There’s Always Room for Chocolate: Recipes from Brooklyn's The Chocolate Room (Rizzoli, 2016).` },
  'normy':   {name: 'Normy', country: 'Cambridge, Ontario, Canada', bio: `Normy is a home textiles brand founded on four decades of family craft. Taking inspiration from the work of our grandfather Norman — honoring his quietly confident design sensibility, his playful spirit, and his effortless ability to make everyday comfort an art.` },
    'melanie-masarin':   {name: 'Mélanie Masarin', bio: `Mélanie Masarin is a culinary enthusiast and entrepreneur best known as the founder of Ghia, a nonalcoholic aperitif brand praised by the New York Times, Vogue, and many more, with products in over 3,500 retailers and restaurants. Now she is channeling her expertise and upbringing in the South of France into an inviting cookbook, bringing the vibrant, sun-soaked cuisine of the region to a U.S. audience. Her recipes focus on simplicity and bold flavors, making Mediterranean dishes accessible to American home cooks. Mélanie’s background in brand storytelling and hospitality enriches her approach, blending her passion for food with a commitment to joyful and somewhat nonchalant communal dining. She splits her time between New York City and Paris.` },
  'david-shrigley':   {name: 'David Shrigley', bio: `David Shrigley is a celebrated British artist. His distinctive drawing style combines handwritten humorous text with childlike imagery of animals, people, and everyday still lives. In addition to his drawing practice, Shrigley also creates large-scale installations and sculptures that are derived from these works, as well as books, videos, photography, and other media. His work is featured in museum collections around the world.` },
   'rick-rubin':   {name: 'Rick Rubin', bio: `Rick Rubin is a nine-time GRAMMY-winning producer, named one of the 100 most influential people in the world by Time and the most successful producer in any genre by Rolling Stone. He has collaborated with artists from Tom Petty to Adele, Johnny Cash to the Red Hot Chili Peppers, Beastie Boys to Slayer, Kanye West to the Strokes, and System of a Down to Jay-Z.` },
  'maori-murota':   {name: 'Maori Murota', bio: `Maori Murota was born and grew up in Tokyo. She left Japan when she was seventeen to live in New York, and she also spent time in Indonesia. In 2003 she settled in Paris, where she worked as a stylist before exchanging the world of fashion for food in 2009. Completely self-taught, Maori became chef at Parisian restaurants Düo and Bento at La Conserverie. Now an event caterer and private chef, she also gives classes in authentic Japanese home cooking.` },
              'sam-sifton':   {name: 'Sam Sifton', bio: `Sam Sifton is an assistant managing editor at The New York Times. He is responsible for culture and lifestyle coverage.

A native of Brooklyn, N.Y., Sam started his career in journalism at the weekly New York Press, writing about media, food and the hidden corners of downtown Manhattan, before rising to the position of managing editor. He later became a senior writer and editor at Talk magazine before joining The Times in 2002.

He has served The Times as food editor, Culture editor and National editor, overseeing a wide range of subjects, from restaurants to statehouses, Broadway and Hollywood premieres, repatriated cultural treasures and a number of natural disasters. He was The Times’s restaurant critic for more than two years and a columnist for The New York Times Magazine for more than 10. In 2013, Sam led coverage of the Boston Marathon bombing. A year later, he helped launch New York Times Cooking as its founding editor, and served as its head until 2020, when he joined the masthead.

Sam attended Harvard College, where he studied British history and literature while working as a restaurant cook and occasional supporting player at the American Repertory Theater.

He has written three cookbooks: “Thanksgiving: How to Cook It Well”; “See You on Sunday: A Cookbook for Family and Friends”; and “New York Times Cooking No-Recipe Recipes.” He lives, still, in Brooklyn.` },
              'alison-roman':   {name: 'Alison Roman', bio: `Alison Roman is a New York-based cook, writer, and author of Something from Nothing as well as the New York Times best-selling cookbooks Sweet Enough, Nothing Fancy and Dining In. She writes a wildly popular recipe and recommendation newsletter called “A Newsletter,” is the creator of the Home Movies cooking series on YouTube, and host of Solicited Advice, a podcast where she does what she loves most: gives advice. In 2023, she opened First Bloom, a small grocery store in the Western Catskills full of local produce, near and far pantry staples and the best granola you’ve ever had. You can find all her recipes, videos, recommendations and more, at alisoneroman.com.` },
            'holcomb':   {name: 'Holcomb', country: 'Seattle, Washington, USA', bio: `Holcomb is a design studio creating tools & objects for a well lived home.

Holcomb Studio was founded by father-daughter duo David and Ariel Holcomb in 2021. Our in-house design team, located in Seattle, develops innovative solutions that seamlessly blend modernity with natural, timeless materials, ensuring exceptional durability and a lifetime of use for each piece.

We reimagine how everyday objects fit into our daily lives and focus on intentionality in function and form. With this in mind, we create products that are not just beautiful to look at but also beautiful to use.` },
          'jonathan-adler':   {name: 'Jonathan Adler', country: 'New York, New York, USA', bio: `Potter, designer and author Jonathan Adler launched his namesake brand after leaving his day job to pursue his first love: pottery. In 1993, Barneys bought his collection of pots, and five years later, he opened his first store in Soho.

Today, we are a design company with retail locations worldwide, a thriving e-commerce site, a full slate of residential and commercial projects, and a global wholesale business. We strive to create luxe and livable interiors that are seriously designed, but don’t take themselves too seriously.` },
        'casa-clara':   {name: 'Casa Clara', country: 'Oceanside, California, USA', bio: `Casa Clara was founded in 2017 and is owned and operated by two friends who have worked together for years in the fashion industry. Casa Clara's vision is to create a brand filled with iconic gold staples and specialty handmade pieces from around the world.` },
      'brass-monkey':   {name: 'Brass Monkey Goods', country: 'Kansas City, Missouri, USA', bio: `We like to say that we’re the line between roadside souvenirs and fine china. Well designed products that just happen to have a sense of humor.

First, a little history. Co-creators Mike Sayre and Melanie Bridges first worked together developing Easy, Tiger; building it into the highly successful and instantly recognizable brand that it was.

Then there’s that whole little ‘it was’ detail. Don‘t worry, they’re not dead. They’ve just happily joined forces with Galison to create Brass Monkey, a new brand filled with their signature wit and vintage charm. Also, sorry about talking about ourselves in third person. It’s weird.` },
    'summer-solace':   {name: 'Summer Solace', country: 'Oakland, California, USA', bio: `Founded in 2014, Summer Solace Tallow is a regenerative skincare line centered on whole-animal nourishment and intentional formulation. Each product is made with suet tallow from regeneratively raised Northern California cattle, slowly dry-rendered by hand to preserve its natural vitamins and integrity.

Our formulas are blended with Séka Hills extra virgin olive oil, estate-grown by Indigenous land stewards, and infused with thoughtfully selected botanicals, essential oils, and absolutes sourced regionally whenever possible. We use minimal ingredients and avoid unnecessary processing to support healthy skin and barrier function.` },
  'hindbag':   { country: 'Paris, France', bio: `Hindbag is a French, ethical and responsible brand of 100% organic cotton bags and accessories, certified GOTS. We offer timeless and trendy fashion, from a 'slow' and solidarity production, designed to be worn and re-worn for a long time. 

Our products are manufactured by our partner Indian NGO, which works for the emancipation of women from a disadvantaged neighborhood in Delhi.` },
  'studio-cravo': { country: 'Cologne, Germany', bio: `Nordic clarity meets Portuguese warmth — all our products are the result of this union. 
Studio Cravo is a label for kitchen and table textiles. We offer durable products made from natural materials, with distinctive embroidery and timeless Scandinavian design. Studio Cravo tells a family story in which traditional Scandinavian craftsmanship meets modern, sustainable production in Portugal. We stand for the moments when people come together, share stories and create memories.` },
  'cloth-and-paper': { name: 'Cloth & Paper', country: 'Richmond, Virginia, USA', bio: 
 `Founded in 2015 by Ashley Reynolds, Cloth & Paper has become synonymous with minimal elegance and functional design. Despite having no prior background in graphic design, Ashley’s passion and determination led her to create her own stationery that perfectly embodied her signature simplistic flair and luxurious aesthetic.

As a woman-owned, Black-owned business, we have grown from one entrepreneur with a vision to now an entire team of diverse paper-lovers. Our brand empowers all individuals to chart their own path, nurture their passions, and catalyze personal growth. When choosing Cloth & Paper, you’re not just purchasing stationery; you’re investing in a lifestyle.` },
  'break-the-mould-magasin': { country: 'Barcelona, Spain', bio: 
 `Break The Mould Magasin is a destination for one-of-a-kind interior décor, creating small batch artisanal objects for the home, aimed at lovers of bright and bold interiors. Our unique objects feature quirky designs and rich colours, and are consciously hand made by local artisans.` },
  'one-and-only-paper': { name: 'One & Only Paper', country: 'Raleigh, North Carolina, USA', bio: 
 `Founded by artist Alison Hazinski, One and Only Paper's design-forward lifestyle products are meant to elevate everyday moments. All of our products are illustrated and designed by Alison, and we work with carefully selected production partners to bring the highest quality items possible to market.` },
  'maegen': { name: 'MÆGEN', country: 'United Kingdom', bio: 
 `MÆGEN, pronounced may-en, is an affordable luxury homeware where we help your home tell a story of individuality and flair.

At MÆGEN, we’ve embarked on a transformative journey — from being a candle company to blossoming into a comprehensive homeware brand. With an unwavering focus on beauty, functionality, gifting, and sustainability, MÆGEN has curated a collection that captures the essence of refined living. Each product is meticulously designed, and every candle and diffuser is hand-poured in the UK using 100% sustainable soy wax and carefully selected fragrances.

As trends evolve, MÆGEN continually expands its collections to embrace the latest inspirations — creating products that enhance lives and shape spaces embodying both style and sustainability.

MÆGEN is an Old English word meaning spiritual strength or power, reflecting the belief that the energy we bring to the world shapes our essence.` },
  '54-celsius': { name: '54 Celsius', country: 'Great Barrington, Massachusetts, USA', bio: 
 `54Celsius is a candle and décor company based on good design and a little bit of mischief. Our goal is to spark a spontaneous reaction – be it a laugh, a thoughtful smile, or occasionally even a bit of discomfort. Why? Reactions are emotions. Emotions cement memories. And memories stick around long after the candle goes out.` },
  'nose-dive': { name: 'Nose Dive', country: 'Minneapolis, Minnesota, USA', bio: 
 `Nose Dive was created with the belief that scent is more than fragrance—it’s memory, mood, and ritual wrapped into one. Each candle is designed to capture a fleeting moment and make it last a little longer: the ease of slipping into a baggy sweatshirt, the glow of a late checkout morning, the warmth of a nightcap shared with friends. By pairing thoughtful design with complex, layered fragrance notes, we craft pieces that don’t just sit in your space—they set the tone for it.

Our approach is rooted in storytelling. We don’t chase trends or seasonal gimmicks—we create olfactive worlds that feel oddly familiar yet refreshingly new. Every vessel, every name, and every burn is about sparking connection: between you and your home, between scent and memory, between ritual and joy. Nose Dive isn’t just about lighting a candle; it’s about leaning into the moments that make life textured, playful, and deeply human.` },
  'pretti-cool': { name: 'Pretti.Cool', country: 'Houston, Texas, USA', bio: 
 `Pretti.Cool was founded by a group of creatives who wanted an excuse to collaborate on well made, fun & beautifully designed products for the home.

All of our products are made to order in Houston, Texas.` },
  'three-plumes': { name: 'Three Plumes', country: 'Oakland, California, USA', bio: 
 `Three Plumes is a ceramics studio in Oakland, California specializing in heirloom quality housewares. We are dedicated to the exploration of color, texture, and form, using ceramic materials to create beautiful and functional wares for your home.

Stephanie Intelisano is the ceramic artist and designer behind Three Plumes. She graduated from Pratt Institute in Brooklyn with a BFA in industrial design in 2007. Three Plumes was born in 2023 from a love of mid-century design, in an effort to make useful and aesthetically appealing housewares that will stand the test of time.` },
  'back-of-beyond-press': { name: 'Back of Beyond Press', country: 'Minneapolis, Minnesota, USA', bio: 
 `Back of Beyond Press is a small Risograph print shop based in Minneapolis, MN. Started in 2021 by owner Sarah Wolf as a means to provide community print resources to the public during peak isolation during the pandemic, the press has morphed and evolved to its present form. Today the press focuses on printing unique, one-of-a-kind Risograph prints in small batches that approach design and print with curiosity and care in every project.` },
  'art-of-play': { name: 'Art of Play', country: 'Brooklyn, New York, USA', bio: 
 `Founded in 2013 by twin brothers Dan and Dave Buck after becoming wildly successful producers of designer playing cards. Their interest in cards began at an early age when they practiced card tricks, and pioneered the art of cardistry.

Today, Art of Play is a well-known and respected name in the game industry for its highly collectible and limited-edition playing cards. Our playing cards are suitable for all games requiring a standard deck. Printed with vegetable-based inks on premium FCS-certified paper in the United States.` },
  'upton': { name: 'Upton', country: 'Vista, California, USA', bio: 
 `Upton is a Southern California based design studio that creates artwork and goods for the home. Established by husband and wife Michael and Mariel Upton, Upton is founded on the belief that everyone should be able to live with beauty every day. Producing work that encompasses the intersection of art, design, and life at home, Upton’s pieces are approachable and accessible without sacrificing on quality.` },
  'dahlia-press': { name: 'Dahlia Press', country: 'Seattle, Washington, USA', bio: 
 `Dahlia Press is a woman-owned boutique design and letterpress studio that has been crafting exquisite custom invitations and announcements since 2008. In the summer of 2014, driven by a passion to expand their offerings, Dahlia Press embarked on a journey to create a line of greeting cards and social stationery. By seamlessly blending traditional letterpress printing techniques with fresh, modern designs, Dahlia Press has cultivated a distinctive style that is sure to captivate, delight, and inspire you to make every day special. ` },
  'choice-blooms': { name: 'Choice Blooms', country: 'West Hills, California, USA', bio: 
 `Choice Blooms® was founded by Eva Ozon, a visionary with a diverse background that has shaped her journey. Born in Poland, Eva grew up in the vibrant city of Chicago, Illinois before making her home in sunny California. With over 18 years of experience as a creative in the fashion industry, Eva specializes in branding, concept development, and design. Her expertise extends to creating high-performing products, defining brand art direction, overseeing product development, and establishing a digital marketing presence.

Choice Blooms® began its journey in 2008 as a rolling paper company, but Eva's passion for hemp and plant-based products led her to pivot towards scents and products that people cherish. Her unwavering belief in the significance of plant-based materials continues to drive the brand, ensuring that every Choice Blooms® product delivers both quality and elegance.` },
  'dusk': { name: 'Dusk', country: 'Ventura, California, USA', bio: `Tara Schnell is a Ventura, CA business owner, mother, candle maker, and crystal collector. She started making and pouring candles in 2010 in her kitchen and then grew the business from there. Dusk has a brick and mortar shop in downtown Ventura where you can customize candle scents, refill empty candle vessels, and shop our crystal showroom. The brand Dusk has grown into a lifestyle company where we focus on bringing crystal feng shui and the warmth of candles into your home decor naturally and thoughtfully. Each piece is designed and sourced with intention.` },
  'gry-mattr-by-joe-mimran': { name: 'GryMattr', country: 'Toronto, Ontario, Canada', bio: `GRYMATTR is a lifestyle brand of office and home accessories to inspire productivity and creativity created by Joe Mimran. At GRYMATTR we believe that our mindset directly impacts how we experience the present moment: what we do, what we create, how we relate to others, how we spend our time, where we want to go, and how we get there. Our thoughtful collection hopes to inspire you to see the world through a different lens, providing tools to help take your ideas from thoughts to reality in an inspired and creative way.` },
  'guten-co': { name: 'Guten Co.', country: 'San Antonio, Texas, USA', bio: `Founded in 2014 by ceramic artist Sarah Sauer, Guten Co. (meaning “Good Company” in German) is a San Antonio-based studio dedicated to producing functional and sculptural ceramics that merge classic craftsmanship with contemporary, design-forward aesthetics. Production in the studio spans tableware, lighting and fine art sculptures, all handcrafted with a signature precision, warmth and restraint. Over the past decade, the studio has become known for its distinctive forms in a curated color palette with every piece shaped, glazed, and finished by hand in the downtown San Antonio studio. Using a combination of wheel throwing, hand building and casting, each piece is thoughtfully constructed to be lived with and last until it reaches heirloom status.` },
  'hoptimist': { name: 'Hoptimist', country: 'New York, New York, USA', bio: `A Hoptimist is the epitome of smiles, optimism and high spirits. The Hoptimist was designed by Gustav Ehrenreich in the late 1960's as a way to spread joy and smiles which continues to be the mission of the Hoptimist series - to spread joy and smiles! Choose from a variety of colors, sizes and characters. Welcome to the joyful world of the Hoptimist!` },
    'faribault-mill': { name: 'Faribault Mill', country: 'Faribault, Minnesota, USA', bio: `Faribault Mill has been making wool and cotton goods in Faribault, Minnesota since 1865 — one of the last fully integrated mills in the country, meaning every step from raw fiber to finished product happens under one roof. Their mill, built in 1892, still runs century-old machines alongside modern equipment, operated by fifth-generation craftspeople who know exactly what they're doing.

They make blankets, throws, scarves, and accessories from responsibly sourced natural fibers — wool that regulates temperature, resists odors and moisture, and gets better with age. Everything they make is 100% made in the USA, built to last, and designed to be handed down.` },
  'tortuga-forma': { name: 'Tortuga Forma', country: 'Brooklyn, New York, USA', bio: `Tortuga Forma is a Brooklyn design brand rethinking what makes an object beloved: the one you reach for without thinking, the one you build memories with. They make the collectibles of tomorrow that are already earning a place in the home today, and every piece comes with a story. For Tortuga Forma, a future collectible starts with how it's made, so they partner with artisan workshops, multigeneration family businesses and larger factories around the world, each a master of its craft. In tableware especially, their designs pair cultural heritage with modern function, shaped around real dining rituals and sustainable craftsmanship.` },
};

} catch (e) { console.error('[Nice Try] 03-author-bios-data.js', e); }

/* ==== 04-make-it-a-set.js ==== */
try {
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

} catch (e) { console.error('[Nice Try] 04-make-it-a-set.js', e); }

/* ==== 05-author-line-shop-grid.js ==== */
try {
/*
Author line, shop grid
*/
(function () {
  var prefix = 'tag-author-';

  function addStyles() {
    if (document.getElementById('product-list-author-styles')) return;
    var style = document.createElement('style');
    style.id = 'product-list-author-styles';
    style.textContent = '.product-list-author { margin: 0 0 0.25em; text-transform: uppercase; }';
    document.head.appendChild(style);
  }

  function addListAuthors() {
    document.querySelectorAll('.product-list-item-title').forEach(function (title) {
      var prev = title.previousElementSibling;
      if (prev && prev.classList.contains('product-list-author')) return; // already added

      var holder = title.closest('[class*="' + prefix + '"]');
      if (!holder) return; // no author tag on this product

      var cls = Array.from(holder.classList).find(function (c) {
        return c.indexOf(prefix) === 0;
      });
      if (!cls) return;

      var slug = cls.slice(prefix.length);
      var info = (window.AUTHORS || {})[slug];
      var name = (info && info.name) || slug.split('-').map(function (w) {
        return w.charAt(0).toUpperCase() + w.slice(1);
      }).join(' ');

      var el = document.createElement('p');
      el.className = 'product-list-author';
      el.textContent = name;
      title.insertAdjacentElement('beforebegin', el);
    });
  }

  addStyles();
  addListAuthors();
  new MutationObserver(addListAuthors).observe(document.body, {
    childList: true,
    subtree: true
  });
})();

} catch (e) { console.error('[Nice Try] 05-author-line-shop-grid.js', e); }

/* ==== 06-author-bio-product-page-placement-adapts-to-mobi.js ==== */
try {
/*
AUTHOR BIO, product page (placement adapts to mobile / desktop)
*/
(function () {
  var prefix = 'tag-author-';

  // Styles live here so they always travel with the script
  function addStyles() {
    if (document.getElementById('author-bio-styles')) return;
    var css = [
      '.author-bio { margin: 1.5em 0; border-top: 1px solid rgba(128,128,128,0.4); border-bottom: 1px solid rgba(128,128,128,0.4); }',
      '.author-bio summary { cursor: pointer; padding: 0.75em 0; list-style: none; text-transform: uppercase; display: flex; justify-content: space-between; }',
      '.author-bio summary::-webkit-details-marker { display: none; }',
      ".author-bio summary::after { content: '+'; }",
      ".author-bio[open] summary::after { content: '\\2212'; }",
      '.author-bio-text { padding: 0 0 1em; white-space: pre-line; }',
      '.author-bio-origin { margin: 0 0 0.5em; opacity: 0.8; font-style: italic; }'
    ].join('\n');
    var style = document.createElement('style');
    style.id = 'author-bio-styles';
    style.textContent = css;
    document.head.appendChild(style);
  }

  function isVisible(el) {
    return !!(el && el.offsetParent !== null);
  }

  // Puts the bio in the right spot for the current screen size.
  // Returns false if the page isn't ready yet (unless force is true).
  function place(details, title, force) {
    var mobileDesc = document.querySelector('.product-description.hidden-up-md');
    var deskDesc = document.querySelector('.product-description:not(.hidden-up-md)');
    if (isVisible(mobileDesc)) {
      // Mobile: just below the description, so it stays in the product
      // section and reviews sit right above "More stuff you might love".
      // (If there are add-ons, block 14 keeps it right above them.)
      if (details.previousElementSibling !== mobileDesc) {
        mobileDesc.insertAdjacentElement('afterend', details);
      }
      return true;
    }

    // Desktop: just below the description
    var desc = deskDesc || mobileDesc;
    if (desc) {
      desc.insertAdjacentElement('afterend', details);
      return true;
    }
    if (!force) return false;
    title.insertAdjacentElement('afterend', details);
    return true;
  }

  function addBio(force) {
    if (document.querySelector('.author-bio')) return true;

    var title = document.querySelector('.product-title');
    if (!title) return false; // page not ready yet

    var holder = title.closest('[class*="' + prefix + '"]');
    if (!holder) return true; // no author tag on this product

    var cls = Array.from(holder.classList).find(function (c) {
      return c.indexOf(prefix) === 0;
    });
    if (!cls) return true;

    var slug = cls.slice(prefix.length);
    var info = (window.AUTHORS || {})[slug];
    if (!info) return true; // no entry for this author

    var name = info.name || slug.split('-').map(function (w) {
      return w.charAt(0).toUpperCase() + w.slice(1);
    }).join(' ');

    var details = document.createElement('details');
    details.className = 'author-bio';

    var summary = document.createElement('summary');
    summary.textContent = 'About ' + name;
    details.appendChild(summary);

    var body = document.createElement('div');
    body.className = 'author-bio-text';

    if (info.country) {
      var origin = document.createElement('p');
      origin.className = 'author-bio-origin';
      origin.textContent = info.country;
      body.appendChild(origin);
    }

    if (info.bio) {
      var bio = document.createElement('div');
      bio.textContent = info.bio;
      body.appendChild(bio);
    }

    details.appendChild(body);

    if (!place(details, title, force)) return false;

    // Re-place if the screen size changes (rotating a phone, resizing a window)
    var timer;
    window.addEventListener('resize', function () {
      clearTimeout(timer);
      timer = setTimeout(function () {
        place(details, title, true);
      }, 200);
    });
    return true;
  }

  function init() {
    addStyles();
    if (addBio(false)) return;

    var obs = new MutationObserver(function () {
      if (addBio(false)) obs.disconnect();
    });
    obs.observe(document.body, { childList: true, subtree: true });

    setTimeout(function () {
      obs.disconnect();
      addBio(true);
    }, 3000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

} catch (e) { console.error('[Nice Try] 06-author-bio-product-page-placement-adapts-to-mobi.js', e); }

/* ==== 07-author-line-search-link-product-page.js ==== */
try {
/*
Author line + search link, product page
*/
(function () {
  var prefix = 'tag-author-';
  var collectionId = '67b10a5d000b0715d9193af4'; // set to '' to search the whole site

  function addStyles() {
    if (document.getElementById('product-author-styles')) return;
    var style = document.createElement('style');
    style.id = 'product-author-styles';
    style.textContent = [
      '.product-author { margin: 0 0 0.5em; text-transform: uppercase; }',
      '.product-author a { color: inherit; text-decoration: none; }',
      '.product-author a:hover { text-decoration: underline; }'
    ].join('\n');
    document.head.appendChild(style);
  }

  function addAuthor() {
    if (document.querySelector('.product-author')) return true;

    var title = document.querySelector('.product-title');
    if (!title) return false; // page not ready yet

    var holder = title.closest('[class*="' + prefix + '"]');
    if (!holder) return true; // no author tag on this product

    var cls = Array.from(holder.classList).find(function (c) {
      return c.indexOf(prefix) === 0;
    });
    if (!cls) return true;

    var slug = cls.slice(prefix.length);
    var derived = slug.split('-').map(function (w) {
      return w.charAt(0).toUpperCase() + w.slice(1);
    }).join(' ');

    var info = (window.AUTHORS || {})[slug];
    var name = (info && info.name) || derived;

    var url = '/shop?maker=' + encodeURIComponent(slug); // same maker page the About page links to

    var link = document.createElement('a');
    link.href = url;
    link.textContent = name;

    var el = document.createElement('p');
    el.className = 'product-author';
    el.appendChild(link);
    title.insertAdjacentElement('beforebegin', el);
    return true;
  }

  function init() {
    addStyles();
    if (addAuthor()) return;
    var obs = new MutationObserver(function () {
      if (addAuthor()) obs.disconnect();
    });
    obs.observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

} catch (e) { console.error('[Nice Try] 07-author-line-search-link-product-page.js', e); }

/* ==== 08-author-bio-on-search-results-page.js ==== */
try {
/*
Author bio on search results page
*/
(function () {
  if (location.pathname.indexOf('/search') !== 0) return;

  function slugify(s) {
    return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  }

  function findAuthor() {
    var q = new URLSearchParams(location.search).get('q');
    if (!q) return null;
    var key = slugify(q);
    var authors = window.AUTHORS || {};
    if (authors[key]) return { slug: key, info: authors[key] };
    for (var slug in authors) {
      if (authors[slug].name && slugify(authors[slug].name) === key) {
        return { slug: slug, info: authors[slug] };
      }
    }
    return null;
  }

  function addStyles() {
    if (document.getElementById('author-search-styles')) return;
    var style = document.createElement('style');
    style.id = 'author-search-styles';
    style.textContent = [
      '.author-search-bio { margin: 1.5em 0; padding: 1em 0; border-top: 1px solid rgba(128,128,128,0.4); border-bottom: 1px solid rgba(128,128,128,0.4); }',
      '.author-search-bio h2 { margin: 0 0 0.25em; text-transform: uppercase; }',
      '.author-search-origin { margin: 0 0 0.75em; opacity: 0.8; font-style: italic; }',
      '.author-search-text { white-space: pre-line; }'
    ].join('\n');
    document.head.appendChild(style);
  }

  function addBio(force) {
    if (document.querySelector('.author-search-bio')) return true;

    var match = findAuthor();
    if (!match) return true; // not an author search, nothing to do

    // Prefer to sit just under the search box; fall back to the top of the main content
    var anchor = document.querySelector('.sqs-search-page-input');
    var fallback = document.querySelector('main');
    if (!anchor && !force) return false;
    if (!anchor && !fallback) return true;

    var info = match.info;
    var name = info.name || match.slug.split('-').map(function (w) {
      return w.charAt(0).toUpperCase() + w.slice(1);
    }).join(' ');

    var box = document.createElement('div');
    box.className = 'author-search-bio';

    var h = document.createElement('h2');
    h.textContent = name;
    box.appendChild(h);

    if (info.country) {
      var origin = document.createElement('p');
      origin.className = 'author-search-origin';
      origin.textContent = info.country;
      box.appendChild(origin);
    }

    if (info.bio) {
      var text = document.createElement('div');
      text.className = 'author-search-text';
      text.textContent = info.bio;
      box.appendChild(text);
    }

    if (anchor) {
      anchor.insertAdjacentElement('afterend', box);
    } else {
      fallback.insertAdjacentElement('afterbegin', box);
    }
    return true;
  }

  function init() {
    addStyles();
    if (addBio(false)) return;
    var obs = new MutationObserver(function () {
      if (addBio(false)) obs.disconnect();
    });
    obs.observe(document.body, { childList: true, subtree: true });
    setTimeout(function () {
      obs.disconnect();
      addBio(true);
    }, 3000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

} catch (e) { console.error('[Nice Try] 08-author-bio-on-search-results-page.js', e); }

/* ==== 09-product-descriptions-in-search-results.js ==== */
try {
/*
Product descriptions in search results
*/
(function () {
  if (location.pathname.indexOf('/search') !== 0) return;

  var MAX = 150;
  var RESULT_LINKS = 'a[href*="/shop/p/"]';
  var SNIPPET = '[class*="snippet"], [class*="excerpt"], [class*="description"]';
  var cache = {};

  function clean(t) {
    return t.replace(/\s+/g, ' ').trim();
  }

  function shorten(t) {
    if (t.length <= MAX) return t;
    var cut = t.slice(0, MAX);
    var sp = cut.lastIndexOf(' ');
    if (sp > MAX * 0.6) cut = cut.slice(0, sp); // avoid cutting mid-word
    return cut.replace(/[\s.,;:!\-]+$/, '') + '\u2026';
  }

  function getDescription(url) {
    if (!cache[url]) {
      cache[url] = fetch(url, { credentials: 'same-origin' })
        .then(function (r) { return r.text(); })
        .then(function (html) {
          var doc = new DOMParser().parseFromString(html, 'text/html');
          var el = doc.querySelector('.product-description');
          var text = el ? el.textContent : '';
          if (!clean(text)) {
            var meta = doc.querySelector('meta[property="og:description"], meta[name="description"]');
            text = meta ? (meta.getAttribute('content') || '') : '';
          }
          return shorten(clean(text));
        })
        .catch(function () { return ''; });
    }
    return cache[url];
  }

  function process() {
    var scope = document.querySelector('main') || document.body;
    scope.querySelectorAll(RESULT_LINKS).forEach(function (a) {
      var box = a.closest('[class*="result"]');
      if (!box || box.getAttribute('data-desc-done')) return;

      // Make sure this container holds a single result, not the whole list
      var hrefs = {};
      box.querySelectorAll(RESULT_LINKS).forEach(function (l) { hrefs[l.href] = 1; });
      if (Object.keys(hrefs).length !== 1) return;

      var snippet = box.querySelector(SNIPPET);
      if (!snippet) return;

      box.setAttribute('data-desc-done', '1');
      getDescription(a.href).then(function (text) {
        if (text) snippet.textContent = text;
      });
    });
  }

  function init() {
    process();
    new MutationObserver(process).observe(document.body, {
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

} catch (e) { console.error('[Nice Try] 09-product-descriptions-in-search-results.js', e); }

/* ==== 10-product-stickers-tag-label.js ==== */
try {
/*
Product stickers: tag -> label
*/
(function () {
  // One entry per sticker. "tag" is the product tag, lowercased with hyphens.
  var STICKERS = [
    // { tag: 'limited-edition', label: 'Limited Edition', bg: '#5c0e1a', color: '#fff' }  // turned off Dec 2026: replaced by the "Bestseller" call-out
  ];
  var SIZE = 72; // diameter in px

  function addStyles() {
    if (document.getElementById('product-sticker-styles')) return;
    var style = document.createElement('style');
    style.id = 'product-sticker-styles';
    style.textContent = [
      '.product-stickers { position: absolute; top: 10px; left: 10px; z-index: 5; display: flex; gap: 6px; pointer-events: none; }',
      '.product-sticker {',
      '  flex: none; width: ' + SIZE + 'px; height: ' + SIZE + 'px; box-sizing: border-box; padding: 6px;',
      '  border-radius: 50%; display: flex; align-items: center; justify-content: center;',
      '  text-align: center; text-transform: uppercase;',
      '  font-size: 10px; line-height: 1.15; letter-spacing: 0.04em;',
      '  transform: rotate(-8deg);',
      '}'
    ].join('\n');
    document.head.appendChild(style);
  }

  function addStickers(title) {
    var matches = [];
    var holder = null;
    STICKERS.forEach(function (s) {
      var h = title.closest('.tag-' + s.tag);
      if (h) {
        matches.push(s);
        holder = holder || h;
      }
    });
    if (!matches.length) return; // no sticker tags on this product

    var img = holder.querySelector('img');
    if (!img || !img.parentElement) return;

    var host = img.parentElement;
    if (host.querySelector('.product-stickers')) return; // already added

    if (getComputedStyle(host).position === 'static') host.style.position = 'relative';

    var wrap = document.createElement('div');
    wrap.className = 'product-stickers';
    matches.forEach(function (s) {
      var el = document.createElement('div');
      el.className = 'product-sticker';
      el.style.background = s.bg;
      el.style.color = s.color;
      el.textContent = s.label;
      wrap.appendChild(el);
    });
    host.appendChild(wrap);
  }

  function process() {
    document.querySelectorAll('.product-list-item-title').forEach(addStickers);
  }

  function init() {
    addStyles();
    process();
    new MutationObserver(process).observe(document.body, {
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

} catch (e) { console.error('[Nice Try] 10-product-stickers-tag-label.js', e); }

/* ==== 11-product-details-sections-details-details.js ==== */
try {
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

} catch (e) { console.error('[Nice Try] 11-product-details-sections-details-details.js', e); }

/* ==== 12-stack-details-and-about-sections-neatly.js ==== */
try {
/*
Stack "Details" and "About" sections neatly
*/
(function () {
  var GAP = 0; // space (px) between the two sections; 0 = stacked flush
  var timer;

  function addStyles() {
    if (document.getElementById('stack-sections-styles')) return;
    var style = document.createElement('style');
    style.id = 'stack-sections-styles';
    style.textContent = '.product-details-section.stack-with-bio { border-bottom: 0; margin-bottom: 0; }';
    document.head.appendChild(style);
  }

  function visible(el) {
    return !!(el && el.offsetParent !== null);
  }

  function tidy() {
    // Start clean each time (handles resizing between mobile and desktop)
    document.querySelectorAll('.stack-with-bio').forEach(function (el) {
      el.classList.remove('stack-with-bio');
    });

    var bio = document.querySelector('.author-bio');
    if (!bio) return;
    bio.style.marginTop = '';

    // The last visible Details section that comes before the About section
    var target = null;
    document.querySelectorAll('.product-details-section').forEach(function (d) {
      if (!visible(d)) return;
      if (d.compareDocumentPosition(bio) & Node.DOCUMENT_POSITION_FOLLOWING) target = d;
    });
    if (!target || target.nextElementSibling) return; // other content follows Details

    target.classList.add('stack-with-bio');

    // Only stack if the two are close together (nothing else sits between them)
    var gap = bio.getBoundingClientRect().top - target.getBoundingClientRect().bottom;
    if (gap < 0 || gap > 120) {
      target.classList.remove('stack-with-bio');
      return;
    }

    // Close the gap down to GAP, checking the result a few times
    var m = parseFloat(getComputedStyle(bio).marginTop) || 0;
    for (var i = 0; i < 3; i++) {
      gap = bio.getBoundingClientRect().top - target.getBoundingClientRect().bottom - GAP;
      if (Math.abs(gap) < 0.5) break;
      m -= gap;
      bio.style.marginTop = m + 'px';
    }
  }

  function schedule(delay) {
    clearTimeout(timer);
    timer = setTimeout(tidy, delay);
  }

  function init() {
    addStyles();
    tidy();
    // The About section can appear a moment after the page loads
    new MutationObserver(function () { schedule(150); }).observe(document.body, {
      childList: true,
      subtree: true
    });
    window.addEventListener('resize', function () { schedule(400); });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

} catch (e) { console.error('[Nice Try] 12-stack-details-and-about-sections-neatly.js', e); }

/* ==== 13-author-name-above-add-on-titles-the-add-on-s-own.js ==== */
try {
/*
Author name above add-on titles (the add-on's own author)
*/
(function () {
  var prefix = 'tag-author-';
  var cache = {};

  function addStyles() {
    if (document.getElementById('add-on-author-styles')) return;
    var style = document.createElement('style');
    style.id = 'add-on-author-styles';
    style.textContent = '.add-on-author { margin: 0 0 0.25em; text-transform: uppercase; }';
    document.head.appendChild(style);
  }

  function displayName(slug) {
    var info = (window.AUTHORS || {})[slug];
    return (info && info.name) || slug.split('-').map(function (w) {
      return w.charAt(0).toUpperCase() + w.slice(1);
    }).join(' ');
  }

  // Reads the author tag from the add-on's product page.
  // Falls back to the page's JSON tags if the title isn't in the fetched HTML.
  function authorFromPage(path) {
    if (!cache[path]) {
      cache[path] = fetch(path, { credentials: 'same-origin' })
        .then(function (r) { return r.text(); })
        .then(function (html) {
          var doc = new DOMParser().parseFromString(html, 'text/html');
          var title = doc.querySelector('.product-title');
          if (title) {
            var holder = title.closest('[class*="' + prefix + '"]');
            if (!holder) return null; // product has no author tag
            var cls = Array.from(holder.classList).find(function (c) {
              return c.indexOf(prefix) === 0;
            });
            return cls ? cls.slice(prefix.length) : null;
          }
          // Title not in the raw HTML: read tags from the JSON data instead
          return fetch(path + '?format=json', { credentials: 'same-origin' })
            .then(function (r) { return r.json(); })
            .then(function (data) {
              var tags = ((data.item || {}).tags) || [];
              for (var i = 0; i < tags.length; i++) {
                var s = tags[i].toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
                if (s.indexOf('author-') === 0) return s.slice(7);
              }
              return null;
            });
        })
        .catch(function () { return null; });
    }
    return cache[path];
  }

  // The product link belonging to this add-on
  function findPath(details) {
    var card = details.closest('.add-on-card');
    var link = card && card.querySelector('a[href*="/shop/p/"]');
    if (link) return link.pathname;

    // Fallback: walk up until exactly one product link is found
    var node = details;
    for (var i = 0; i < 4 && node && node !== document.body; i++) {
      var paths = {};
      node.querySelectorAll('a[href*="/shop/p/"]').forEach(function (a) {
        paths[a.pathname] = 1;
      });
      var keys = Object.keys(paths);
      if (keys.length === 1) return keys[0];
      if (keys.length > 1) return null;
      node = node.parentElement;
    }
    return null;
  }

  function process() {
    document.querySelectorAll('.add-on-details').forEach(function (details) {
      if (details.getAttribute('data-author-done')) return;
      var titleEl = details.querySelector('.add-on-title');
      if (!titleEl) return;

      var path = findPath(details);
      if (!path) return;
      details.setAttribute('data-author-done', '1');

      authorFromPage(path).then(function (slug) {
        if (!slug) return;
        var prev = titleEl.previousElementSibling;
        if (prev && prev.classList.contains('add-on-author')) return;
        var el = document.createElement('p');
        el.className = 'add-on-author';
        el.textContent = displayName(slug);
        titleEl.insertAdjacentElement('beforebegin', el);
      });
    });
  }

  function init() {
    addStyles();
    process();
    // Add-ons can load after the page does
    new MutationObserver(process).observe(document.body, {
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

} catch (e) { console.error('[Nice Try] 13-author-name-above-add-on-titles-the-add-on-s-own.js', e); }

/* ==== 14-mobile-keep-author-bio-above-the-add-ons.js ==== */
try {
/*
Mobile: keep author bio above the add-ons
*/
(function () {
  var timer;

  function arrange() {
    var bio = document.querySelector('.author-bio');
    var mobileDesc = document.querySelector('.product-description.hidden-up-md');
    if (!bio || !mobileDesc || mobileDesc.offsetParent === null) return; // desktop or no bio

    var before = document.querySelector('.addons-heading') || document.querySelector('.product-add-ons');
    if (!before) return; // product has no add-ons

    if (bio.nextElementSibling !== before) {
      before.insertAdjacentElement('beforebegin', bio);
    }
  }

  function schedule(delay) {
    clearTimeout(timer);
    timer = setTimeout(arrange, delay);
  }

  function init() {
    arrange();
    // The bio, heading and add-ons can all appear after the page loads
    new MutationObserver(function () { schedule(100); }).observe(document.body, {
      childList: true,
      subtree: true
    });
    window.addEventListener('resize', function () { schedule(300); });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

} catch (e) { console.error('[Nice Try] 14-mobile-keep-author-bio-above-the-add-ons.js', e); }

/* ==== 17-fallback-to-track-add-to-cart-conversions-on-met.js ==== */
try {
/*
Fallback to track Add to Cart conversions on meta
*/
document.addEventListener('click', function (e) {
  var btn = e.target.closest('.sqs-add-to-cart-button');
  if (!btn || typeof fbq !== 'function') return;

  var title = document.querySelector('.product-title');
  var priceEl = document.querySelector('.product-price');
  var price = priceEl ? parseFloat(priceEl.textContent.replace(/[^0-9.]/g, '')) : 0;
  var slug = location.pathname.split('/').filter(Boolean).pop() || '';

  fbq('track', 'AddToCart', {
    content_ids: [slug],
    content_name: title ? title.textContent.trim() : '',
    content_type: 'product',
    value: price || 0,
    currency: 'USD'
  });
});

} catch (e) { console.error('[Nice Try] 17-fallback-to-track-add-to-cart-conversions-on-met.js', e); }

/* ==== 18-free-shipping-callout-product-page.js ==== */
try {
/*
Free shipping callout, product page
*/
(function () {
  var MESSAGE = 'Enjoy free domestic shipping when you spend $' + (window.NT_FS || 100) + '. (Discount applied automatically at checkout.)';

  function addStyles() {
    if (document.getElementById('shipping-callout-styles')) return;
    var style = document.createElement('style');
    style.id = 'shipping-callout-styles';
    style.textContent = [
      '.shipping-callout {',
      '  margin: 12px 0 24px !important;',
      '  font-size: 0.9em;',
      '  line-height: 1.4;',
      '  opacity: 1;',
      '  font-weight: 500;',
      '}'
    ].join('\n');
    document.head.appendChild(style);
  }

  // Ignore anything inside the add-ons section
  function isMain(el) {
    return !el.closest('.product-add-ons');
  }

  // Climb out of any quantity/button row so the callout sits below the whole thing
  function belowRow(el) {
    var meta = el.closest('.product-meta');
    if (!meta) return el;
    var node = el;
    while (node.parentElement && node.parentElement !== meta) {
      node = node.parentElement;
    }
    return node;
  }

  function addCallout() {
    if (document.querySelector('.shipping-callout')) return true;
    if (location.pathname.indexOf('/shop/p/') === -1) return true; // product pages only

    var title = document.querySelector('.product-title');
    if (!title) return false; // page not ready yet

    var button = Array.from(document.querySelectorAll('.sqs-add-to-cart-button-wrapper')).find(isMain);
    var price = Array.from(document.querySelectorAll('.product-price')).find(isMain);
    var anchor = button ? belowRow(button) : (price || title);

    var el = document.createElement('p');
    el.className = 'shipping-callout';
    el.textContent = MESSAGE;

    anchor.insertAdjacentElement('afterend', el);
    return true;
  }

  function init() {
    addStyles();
    if (addCallout()) return;
    var obs = new MutationObserver(function () {
      if (addCallout()) obs.disconnect();
    });
    obs.observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

} catch (e) { console.error('[Nice Try] 18-free-shipping-callout-product-page.js', e); }

/* ==== 20-gift-guide-make-product-blocks-match-the-shop.js ==== */
try {
(function () {
  var PAGES = ['/2026-holiday-gift-guide'];  // add '/' to apply this to the homepage too
  var LABEL = 'Choose options';
  var prefix = 'tag-author-';
  var cache = {};

  var path = location.pathname.replace(/\/+$/, '') || '/';
  if (PAGES.indexOf(path) === -1) return;
  document.documentElement.classList.add('match-shop');

  function displayName(slug) {
    var info = (window.AUTHORS || {})[slug];
    return (info && info.name) || slug.split('-').map(function (w) {
      return w.charAt(0).toUpperCase() + w.slice(1);
    }).join(' ');
  }

  // Reads the author tag from the product's own page
  function authorFromPage(p) {
    if (!cache[p]) {
      cache[p] = fetch(p, { credentials: 'same-origin' })
        .then(function (r) { return r.text(); })
        .then(function (html) {
          var doc = new DOMParser().parseFromString(html, 'text/html');
          var title = doc.querySelector('.product-title');
          if (title) {
            var holder = title.closest('[class*="' + prefix + '"]');
            if (!holder) return null;
            var cls = Array.from(holder.classList).find(function (c) {
              return c.indexOf(prefix) === 0;
            });
            return cls ? cls.slice(prefix.length) : null;
          }
          return fetch(p + '?format=json', { credentials: 'same-origin' })
            .then(function (r) { return r.json(); })
            .then(function (data) {
              var tags = ((data.item || {}).tags) || [];
              for (var i = 0; i < tags.length; i++) {
                var s = tags[i].toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
                if (s.indexOf('author-') === 0) return s.slice(7);
              }
              return null;
            });
        })
        .catch(function () { return null; });
    }
    return cache[p];
  }

  function addAuthor(block, titleLink) {
    if (block.getAttribute('data-brand-done')) return;
    block.setAttribute('data-brand-done', '1');
    authorFromPage(titleLink.pathname).then(function (slug) {
      if (!slug) return;
      var prev = titleLink.previousElementSibling;
      if (prev && prev.classList.contains('block-author')) return;
      var el = document.createElement('p');
      el.className = 'block-author';
      el.textContent = displayName(slug);
      titleLink.insertAdjacentElement('beforebegin', el);
    });
  }

  function convertOptions(block, titleLink) {
    if (block.getAttribute('data-options-done')) return;
    var select = block.querySelector('select');
    var controls = block.querySelector('.product-purchase-controls-wrapper');
    var details = block.querySelector('.productDetails');
    var button = controls && controls.querySelector('.sqs-add-to-cart-button');
    if (!select || !details || !button) return;
    block.setAttribute('data-options-done', '1');

    // Borrow the real button's typography and padding so the new one matches
    var cs = getComputedStyle(button);
    var link = document.createElement('a');
    link.className = 'choose-options-button';
    link.href = titleLink.href;
    link.textContent = LABEL;
    ['fontFamily', 'fontSize', 'fontWeight', 'letterSpacing', 'textTransform', 'lineHeight',
     'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft', 'borderRadius'].forEach(function (p) {
      link.style[p] = cs[p];
    });

    var dropdown = select.closest('.form-inner-wrapper') || select.closest('fieldset') || select.parentElement;
    dropdown.style.display = 'none';
    controls.style.display = 'none';
    details.appendChild(link);
  }

  function process() {
    document.querySelectorAll('.product-block').forEach(function (block) {
      var titleLink = block.querySelector('a.product-title');
      if (!titleLink) return;
      addAuthor(block, titleLink);
      convertOptions(block, titleLink);
    });
  }

  function init() {
    process();
    new MutationObserver(process).observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

} catch (e) { console.error('[Nice Try] 20-gift-guide-make-product-blocks-match-the-shop.js', e); }

/* ==== 24-free-shipping-progress-bar-for-the-cart-page-cha.js ==== */
try {
(function () {
  var THRESHOLD = window.NT_FS || 100;          // free shipping minimum, in dollars
  var BAR_ID = 'ntc-ship-bar';

  // Only run on the cart page
  if (!/^\/cart\/?$/.test(location.pathname)) return;

  // Find the "Subtotal" label and read the price that follows it.
  function findSubtotal() {
    var all = document.body.getElementsByTagName('*');
    for (var i = 0; i < all.length; i++) {
      var el = all[i];
      if (el.closest('#' + BAR_ID)) continue;
      if (el.children.length === 0 && /^\s*subtotal\s*:?\s*$/i.test(el.textContent)) {
        var row = el.parentElement;
        for (var d = 0; d < 3 && row; d++) {
          var m = row.textContent.replace(/,/g, '').match(/subtotal[^$]*\$\s*(\d+(?:\.\d{1,2})?)/i);
          if (m) return { amount: parseFloat(m[1]), row: row };
          row = row.parentElement;
        }
      }
    }
    return null;
  }

  function money(n) {
    return '$' + n.toFixed(2).replace(/\.00$/, '');
  }

  // Shipping cost line, from the quote in the pop-up gauge script (window.__ntShipQuote)
  var shipQ = null, shipAmt = null;
  function shipLine(amt) {
    if (shipAmt !== amt) {
      shipAmt = amt; shipQ = null;
      if (window.__ntShipQuote) window.__ntShipQuote().then(function (q) { if (shipAmt === amt) { shipQ = q; render(); } }).catch(function () {});
    }
    return shipQ && shipQ.ship != null && Math.abs(shipQ.sub - amt) < 0.01
      ? '<span class="nt-ship-now">US shipping on this order: ' + money(shipQ.ship) + '</span>' : '';
  }

  function render() {
    var found = findSubtotal();
    var bar = document.getElementById(BAR_ID);

    // Empty cart or subtotal not on the page yet: hide the bar
    if (!found) {
      if (bar) bar.style.display = 'none';
      return;
    }

    if (!bar) {
      bar = document.createElement('div');
      bar.id = BAR_ID;
      bar.innerHTML = '<div class="ntc-msg"></div><div class="ntc-track"><div class="ntc-fill"></div></div>';
    }
    if (!bar.isConnected) found.row.parentNode.insertBefore(bar, found.row);
    bar.style.display = '';

    var left = Math.max(0, THRESHOLD - found.amount);
    var html = left > 0
      ? 'Add <strong>' + money(left) + '</strong> more for free shipping' + shipLine(found.amount)
      : '<strong>Free shipping</strong> unlocked';
    var pct = Math.min(100, (found.amount / THRESHOLD) * 100).toFixed(1) + '%';

    // Only touch the DOM when something changed (avoids observer loops)
    var msgEl = bar.querySelector('.ntc-msg');
    var fill = bar.querySelector('.ntc-fill');
    if (msgEl.getAttribute('data-html') !== html) {
      msgEl.innerHTML = html;
      msgEl.setAttribute('data-html', html);
    }
    if (fill.style.width !== pct) fill.style.width = pct;
  }

  // The cart updates without reloading (quantity changes, removals),
  // so re-check whenever the page changes.
  var timer;
  new MutationObserver(function () {
    clearTimeout(timer);
    timer = setTimeout(render, 150);
  }).observe(document.body, { childList: true, subtree: true, characterData: true });

  render();
})();

} catch (e) { console.error('[Nice Try] 24-free-shipping-progress-bar-for-the-cart-page-cha.js', e); }

/* ==== 25-delivery-estimate-below-add-to-cart.js ==== */
try {
/*
Nice Try: delivery estimate below Add to Cart
*/
(function () {
  // ---- Settings ----
  var SHOW = false;           // Off since Dec 23, 2026 (Kristin): no ship/arrival line under Add to Cart. Set true to bring it back.
  if (!SHOW) return;
  var MIN_DAYS = 4;          // earliest arrival
  var MAX_DAYS = 6;          // latest arrival
  var BUSINESS_DAYS = false; // true = skip Saturdays and Sundays
  var NO_SUNDAY = true;      // a date that lands on a Sunday moves to Monday (no Sunday deliveries)
  var EXCLUDE_TAGS = ['special-order']; // products with any of these tags get no message
  // -------------------

  function addDays(start, n) {
    var d = new Date(start), added = 0;
    while (added < n) {
      d.setDate(d.getDate() + 1);
      var day = d.getDay();
      if (BUSINESS_DAYS && (day === 0 || day === 6)) continue;
      added++;
    }
    return d;
  }

  function noSunday(d) {
    if (NO_SUNDAY && d.getDay() === 0) d.setDate(d.getDate() + 1);
    return d;
  }

  function buildMessage() {
    var fmt = { weekday: 'short', month: 'short', day: 'numeric' };
    var today = new Date();
    // Holiday break: Dec 23, 12:00am Central until Jan 2, 12:00am Central. Nothing ships until Sat, Jan 2 (changed from Jan 4 on 12/25).
    var BREAK_START = Date.UTC(2026, 11, 23, 6, 0, 0), BREAK_END = Date.UTC(2027, 0, 2, 6, 0, 0);
    var onBreak = Date.now() >= BREAK_START && Date.now() < BREAK_END;
    if (onBreak) today = new Date(2027, 0, 2);
    var from = noSunday(addDays(today, MIN_DAYS)).toLocaleDateString('en-US', fmt);
    var to = noSunday(addDays(today, MAX_DAYS)).toLocaleDateString('en-US', fmt);
    var el = document.createElement('div');
    el.id = 'nt-ship-estimate';
    // Through Christmas Eve (until Dec 25, 12:00am Central) the holiday line replaces the delivery dates
    el.innerHTML = onBreak
      ? '📦 In stock. Ships <strong>Sat, Jan 2</strong>, after our holiday break, and arrives around <strong>' + from + ' – ' + to + '</strong>.'
      : Date.now() < BREAK_START
      ? '📦 In stock and ready to ship.'
      : '📦 In stock and ready to ship. Order today and expect delivery <strong>' + from + ' – ' + to + '</strong>.';
    return el;
  }

  function insert() {
    var target = document.querySelector(
      '.product-detail .product-add-to-cart, .product-detail .sqs-add-to-cart-button-wrapper'
    );
    var existing = document.getElementById('nt-ship-estimate');
    if (existing && target && existing.previousElementSibling === target) return true;
    // clear any leftovers from an older version
    document.querySelectorAll('#nt-ship-estimate').forEach(function (e) { e.remove(); });
    if (!target) return false;
    // skip products tagged with an excluded tag (Squarespace adds "tag-..." classes)
    var product = target.closest('.product-detail') || document.body;
    for (var i = 0; i < EXCLUDE_TAGS.length; i++) {
      if (product.classList.contains('tag-' + EXCLUDE_TAGS[i])) return true;
    }
    target.insertAdjacentElement('afterend', buildMessage());
    return true;
  }

  function start() {
    if (insert()) return;
    // Squarespace sometimes renders the button late, so watch for it
    var obs = new MutationObserver(function () { if (insert()) obs.disconnect(); });
    obs.observe(document.body, { childList: true, subtree: true });
    setTimeout(function () { obs.disconnect(); }, 10000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();

} catch (e) { console.error('[Nice Try] 25-delivery-estimate-below-add-to-cart.js', e); }

/* ==== 27-product-pages-option-buttons-instead-of-dropdown.js ==== */
try {
/*
Product pages (Dec 2026): option buttons instead of dropdowns, one tidy shipping box, bold intro line, sticky add-to-cart bar on phones. Styles are in Custom CSS.
*/
(function () {
  function ready(fn) { if (document.readyState !== 'loading') fn(); else document.addEventListener('DOMContentLoaded', fn); }

  ready(function () {
    var detail = document.querySelector('.product-detail');
    if (!detail || document.body.classList.contains('sqs-edit-mode-active')) return;
    var meta = detail.querySelector('.product-meta');
    if (!meta) return;

    meta.querySelectorAll('.product-variants .variant-option').forEach(function (fs) {
      var sel = fs.querySelector('select.variant-select');
      if (!sel || fs.closest('.product-add-ons') || fs.querySelector('.nt-variant-buttons')) return;
      var opts = Array.prototype.filter.call(sel.options, function (o) { return o.value !== ''; });
      if (opts.length < 2) return;
      var wrap = document.createElement('div');
      wrap.className = 'nt-variant-buttons';
      wrap.setAttribute('role', 'radiogroup');
      var label = fs.querySelector('.variant-option-title');
      if (label) wrap.setAttribute('aria-label', label.textContent.replace(':', '').trim());
      opts.forEach(function (o) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'nt-variant-btn';
        b.textContent = o.textContent.trim();
        b.setAttribute('role', 'radio');
        b.dataset.value = o.value;
        b.addEventListener('click', function () {
          sel.value = o.value;
          sel.dispatchEvent(new Event('change', { bubbles: true }));
          sync();
        });
        wrap.appendChild(b);
      });
      function sync() {
        wrap.querySelectorAll('.nt-variant-btn').forEach(function (b) {
          var on = sel.value === b.dataset.value;
          b.classList.toggle('is-selected', on);
          b.setAttribute('aria-checked', on ? 'true' : 'false');
          var o = Array.prototype.find.call(sel.options, function (x) { return x.value === b.dataset.value; });
          b.classList.toggle('is-unavailable', !!(o && o.disabled));
        });
      }
      sel.addEventListener('change', sync);
      fs.classList.add('nt-has-buttons');
      fs.appendChild(wrap);
      sync();
      setTimeout(sync, 800);
    });

    function tidyShipping() {
      var est = meta.querySelector('#nt-ship-estimate');
      var free = meta.querySelector('.shipping-callout');
      if (!est && !free) return false;
      if (est) {
        var t = est.firstChild;
        if (t && t.nodeType === 3) t.textContent = t.textContent.replace(/^\s*📦\s*/, '');
      }
      if (meta.querySelector('.nt-ship-box')) return true;
      var box = document.createElement('div');
      box.className = 'nt-ship-box';
      var first = est || free;
      first.parentNode.insertBefore(box, first);
      if (est) box.appendChild(est);
      if (free) box.appendChild(free);
      return true;
    }
    if (!tidyShipping()) {
      var tries = 0, iv = setInterval(function () { if (tidyShipping() || ++tries > 20) clearInterval(iv); }, 250);
    }

    detail.querySelectorAll('.product-description').forEach(function (d) {
      var p = d.querySelector(':scope > p');
      if (p && p.textContent.trim().length > 0 && p.textContent.trim().length <= 90) p.classList.add('nt-intro');
    });

    var realBtn = Array.prototype.find.call(meta.querySelectorAll('.sqs-add-to-cart-button'), function (b) { return !b.closest('.product-add-ons'); });
    var titleEl = meta.querySelector('.product-title');
    var priceEl = meta.querySelector('.product-price');
    if (realBtn && 'IntersectionObserver' in window) {
      var bar = document.createElement('div');
      bar.className = 'nt-sticky-atc';
      bar.setAttribute('aria-hidden', 'true');
      bar.innerHTML = '<div class="nt-sticky-info"><div class="nt-sticky-title"></div><div class="nt-sticky-price"></div></div><button type="button" class="nt-sticky-btn" tabindex="-1">Add to cart</button>';
      document.body.appendChild(bar);
      document.body.classList.add('nt-has-sticky');
      var tEl = bar.querySelector('.nt-sticky-title'), pEl = bar.querySelector('.nt-sticky-price');
      function fill() {
        if (titleEl) tEl.textContent = titleEl.textContent.trim();
        if (priceEl) pEl.textContent = (priceEl.querySelector('.product-price-value') || priceEl).textContent.trim();
      }
      fill();
      if (priceEl && 'MutationObserver' in window) new MutationObserver(fill).observe(priceEl, { childList: true, subtree: true, characterData: true });
      bar.querySelector('.nt-sticky-btn').addEventListener('click', function () {
        var missing = Array.prototype.some.call(meta.querySelectorAll('select.variant-select'), function (s) { return !s.closest('.product-add-ons') && !s.value; });
        if (missing) {
          var v = meta.querySelector('.product-variants');
          if (v) v.scrollIntoView({ behavior: 'smooth', block: 'center' });
          return;
        }
        realBtn.click();
      });
      new IntersectionObserver(function (entries) {
        var e = entries[0];
        var past = !e.isIntersecting && e.boundingClientRect.top < 0;
        bar.classList.toggle('is-visible', past);
        bar.setAttribute('aria-hidden', past ? 'false' : 'true');
      }).observe(realBtn);
    }
  });
})();

} catch (e) { console.error('[Nice Try] 27-product-pages-option-buttons-instead-of-dropdown.js', e); }

/* ==== 28-shop-page-heading-shows-shop-all-or-the-current-.js ==== */
try {
/*
Shop page (Dec 2026): heading shows "Shop all" or the current category name; on phones a "Category" bar opens a category list you can step into (subcategories) and back out of. Styles are in Custom CSS.
*/
(function () {
  function setTitle() {
    var h = document.querySelector('section[data-section-id="6a678259928ae57491edbd11"] .fe-block-yui_3_17_2_1_1787863511724_1952 h4');
    if (!h || document.body.classList.contains('sqs-edit-mode-active')) return;
    var active = document.querySelector('.product-list .category-link.active');
    var name = active ? active.textContent.trim() : '';
    var base = '/' + location.pathname.split('/')[1];
    var best = location.pathname.replace(/\/$/, '') === base && /[?&]best=1(&|$)/.test(location.search);
    // Filtered by maker (?maker=slug): show the maker's name and where they're based
    var mk = new URLSearchParams(location.search).get('maker') || '';
    var mInfo = mk ? (window.AUTHORS || {})[mk] : null;
    var mName = mk ? ((mInfo && mInfo.name) || mk.split('-').map(function (w) { return w.charAt(0).toUpperCase() + w.slice(1); }).join(' ')) : '';
    var text = mName || (best ? 'Bestsellers' : ((!name || /^all$/i.test(name)) ? 'Shop all' : name));
    if (h.textContent !== text) h.textContent = text;
    var cur = document.querySelector('.nt-cats-current');
    if (cur) cur.textContent = best ? 'Bestsellers' : ((!name || /^all$/i.test(name)) ? 'All' : name);
    var intro = document.querySelector('.nt-cat-intro');
    if (intro) {
      if (!intro.dataset.orig) intro.dataset.orig = intro.textContent;
      var t2 = mName ? ((mInfo && mInfo.country ? 'Based in ' + mInfo.country + '. ' : '') + 'Everything we carry from ' + mName + ', in one place.') : (best ? 'Our most-loved finds: the things people keep coming back for (and keep giving as gifts).' : intro.dataset.orig);
      if (intro.textContent !== t2) intro.textContent = t2;
    }
  }
  window.__ntSetTitle = setTitle;
  function buildPanel(box) {
    if (box.querySelector('.nt-cats-panel')) return;
    var panel = document.createElement('div');
    panel.className = 'nt-cats-panel';
    box.appendChild(panel);
    var base = '/' + location.pathname.split('/')[1];
    var here = location.pathname.replace(/\/$/, '');
    function name(n) { return n.displayName || n.name || ''; }
    function url(n) { return n.fullUrl || ''; }
    function kids(n) { return n.subcategories || n.children || []; }
    function contains(n) { return url(n) === here || kids(n).some(contains); }
    function render(list, parent, trail) {
      panel.innerHTML = '';
      if (parent) {
        var back = document.createElement('button');
        back.type = 'button';
        back.className = 'nt-cats-back';
        back.innerHTML = '<span aria-hidden="true">‹</span> Back';
        back.addEventListener('click', function () {
          var up = trail.slice(0, -1);
          var p = up.length ? up[up.length - 1] : null;
          render(p ? kids(p) : window.__ntCats, p, up);
        });
        panel.appendChild(back);
        var all = document.createElement('a');
        all.className = 'nt-cats-row nt-cats-all' + (url(parent) === here ? ' is-current' : '');
        all.href = url(parent);
        all.innerHTML = '<span>All ' + name(parent) + '</span>';
        panel.appendChild(all);
      } else {
        var shopAll = document.createElement('a');
        var bestOn = here === base && /[?&]best=1(&|$)/.test(location.search);
        shopAll.className = 'nt-cats-row' + (here === base && !bestOn ? ' is-current' : '');
        shopAll.href = base;
        shopAll.innerHTML = '<span>All</span>';
        panel.appendChild(shopAll);
        var bestRow = document.createElement('a');
        bestRow.className = 'nt-cats-row' + (bestOn ? ' is-current' : '');
        bestRow.href = base + '?best=1';
        bestRow.innerHTML = '<span>Bestsellers</span>';
        panel.appendChild(bestRow);
      }
      list.forEach(function (n) {
        var hasKids = kids(n).length > 0;
        var el = document.createElement(hasKids ? 'button' : 'a');
        el.className = 'nt-cats-row' + (hasKids ? ' has-kids' : '') + (url(n) === here || (hasKids && contains(n)) ? ' is-current' : '');
        if (hasKids) {
          el.type = 'button';
          el.addEventListener('click', function () { render(kids(n), n, trail.concat([n])); });
        } else {
          el.href = url(n);
        }
        el.innerHTML = '<span>' + name(n) + '</span>' + (hasKids ? '<span class="nt-cats-more" aria-hidden="true">›</span>' : '');
        panel.appendChild(el);
      });
    }
    fetch(base + '?format=json').then(function (r) { return r.json(); }).then(function (j) {
      var cats = (j.nestedCategories && j.nestedCategories.categories) || [];
      window.__ntCats = cats;
      /* open at the level that holds the current category */
      function chain(list, path) {
        for (var i = 0; i < list.length; i++) {
          var n = list[i], p = path.concat([n]);
          if (url(n) === here) return p;
          var r = chain(kids(n), p);
          if (r) return r;
        }
        return null;
      }
      var trail = chain(cats, []) || [];
      if (trail.length && !kids(trail[trail.length - 1]).length) trail = trail.slice(0, -1);
      var parent = trail.length ? trail[trail.length - 1] : null;
      render(parent ? kids(parent) : cats, parent, trail);
    }).catch(function () {});
  }
  function addToggle() {
    var box = document.querySelector('.product-list .product-list-category-subnav-container');
    var nav = box && box.querySelector('.product-list-nav');
    if (!nav || box.querySelector('.nt-cats-toggle')) return;
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'nt-cats-toggle';
    b.setAttribute('aria-expanded', 'false');
    b.innerHTML = '<span>Category</span><span class="nt-cats-current"></span><svg class="nt-cats-chev" width="14" height="9" viewBox="0 0 14 9" aria-hidden="true"><path d="M1 1l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
    b.addEventListener('click', function () {
      var open = box.classList.toggle('nt-cats-open');
      b.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    box.insertBefore(b, nav);
    buildPanel(box);
  }
  function start() {
    addToggle();
    setTitle();
    var list = document.querySelector('.product-list');
    if (list && 'MutationObserver' in window) {
      var t;
      new MutationObserver(function () { clearTimeout(t); t = setTimeout(setTitle, 50); }).observe(list, { subtree: true, attributes: true, attributeFilter: ['class'] });
    }
  }
  if (document.readyState !== 'loading') start(); else document.addEventListener('DOMContentLoaded', start);
})();

} catch (e) { console.error('[Nice Try] 28-shop-page-heading-shows-shop-all-or-the-current-.js', e); }

/* ==== 29-shop-page-filters-sorting-bestsellers-price-make.js ==== */
try {
/*
Shop page (Dec 2026): filters + sorting. Bestsellers, price, maker, sort, product count, gift guide line. Desktop: styled sort/maker menus. Phones: "Filter & sort" panel. Choices are kept in the address (?best=1 &price= &maker= &sort=). Styles are in Custom CSS.
*/
(function () {
  var PRICES = [
    { key: '', label: 'Any price', min: 0, max: Infinity },
    { key: 'under-25', label: 'Under $25', min: 0, max: 25 },
    { key: '25-50', label: '$25–$50', min: 25, max: 50 },
    { key: '50-up', label: '$50 & up', min: 50, max: Infinity }
  ];
  var SORTS = [
    { key: '', label: 'Featured' },
    { key: 'price-asc', label: 'Price: low to high' },
    { key: 'price-desc', label: 'Price: high to low' },
    { key: 'newest', label: 'Newest' }
  ];
  var SHOW_GIFT_LINE = false; // gift guide line above the grid (and after row 1 on phones); retired Dec 29, 2026
  var GIFT_GUIDE = { text: 'Not sure what to get them?', link: 'See the 2026 gift guide', href: '/2026-holiday-gift-guide' };
  var PHONE = window.matchMedia('(max-width: 767px)');
  var FINE = window.matchMedia('(min-width: 768px) and (pointer: fine)');
  var CHEV = '<svg width="14" height="9" viewBox="0 0 14 9" aria-hidden="true"><path d="M1 1l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2"/></svg>';

  function priceOf(item) {
    var el = item.querySelector('.product-list-item-price');
    if (!el) return null;
    var nums = (el.textContent.replace(/,/g, '').match(/\d+(\.\d+)?/g) || []).map(Number);
    return nums.length ? Math.min.apply(null, nums) : null;
  }
  function makerOf(item) {
    var c = Array.prototype.filter.call(item.classList, function (x) { return x.indexOf('tag-author-') === 0; })[0];
    return c ? c.slice(11) : '';
  }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

  /* Desktop: replace the browser's open list with a styled menu. The real <select> stays underneath and keeps the value. */
  function makeMenu(sel, opts) {
    opts = opts || {};
    var wrap = el('div', 'nt-menu');
    var btn = el('button', 'nt-menu-btn');
    btn.type = 'button'; btn.setAttribute('aria-haspopup', 'listbox'); btn.setAttribute('aria-expanded', 'false');
    btn.innerHTML = '<span class="nt-menu-value"></span>' + CHEV;
    var lab = sel.id && document.querySelector('label[for="' + sel.id + '"]');
    if (lab) btn.setAttribute('aria-label', lab.textContent + ': ' + (sel.options[sel.selectedIndex] || {}).text);
    var pop = el('div', 'nt-menu-pop');
    var search = null;
    if (opts.search) {
      search = el('input', 'nt-menu-search');
      search.type = 'text'; search.placeholder = opts.search; search.setAttribute('aria-label', opts.search);
      pop.appendChild(search);
    }
    var list = el('div', 'nt-menu-list'); list.setAttribute('role', 'listbox');
    pop.appendChild(list);
    var rows = Array.prototype.map.call(sel.options, function (o, i) {
      var r = el('button', 'nt-menu-opt', o.text);
      r.type = 'button'; r.setAttribute('role', 'option'); r.tabIndex = -1; r.dataset.i = i;
      r.addEventListener('click', function () { choose(i); });
      list.appendChild(r);
      return r;
    });
    sel.parentNode.insertBefore(wrap, sel);
    wrap.appendChild(btn); wrap.appendChild(pop); wrap.appendChild(sel);
    sel.classList.add('nt-native'); sel.tabIndex = -1; sel.setAttribute('aria-hidden', 'true');
    function visible() { return rows.filter(function (r) { return !r.hidden; }); }
    function open() {
      if (wrap.classList.contains('is-open')) return;
      document.querySelectorAll('.nt-menu.is-open').forEach(function (m) { if (m !== wrap) m.classList.remove('is-open'); });
      wrap.classList.add('is-open'); btn.setAttribute('aria-expanded', 'true');
      if (search) { search.value = ''; filter(); search.focus(); }
      var cur = rows[sel.selectedIndex] || rows[0];
      cur.scrollIntoView({ block: 'nearest' });
      if (!search) cur.focus();
    }
    function close(refocus) { wrap.classList.remove('is-open'); btn.setAttribute('aria-expanded', 'false'); if (refocus) btn.focus(); }
    function choose(i) {
      close(true);
      if (sel.selectedIndex === i) return;
      sel.selectedIndex = i;
      sel.dispatchEvent(new Event('change', { bubbles: true }));
      sync();
    }
    function filter() {
      var q = search.value.trim().toLowerCase();
      rows.forEach(function (r, i) { r.hidden = !!q && i > 0 && r.textContent.toLowerCase().indexOf(q) === -1; });
    }
    function sync() {
      var o = sel.options[sel.selectedIndex];
      btn.querySelector('.nt-menu-value').textContent = o ? o.text : '';
      if (lab) btn.setAttribute('aria-label', lab.textContent + ': ' + (o ? o.text : ''));
      rows.forEach(function (r, i) { var on = i === sel.selectedIndex; r.classList.toggle('is-selected', on); r.setAttribute('aria-selected', on ? 'true' : 'false'); });
    }
    btn.addEventListener('click', function () { if (wrap.classList.contains('is-open')) close(); else open(); });
    btn.addEventListener('keydown', function (e) { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); open(); } });
    if (search) {
      search.addEventListener('input', filter);
      search.addEventListener('keydown', function (e) {
        var v = visible();
        if (e.key === 'ArrowDown' && v[0]) { e.preventDefault(); (v[1] && !search.value ? v[1] : v[0]).focus(); }
        if (e.key === 'Enter') { e.preventDefault(); var hit = search.value ? v.filter(function (r) { return r.dataset.i !== '0'; })[0] : null; if (hit) choose(+hit.dataset.i); }
        if (e.key === 'Escape') close(true);
      });
    }
    list.addEventListener('keydown', function (e) {
      var v = visible(), i = v.indexOf(document.activeElement);
      if (e.key === 'ArrowDown') { e.preventDefault(); (v[i + 1] || v[i]).focus(); }
      if (e.key === 'ArrowUp') { e.preventDefault(); if (i <= 0 && search) search.focus(); else (v[i - 1] || v[0]).focus(); }
      if (e.key === 'Escape') close(true);
      if (e.key === 'Tab') close();
    });
    document.addEventListener('click', function (e) { if (!wrap.contains(e.target)) close(); });
    sync();
    return { sync: sync };
  }

  function start() {
    if (document.body.classList.contains('sqs-edit-mode-active')) return;
    var box = document.querySelector('.product-list .product-list-category-subnav-container');
    var grid = document.querySelector('.product-list .product-list-layout-container');
    if (!box || !grid || box.querySelector('.nt-price-filter')) return;
    var items = Array.prototype.slice.call(grid.querySelectorAll('.product-list-item'));
    items.forEach(function (it, i) { it.dataset.ntOrder = i; it.dataset.ntPrice = priceOf(it); it.dataset.ntMaker = makerOf(it); });
    var hasBest = items.some(function (it) { return it.classList.contains('tag-bestseller'); });

    var params = new URLSearchParams(location.search);
    var state = { price: params.get('price') || '', maker: params.get('maker') || '', sort: params.get('sort') || '', best: params.get('best') === '1' ? '1' : '', sale: params.get('sale') === '1' ? '1' : '' };
    if (!PRICES.some(function (r) { return r.key === state.price; })) state.price = '';
    if (!SORTS.some(function (r) { return r.key === state.sort; })) state.sort = '';

    /* --- bestsellers: its own category (a row under "All"). Only applies on the main shop page, never combined with other categories. --- */
    var base0 = '/' + location.pathname.split('/')[1];
    var atBase = location.pathname.replace(/\/$/, '') === base0;
    if (!atBase) state.best = '';
    var bestLink = null, bestRow = null;
    var allLi = Array.prototype.filter.call(box.querySelectorAll('.product-list-nav li'), function (li) { var a = li.querySelector(':scope > a.category-link'); return a && a.getAttribute('href').replace(/\/$/, '') === base0; })[0];
    if (allLi) {
      var li = el('li', 'category-item nt-best-item');
      bestLink = el('a', 'category-link nt-best-link', 'Bestsellers');
      bestLink.href = base0 + '?best=1';
      bestLink.addEventListener('click', function (e) { if (!atBase) return; e.preventDefault(); state.best = '1'; apply(); });
      li.appendChild(bestLink);
      allLi.parentNode.insertBefore(li, allLi.nextSibling);
      var allA = allLi.querySelector(':scope > a.category-link');
      allA.addEventListener('click', function (e) { if (atBase && state.best) { e.preventDefault(); state.best = ''; apply(); } });
    }

    /* --- price --- */
    var pw = el('div', 'nt-price-filter');
    pw.appendChild(el('div', 'nt-price-label', 'Price'));
    var plist = el('div', 'nt-price-options');
    plist.setAttribute('role', 'radiogroup'); plist.setAttribute('aria-label', 'Price');
    PRICES.forEach(function (r) {
      var b = el('button', 'nt-price-btn' + (r.key ? '' : ' nt-price-any'), r.label);
      b.type = 'button'; b.dataset.key = r.key; b.setAttribute('role', 'radio');
      b.addEventListener('click', function () { state.price = (state.price === r.key && r.key) ? '' : r.key; apply(); });
      plist.appendChild(b);
    });
    pw.appendChild(plist);
    box.appendChild(pw);

    /* --- maker --- */
    var names = {};
    items.forEach(function (it) {
      var slug = it.dataset.ntMaker; if (!slug || names[slug]) return;
      var info = (window.AUTHORS || {})[slug];
      var a = it.querySelector('.product-list-author');
      names[slug] = (info && info.name) || (a && a.textContent.trim()) || slug.replace(/-/g, ' ');
    });
    var slugs = Object.keys(names).sort(function (a, b) { return names[a].localeCompare(names[b]); });
    if (state.maker && !names[state.maker]) state.maker = '';
    var mw = el('div', 'nt-maker-filter');
    var mlab = el('label', 'nt-price-label', 'Maker'); mlab.setAttribute('for', 'nt-maker-select');
    mw.appendChild(mlab);
    var msel = el('select', 'nt-select'); msel.id = 'nt-maker-select';
    msel.appendChild(new Option('All makers', ''));
    slugs.forEach(function (s) { msel.appendChild(new Option(names[s], s)); });
    msel.addEventListener('change', function () { state.maker = msel.value; apply(); });
    mw.appendChild(msel);
    var hasMakers = slugs.length > 1;
    if (hasMakers) box.appendChild(mw);

    /* --- sale: one link at the bottom of the price list (turn on / off) --- */
    var saleBtn = el('button', 'nt-price-btn nt-sale-btn', 'On sale');
    saleBtn.type = 'button';
    saleBtn.addEventListener('click', function () { state.sale = state.sale ? '' : '1'; apply(); });
    var saleRow = el('div', 'nt-price-options nt-sale-row');
    saleRow.appendChild(saleBtn);
    if (state.sale || items.some(function (it) { return it.classList.contains('on-sale'); })) pw.appendChild(saleRow);

    /* --- above the grid: gift guide line + count/sort toolbar --- */
    var top = el('div', 'nt-shop-top');
    var gg = el('p', 'nt-gift-line');
    gg.appendChild(document.createTextNode(GIFT_GUIDE.text + ' '));
    var gl = el('a', '', GIFT_GUIDE.link + ' →'); gl.href = GIFT_GUIDE.href;
    gg.appendChild(gl);
    if (!SHOW_GIFT_LINE) gg.style.display = 'none';
    top.appendChild(gg);
    var bar = el('div', 'nt-toolbar');
    var count = el('p', 'nt-count'); count.setAttribute('aria-live', 'polite');
    bar.appendChild(count);
    var sw = el('div', 'nt-sort');
    var slab = el('label', 'nt-sort-label', 'Sort'); slab.setAttribute('for', 'nt-sort-select');
    var ssel = el('select', 'nt-select'); ssel.id = 'nt-sort-select';
    SORTS.forEach(function (s) { ssel.appendChild(new Option(s.label, s.key)); });
    ssel.addEventListener('change', function () { state.sort = ssel.value; apply(); });
    sw.appendChild(slab); sw.appendChild(ssel);
    bar.appendChild(sw);
    top.appendChild(bar);
    grid.parentNode.insertBefore(top, grid);

    var empty = el('p', 'nt-price-empty', 'Nothing matches here yet. Try another price, maker or category.');
    grid.parentNode.insertBefore(empty, grid.nextSibling);

    /* --- desktop: styled menus for sort + maker --- */
    var menus = [];
    if (FINE.matches) {
      menus.push(makeMenu(ssel));
      if (hasMakers) menus.push(makeMenu(msel, { search: 'Type to find a maker' }));
      document.body.classList.add('nt-menus-on');
    }

    /* --- phones: "Filter & sort" button + panel --- */
    var fbtn = el('button', 'nt-filter-btn');
    fbtn.type = 'button'; fbtn.setAttribute('aria-haspopup', 'dialog');
    fbtn.innerHTML = '<svg width="18" height="14" viewBox="0 0 18 14" aria-hidden="true"><path d="M0 2h18M0 7h18M0 12h18" stroke="currentColor" stroke-width="2"/><circle cx="5" cy="2" r="2" fill="#F9F4F0" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="7" r="2" fill="#F9F4F0" stroke="currentColor" stroke-width="2"/><circle cx="7" cy="12" r="2" fill="#F9F4F0" stroke="currentColor" stroke-width="2"/></svg><span>Filter</span><span class="nt-filter-n"></span>';
    var ctoggle = box.querySelector('.nt-cats-toggle');
    if (ctoggle) ctoggle.parentNode.insertBefore(fbtn, ctoggle.nextSibling); else box.insertBefore(fbtn, box.firstChild);

    var drawer = el('div', 'nt-drawer');
    drawer.setAttribute('role', 'dialog'); drawer.setAttribute('aria-modal', 'true'); drawer.setAttribute('aria-label', 'Filter and sort');
    var dbg = el('div', 'nt-drawer-bg');
    var sheet = el('div', 'nt-drawer-sheet');
    var head = el('div', 'nt-drawer-head');
    head.appendChild(el('p', 'nt-drawer-title', 'Filter & sort'));
    var xb = el('button', 'nt-drawer-x'); xb.type = 'button'; xb.setAttribute('aria-label', 'Close'); xb.innerHTML = '<svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M2 2l14 14M16 2L2 16" stroke="currentColor" stroke-width="2"/></svg>';
    head.appendChild(xb);
    var dbody = el('div', 'nt-drawer-body');
    var foot = el('div', 'nt-drawer-foot');
    var clear = el('button', 'nt-drawer-clear', 'Clear all'); clear.type = 'button';
    var show = el('button', 'nt-drawer-show'); show.type = 'button';
    foot.appendChild(clear); foot.appendChild(show);
    sheet.appendChild(head); sheet.appendChild(dbody); sheet.appendChild(foot);
    drawer.appendChild(dbg); drawer.appendChild(sheet);
    document.body.appendChild(drawer);

    function openDrawer() {
      box.classList.remove('nt-cats-open');
      drawer.classList.add('is-open'); document.documentElement.classList.add('nt-drawer-lock');
      xb.focus();
    }
    function closeDrawer() {
      if (!drawer.classList.contains('is-open')) return;
      drawer.classList.remove('is-open'); document.documentElement.classList.remove('nt-drawer-lock');
      fbtn.focus({ preventScroll: true });
    }
    fbtn.addEventListener('click', openDrawer);
    xb.addEventListener('click', closeDrawer);
    dbg.addEventListener('click', closeDrawer);
    show.addEventListener('click', function () {
      closeDrawer();
      window.scrollTo({ top: Math.max(0, top.getBoundingClientRect().top + window.scrollY - 100), behavior: 'smooth' });
    });
    clear.addEventListener('click', function () { state.price = ''; state.maker = ''; state.sort = ''; state.sale = ''; apply(); });
    drawer.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeDrawer(); });

    /* move the controls between the sidebar (desktop) and the panel (phones) */
    function layout() {
      if (PHONE.matches) {
        if (bestRow && bestRow.parentNode !== dbody) dbody.appendChild(bestRow);
        dbody.appendChild(pw);
        if (hasMakers) dbody.appendChild(mw);
        dbody.appendChild(sw);
      } else {
        closeDrawer();
        box.appendChild(pw);
        if (hasMakers) box.appendChild(mw);
        bar.appendChild(sw);
      }
      placeGift();
    }
    /* phones: the gift guide line sits after the first row of products */
    function placeGift() {
      if (PHONE.matches) {
        var vis = items.filter(function (it) { return !it.classList.contains('nt-price-hidden'); });
        var after = vis[1] || vis[vis.length - 1];
        if (after) after.parentNode.insertBefore(gg, after.nextSibling); else top.insertBefore(gg, bar);
        gg.classList.add('nt-gift-in-grid');
      } else {
        top.insertBefore(gg, bar);
        gg.classList.remove('nt-gift-in-grid');
      }
    }

    /* brand names on cards filter by that maker */
    items.forEach(function (it) {
      var a = it.querySelector('.product-list-author');
      if (!a || !it.dataset.ntMaker) return;
      a.classList.add('nt-maker-link');
      a.setAttribute('role', 'button'); a.setAttribute('tabindex', '0');
      a.setAttribute('aria-label', 'Show everything from ' + a.textContent.trim());
      function go(e) { e.preventDefault(); e.stopPropagation(); state.maker = it.dataset.ntMaker; apply(); window.scrollTo({ top: Math.max(0, top.getBoundingClientRect().top + window.scrollY - 120), behavior: 'smooth' }); }
      a.addEventListener('click', go);
      a.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') go(e); });
    });

    /* newest needs publish dates */
    var dates = {};
    var base = '/' + location.pathname.split('/')[1];
    fetch(base + '?format=json').then(function (r) { return r.json(); }).then(function (j) {
      (j.items || []).forEach(function (x) { dates[x.fullUrl] = x.publishOn || x.addedOn || 0; });
      if (state.sort === 'newest') apply();
    }).catch(function () {});
    function dateOf(it) { var a = it.querySelector('a.product-list-item-link'); return (a && dates[a.getAttribute('href')]) || 0; }

    function apply() {
      var pr = PRICES.filter(function (x) { return x.key === state.price; })[0] || PRICES[0];
      var shown = 0;
      items.forEach(function (it) {
        var p = it.dataset.ntPrice === 'null' ? null : Number(it.dataset.ntPrice);
        var ok = (!state.price || (p !== null && p >= pr.min && p < pr.max)) &&
          (!state.maker || it.dataset.ntMaker === state.maker) &&
          (!state.best || it.classList.contains('tag-bestseller')) &&
          (!state.sale || it.classList.contains('on-sale')) &&
          !(it.classList.contains('tag-not-restocking') && it.classList.contains('sold-out'));
        it.classList.toggle('nt-price-hidden', !ok);
        if (ok) shown++;
      });
      var sorted = items.slice().sort(function (a, b) {
        var pa = Number(a.dataset.ntPrice), pb = Number(b.dataset.ntPrice);
        if (state.sort === 'price-asc') return (pa - pb) || (a.dataset.ntOrder - b.dataset.ntOrder);
        if (state.sort === 'price-desc') return (pb - pa) || (a.dataset.ntOrder - b.dataset.ntOrder);
        if (state.sort === 'newest') return (dateOf(b) - dateOf(a)) || (a.dataset.ntOrder - b.dataset.ntOrder);
        return a.dataset.ntOrder - b.dataset.ntOrder;
      });
      sorted.forEach(function (it) { grid.appendChild(it); });
      var label = shown + (shown === 1 ? ' product' : ' products');
      count.textContent = label;
      show.textContent = 'Show ' + label;
      empty.classList.toggle('is-visible', shown === 0);
      plist.querySelectorAll('.nt-price-btn').forEach(function (b) {
        var on = b.dataset.key === state.price;
        b.classList.toggle('is-selected', on); b.setAttribute('aria-checked', on ? 'true' : 'false');
      });
      saleBtn.classList.toggle('is-selected', !!state.sale); saleBtn.setAttribute('aria-pressed', state.sale ? 'true' : 'false');
      msel.value = state.maker; mw.classList.toggle('is-active', !!state.maker);
      ssel.value = state.sort;
      menus.forEach(function (m) { m.sync(); });
      if (bestLink) { bestLink.classList.toggle('nt-on', !!state.best); bestLink.setAttribute('aria-pressed', state.best ? 'true' : 'false'); }
      if (bestRow) { bestRow.classList.toggle('nt-on', !!state.best); bestRow.setAttribute('aria-checked', state.best ? 'true' : 'false'); }
      var n = (state.price ? 1 : 0) + (state.maker ? 1 : 0) + (state.sort ? 1 : 0) + (state.sale ? 1 : 0);
      fbtn.querySelector('.nt-filter-n').textContent = n ? '(' + n + ')' : '';
      fbtn.classList.toggle('is-active', n > 0);
      clear.disabled = n === 0;
      placeGift();
      document.body.classList.toggle('nt-best-on', !!state.best);
      var u = new URL(location.href);
      ['price', 'maker', 'sort', 'best', 'sale'].forEach(function (k) { if (state[k]) u.searchParams.set(k, state[k]); else u.searchParams.delete(k); });
      history.replaceState(null, '', u.pathname + u.search + u.hash);
      if (window.__ntSetTitle) { window.__ntSetTitle(); setTimeout(window.__ntSetTitle, 400); }
    }
    layout();
    apply();
    if (PHONE.addEventListener) PHONE.addEventListener('change', layout); else PHONE.addListener(layout);

    /* keep price, sort + bestsellers when switching categories (maker resets, since makers differ by category) */
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('.product-list .category-link[href], .nt-cats-row[href]');
      if (!a) return;
      var u = new URL(a.href, location.href);
      ['price', 'sort', 'sale'].forEach(function (k) { if (state[k]) u.searchParams.set(k, state[k]); else u.searchParams.delete(k); });
      if (!/[?&]best=1/.test(a.getAttribute('href') || '')) u.searchParams.delete('best');
      a.href = u.pathname + u.search;
    }, true);
  }
  if (document.readyState !== 'loading') start(); else document.addEventListener('DOMContentLoaded', start);
})();

} catch (e) { console.error('[Nice Try] 29-shop-page-filters-sorting-bestsellers-price-make.js', e); }

/* ==== 30-shop-page-one-line-intro-under-the-heading-for-e.js ==== */
try {
/*
Shop page (Dec 2026): one-line intro under the heading for each category. Edit the text in INTROS below.
*/
(function () {
  /* Short intro under the shop heading, per category. Edit the text here; a page not listed shows no intro. */
  var INTROS = {
    '/shop': 'Every cool thing we’ve got, in one place. Narrow it down by category, price or maker, or just scroll and see what grabs you.',
    '/shop/decor': 'Objects that make your place look like someone interesting lives there.',
    '/shop/decor/candles-room-scents': 'Candles and room scents that nail the vibe.',
    '/shop/decor/decor-1': 'Shelf-worthy objects with personality to spare.',
    '/shop/decor/lighting': 'Lamps and lights that look as good off as they do on.',
    '/shop/decor/bar-table': 'For the host who wants the table to be part of the party.',
    '/shop/decor/blankets-throws': 'Blankets and throws good enough to show off, whether they’re on the couch, the bed or the wall.',
    '/shop/decor/bar-table/linens': 'Napkins, towels and linens that make an everyday table feel like an occasion.',
    '/shop/books': 'Books for the coffee table, the kitchen counter and the person who has everything.',
    '/shop/books/lifestyle': 'For armchair travelers and people who plan the whole trip around where to eat.',
    '/shop/books/art-design': 'Art and design books we have zero chill about.',
    '/shop/books/food-drink': 'Cookbooks and drink books for people who actually cook and pour from them.',
    '/shop/office-organization': 'Notebooks, desk things and stationery that make getting organized feel less like a chore.',
    '/shop/bath-body': 'Little luxuries for the bath, the sink and the self-care shelf.',
    '/shop/games-activities': 'Puzzles, games and things to do with your hands that aren’t scrolling.',
    '/shop/accessories-bags': 'Bags and accessories that get compliments.',
    '/shop/accessories-bags/jewelry-accessories': 'Small things, big compliments.',
    '/shop/accessories-bags/bags': 'Totes and bags you’ll actually carry.',
    '/shop/greeting-cards': 'Cards that say it better than you would have.',
    '/shop/gift-cards': 'Can’t decide? Let them pick. Our gift cards land in their inbox instantly.'
  };
  function start() {
    if (document.body.classList.contains('sqs-edit-mode-active')) return;
    var h = document.querySelector('section[data-section-id="6a678259928ae57491edbd11"] .fe-block-yui_3_17_2_1_1787863511724_1952 h4');
    var text = INTROS[location.pathname.replace(/\/$/, '')];
    if (!h || !text || h.parentNode.querySelector('.nt-cat-intro')) return;
    var p = document.createElement('p');
    p.className = 'nt-cat-intro';
    p.textContent = text;
    h.parentNode.insertBefore(p, h.nextSibling);
  }
  if (document.readyState !== 'loading') start(); else document.addEventListener('DOMContentLoaded', start);
})();

} catch (e) { console.error('[Nice Try] 30-shop-page-one-line-intro-under-the-heading-for-e.js', e); }

/* ==== 31-product-pages-drop-a-hint-share-link-phones-shar.js ==== */
try {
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

} catch (e) { console.error('[Nice Try] 31-product-pages-drop-a-hint-share-link-phones-shar.js', e); }

/* ==== 32-product-pages-pinned-photo-gallery-on-desktop-st.js ==== */
try {
/*
Product pages (Dec 2026): pinned photo gallery on desktop. Styles are in Custom CSS.
*/
(function () {
  /* Desktop: pin the product photos while the text column scrolls. Photos taller than the window pin at their bottom edge. */
  function ready(fn) { if (document.readyState !== 'loading') fn(); else document.addEventListener('DOMContentLoaded', fn); }
  ready(function () {
    var pd = document.querySelector('.product-detail');
    if (!pd || document.body.classList.contains('sqs-edit-mode-active')) return;
    var g = pd.querySelector('.product-gallery'), m = pd.querySelector('.product-meta');
    if (!g || !m) return;
    function check() {
      /* Pin on desktop whenever the text column is longer than the photos.
         If the photos are taller than the window, they scroll until their bottom edge shows, then pin there. */
      var gh = g.offsetHeight;
      var ok = window.innerWidth >= 768 && m.offsetHeight > gh + 40;
      pd.classList.toggle('nt-sticky-gallery', ok);
      if (ok) g.style.setProperty('top', Math.min(24, window.innerHeight - gh - 24) + 'px', 'important');
      else g.style.removeProperty('top');
    }
    check();
    window.addEventListener('resize', check);
    window.addEventListener('load', check);
    setTimeout(check, 1500);
    if (window.ResizeObserver) { var ro = new ResizeObserver(check); ro.observe(m); ro.observe(g); }
  });
})();

} catch (e) { console.error('[Nice Try] 32-product-pages-pinned-photo-gallery-on-desktop-st.js', e); }

/* ==== 33-product-blocks-hover-photo-swap-on-desktop-like-.js ==== */
try {
/*
Product blocks (Dec 2026): hover photo swap on desktop, like the shop page. Styles are in Custom CSS.
*/
(function () {
  /* Product blocks (homepage, gift guide): on desktop, fade to the product's second photo on hover, like the shop page. */
  if (!window.matchMedia || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  function ready(fn) { if (document.readyState !== 'loading') fn(); else document.addEventListener('DOMContentLoaded', fn); }
  ready(function () {
    if (document.body.classList.contains('sqs-edit-mode-active')) return;
    var cache = {};
    function photos(href) {
      if (!cache[href]) cache[href] = fetch(href.split('?')[0] + '?format=json').then(function (r) { return r.json(); })
        .then(function (j) { return ((j.item && j.item.items) || []).map(function (x) { return x.assetUrl; }).filter(Boolean); })
        .catch(function () { return []; });
      return cache[href];
    }
    function setup(block) {
      if (block.dataset.ntHover) return;
      block.dataset.ntHover = '1';
      var link = block.querySelector('.image-container a.image-styles-wrapper[href*="/p/"]');
      var main = link && link.querySelector('img.sqs-product-block-main-image');
      if (!main) return;
      photos(link.getAttribute('href')).then(function (list) {
        if (list.length < 2) return;
        var img = document.createElement('img');
        img.className = 'nt-hover-img';
        img.alt = '';
        img.setAttribute('aria-hidden', 'true');
        img.decoding = 'async';
        img.src = list[1] + '?format=750w';
        link.appendChild(img);
        block.classList.add('nt-has-hover');
      });
    }
    var blocks = document.querySelectorAll('.product-block');
    if (!blocks.length) return;
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); setup(e.target); } });
      }, { rootMargin: '400px 0px' });
      blocks.forEach(function (b) { io.observe(b); });
    } else {
      blocks.forEach(setup);
    }
  });
})();

} catch (e) { console.error('[Nice Try] 33-product-blocks-hover-photo-swap-on-desktop-like-.js', e); }

/* ==== 34-search-results-page-products-shown-as-shop-style.js ==== */
try {
/*
Search results page (Dec 2026): products shown as shop-style cards with maker + price. Styles are in Custom CSS.
*/
(function () {
  /* Search results page: show products as shop-style cards (maker, name, price, bestseller pill). Styles are in Custom CSS. */
  if (location.pathname.replace(/\/$/, '') !== '/search') return;
  var info = null;
  function load() {
    if (info) return info;
    info = fetch('/shop?format=json').then(function (r) { return r.json(); }).then(function (j) {
      var map = {};
      (j.items || []).forEach(function (it) {
        var vs = it.variants || [], prices = [], sale = false, reg = null;
        vs.forEach(function (v) {
          var p = Number(v.onSale ? v.salePriceMoney.value : v.priceMoney.value);
          prices.push(p);
          if (v.onSale) { sale = true; reg = Number(v.priceMoney.value); }
        });
        var min = prices.length ? Math.min.apply(null, prices) : null, max = prices.length ? Math.max.apply(null, prices) : null;
        var tag = (it.tags || []).filter(function (t) { return /^author-/i.test(t); })[0];
        var raw = tag ? tag.slice(7) : '';
        var a = (window.AUTHORS || {})[raw.toLowerCase().replace(/\s+/g, '-')];
        map[it.id] = {
          maker: (a && a.name) || raw.replace(/-/g, ' '),
          price: min === null ? '' : (min !== max ? 'from ' : '') + '$' + min.toFixed(2),
          was: sale && vs.length === 1 && reg ? '$' + reg.toFixed(2) : '',
          best: (it.tags || []).indexOf('bestseller') !== -1,
          url: it.fullUrl
        };
      });
      return map;
    }).catch(function () { return {}; });
    return info;
  }
  function el(tag, cls, text) { var e = document.createElement(tag); e.className = cls; if (text) e.textContent = text; return e; }
  function enhance() {
    var results = document.querySelectorAll('.search-result:not([data-nt])');
    if (!results.length) return;
    load().then(function (map) {
      results.forEach(function (r) {
        if (r.dataset.nt) return;
        r.dataset.nt = '1';
        var item = r.querySelector('.sqs-search-page-item');
        var d = map[r.getAttribute('itemid')];
        if (!item || !d) { r.classList.add('nt-sr-other'); return; }
        r.classList.add('nt-sr-product');
        var title = item.querySelector('.sqs-title');
        if (d.maker && title) title.parentNode.insertBefore(el('p', 'nt-sr-maker', d.maker), title);
        if (d.price && title) {
          var p = el('p', 'nt-sr-price', d.price);
          if (d.was) { p.appendChild(document.createTextNode(' ')); p.appendChild(el('s', 'nt-sr-was', d.was)); }
          title.parentNode.insertBefore(p, title.nextSibling);
        }
        var img = item.querySelector('.sqs-main-image-container');
        if (d.best && img) img.classList.add('nt-sr-best');
        r.setAttribute('aria-label', (title ? title.textContent.trim() : '') + (d.price ? ', ' + d.price : ''));
      });
      var list = document.querySelector('.search-results');
      if (list) list.classList.add('nt-sr-grid');
    });
  }
  function start() {
    if (document.body.classList.contains('sqs-edit-mode-active')) return;
    enhance();
    var t;
    new MutationObserver(function () { clearTimeout(t); t = setTimeout(enhance, 60); }).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState !== 'loading') start(); else document.addEventListener('DOMContentLoaded', start);
})();

} catch (e) { console.error('[Nice Try] 34-search-results-page-products-shown-as-shop-style.js', e); }

/* ==== 35-announcement-bar-join-our-list-scrolls-to-the-si.js ==== */
try {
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

} catch (e) { console.error('[Nice Try] 35-announcement-bar-join-our-list-scrolls-to-the-si.js', e); }

/* ==== 36-shop-cards-color-squares-size-buttons-instead-of.js ==== */
try {
/*
Shop cards (Dec 2026): color squares + size buttons instead of dropdowns. Styles are in Custom CSS.
*/
(function () {
  /* Shop cards: colors as little photo squares, sizes as small buttons (instead of the dropdowns).
     The original dropdowns stay underneath, hidden, so add-to-cart works exactly as before. Styles are in Custom CSS. */
  var MAX_SWATCHES = window.matchMedia('(max-width: 767px)').matches ? 4 : 5;
  var COLORISH = /colou?r|style|finish|print|pattern/i;

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function isPlaceholder(o) { return !o.value || /^select\b/i.test(o.text); }
  function img(url, w) { return url ? url + (url.indexOf('?') === -1 ? '?' : '&') + 'format=' + w + 'w' : ''; }

  function build(card, product) {
    if (card.dataset.ntSwatches) return;
    var sets = Array.prototype.slice.call(card.querySelectorAll('fieldset.variant-option'));
    if (!sets.length) return;
    card.dataset.ntSwatches = '1';
    var holder = el('div', 'nt-opts');
    var imgWrap = card.querySelector('.grid-image-wrapper') || card.querySelector('.product-list-image-wrapper');
    var overlay = null;

    sets.forEach(function (fs) {
      var sel = fs.querySelector('select');
      if (!sel) return;
      var name = fs.getAttribute('data-variant-option-name') || '';
      /* Nothing chosen until the shopper picks: Squarespace pre-selects the first option, which doesn't match the pinned photo. */
      if (!Array.prototype.some.call(sel.options, isPlaceholder)) { sel.insertBefore(new Option('Select ' + name, ''), sel.firstChild); sel.selectedIndex = 0; }
      var opts = Array.prototype.filter.call(sel.options, function (o) { return !isPlaceholder(o); });
      /* photo squares for color-type options, and for any non-size option where every choice has its own photo (e.g. Material: Walnut / Oak) */
      var swatch = !!product && (COLORISH.test(name) || (!/size/i.test(name) && (function () {
        var urls = opts.map(function (o) { var v = (product.variants || []).filter(function (x) { return x.attributes && x.attributes[name] === o.value && x.mainImage; })[0]; return v ? v.mainImage.assetUrl : ''; });
        return urls.length > 1 && urls.every(Boolean) && urls.filter(function (u, i) { return urls.indexOf(u) === i; }).length === urls.length;
      })()));
      var row = el('div', 'nt-opt-row ' + (swatch ? 'nt-opt-swatches' : 'nt-opt-chips'));
      row.setAttribute('role', 'radiogroup');
      row.setAttribute('aria-label', name);
      var btns = [];

      opts.forEach(function (o, i) {
        var b = el('button', swatch ? 'nt-swatch' : 'nt-chip');
        b.type = 'button';
        b.setAttribute('role', 'radio');
        b.setAttribute('aria-label', name + ': ' + o.text);
        b.title = o.text;
        b.dataset.value = o.value;
        var url = '';
        if (swatch) {
          var v = (product.variants || []).filter(function (x) { return x.attributes && x.attributes[name] === o.value && x.mainImage; })[0];
          url = v && v.mainImage && v.mainImage.assetUrl;
          if (url) { var im = el('img'); im.src = img(url, 100); im.alt = ''; im.loading = 'lazy'; b.appendChild(im); }
          else { b.classList.add('nt-swatch-text'); b.textContent = o.text.slice(0, 2); }
        } else {
          b.textContent = o.text.replace(/\.00$/, '');
        }
        var soldOut = o.disabled;
        if (!soldOut && product && product.variants) {
          var vs = product.variants.filter(function (x) { return x.attributes && x.attributes[name] === o.value; });
          soldOut = vs.length > 0 && vs.every(function (x) { return !x.unlimited && x.qtyInStock <= 0; });
        }
        if (soldOut) { b.disabled = true; b.classList.add('is-out'); b.title = o.value + ' (sold out)'; b.setAttribute('aria-label', name + ': ' + o.value + ', sold out'); }
        b.addEventListener('click', function (e) {
          e.preventDefault(); e.stopPropagation();
          sel.value = o.value;
          sel.dispatchEvent(new Event('change', { bubbles: true }));
          sync();
          card.classList.remove('nt-opts-missing');
          if (swatch && url && imgWrap) {
            if (!overlay) { overlay = el('img', 'nt-var-img'); overlay.alt = ''; imgWrap.appendChild(overlay); }
            overlay.src = img(url, 750);
            card.classList.add('nt-var-shown');
          }
        });
        if (swatch && i >= MAX_SWATCHES) b.classList.add('nt-more-hidden');
        btns.push(b);
        row.appendChild(b);
      });

      if (swatch && opts.length > MAX_SWATCHES) {
        var more = el('button', 'nt-swatch-more', '+' + (opts.length - MAX_SWATCHES));
        more.type = 'button';
        more.setAttribute('aria-label', 'Show ' + (opts.length - MAX_SWATCHES) + ' more');
        more.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); row.classList.add('is-expanded'); more.remove(); });
        row.appendChild(more);
      }

      var label = el('p', 'nt-opt-label');
      function sync() {
        var cur = isPlaceholder(sel.options[sel.selectedIndex] || {}) ? '' : sel.value;
        btns.forEach(function (b) {
          var on = b.dataset.value === cur;
          b.classList.toggle('is-selected', on);
          b.setAttribute('aria-checked', on ? 'true' : 'false');
          if (on) b.classList.remove('nt-more-hidden');
        });
        label.textContent = cur ? (swatch ? cur : '') : '';
      }
      sync();
      fs.classList.add('nt-opt-native');
      holder.appendChild(row);
      if (swatch) holder.appendChild(label);
    });

    var form = sets[0].parentNode;
    form.parentNode.insertBefore(holder, form);
    card.classList.add('nt-has-opts');

    /* Add to cart without a choice: show a friendly nudge instead of the hidden dropdown's error */
    var atc = card.querySelector('.sqs-add-to-cart-button');
    if (atc) atc.addEventListener('click', function (e) {
      var missing = sets.some(function (fs) { var s = fs.querySelector('select'); return s && isPlaceholder(s.options[s.selectedIndex] || {}); });
      if (!missing) return;
      e.preventDefault(); e.stopImmediatePropagation();
      card.classList.remove('nt-opts-missing'); void card.offsetWidth; card.classList.add('nt-opts-missing');
      var n = holder.querySelector('.nt-opts-nudge');
      if (!n) { n = el('p', 'nt-opts-nudge', 'Pick one first ↑'); holder.appendChild(n); }
    }, true);
  }

  function start() {
    if (document.body.classList.contains('sqs-edit-mode-active')) return;
    var cards = Array.prototype.filter.call(document.querySelectorAll('.product-list-item'), function (c) { return c.querySelector('fieldset.variant-option select'); });
    if (!cards.length) return;
    var base = '/' + location.pathname.split('/')[1];
    fetch(base + '?format=json').then(function (r) { return r.json(); }).catch(function () { return {}; }).then(function (j) {
      var byUrl = {};
      (j.items || []).forEach(function (it) { byUrl[it.fullUrl] = it; });
      cards.forEach(function (c) {
        var a = c.querySelector('a.product-list-item-link, a[href*="/p/"]');
        build(c, a ? byUrl[a.getAttribute('href').split('?')[0]] : null);
      });
    });
  }
  if (document.readyState !== 'loading') start(); else document.addEventListener('DOMContentLoaded', start);
})();

} catch (e) { console.error('[Nice Try] 36-shop-cards-color-squares-size-buttons-instead-of.js', e); }

/* ==== 37-product-pages-sold-out-state-hide-in-stock-line-.js ==== */
try {
/*
Product pages (Dec 2026): sold-out state (hide "In stock" line, grey sticky bar). Styles are in Custom CSS.
*/
(function () {
  /* Product pages: when the selected item is sold out, hide the "In stock and ready to ship" line
     and keep the phone sticky "Add to cart" bar in sync (greyed out, "Sold out"). */
  function ready(fn) { if (document.readyState !== 'loading') fn(); else document.addEventListener('DOMContentLoaded', fn); }
  ready(function () {
    var detail = document.querySelector('.product-detail');
    if (!detail || document.body.classList.contains('sqs-edit-mode-active')) return;
    var main = Array.prototype.filter.call(detail.querySelectorAll('.product-meta .sqs-add-to-cart-button'), function (b) { return !b.closest('.product-add-ons'); })[0];
    if (!main) return;
    var sticky = null, label = '';
    function inStockLine() {
      var box = detail.querySelector('.nt-ship-box');
      if (!box) return null;
      return Array.prototype.filter.call(box.querySelectorAll('li, p, div'), function (e) { return /^\s*in stock/i.test(e.textContent) && !e.querySelector('li, p'); })[0] || null;
    }
    function sync() {
      var off = main.disabled;
      detail.classList.toggle('nt-is-soldout', off);
      var line = inStockLine();
      if (line) line.style.display = off ? 'none' : '';
      if (sticky) {
        sticky.disabled = off;
        sticky.classList.toggle('is-soldout', off);
        sticky.textContent = off ? 'Sold out' : label;
      }
    }
    new MutationObserver(sync).observe(main, { attributes: true, attributeFilter: ['disabled'], childList: true, subtree: true });
    var tries = 0;
    (function wait() {
      sticky = document.querySelector('.nt-sticky-atc .nt-sticky-btn');
      if (sticky && !label) label = sticky.textContent;
      sync();
      if ((!sticky || !inStockLine()) && ++tries < 40) setTimeout(wait, 250);
    })();
  });
})();

} catch (e) { console.error('[Nice Try] 37-product-pages-sold-out-state-hide-in-stock-line-.js', e); }

/* ==== 39-gift-guide-top-header.js ==== */
try {
(function () {
  if (!/\/2026-holiday-gift-guide\/?$/.test(location.pathname)) return;
  function build() {
    if (document.querySelector('.nt-gg-head') || document.body.classList.contains('sqs-edit-mode-active')) return;
    var first = document.querySelector('article section[data-section-id]');
    if (!first) return;
    var chips = [
      ['breakfast-person', 'The breakfast person'],
      ['game-night-regular', 'The game-night regular'],
      ['home-cook', 'The home cook'],
      ['host', 'The host'],
      ['list-maker', 'The list-maker'],
      ['life-of-the-party', 'The life of the party'],
      ['shelf-stylist', 'The shelf stylist']
    ].map(function (c) { return '<a href="#' + c[0] + '">' + c[1] + '</a>'; }).join('');
    var el = document.createElement('div');
    el.className = 'nt-gg-head';
    el.innerHTML =
      '<p class="nt-gg-eyebrow">Holiday 2026</p>' +
      '<h1>The Gift Guide</h1>' +
      '<p class="nt-gg-sub">Gifts for everyone on your list, from the coffee snob to the friend who alphabetizes their spices. Pick your person below.</p>' +
      '<nav class="nt-gg-chips" aria-label="Jump to a gift guide section">' + chips + '</nav>' +
      '<p class="nt-gg-ps"><a href="#letter">P.S. A note from our chief try-hard \u2193</a></p>';
    first.parentNode.insertBefore(el, first);
    if (!document.querySelector('link[href*="Reenie+Beanie"]')) {
      var fl = document.createElement('link');
      fl.rel = 'stylesheet';
      fl.href = 'https://fonts.googleapis.com/css2?family=Reenie+Beanie&display=swap';
      document.head.appendChild(fl);
    }
    var letter = document.querySelector('section[data-section-id="6af20ec8af79682fd80a58e5"]');
    if (letter) letter.querySelectorAll('.sqs-html-content p').forEach(function (p) {
      if (p.textContent.trim() === 'Kristin') p.classList.add('nt-gg-signature');
    });
    first.classList.add('nt-gg-first');
    function pad() {
      var h = document.querySelector('#header');
      var b = h ? Math.round(h.getBoundingClientRect().bottom + window.pageYOffset) : 0;
      el.style.paddingTop = (b + (window.innerWidth <= 640 ? 22 : 30)) + 'px';
    }
    pad();
    window.addEventListener('resize', pad);
    setTimeout(pad, 800);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build);
  else build();
})();

} catch (e) { console.error('[Nice Try] 39-gift-guide-top-header.js', e); }

/* ==== 41-gift-guide-section-anchors-homepage-chip-labels.js ==== */
try {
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

} catch (e) { console.error('[Nice Try] 41-gift-guide-section-anchors-homepage-chip-labels.js', e); }

/* ==== 43-gift-persona-shop-views-shop-tag-for-see-more-li.js ==== */
try {
(function () {
  var NAMES = {
    'for-breakfast-person': 'For the breakfast person',
    'for-game-night-regular': 'For the game-night regular',
    'for-home-cook': 'For the home cook',
    'for-host': 'For the host',
    'for-list-maker': 'For the list-maker',
    'for-life-of-the-party': 'For the life of the party',
    'for-shelf-stylist': 'For the shelf stylist'
  };
  var GUIDE = '/2026-holiday-gift-guide';
  var BLURBS = {
    'for-breakfast-person': 'They have opinions about coffee and they’re not wrong. Gifts for the person whose favorite meal is the first one, and who’d like to make it look as good as it tastes.',
    'for-game-night-regular': 'First to suggest “one more round,” last to admit they’re losing. Cards, puzzles and dominoes for the friend who turns a quiet night into a tournament.',
    'for-home-cook': 'They’ve never followed a recipe exactly, and dinner is better for it. Tools and cookbooks for the person who feeds everyone and would love a little credit for it.',
    'for-host': 'Their door is always open and their glassware is always full. A thank-you for the person who sets the table, mixes the drinks and still remembers your coat on the way out.',
    'for-list-maker': 'Every list has a list, and every list gets checked off. Notebooks, calendars and carry-alls for the organized friend who keeps the group chat (and everyone in it) on schedule.',
    'for-life-of-the-party': 'They don’t arrive; they make an entrance. Gifts with a little personality, for the friend who brings the fun and probably the playlist.',
    'for-shelf-stylist': 'Every bookshelf is a chance to tell a story. Small, strange and beautiful objects for the person who rearranges their apartment for fun.'
  };

  // Gift guide: "See all gifts for ..." under each persona section
  function guideLinks() {
    if (location.pathname.replace(/\/$/, '') !== GUIDE) return;
    document.querySelectorAll('article section[data-section-id][id]').forEach(function (s) {
      var tag = 'for-' + s.id;
      if (!NAMES[tag] || s.querySelector('.nt-gg-more')) return;
      var h = s.querySelector('h3');
      var color = h ? getComputedStyle(h.querySelector('span') || h).color : '';
      var host = null, lowest = -1;
      s.querySelectorAll('.sqs-html-content a[href]').forEach(function (l) {
        var c = l.closest('.sqs-html-content');
        var b = c.getBoundingClientRect().bottom;
        if (b > lowest) { lowest = b; host = c; }
      });
      if (!host) return;
      var box = document.createElement('p');
      box.className = 'nt-gg-more';
      box.innerHTML = '<a href="/shop?tag=' + tag + '">See all gifts ' + NAMES[tag].toLowerCase() + ' →</a>';
      if (color) { box.style.color = color; box.style.setProperty('--nt-more-fg', color); }
      var bgEl = s.querySelector('.section-background');
      box.style.setProperty('--nt-more-bg', bgEl ? getComputedStyle(bgEl).backgroundColor : '#fff');
      host.appendChild(box);
      if (h && BLURBS[tag] && !s.querySelector('.nt-persona-blurb')) {
        var price = host.querySelector('p:not(.nt-gg-more)');
        var bp = document.createElement('p');
        bp.className = 'nt-persona-blurb';
        bp.textContent = BLURBS[tag];
        if (color) bp.style.color = color;
        bp.classList.add('nt-pb-desk');
        h.after(bp);
        var firstHost = null, topmost = Infinity;
        s.querySelectorAll('.sqs-html-content a[href]').forEach(function (l) {
          var c = l.closest('.sqs-html-content');
          var t = c.getBoundingClientRect().top;
          if (!c.contains(h) && t < topmost) { topmost = t; firstHost = c; }
        });
        if (firstHost) {
          var bm = bp.cloneNode(true);
          bm.classList.remove('nt-pb-desk');
          bm.classList.add('nt-pb-mob');
          firstHost.insertBefore(bm, firstHost.firstChild);
        }
      }
    });
  }

  // Shop: title + intro for a persona view
  function shopView() {
    if (location.pathname.replace(/\/$/, '') !== '/shop') return;
    var m = location.search.match(/[?&]tag=([^&]+)/);
    var tag = m ? decodeURIComponent(m[1]).toLowerCase() : '';
    var title = NAMES[tag];
    if (!title) return;
    document.body.classList.add('nt-tag-view');
    var intro = 'Gift ideas ' + title.toLowerCase() + '.'; // gift guide mention + back link retired Dec 29, 2026
    function apply() {
      var h = document.querySelector('section[data-section-id="6a678259928ae57491edbd11"] .fe-block-yui_3_17_2_1_1787863511724_1952 h4');
      if (h && h.textContent !== title) h.textContent = title;
      var cur = document.querySelector('.nt-cats-current');
      if (cur && cur.textContent !== title) cur.textContent = title;
      var p = document.querySelector('.nt-cat-intro');
      if (p && p.textContent.indexOf(intro) !== 0) {
        p.textContent = intro;
      }
      document.querySelectorAll('.product-list .category-link.active').forEach(function (l) {
        if (/^all$/i.test(l.textContent.trim())) l.classList.remove('active');
      });
      document.title = title + ' | Nice Try';
    }
    apply();
    var n = 0, iv = setInterval(function () { apply(); if (++n > 20) clearInterval(iv); }, 250);
    new MutationObserver(function () { apply(); }).observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  // Phones: give each persona heading + write-up its own row so photos never sit on top of the text
  // The visible part of a photo (product photos are drawn 'contain' inside their frame)
  function visibleBox(b) {
    var r = b.getBoundingClientRect(), img = b.querySelector('img');
    if (!img || !img.naturalWidth) return r;
    var ir = img.getBoundingClientRect(), cs = getComputedStyle(img);
    if (cs.objectFit !== 'contain') return ir;
    var sc = Math.min(ir.width / img.naturalWidth, ir.height / img.naturalHeight);
    var dw = img.naturalWidth * sc, dh = img.naturalHeight * sc;
    var pos = cs.objectPosition.split(' ').map(function (p) { return parseFloat(p) / 100; });
    var left = ir.left + (ir.width - dw) * (isNaN(pos[0]) ? .5 : pos[0]);
    var top = ir.top + (ir.height - dh) * (isNaN(pos[1]) ? .5 : pos[1]);
    return { left: left, top: top, right: left + dw, bottom: top + dh, width: dw, height: dh };
  }
  var lastW = 0;
  function mobileGrid(force) {
    if (location.pathname.replace(/\/$/, '') !== GUIDE) return;
    if (force !== true && window.innerWidth === lastW) return;
    lastW = window.innerWidth;
    document.querySelectorAll('article section[data-section-id][id]').forEach(function (s) {
      var h = s.querySelector('h3'), fe = s.querySelector('.fluid-engine');
      if (!h || !fe || !s.querySelector('.nt-pb-desk')) return;
      var hb = h.closest('.fe-block');
      fe.style.removeProperty('grid-template-rows');
      [].forEach.call(fe.children, function (b) { b.style.removeProperty('grid-row'); });
      if (window.innerWidth >= 768) return;
      var e0 = parseInt(getComputedStyle(hb).gridRowEnd, 10);
      if (isNaN(e0)) return;
      var rows = getComputedStyle(fe).gridTemplateRows.split(' ');
      var feTop = fe.getBoundingClientRect().top;
      var content = hb.querySelector('.sqs-html-content').getBoundingClientRect();
      var cb = content.bottom - feTop, H = 0;
      [].forEach.call(fe.children, function (b) {
        if (b === hb || !b.classList.contains('fe-block')) return;
        var r = visibleBox(b);
        if (r.width < 2 || r.height < 2) return;
        if (r.right > content.left + 4 && r.left < content.right - 4) {
          var need = cb + 20 - (r.top - feTop);
          if (need > H) H = need;
        }
      });
      H = Math.ceil(H);
      if (H <= 0) return;
      [].forEach.call(fe.children, function (b) {
        if (!b.classList.contains('fe-block')) return;
        var cs = getComputedStyle(b), a = parseInt(cs.gridRowStart, 10), e = parseInt(cs.gridRowEnd, 10);
        if (isNaN(a) || isNaN(e)) return;
        b.style.setProperty('grid-row', (b === hb ? 1 : a + 1) + ' / ' + (e + 1), 'important');
      });
      fe.style.setProperty('grid-template-rows', H + 'px ' + rows.map(function (r) { return 'minmax(' + r + ', auto)'; }).join(' '), 'important');
    });
  }
  function run() { guideLinks(); shopView(); mobileGrid(true); }
  var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(mobileGrid, 150); });
  window.addEventListener('load', function () { mobileGrid(true); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { mobileGrid(true); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
})();

} catch (e) { console.error('[Nice Try] 43-gift-persona-shop-views-shop-tag-for-see-more-li.js', e); }

/* ==== 45-gifts-menu-desktop-dropdown-mobile-menu-mobile-m.js ==== */
try {
(function () {
  // Dec 25, 2026: gift guide retired after Christmas. Set to true to bring the Gifts menu and budget chips back next season.
  var SHOW_GIFTS = false;
  var GUIDE = '/2026-holiday-gift-guide';
  var PEOPLE = [
    ['breakfast-person', 'The breakfast person'],
    ['game-night-regular', 'The game-night regular'],
    ['home-cook', 'The home cook'],
    ['host', 'The host'],
    ['list-maker', 'The list-maker'],
    ['life-of-the-party', 'The life of the party'],
    ['shelf-stylist', 'The shelf stylist']
  ];
  var BUDGET = [
    ['/shop?price=under-25', 'Under $25'],
    ['/shop?price=25-50', '$25–$50'],
    ['/shop?price=50-up', '$50 & up']
  ];
  function esc(s) { return s.replace(/&/g, '&amp;'); }
  function peopleLinks() { return PEOPLE.map(function (p) { return '<a href="/shop?tag=for-' + p[0] + '">' + p[1] + '</a>'; }).join(''); }
  function budgetLinks() { return BUDGET.map(function (b) { return '<a href="' + b[0] + '">' + esc(b[1]) + '</a>'; }).join(''); }

  function desktop() {
    var list = document.querySelector('.header-display-desktop .header-nav-list');
    if (!list || list.querySelector('.nt-gifts-nav')) return;
    var item = document.createElement('div');
    item.className = 'header-nav-item nt-gifts-nav';
    item.innerHTML =
      '<a href="' + GUIDE + '" aria-haspopup="true" aria-expanded="false">Gifts<span class="nt-caret" aria-hidden="true">▾</span></a>' +
      '<div class="nt-gifts-panel"><div class="nt-gifts-inner">' +
        '<div class="nt-gp-col"><p class="nt-gp-h">Who’s it for?</p>' + peopleLinks() + '</div>' +
        '<div class="nt-gp-col"><p class="nt-gp-h">By budget</p>' + budgetLinks() +
          '<p class="nt-gp-h">Last-minute</p><a href="/shop/p/nice-try-e-gift-card">Gift cards</a><p class="nt-gp-note">Emailed instantly</p>' +
          '<a class="nt-gp-all" href="' + GUIDE + '">The full gift guide →</a></div>' +
      '</div></div>';
    list.insertBefore(item, list.firstElementChild);
    var top = item.querySelector(':scope > a');
    // Touch: first tap opens the menu, second tap follows the link
    top.addEventListener('click', function (e) {
      if (window.matchMedia('(hover: none)').matches && !item.classList.contains('is-open')) {
        e.preventDefault(); item.classList.add('is-open'); top.setAttribute('aria-expanded', 'true');
      }
    });
    item.addEventListener('mouseenter', function () { top.setAttribute('aria-expanded', 'true'); });
    item.addEventListener('mouseleave', function () { item.classList.remove('is-open'); top.setAttribute('aria-expanded', 'false'); });
    document.addEventListener('click', function (e) { if (!item.contains(e.target)) item.classList.remove('is-open'); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { item.classList.remove('is-open'); } });
  }

  function mobile() {
    var wrap = document.querySelector('.header-menu .header-menu-nav-wrapper');
    if (!wrap || wrap.querySelector('.nt-mm-gifts') || wrap.parentElement.querySelector('.nt-mm-foot')) return;
    if (SHOW_GIFTS) {
    var item = document.createElement('div');
    item.className = 'container header-menu-nav-item nt-mm-gifts';
    item.innerHTML =
      '<button type="button" class="nt-mm-toggle" aria-expanded="false">Gifts<span class="nt-mm-plus" aria-hidden="true">+</span></button>' +
      '<div class="nt-mm-sub">' +
        '<div class="nt-mm-group"><p class="nt-gp-h">Who’s it for?</p>' + peopleLinks() + '</div>' +
        '<div class="nt-mm-group"><p class="nt-gp-h">By budget</p><div class="nt-mm-chips">' + budgetLinks() + '<a href="/shop/p/nice-try-e-gift-card">Gift cards</a></div></div>' +
        '<a class="nt-mm-all" href="' + GUIDE + '">See the full gift guide →</a>' +
      '</div>';
    wrap.insertBefore(item, wrap.firstElementChild);
    var btn = item.querySelector('.nt-mm-toggle');
    btn.addEventListener('click', function () {
      var open = item.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    }
    var content = wrap.parentElement;
    if (content && !content.querySelector('.nt-mm-foot')) {
      var foot = document.createElement('p');
      foot.className = 'nt-mm-foot';
      foot.textContent = 'Free shipping on orders over $' + (window.NT_FS || 100) + '.';
      content.appendChild(foot);
    }
  }

  function budgetChips() {
    // Gift guide header
    var head = document.querySelector('.nt-gg-head');
    if (head && !head.querySelector('.nt-budget-row')) {
      var row = document.createElement('nav');
      row.className = 'nt-budget-row';
      row.setAttribute('aria-label', 'Shop by budget');
      row.innerHTML = '<span class="nt-budget-label">Or by budget:</span>' + budgetLinks() + '<a href="/shop/p/nice-try-e-gift-card">Gift cards</a>';
      var ps = head.querySelector('.nt-gg-ps');
      head.insertBefore(row, ps || null);
    }
    // Homepage "Who are you shopping for?" block
    var hc = document.querySelector('.fe-block-12d37fd3322cabb5bd4b .sqs-html-content');
    if (hc && !hc.querySelector('.nt-hp-budget-h')) {
      var h = hc.querySelector('h3');
      var lastP = hc.querySelector('p:last-of-type');
      if (!h || !lastP) return;
      var nh = h.cloneNode(false);
      nh.classList.add('nt-hp-budget-h');
      nh.textContent = 'Or shop by budget';
      hc.insertBefore(nh, lastP);
      BUDGET.concat([['/shop/p/nice-try-e-gift-card', 'Gift cards']]).forEach(function (b) {
        var p = document.createElement('p');
        p.className = 'nt-hp-budget-p';
        p.style.whiteSpace = 'pre-wrap';
        var a = document.createElement('a');
        a.href = b[0]; a.textContent = b[1];
        p.appendChild(a);
        hc.insertBefore(p, lastP);
      });
      // Phones: the persona row scrolls sideways, so budget gets its own row underneath
      var mob = document.createElement('div');
      mob.className = 'nt-hp-budget-mob';
      mob.innerHTML = '<p class="nt-hp-budget-mob-h">Or shop by budget</p><div class="nt-hp-budget-mob-row">' + BUDGET.concat([['/shop/p/nice-try-e-gift-card', 'Gift cards']]).map(function (b) { return '<a href="' + b[0] + '">' + esc(b[1]) + '</a>'; }).join('') + '</div>';
      hc.parentNode.insertBefore(mob, hc.nextSibling);
    }
  }

  function run() {
    if (document.body.classList.contains('sqs-edit-mode-active')) return;
    if (SHOW_GIFTS) { desktop(); budgetChips(); }
    mobile();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
  if (SHOW_GIFTS) window.addEventListener('load', budgetChips);
})();

} catch (e) { console.error('[Nice Try] 45-gifts-menu-desktop-dropdown-mobile-menu-mobile-m.js', e); }

/* ==== 47-free-shipping-gauge-in-the-added-to-cart-pop-up-.js ==== */
try {
(function () {
  var THRESHOLD = window.NT_FS || 100;
  var COLORS = ['#FF5E3D', '#5C111E', '#F8C9CD', '#F7E6D3', '#FFFFFF'];
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function money(n) { return '$' + n.toFixed(2).replace(/\.00$/, ''); }

  // ---------- confetti ----------
  function confetti(originEl) {
    if (reduceMotion || !document.body.animate) return;
    var r = originEl.getBoundingClientRect();
    var x0 = r.left + r.width / 2, y0 = r.top + r.height / 2;
    for (var i = 0; i < 46; i++) {
      var p = document.createElement('div');
      p.className = 'nt-confetti';
      p.style.background = COLORS[i % COLORS.length];
      if (i % 3 === 0) { p.style.width = '6px'; p.style.height = '12px'; }
      document.body.appendChild(p);
      var ang = Math.random() * Math.PI * 2;
      var dist = 70 + Math.random() * 130;
      var dx = Math.cos(ang) * dist, dy = Math.sin(ang) * dist - 60;
      var rot = (Math.random() * 720 - 360) + 'deg';
      var anim = p.animate([
        { transform: 'translate(' + x0 + 'px,' + y0 + 'px) rotate(0deg)', opacity: 1 },
        { transform: 'translate(' + (x0 + dx) + 'px,' + (y0 + dy) + 'px) rotate(' + rot + ')', opacity: 1, offset: .55 },
        { transform: 'translate(' + (x0 + dx * 1.15) + 'px,' + (y0 + dy + 160) + 'px) rotate(' + rot + ')', opacity: 0 }
      ], { duration: 1300 + Math.random() * 500, easing: 'cubic-bezier(.15,.7,.3,1)' });
      anim.onfinish = (function (el) { return function () { el.remove(); }; })(p);
    }
  }
  window.__ntConfetti = confetti;

  // ---------- prices: sku -> unit price (sale-aware), cached for 10 minutes ----------
  var priceCache = null;
  function loadPrices() {
    if (priceCache) return Promise.resolve(priceCache);
    try {
      var c = JSON.parse(sessionStorage.getItem('nt_prices3') || 'null');
      if (c && Date.now() - c.t < 600000) { priceCache = c.m; return Promise.resolve(priceCache); }
    } catch (e) {}
    var map = {};
    function page(url, n) {
      return fetch(url, { credentials: 'same-origin' }).then(function (r) { return r.json(); }).then(function (j) {
        (j.items || []).forEach(function (it) {
          (it.variants || []).forEach(function (v) {
            var m = v.onSale && v.salePriceMoney ? v.salePriceMoney : v.priceMoney;
            if (v.sku && m) map[v.sku] = { p: parseFloat(m.value), w: parseFloat(v.weight) || 0, g: /gift card/i.test(it.title || '') };
          });
        });
        var pg = j.pagination;
        if (pg && pg.nextPage && n < 20) return page(pg.nextPageUrl + (pg.nextPageUrl.indexOf('?') < 0 ? '?' : '&') + 'format=json', n + 1);
      });
    }
    return page('/shop?format=json', 0).then(function () {
      priceCache = map;
      try { sessionStorage.setItem('nt_prices3', JSON.stringify({ t: Date.now(), m: map })); } catch (e) {}
      return map;
    });
  }
  // US shipping tiers (max lb, price), copied from Standard Shipping in Commerce > Shipping. Update both if rates change.
  var SHIP_TIERS = [[0.5, 5], [1.5, 7], [3, 10], [5, 14]], SHIP_OVER = 20;
  function shipFor(lb) { for (var i = 0; i < SHIP_TIERS.length; i++) if (lb <= SHIP_TIERS[i][0]) return SHIP_TIERS[i][1]; return SHIP_OVER; }
  // Returns { sub: cart subtotal, ship: US shipping in dollars, or null when free or when any item has no weight }
  function cartSubtotal() {
    return Promise.all([
      fetch('/api/commerce/shopping-cart', { credentials: 'same-origin', cache: 'no-store' }).then(function (r) { return r.json(); }),
      loadPrices()
    ]).then(function (res) {
      var cart = res[0], prices = res[1], sum = 0, lb = 0, known = true;
      (cart.entries || []).forEach(function (e) {
        var sku = e.chosenVariant && e.chosenVariant.sku, q = e.quantity || 1, it = sku && prices[sku];
        if (it) { sum += it.p * q; lb += it.w * q; if (!(it.w > 0) && !it.g) known = false; } else { known = false; }
      });
      return { sub: sum, ship: known && lb > 0 && sum < THRESHOLD ? shipFor(lb) : null };
    });
  }
  window.__ntShipQuote = cartSubtotal;
  function parseMoney(t) { var m = (t || '').replace(/,/g, '').match(/(\d+(?:\.\d+)?)/); return m ? parseFloat(m[1]) : 0; }

  // ---------- "Added to cart!" pop-up ----------
  function enhancePopup(root) {
    var footer = root.querySelector('.commerce-mini-cart-footer');
    if (!footer || footer.querySelector('.nt-mc-ship')) return;
    var box = document.createElement('div');
    box.className = 'nt-mc-ship';
    box.innerHTML = '<p class="nt-mc-msg">&nbsp;</p><div class="nt-mc-track"><div class="nt-mc-fill"></div></div>';
    footer.insertBefore(box, footer.firstChild);
    var title = root.querySelector('.commerce-mini-cart-header-title');
    if (title) box.style.color = getComputedStyle(title).color;
    var addedEach = parseMoney((root.querySelector('.commerce-mini-cart-item-price') || {}).textContent);
    var addedQty = parseMoney((root.querySelector('.commerce-mini-cart-item-quantity') || {}).textContent) || 1;
    cartSubtotal().then(function (q) {
      var sub = q.sub;
      if (!box.isConnected) return;
      var left = Math.max(0, THRESHOLD - sub);
      var msg = box.querySelector('.nt-mc-msg');
      if (left > 0) {
        msg.innerHTML = 'Add <strong>' + money(left) + '</strong> more for free shipping' + (q.ship != null ? '<span class="nt-ship-now">US shipping on this order: ' + money(q.ship) + '</span>' : '');
      } else {
        msg.innerHTML = '🎉 <strong>You unlocked free shipping!</strong>';
        box.classList.add('is-free');
      }
      requestAnimationFrame(function () {
        box.querySelector('.nt-mc-fill').style.width = Math.min(100, sub / THRESHOLD * 100).toFixed(1) + '%';
      });
      var before = sub - addedEach * addedQty;
      if (sub >= THRESHOLD && before < THRESHOLD) setTimeout(function () { confetti(box); }, 350);
    }).catch(function () { box.remove(); });
  }
  new MutationObserver(function () {
    var root = document.querySelector('.commerce-mini-cart-root .commerce-mini-cart-footer');
    if (root) enhancePopup(root.closest('.commerce-mini-cart-root'));
  }).observe(document.documentElement, { childList: true, subtree: true });

  // ---------- cart page: celebrate when a quantity change crosses the line ----------
  if (/^\/cart\/?$/.test(location.pathname)) {
    var last = null;
    new MutationObserver(function () {
      var bar = document.getElementById('ntc-ship-bar');
      var msg = bar && bar.querySelector('.ntc-msg');
      if (!msg) return;
      var free = /unlocked/i.test(msg.textContent);
      if (last === false && free) confetti(bar);
      last = free;
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
  }
})();

} catch (e) { console.error('[Nice Try] 47-free-shipping-gauge-in-the-added-to-cart-pop-up-.js', e); }

/* ==== 48-ga4-event-for-gift-guide-clicks-on-the-homepage-.js ==== */
try {
/*
Nice Try: GA4 event for gift-guide clicks on the homepage hero, the "Who are you shopping for?" strip and the header Gifts menu
*/
(function () {
  function where(a) {
    if (a.closest('.nt-gifts-nav')) return 'nav_gifts_menu';
    if (a.closest('.nt-mm-gifts')) return 'mobile_menu_gifts';
    if (location.pathname !== '/') return null;
    if (a.closest('.fe-block-f6f526fdef0099fa4471')) return 'hero_button';
    if (a.closest('.fe-block-12d37fd3322cabb5bd4b')) {
      var h = a.getAttribute('href') || '';
      if (/[?&]price=|gift-card/.test(h)) return 'budget_chip';
      if (/#/.test(h)) return 'persona_chip';
      return 'see_whole_guide';
    }
    if (a.closest('section[data-section-id="6af24ef3e30c0e3170e11e17"]') && /gift-guide|\/shop/.test(a.getAttribute('href') || '')) return 'hero_button';
    return null;
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var loc = where(a);
    if (!loc || typeof window.gtag !== 'function') return;
    window.gtag('event', 'gift_guide_click', {
      click_location: loc,
      link_text: (a.textContent || '').trim().slice(0, 100),
      link_url: a.getAttribute('href'),
      page_path: location.pathname,
      transport_type: 'beacon'
    });
  }, true);
})();

} catch (e) { console.error('[Nice Try] 48-ga4-event-for-gift-guide-clicks-on-the-homepage-.js', e); }

/* ==== 50-holiday-order-by-messaging-before-midnight-ct-de.js ==== */
try {
(function () {
  var CUTOFF = Date.UTC(2026, 11, 17, 6, 0, 0);   // Dec 17, 12:00am Central = end of Dec 16
  var BREAK_START = Date.UTC(2026, 11, 23, 6, 0, 0); // Dec 23, 12:00am Central: holiday break starts
  var BREAK_END = Date.UTC(2027, 0, 2, 6, 0, 0);     // Jan 2, 12:00am Central: holiday-break bar message ends (Kristin, 12/23). Shipping resumes Sat, Jan 2 (Kristin, 12/25).
  var now = Date.now();
  if (now >= BREAK_END) return;
  var before = now < CUTOFF;
  var onBreak = now >= BREAK_START;

  // Count down the days left to order (Central time)
  function ntCountdown() {
    var now2 = new Date();
    var m = +new Intl.DateTimeFormat('en-US', { timeZone: 'America/Chicago', month: 'numeric' }).format(now2);
    var d = +new Intl.DateTimeFormat('en-US', { timeZone: 'America/Chicago', day: 'numeric' }).format(now2);
    var left = m === 12 ? 16 - d : 99;
    if (left <= 0) return '<strong>Last day</strong> to order for delivery by Christmas! · ';
    if (left === 1) return 'Order by <strong>tomorrow</strong> (Wed, Dec 16) for delivery by Christmas · ';
    if (left <= 7) return '<strong>' + left + ' days left</strong> to order for delivery by Christmas (order by Wed, Dec 16) · ';
    return 'Order by Wed, Dec 16 for delivery by Christmas · ';
  }
  var BAR_HTML = onBreak
    ? 'We\u2019re on holiday break! Orders placed now ship Sat, Jan 2. <a href="/shop/p/nice-try-e-gift-card">Gift cards</a> are emailed instantly. · '
    : before
    ? ntCountdown()
    : 'Too late to ship? <a href="/shop/p/nice-try-e-gift-card">Gift cards</a> are emailed instantly · ';
  var PDP_HTML = before
    ? ' Arrives by Christmas if you order by Wed, Dec 16.'
    : ' May not arrive by Christmas. <a href="/shop/p/nice-try-e-gift-card">Gift cards</a> are emailed instantly.';

  function bar() {
    var p = document.querySelector('.sqs-announcement-bar-text-inner p');
    if (!p || p.querySelector('.nt-xmas-bar')) return;
    var host = p.querySelector('em') || p;
    var s = document.createElement('span');
    s.className = 'nt-xmas-bar';
    s.innerHTML = BAR_HTML;
    host.insertBefore(s, host.firstChild);
  }
  function pdp() {
    var est = document.getElementById('nt-ship-estimate');
    if (onBreak) return; // during the break the line under Add to Cart says when it ships (25-delivery-estimate)
    if (!est || est.querySelector('.nt-xmas-pdp') || !est.textContent.trim()) return;
    if (getComputedStyle(est).display === 'none') return;
    var s = document.createElement('span');
    s.className = 'nt-xmas-pdp';
    s.innerHTML = PDP_HTML;
    est.appendChild(s);
  }
  function run() { bar(); pdp(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
  var n = 0;
  new MutationObserver(function () { if (n++ < 400) run(); }).observe(document.documentElement, { childList: true, subtree: true });
})();

} catch (e) { console.error('[Nice Try] 50-holiday-order-by-messaging-before-midnight-ct-de.js', e); }

/* ==== 52-shop-cards-that-show-view-options-products-with-.js ==== */
try {
(function () {
  var MAX = window.matchMedia('(max-width: 767px)').matches ? 4 : 5;
  var COLORISH = /colou?r|style|finish|print|pattern/i;
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function img(u, w) { return u + (u.indexOf('?') < 0 ? '?' : '&') + 'format=' + w + 'w'; }

  function build(card, item) {
    var vs = item.variants || [];
    var name = (item.variantOptionOrdering || []).filter(function (n) { return COLORISH.test(n); })[0];
    if (!name) { var a0 = vs[0] && vs[0].attributes; name = a0 && Object.keys(a0).filter(function (n) { return COLORISH.test(n); })[0]; }
    if (!name) return;
    var seen = {}, colors = [];
    vs.forEach(function (v) {
      var val = v.attributes && v.attributes[name];
      if (!val) return;
      if (!seen[val]) { seen[val] = { value: val, image: null, variants: [] }; colors.push(seen[val]); }
      seen[val].variants.push(v);
      var isSet = Object.keys(v.attributes).some(function (k) { return k !== name && /\b(set|pair|bundle)\b/i.test(v.attributes[k]); });
      if (v.mainImage && v.mainImage.assetUrl && (!seen[val].image || (isSet && !seen[val].isSet))) { seen[val].image = v.mainImage.assetUrl; seen[val].isSet = isSet; }
    });
    if (colors.length < 2) return;
    var holder = el('div', 'nt-opts nt-opts-preview');
    var row = el('div', 'nt-opt-row nt-opt-swatches');
    row.setAttribute('aria-label', name);
    var label = el('p', 'nt-opt-label');
    var imgWrap = card.querySelector('.grid-image-wrapper') || card.querySelector('.product-list-image-wrapper');
    var overlay = null, btns = [];
    colors.forEach(function (c, i) {
      var b = el('button', 'nt-swatch');
      b.type = 'button';
      b.title = c.value;
      b.setAttribute('aria-label', name + ': ' + c.value);
      if (c.image) { var im = el('img'); im.src = img(c.image, 100); im.alt = ''; im.loading = 'lazy'; b.appendChild(im); }
      else { b.classList.add('nt-swatch-text'); b.textContent = c.value.slice(0, 2); }
      var out = c.variants.every(function (v) { return !v.unlimited && v.qtyInStock <= 0; });
      if (out) { b.classList.add('is-out'); b.title = c.value + ' (sold out)'; }
      if (i >= MAX) b.classList.add('nt-more-hidden');
      b.addEventListener('click', function (e) {
        e.preventDefault(); e.stopPropagation();
        btns.forEach(function (x) { x.classList.toggle('is-selected', x === b); });
        label.textContent = c.value;
        if (c.image && imgWrap) {
          if (!overlay) { overlay = el('img', 'nt-var-img'); overlay.alt = ''; imgWrap.appendChild(overlay); }
          overlay.src = img(c.image, 750);
          card.classList.add('nt-var-shown');
        }
      });
      btns.push(b); row.appendChild(b);
    });
    if (colors.length > MAX) {
      var more = el('button', 'nt-swatch-more', '+' + (colors.length - MAX));
      more.type = 'button';
      more.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); row.classList.add('is-expanded'); more.remove(); });
      row.appendChild(more);
    }
    holder.appendChild(row); holder.appendChild(label);
    var box = card.querySelector('.product-list-item-add-to-cart');
    box.insertBefore(holder, box.firstChild);
    card.classList.add('nt-has-opts');
  }

  function start() {
    if (document.body.classList.contains('sqs-edit-mode-active')) return;
    Array.prototype.forEach.call(document.querySelectorAll('.product-list-item'), function (card) {
      if (card.dataset.ntVo || !card.querySelector('.sqs-view-options-button') || card.querySelector('fieldset.variant-option select')) return;
      card.dataset.ntVo = '1';
      var a = card.querySelector('a[href*="/p/"]');
      if (!a) return;
      fetch(a.getAttribute('href').split('?')[0] + '?format=json', { credentials: 'same-origin' })
        .then(function (r) { return r.json(); })
        .then(function (j) { if (j && j.item) build(card, j.item); })
        .catch(function () {});
    });
  }
  if (document.readyState !== 'loading') start(); else document.addEventListener('DOMContentLoaded', start);
})();

} catch (e) { console.error('[Nice Try] 52-shop-cards-that-show-view-options-products-with-.js', e); }

/* ==== 53-send-ga4-a-cart-add-event-with-the-product-name-.js ==== */
try {
/*
Nice Try: send GA4 a cart_add event with the product name whenever something is added to the cart
*/
(function(){
  if (window.__ntATC) return; window.__ntATC = 1;
  var MAPKEY = 'nt_items_v1';
  function loadMap(){
    try { var cached = JSON.parse(sessionStorage.getItem(MAPKEY) || 'null'); if (cached) return Promise.resolve(cached); } catch(e){}
    var map = {};
    function page(u){
      return fetch(u).then(function(r){ return r.json(); }).then(function(j){
        (j.items || []).forEach(function(i){
          var v = {};
          (i.variants || []).forEach(function(x){
            var label = [], a = x.attributes || {};
            for (var k in a) label.push(a[k]);
            v[x.sku] = [label.join(' / '), x.priceMoney ? +x.priceMoney.value : null];
          });
          map[i.id] = { t: i.title, v: v };
        });
        var p = j.pagination;
        if (p && p.nextPage) return page(p.nextPageUrl + '&format=json');
      });
    }
    return page('/shop?format=json').then(function(){
      try { sessionStorage.setItem(MAPKEY, JSON.stringify(map)); } catch(e){}
      return map;
    });
  }
  function send(body){
    var b;
    try { b = typeof body === 'string' ? JSON.parse(body) : body; } catch(e){ return; }
    if (!b || !b.itemId) return;
    loadMap().catch(function(){ return {}; }).then(function(m){
      var it = m[b.itemId] || {}, v = (it.v || {})[b.sku] || [];
      var name = it.t;
      if (!name) {
        var h = document.querySelector('.product-meta h1, h1.product-title');
        name = h ? h.textContent : document.title.split(' | ')[0];
      }
      var q = +b.quantity || 1, price = v[1];
      var p = {
        product_name: (name || '').trim(),
        item_variant: v[0] || '',
        item_id: b.sku || b.itemId,
        quantity: q,
        page_path: location.pathname,
        transport_type: 'beacon'
      };
      if (price != null) { p.value = Math.round(price * q * 100) / 100; p.currency = 'USD'; }
      if (window.gtag) window.gtag('event', 'cart_add', p);
    });
  }
  var oo = XMLHttpRequest.prototype.open, os = XMLHttpRequest.prototype.send;
  XMLHttpRequest.prototype.open = function(m, u){ this.__ntm = m; this.__ntu = u; return oo.apply(this, arguments); };
  XMLHttpRequest.prototype.send = function(b){
    try {
      if (/POST/i.test(this.__ntm) && /shopping-cart\/entries/.test(this.__ntu)) {
        var x = this;
        x.addEventListener('load', function(){ if (x.status >= 200 && x.status < 300) send(b); });
      }
    } catch(e){}
    return os.apply(this, arguments);
  };
  var of = window.fetch;
  if (of) window.fetch = function(u, o){
    var r = of.apply(this, arguments);
    try {
      var url = (u && u.url) || String(u);
      if (o && /POST/i.test(o.method || '') && /shopping-cart\/entries/.test(url)) {
        r.then(function(res){ if (res.ok) send(o.body); });
      }
    } catch(e){}
    return r;
  };
})();

} catch (e) { console.error('[Nice Try] 53-send-ga4-a-cart-add-event-with-the-product-name-.js', e); }

/* ==== 55-ships-later-products-tag-a-product-ships-jan-5-a.js ==== */
try {
(function () {
  var MONTHS = { jan:0, january:0, feb:1, february:1, mar:2, march:2, apr:3, april:3, may:4, jun:5, june:5,
                 jul:6, july:6, aug:7, august:7, sep:8, sept:8, september:8, oct:9, october:9,
                 nov:10, november:10, dec:11, december:11 };
  var XMAS_END = Date.UTC(2026, 11, 23, 6, 0, 0); // Dec 23, 12:00am Central (holiday break starts; Christmas line no longer needed)
  var BREAK_START = XMAS_END, BREAK_END = Date.UTC(2027, 0, 2, 6, 0, 0); // during the break everything ships Sat, Jan 2 (changed from Jan 4 on 12/25); later 'ships' tags still show

  function shipDate(el) {
    if (!el) return null;
    var m = null;
    for (var i = 0; i < el.classList.length; i++) {
      m = el.classList[i].match(/^tag-ships-([a-z]+)-(\d{1,2})$/);
      if (m) break;
    }
    if (!m || !(m[1] in MONTHS)) return null;
    var today = new Date(); today.setHours(0, 0, 0, 0);
    var d = new Date(today.getFullYear(), MONTHS[m[1]], +m[2]);
    if (d < today && (today - d) > 60 * 864e5) d.setFullYear(d.getFullYear() + 1);
    if (d < today) return null;
    if (Date.now() >= BREAK_START && Date.now() < BREAK_END && d <= new Date(2027, 0, 2)) return null;
    return d;
  }
  function fmt(d, weekday) {
    return d.toLocaleDateString('en-US', weekday ? { weekday: 'short', month: 'short', day: 'numeric' } : { month: 'short', day: 'numeric' });
  }

  function productPage() {
    var pd = document.querySelector('.product-detail');
    var d = shipDate(pd);
    if (!d) return;
    var est = document.getElementById('nt-ship-estimate');
    if (!est || est.getAttribute('data-nt-later')) return;
    est.setAttribute('data-nt-later', '1');
    var html = 'Coming soon! This one ships around <strong>' + fmt(d, true) + '</strong>.';
    if (Date.now() < XMAS_END) {
      html += '<span class="nt-xmas-pdp nt-later-xmas"> It won’t arrive by Christmas. Need a gift sooner? <a href="/shop/p/nice-try-e-gift-card">Gift cards</a> are emailed instantly.</span>';
    }
    est.innerHTML = html;
  }

  function shopCards() {
    document.querySelectorAll('.product-list-item').forEach(function (li) {
      if (li.classList.contains('nt-ships-later')) return;
      var d = shipDate(li);
      if (!d) return;
      var img = li.querySelector('.product-list-image-wrapper');
      if (!img) return;
      img.setAttribute('data-nt-ships', 'Ships ' + fmt(d, false));
      li.classList.add('nt-ships-later');
    });
  }

  function run() { productPage(); shopCards(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
  var n = 0;
  new MutationObserver(function () { if (n++ < 600) run(); }).observe(document.documentElement, { childList: true, subtree: true });
})();

} catch (e) { console.error('[Nice Try] 55-ships-later-products-tag-a-product-ships-jan-5-a.js', e); }

/* ==== 57-shop-categories-menu-desktop-dropdown-mobile-acc.js ==== */
try {
(function () {
  var CATS = [
    ['/shop', 'All'],
    ['/shop?best=1', 'Bestsellers'],
    ['/shop/decor', 'Home Accessories'],
    ['/shop/books', 'Books'],
    ['/shop/office-organization', 'Office + Stationery'],
    ['/shop/bath-body', 'Bath + Body'],
    ['/shop/games-activities', 'Games + Activities'],
    ['/shop/accessories-bags', 'Accessories + Bags'],
    ['/shop/greeting-cards', 'Greeting Cards'],
    ['/shop/gift-cards', 'Gift Cards'],
    ['/shop?sale=1', 'Sale']
  ];
  function links() { return CATS.map(function (c) { return '<a href="' + c[0] + '">' + c[1] + '</a>'; }).join(''); }
  function track(where, a) {
    if (!window.gtag || !a) return;
    window.gtag('event', 'shop_menu_click', {
      click_location: where, link_text: (a.textContent || '').replace(/[→+]/g, '').trim(),
      link_url: a.getAttribute('href'), page_path: location.pathname, transport_type: 'beacon'
    });
  }
  function desktop() {
    var top = null;
    document.querySelectorAll('.header-display-desktop .header-nav-list .header-nav-item > a').forEach(function (a) {
      if ((a.getAttribute('href') || '').replace(/\/$/, '') === '/shop') top = a;
    });
    if (!top) return;
    var item = top.parentElement;
    if (item.classList.contains('nt-shop-nav')) return;
    item.classList.add('nt-gifts-nav', 'nt-shop-nav');
    top.setAttribute('aria-haspopup', 'true'); top.setAttribute('aria-expanded', 'false');
    var caret = document.createElement('span');
    caret.className = 'nt-caret'; caret.setAttribute('aria-hidden', 'true'); caret.textContent = '▾';
    top.appendChild(caret);
    var panel = document.createElement('div');
    panel.className = 'nt-gifts-panel';
    panel.innerHTML = '<div class="nt-gifts-inner"><div class="nt-gp-col"><p class="nt-gp-h">Shop by category</p>' + links() + '</div></div>';
    item.appendChild(panel);
    panel.addEventListener('click', function (e) { track('shop_menu', e.target.closest('a')); });
    top.addEventListener('click', function (e) {
      if (window.matchMedia('(hover: none)').matches && !item.classList.contains('is-open')) {
        e.preventDefault(); item.classList.add('is-open'); top.setAttribute('aria-expanded', 'true');
      }
    });
    item.addEventListener('mouseenter', function () { top.setAttribute('aria-expanded', 'true'); });
    item.addEventListener('mouseleave', function () { item.classList.remove('is-open'); top.setAttribute('aria-expanded', 'false'); });
    document.addEventListener('click', function (e) { if (!item.contains(e.target)) item.classList.remove('is-open'); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') item.classList.remove('is-open'); });
  }
  function mobile() {
    var wrap = document.querySelector('.header-menu .header-menu-nav-wrapper');
    if (!wrap || wrap.querySelector('.nt-mm-shop')) return;
    var old = null;
    wrap.querySelectorAll(':scope > .header-menu-nav-item > a').forEach(function (a) {
      if ((a.getAttribute('href') || '').replace(/\/$/, '') === '/shop') old = a.parentElement;
    });
    if (!old) return;
    var item = document.createElement('div');
    item.className = 'container header-menu-nav-item nt-mm-shop';
    item.innerHTML =
      '<button type="button" class="nt-mm-toggle" aria-expanded="false">Shop<span class="nt-mm-plus" aria-hidden="true">+</span></button>' +
      '<div class="nt-mm-sub">' + links() + '</div>';
    old.parentNode.replaceChild(item, old);
    var btn = item.querySelector('.nt-mm-toggle');
    btn.addEventListener('click', function () {
      var open = item.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    item.querySelector('.nt-mm-sub').addEventListener('click', function (e) { track('mobile_menu_shop', e.target.closest('a')); });
  }
  function run() {
    if (document.body.classList.contains('sqs-edit-mode-active')) return;
    desktop(); mobile();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
  window.addEventListener('load', run);
})();

} catch (e) { console.error('[Nice Try] 57-shop-categories-menu-desktop-dropdown-mobile-acc.js', e); }

/* ==== 59-footer-compact-with-signup-option-b-rebuilds-the.js ==== */
try {
(function () {
  var COLS = [
    ['Shop', [['/shop', 'Shop all'], ['/shop?best=1', 'Bestsellers'], ['/shop/decor', 'Home Accessories'], ['/shop/books', 'Books'], ['/shop/games-activities', 'Games + Activities']]],
    ['Gifts', [['/shop?price=under-25', 'Under $25'], ['/shop/p/nice-try-e-gift-card', 'Gift cards'], ['/shop/greeting-cards', 'Greeting cards']]],
    ['Help', [['/faq', 'Shipping + FAQ'], ['/return-policy', 'Return policy'], ['/privacy-policy', 'Privacy policy'], ['mailto:k@nicetrychi.com', 'k@nicetrychi.com'], ['/about', 'About Nice Try']]]
  ];
  var TAGLINE = 'Cool stuff for coolish people.';
  var NOTE = 'Online only (for now). Chicago storefront coming soon.';
  function build() {
    if (document.body.classList.contains('sqs-edit-mode-active')) return;
    var footer = document.querySelector('footer.sections');
    if (!footer || footer.querySelector('.nt-foot')) return;
    var sec = footer.querySelector('section[data-section-id]');
    var fe = sec && sec.querySelector('.fluid-engine');
    if (!fe) return;
    var isHome = location.pathname === '/' || location.pathname === '';
    var logo = fe.querySelector('.sqs-block-image img');
    var logoSrc = logo ? (logo.getAttribute('data-src') || logo.src) : '';
    var social = fe.querySelector('.sqs-block-socialaccountlinks');
    var news = fe.querySelector('.sqs-block-newsletter');
    var wrap = document.createElement('div');
    wrap.className = 'nt-foot' + ((isHome || !news) ? ' nt-foot-nosignup' : '');
    var html = '<div class="nt-foot-row"><div class="nt-foot-brand">' +
      (logoSrc ? '<a href="/" aria-label="Nice Try home"><img class="nt-foot-logo" src="' + logoSrc + (logoSrc.indexOf('?') < 0 ? '?format=300w' : '') + '" alt="Nice Try"></a>' : '') +
      '<p class="nt-foot-tag">' + TAGLINE + '</p></div>';
    COLS.forEach(function (c) {
      html += '<nav class="nt-foot-col nt-foot-col-' + c[0].toLowerCase() + '" aria-label="' + c[0] + '"><p class="nt-foot-h">' + c[0] + '</p><ul>' +
        c[1].map(function (l) { return '<li><a href="' + l[0] + '">' + l[1].replace(/&/g, '&amp;') + '</a></li>'; }).join('') + '</ul></nav>';
    });
    if (!isHome && news) html += '<div class="nt-foot-signup"><p class="nt-foot-h">Get 10% off your first order</p></div>';
    html += '</div><div class="nt-foot-bottom"><span>© ' + new Date().getFullYear() + ' Nice Try · Chicago, IL</span><span>' + NOTE + '</span></div>';
    wrap.innerHTML = html;
    if (social) wrap.querySelector('.nt-foot-brand').appendChild(social);
    if (!isHome && news) wrap.querySelector('.nt-foot-signup').appendChild(news);
    fe.parentNode.insertBefore(wrap, fe);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
  window.addEventListener('load', build);
})();

} catch (e) { console.error('[Nice Try] 59-footer-compact-with-signup-option-b-rebuilds-the.js', e); }

/* ==== 61-shop-card-quick-add-v2-every-shop-card-gets-a-ro.js ==== */
try {
(function () {
  var COLORISH = /colou?r|style|finish|print|pattern|material/i;
  var PHONE = window.matchMedia('(max-width: 767px)');
  var shopData = null;
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function plural(n, w) { w = (w || 'option').toLowerCase(); if (n === 1) return n + ' ' + w; return n + ' ' + (/s$/.test(w) ? w : (/[^aeiou]y$/.test(w) ? w.slice(0, -1) + 'ies' : w + 's')); }
  function img(url, w) { return url ? url + (url.indexOf('?') === -1 ? '?' : '&') + 'format=' + w + 'w' : ''; }
  function stop(e) { e.preventDefault(); e.stopPropagation(); }
  function priceOf(v) { var m = v && (v.onSale && v.salePriceMoney ? v.salePriceMoney : v.priceMoney); return m ? +m.value : null; }
  function money(v) { var n = priceOf(v); if (n == null) return ''; return '$' + (n % 1 ? n.toFixed(2) : String(n)); }
  function addLabel(vs) {
    var p = vs.map(priceOf).filter(function (x) { return x != null; });
    if (!p.length) return 'Add to cart';
    if (p.every(function (x) { return x === p[0]; })) return 'Add to cart · ' + money(vs[0]);
    var min = vs.reduce(function (a, b) { return priceOf(a) <= priceOf(b) ? a : b; });
    return 'Add to cart · from ' + money(min);
  }
  function done(plus) { plus.textContent = '✓'; plus.classList.add('is-done'); setTimeout(function () { plus.textContent = '+'; plus.classList.remove('is-done'); }, 1600); }
  function loadShop() {
    if (shopData) return shopData;
    var map = {};
    function page(u) {
      return fetch(u).then(function (r) { return r.json(); }).then(function (j) {
        (j.items || []).forEach(function (i) { map[i.id] = i; });
        var p = j.pagination; if (p && p.nextPage) return page(p.nextPageUrl + '&format=json');
      });
    }
    shopData = page('/' + location.pathname.split('/')[1] + '?format=json').then(function () { return map; }).catch(function () { return map; });
    return shopData;
  }
  var backdrop = null;
  function open(card) {
    closeAll(card);
    card.classList.add('nt-tray-open');
    var tray = card._ntTray;
    if (tray && PHONE.matches) {
      if (!backdrop) { backdrop = el('div', 'nt-sheet-backdrop'); backdrop.addEventListener('click', function (e) { stop(e); closeAll(null); }); }
      document.body.appendChild(backdrop);
      tray.classList.add('nt-sheet');
      document.body.appendChild(tray);
      document.body.classList.add('nt-sheet-on');
    }
  }
  function close(card) {
    card.classList.remove('nt-tray-open');
    var tray = card._ntTray;
    if (tray && tray.classList.contains('nt-sheet')) {
      tray.classList.remove('nt-sheet');
      card._ntWrap.appendChild(tray);
      if (backdrop && backdrop.parentNode) backdrop.remove();
      document.body.classList.remove('nt-sheet-on');
    }
  }
  function closeAll(except) { document.querySelectorAll('.product-list-item.nt-tray-open').forEach(function (c) { if (c !== except) close(c); }); }
  function makeTray(card, wrap, plus, heading) {
    var tray = el('div', 'nt-tray');
    tray.setAttribute('role', 'dialog'); tray.setAttribute('aria-label', heading);
    var top = el('div', 'nt-tray-top');
    top.appendChild(el('p', 'nt-tray-h', heading));
    var x = el('button', 'nt-tray-x', '×'); x.type = 'button'; x.setAttribute('aria-label', 'Close');
    x.addEventListener('click', function (e) { stop(e); close(card); plus.focus(); });
    top.appendChild(x);
    tray.appendChild(top);
    var prod = el('div', 'nt-tray-prod');
    var t = card.querySelector('.product-list-item-title');
    var pic = wrap.querySelector('img');
    if (pic) { var im = el('img'); im.alt = ''; im.src = pic.currentSrc || pic.src; prod.appendChild(im); }
    prod.appendChild(el('span', '', t ? t.textContent.trim() : ''));
    tray.appendChild(prod);
    tray.addEventListener('click', function (e) { if (!e.target.closest('a')) e.preventDefault(); e.stopPropagation(); });
    plus.addEventListener('click', function (e) { stop(e); open(card); });
    card._ntTray = tray; card._ntWrap = wrap;
    return tray;
  }
  function countLine(card, text) {
    if (card.querySelector('.nt-optcount') || /value|amount/i.test(text)) return;
    var price = card.querySelector('.product-list-item-price');
    if (price) price.insertAdjacentElement('afterend', el('span', 'nt-optcount', text));
  }
  function single(card, wrap, plus, real) {
    var opts = card.querySelector('.nt-opts:not(.nt-opts-preview)');
    if (!opts) return false;
    var fs = Array.prototype.slice.call(card.querySelectorAll('fieldset.variant-option'));
    var names = fs.map(function (f) { return f.getAttribute('data-variant-option-name') || 'option'; });
    var tray = makeTray(card, wrap, plus, 'Pick a ' + names.join(' + ').toLowerCase());
    tray.appendChild(opts);
    var add = el('button', 'nt-tray-add', 'Add to cart'); add.type = 'button';
    add.addEventListener('click', function (e) {
      stop(e);
      var missing = fs.some(function (f) { var s = f.querySelector('select'); return s && !s.value; });
      real.click();
      if (!missing) setTimeout(function () { close(card); done(plus); }, 350);
    });
    tray.appendChild(add);
    wrap.appendChild(tray);
    var rows = opts.querySelectorAll('.nt-opt-row');
    countLine(card, Array.prototype.map.call(rows, function (r, i) { return plural(r.querySelectorAll('button:not(.nt-swatch-more)').length, names[i]); }).join(' · '));
    plus.setAttribute('aria-label', 'Choose ' + names.join(' and ').toLowerCase() + ' and add to cart');
    var pid = card.getAttribute('data-product-id') || card.dataset.productId;
    loadShop().then(function (map) {
      var item = map[pid];
      if (!item || !item.variants) return;
      function update() {
        var vs = item.variants.filter(function (v) {
          return fs.every(function (f, i) { var s = f.querySelector('select'); return !s || !s.value || (v.attributes && v.attributes[names[i]] === s.value); });
        });
        add.textContent = addLabel(vs.length ? vs : item.variants);
      }
      update();
      fs.forEach(function (f) { var s = f.querySelector('select'); if (s) s.addEventListener('change', update); });
      opts.addEventListener('click', function () { setTimeout(update, 0); });
    });
    return true;
  }
  function multi(card, wrap, plus) {
    var link = card.querySelector('a.product-list-item-link, a[href*="/p/"]');
    if (!link) return;
    var href = link.getAttribute('href');
    fetch(href + (href.indexOf('?') < 0 ? '?' : '&') + 'format=json').then(function (r) { return r.json(); }).then(function (j) {
      var item = j.item, variants = item.variants || [];
      if (!variants.length) return;
      var names = item.variantOptionOrdering && item.variantOptionOrdering.length ? item.variantOptionOrdering : Object.keys(variants[0].attributes || {});
      var values = names.map(function (n) { var seen = []; variants.forEach(function (v) { var a = v.attributes && v.attributes[n]; if (a != null && seen.indexOf(a) < 0) seen.push(a); }); return seen; });
      if (!names.length) {
        // no options (e.g. "More stuff you might love" cards, which have no Squarespace add button): + adds directly
        plus.addEventListener('click', function (e) {
          stop(e);
          var v0 = variants[0];
          if (!(v0.unlimited || v0.qtyInStock > 0)) { location.href = href; return; }
          postAdd(item, v0, '').then(function () { done(plus); }).catch(function () { location.href = href; });
        });
        return;
      }
      var pick = {}, overlay = null;
      function inStock(v) { return v.unlimited || v.qtyInStock > 0; }
      function match(sel) { return variants.filter(function (v) { return names.every(function (n) { return !sel[n] || v.attributes[n] === sel[n]; }); }); }
      function imageFor(n, val) {
        var sel = {}; names.forEach(function (k) { if (pick[k]) sel[k] = pick[k]; }); sel[n] = val;
        var v = match(sel).filter(function (x) { return x.mainImage; })[0] || variants.filter(function (x) { return x.attributes[n] === val && x.mainImage; })[0];
        return v && v.mainImage ? v.mainImage.assetUrl : '';
      }
      function isSwatch(n, vals) {
        if (/size/i.test(n)) return false;
        if (COLORISH.test(n)) return true;
        var urls = vals.map(function (val) { var v = variants.filter(function (x) { return x.attributes[n] === val && x.mainImage; })[0]; return v ? v.mainImage.assetUrl : ''; });
        return urls.every(Boolean) && urls.filter(function (u, i) { return urls.indexOf(u) === i; }).length === urls.length;
      }
      var tray = makeTray(card, wrap, plus, 'Pick a ' + names.join(' + ').toLowerCase());
      var label = el('p', 'nt-opt-label');
      var nudge = el('p', 'nt-tray-nudge');
      var groups = [];
      names.forEach(function (n, gi) {
        var sw = isSwatch(n, values[gi]);
        tray.appendChild(el('p', 'nt-tray-sub', n));
        var row = el('div', 'nt-opt-row ' + (sw ? 'nt-opt-swatches' : 'nt-opt-chips'));
        row.setAttribute('role', 'radiogroup'); row.setAttribute('aria-label', n);
        var btns = values[gi].map(function (val) {
          var b = el('button', sw ? 'nt-swatch' : 'nt-chip'); b.type = 'button'; b.title = val; b.dataset.value = val;
          b.setAttribute('role', 'radio'); b.setAttribute('aria-label', n + ': ' + val);
          if (sw) {
            var u = variants.filter(function (x) { return x.attributes[n] === val && x.mainImage; })[0];
            if (u) { var im = el('img'); im.src = img(u.mainImage.assetUrl, 100); im.alt = ''; im.loading = 'lazy'; b.appendChild(im); }
            else { b.classList.add('nt-swatch-text'); b.textContent = val.slice(0, 2); }
          } else b.textContent = val;
          b.addEventListener('click', function (e) {
            stop(e);
            if (b.classList.contains('is-off')) return;
            pick[n] = val; nudge.textContent = '';
            if (sw) {
              var url = imageFor(n, val);
              if (url) {
                if (!overlay) { overlay = el('img', 'nt-qa-var-img'); overlay.alt = ''; wrap.appendChild(overlay); }
                overlay.src = img(url, 750);
                var thumb = tray.querySelector('.nt-tray-prod img'); if (thumb) thumb.src = img(url, 100);
              }
            }
            sync();
          });
          row.appendChild(b);
          return b;
        });
        tray.appendChild(row);
        groups.push({ name: n, btns: btns });
      });
      tray.appendChild(label);
      var add = el('button', 'nt-tray-add', 'Add to cart'); add.type = 'button';
      tray.appendChild(add); tray.appendChild(nudge);
      function sync() {
        groups.forEach(function (g) {
          g.btns.forEach(function (b) {
            var val = b.dataset.value, sel = {};
            names.forEach(function (k) { if (pick[k] && k !== g.name) sel[k] = pick[k]; }); sel[g.name] = val;
            var off = !match(sel).some(inStock);
            b.classList.toggle('is-off', off); b.setAttribute('aria-disabled', off ? 'true' : 'false');
            var on = pick[g.name] === val;
            b.classList.toggle('is-selected', on); b.setAttribute('aria-checked', on ? 'true' : 'false');
          });
        });
        label.textContent = names.filter(function (k) { return pick[k]; }).map(function (k) { return pick[k]; }).join(' · ');
        var avail = match(pick).filter(inStock);
        add.textContent = addLabel(avail.length ? avail : match(pick));
      }
      sync();
      add.addEventListener('click', function (e) {
        stop(e);
        var missing = names.filter(function (k) { return !pick[k]; });
        if (missing.length) { nudge.textContent = 'Pick a ' + missing[0].toLowerCase() + ' ↑'; return; }
        var v = match(pick).filter(inStock)[0];
        if (!v) { nudge.textContent = 'That combination is sold out.'; return; }
        var crumb = (document.cookie.match(/(?:^|; )crumb=([^;]+)/) || [])[1] || '';
        add.disabled = true;
        fetch('/api/commerce/shopping-cart/entries?crumb=' + encodeURIComponent(crumb), {
          method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'same-origin',
          body: JSON.stringify({ itemId: item.id, sku: v.sku, quantity: 1, additionalFields: 'null' })
        }).then(function (r) {
          if (!r.ok) throw new Error(r.status);
          close(card); done(plus); bumpCount(1);
          toast(item, v, names.map(function (k) { return pick[k]; }).join(' · '));
        }).catch(function () { location.href = href; }).then(function () { add.disabled = false; });
      });
      wrap.appendChild(tray);
      countLine(card, names.map(function (n, i) { return plural(values[i].length, n); }).join(' · '));
      plus.setAttribute('aria-label', 'Choose ' + names.join(' and ').toLowerCase() + ' and add to cart');
    }).catch(function () { plus.addEventListener('click', function (e) { stop(e); location.href = href; }); });
  }
  function postAdd(item, v, opts) {
    var crumb = (document.cookie.match(/(?:^|; )crumb=([^;]+)/) || [])[1] || '';
    return fetch('/api/commerce/shopping-cart/entries?crumb=' + encodeURIComponent(crumb), {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'same-origin',
      body: JSON.stringify({ itemId: item.id, sku: v.sku, quantity: 1, additionalFields: 'null' })
    }).then(function (r) { if (!r.ok) throw new Error(r.status); bumpCount(1); toast(item, v, opts); });
  }
  function bumpCount(n) {
    document.querySelectorAll('.sqs-cart-quantity, .cart-quantity').forEach(function (q) { q.textContent = q.textContent.replace(/\d+/, function (d) { return String(+d + n); }); });
  }
  function toast(item, v, opts) {
    var old = document.querySelector('.nt-qa-toast'); if (old) old.remove();
    var t = el('div', 'nt-qa-toast'); t.setAttribute('role', 'status');
    var pic = (v.mainImage && v.mainImage.assetUrl) || item.assetUrl || '';
    t.innerHTML = '<div class="nt-qa-toast-h"><span>Added to cart!</span><button type="button" aria-label="Close">×</button></div>' +
      '<div class="nt-qa-toast-item">' + (pic ? '<img alt="" src="' + img(pic, 100) + '">' : '') +
      '<span>' + item.title.replace(/</g, '&lt;') + (opts ? '<small>' + opts.replace(/</g, '&lt;') + '</small>' : '') + '</span><b>' + money(v) + '</b></div>' +
      '<div class="nt-qa-toast-btns"><a href="/cart">View cart</a><a class="is-solid" href="/cart">Checkout</a></div>';
    t.querySelector('button').addEventListener('click', function () { t.remove(); });
    document.body.appendChild(t);
    setTimeout(function () { if (t.parentNode) t.remove(); }, 7000);
  }
  function setup(card) {
    if (card.dataset.ntQa === 'done') return;
    var wrap = card.querySelector('.product-list-image-wrapper');
    if (!wrap) return;
    var real = card.querySelector('.sqs-add-to-cart-button');
    var view = card.querySelector('.sqs-view-options-button');
    var hasSelect = !!card.querySelector('fieldset.variant-option select');
    var plus = el('button', 'nt-plus', '+'); plus.type = 'button'; plus.setAttribute('aria-label', 'Add to cart');
    if (real && hasSelect) { if (!single(card, wrap, plus, real)) return; }
    else if (real) { plus.addEventListener('click', function (e) { stop(e); real.click(); done(plus); }); }
    else { multi(card, wrap, plus); }
    wrap.appendChild(plus);
    card.classList.add('nt-qa');
    card.dataset.ntQa = 'done';
  }
  function run() { if (document.body.classList.contains('sqs-edit-mode-active')) return; document.querySelectorAll('.product-list-item').forEach(setup); }
  document.addEventListener('click', function (e) { if (!e.target.closest('.nt-tray, .nt-plus')) closeAll(null); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeAll(null); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
  window.addEventListener('load', run);
  var n = 0;
  new MutationObserver(function () { if (n++ < 300) run(); }).observe(document.documentElement, { childList: true, subtree: true });
  var tries = 0, iv = setInterval(function () { run(); if (++tries > 20) clearInterval(iv); }, 500);
})();

} catch (e) { console.error('[Nice Try] 61-shop-card-quick-add-v2-every-shop-card-gets-a-ro.js', e); }

/* ==== 63-about-page-upgrades-runs-only-on-about.js ==== */
try {
(function () {
  if (location.pathname.replace(/\/$/, '') !== '/about') return;
  var TEST = [
    ['Does it earn its spot?', 'Useful, beautiful or just plain delightful. It has to be really good at at least one of those.'],
    ['Will someone ask about it?', 'The best objects start conversations. If it’s forgettable, it’s out.'],
    ['Would we keep it?', 'The true test, and honestly the biggest risk to inventory.'],
    ['Is it from someone small?', 'Independent studios and makers first, wherever possible.']
  ];
  var MAKERS = [['union-made','Union Made'],['one-and-only-paper','One & Only Paper'],['editions-sulo','Editions Sulo'],['nose-dive','Nose Dive'],['studio-cravo','Studio Cravo'],['the-cocktail-cabinet','The Cocktail Cabinet'],['cloth-and-paper','Cloth & Paper'],['hindbag','Hindbag'],['summer-solace','Summer Solace'],['dahlia-press','Dahlia Press'],['casa-clara','Casa Clara'],['slowdown-studio','Slowdown Studio'],['54-celsius','54 Celsius'],['encasa','Encasa'],['areaware','Areaware'],['hoptimist','Hoptimist'],['magda-made','Magda Made'],['three-plumes','Three Plumes'],['yamato-indigo','Yamato Indigo'],['bd-barcelona','BD Barcelona'],['soda-glass-house','Soda Glass House'],['holmbacknordentoft','HolmbäckNordentoft'],['break-the-mould-magasin','Break The Mould'],['maegen','MÆGEN'],['pretti-cool','Pretti.Cool'],['dusk','Dusk'],['back-of-beyond-press','Back of Beyond Press'],['art-of-play','Art of Play'],['phaidon','Phaidon'],['upton','Upton'],['ep-design-studio','EP Design Studio'],['holcomb','Holcomb'],['choice-blooms','Choice Blooms'],['luxe-b-co','Luxe B Co'],['guten-co','Guten Co.'],['gry-mattr-by-joe-mimran','Gry Mattr'],['botanica','Botanica'],['tutu-home','Tutu Home'],['brass-monkey','Brass Monkey'],['jonathan-adler','Jonathan Adler']];
  var HERO_BLOCK = '.fe-block-ef7632c8add6961cf330';
  var S_INTRO = '67b10a5d000b0715d9193b84', S_PEOPLE = '6a5a3f053feaf73d039431bb', S_CONTACT = '67b10a5e000b0715d9193b89';
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
  // a product's first real photo (the "main image" setting can point at an empty placeholder)
  function pic(i) { var a = (i.items && i.items[0] && i.items[0].assetUrl) || i.assetUrl || ''; return /\/$/.test(a) ? '' : a; }
  function sec(id) { return document.querySelector('section[data-section-id="' + id + '"]'); }
  function loadItems() {
    var all = [];
    function page(u) { return fetch(u).then(function (r) { return r.json(); }).then(function (j) { all = all.concat(j.items || []); var p = j.pagination; if (p && p.nextPage) return page(p.nextPageUrl + '&format=json'); }); }
    return page('/shop?format=json').then(function () { return all; }).catch(function () { return all; });
  }
  function collage(items) {
    var blk = document.querySelector(HERO_BLOCK);
    if (!blk || blk.querySelector('.ntA-collage')) return;
    // skip products that are sold out for good (sold out + tagged "not-restocking")
    function gone(i) { return (i.tags || []).indexOf('not-restocking') > -1 && !(i.variants || []).some(function (v) { return v.unlimited || v.qtyInStock > 0; }); }
    var list = items.filter(function (i) { return pic(i) && !gone(i) && !/gift card|greeting card|blank/i.test(i.title); });
    list = list.filter(function (i) { return (i.tags || []).indexOf('bestseller') > -1; }).concat(list.filter(function (i) { return (i.tags || []).indexOf('bestseller') < 0; }));
    // deal products out round-robin by maker, so puzzles, throws, recipe cards etc. never sit together
    var groups = {}, order = [];
    list.forEach(function (i) { var m = ((i.tags || []).filter(function (t) { return /^author-/.test(t); })[0] || i.id).toLowerCase(); if (!groups[m]) { groups[m] = []; order.push(m); } groups[m].push(i); });
    var pool = [], left = true;
    while (left) { left = false; order.forEach(function (m) { if (groups[m].length) { pool.push(groups[m].shift()); left = true; } }); }
    var grid = document.createElement('div');
    grid.className = 'ntA-collage';
    blk.style.position = 'relative'; blk.style.overflow = 'hidden'; blk.style.background = '#F7E6D3';
    Array.prototype.forEach.call(blk.querySelectorAll('img'), function (im) { im.style.visibility = 'hidden'; });
    blk.appendChild(grid);
    var DESK_COLS = 4;
    function layout() {
      var w = blk.clientWidth, h = blk.clientHeight;
      if (!w || !h) return;
      var cols, tile, rows;
      if (window.matchMedia('(min-width: 768px)').matches) {
        // desktop: the section is sized to whole rows of square photos (see deskFit), so fill it top to bottom
        cols = DESK_COLS; tile = w / cols; rows = Math.max(1, Math.ceil(h / tile - 0.02));
      } else {
        // pick 3 or 4 columns, whichever lets whole square tiles fill the height most exactly
        var best = null;
        [3, 4].forEach(function (c) { var t = w / c, r = Math.max(1, Math.round(h / t)), miss = Math.abs(r * t - h); if (!best || miss < best.miss) best = { c: c, t: t, r: r, miss: miss }; });
        cols = best.c; tile = best.t; rows = best.r;
      }
      grid.style.gridTemplateColumns = 'repeat(' + cols + ', 1fr)';
      var need = rows * cols;
      if (grid.children.length !== need) {
        grid.innerHTML = pool.slice(0, need).map(function (i) {
          return '<a href="' + i.fullUrl + '" aria-label="' + esc(i.title) + '"><img loading="lazy" alt="" src="' + pic(i) + '?format=500w"></a>';
        }).join('');
      }
      grid.style.top = window.matchMedia('(min-width: 768px)').matches ? '0px' : Math.round((h - rows * tile) / 2) + 'px';
    }
    // phones: shrink the photo block to 2 rows of square photos (moving the content below it up) so the headline shows without scrolling
    var fe = blk.closest('.fluid-engine'), orig = null;
    function phoneFit() {
      if (!fe) return;
      var kids = Array.prototype.filter.call(fe.children, function (c) { return c.classList && c.classList.contains('fe-block'); });
      if (!orig) orig = { rows: fe.style.gridTemplateRows, col: blk.style.gridColumn, row: blk.style.gridRow, kids: kids.map(function (c) { return [c, c.style.gridRow]; }) };
      fe.style.gridTemplateRows = orig.rows; blk.style.gridColumn = orig.col; blk.style.gridRow = orig.row; orig.kids.forEach(function (k) { k[0].style.gridRow = k[1]; });
      if (!window.matchMedia('(max-width: 767px)').matches) return;
      blk.style.gridColumn = '1 / -1'; // full width, edge to edge
      var cs = getComputedStyle(fe), rows = cs.gridTemplateRows.split(' ').map(parseFloat), gap = parseFloat(cs.rowGap) || 0;
      var bs = getComputedStyle(blk), start = parseInt(bs.gridRowStart, 10), end = parseInt(bs.gridRowEnd, 10);
      if (!start || !end || end - start < 3) return;
      var target = blk.clientWidth / 3 * 2, n = 0, h = 0;
      while (start - 1 + n < rows.length && h < target - 1) { h += rows[start - 1 + n] + (n ? gap : 0); n++; }
      var k = (end - start) - n - 1; if (k <= 0) return; // one empty row stays as space under the photos
      kids.forEach(function (c) {
        if (c === blk) { c.style.gridRow = start + ' / ' + (start + n); return; }
        var s = getComputedStyle(c), a = parseInt(s.gridRowStart, 10), b = parseInt(s.gridRowEnd, 10);
        if (a >= end) c.style.gridRow = (a - k) + ' / ' + (b - k);
      });
      rows.splice(start - 1 + n, k);
      fe.style.gridTemplateRows = rows.map(function (r) { return r + 'px'; }).join(' ');
    }
    // desktop: stack the text blocks snugly (one row apart), then make the section exactly N rows of square photos tall,
    // with the text centred in it, so no peach shows and there's no extra height
    function deskFit() {
      if (!fe || !window.matchMedia('(min-width: 768px)').matches) return;
      var kids = orig.kids.map(function (k) { return k[0]; }).filter(function (c) { return c !== blk; });
      if (!kids.length) return;
      var cs = getComputedStyle(fe), gap = parseFloat(cs.rowGap) || 0;
      var rowH = parseFloat(cs.gridTemplateRows.split(' ')[0]) || 30, pitch = rowH + gap;
      kids.sort(function (x, y) { return parseInt(getComputedStyle(x).gridRowStart, 10) - parseInt(getComputedStyle(y).gridRowStart, 10); });
      var spans = kids.map(function (c) { var inner = c.querySelector('.sqs-html-content') || c; return Math.max(1, Math.ceil((inner.scrollHeight + gap) / pitch)); });
      var textRows = spans.reduce(function (a, b) { return a + b; }, 0) + (kids.length - 1); // one empty row between blocks
      var tile = blk.clientWidth / DESK_COLS;
      var minRows = textRows + 2; // at least a row of breathing room above and below
      var H = Math.ceil((minRows * pitch - gap) / tile - 0.02) * tile;
      var total = Math.max(minRows, Math.floor((H + gap) / pitch));
      var row = 1 + Math.max(1, Math.floor((total - textRows) / 2));
      kids.forEach(function (c, i) { c.style.gridRow = row + ' / ' + (row + spans[i]); row += spans[i] + 1; });
      var rows = []; for (var i = 0; i < total; i++) rows.push(rowH);
      rows[total - 1] = Math.max(0, H - (total - 1) * pitch); // last row soaks up the remainder so the height is exact
      fe.style.gridTemplateRows = rows.map(function (r) { return r + 'px'; }).join(' ');
      blk.style.gridRow = '1 / ' + (total + 1);
    }
    phoneFit(); deskFit(); layout();
    var t; window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(function () { phoneFit(); deskFit(); layout(); }, 150); });
  }
  function sections() {
    var s1 = sec(S_INTRO);
    if (s1 && !document.getElementById('ntA-quote')) {
      s1.insertAdjacentHTML('afterend',
        '<div class="ntA ntA-quote" id="ntA-quote"><p>Good taste isn’t worth a damn if it doesn’t make you happy.</p><small>The whole idea, more or less</small></div>' +
        '<div class="ntA ntA-test"><p class="ntA-eyebrow on-cream">Our (very scientific) process</p><h2 class="ntA-h">How stuff gets in here</h2><p class="ntA-sub">There’s no buying team and no algorithm. Everything passes the same four questions before it makes the shelf.</p><div class="ntA-grid4">' +
        TEST.map(function (c, i) { return '<div class="ntA-card"><b>0' + (i + 1) + '</b><h3>' + c[0] + '</h3><p>' + c[1] + '</p></div>'; }).join('') + '</div></div>');
    }
    // "Our (coolish) people" -> "Our coolish people"
    var ps = sec(S_PEOPLE);
    if (ps) Array.prototype.forEach.call(ps.querySelectorAll('h1, h2, h3'), function (hd) {
      var w = document.createTreeWalker(hd, NodeFilter.SHOW_TEXT), tn;
      while ((tn = w.nextNode())) tn.nodeValue = tn.nodeValue.replace(/\((coolish)\)/i, '$1');
    });
    // "Our coolish people" is a Heading 3 in the editor; make it an H2 (heading order for search engines) that still looks like an H3
    if (ps) Array.prototype.forEach.call(ps.querySelectorAll('h3'), function (h3) {
      if (!/our \(?coolish\)? people/i.test(h3.textContent)) return;
      var h2 = document.createElement('h2');
      Array.prototype.forEach.call(h3.attributes, function (a) { h2.setAttribute(a.name, a.value); });
      h2.innerHTML = h3.innerHTML;
      function look() {
        var probe = document.createElement('h3');
        probe.textContent = 'x';
        probe.style.cssText = 'position:absolute;visibility:hidden;left:-9999px';
        h2.parentNode.appendChild(probe);
        var cs = getComputedStyle(probe);
        ['fontFamily', 'fontSize', 'fontWeight', 'lineHeight', 'letterSpacing', 'textTransform'].forEach(function (k) { h2.style[k] = cs[k]; });
        probe.remove();
      }
      h3.parentNode.replaceChild(h2, h3);
      look();
      var t; window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(look, 200); });
    });
    // eyebrows above the page's own headings
    [[S_INTRO, /coolish people/i, 'About Nice Try', ''], [S_PEOPLE, /our \(?coolish\)? people/i, 'Meet the (whole) team', 'on-ink'], [S_CONTACT, /contact us|say hi/i, 'Contact', 'on-cream']].forEach(function (e) {
      var s = sec(e[0]); if (!s) return;
      var hh = Array.prototype.filter.call(s.querySelectorAll('h1, h2, h3'), function (x) { return e[1].test(x.textContent); })[0];
      if (!hh || (hh.previousElementSibling && hh.previousElementSibling.classList.contains('ntA-eyebrow'))) return;
      var eb = document.createElement('p'); eb.className = 'ntA-eyebrow ' + e[3]; eb.textContent = e[2];
      hh.parentNode.insertBefore(eb, hh);
    });
    var sc = sec(S_CONTACT);
    if (sc) {
      var h = sc.querySelector('h1, h2');
      if (h && /contact us/i.test(h.textContent)) h.textContent = 'Say hi.';
      var p = Array.prototype.filter.call(sc.querySelectorAll('p'), function (x) { return /working together/i.test(x.textContent); })[0];
      if (p) { p.textContent = 'Question about an order? A maker we should know about? Press, or just want to talk shop? Send a note and we’ll get back to you soon.'; p.style.color = '#5C111E'; }
    }
  }
  function people(items) {
    var sp = sec(S_PEOPLE);
    if (!sp || sp.querySelector('.ntA-picks')) return;
    var bio = Array.prototype.filter.call(sp.querySelectorAll('p'), function (x) { return /Lake View/.test(x.textContent); })[0];
    if (!bio) return;
    var picks = items.filter(function (i) { return (i.tags || []).indexOf('kristins-pick') > -1; }).slice(0, 4);
    var html = '<div class="ntA ntA-picks">';
    if (picks.length) {
      html += '<p class="lab">Kristin’s picks right now</p><div class="row">' + picks.map(function (i) {
        return '<a href="' + i.fullUrl + '"><img loading="lazy" alt="" src="' + pic(i) + '?format=300w">' + esc(i.title) + '</a>';
      }).join('') + '</div>';
    }
    html += '</div>';
    bio.insertAdjacentHTML('afterend', html);
  }
  function note() {
    var sp = sec(S_PEOPLE);
    if (!sp) return;
    var fe = sp.querySelector('.fluid-engine');
    var photo = Array.prototype.filter.call(sp.querySelectorAll('.fe-block'), function (b) { return b.querySelector('img') && !b.querySelector('.ntA-picks'); })[0];
    if (!fe || !photo) return;
    var n = fe.querySelector('.ntA-note');
    if (!n) {
      n = document.createElement('div'); n.className = 'ntA-note'; n.setAttribute('aria-hidden', 'true');
      n.innerHTML = '<span>This is all her fault.</span><svg viewBox="0 0 150 110"><path d="M140 6 C 130 55, 85 92, 18 96" fill="none" stroke="#FF5E3D" stroke-width="3.5" stroke-linecap="round"/><path d="M34 84 L 18 96 L 36 106" fill="none" stroke="#FF5E3D" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      fe.style.position = 'relative';
      fe.appendChild(n);
    }
    var pr = photo.getBoundingClientRect(), fr = fe.getBoundingClientRect();
    var room = fr.right - pr.right;
    n.classList.toggle('is-small', room < 260);
    n.style.left = Math.round(pr.right - fr.left + (room < 260 ? 6 : 14)) + 'px';
    n.style.top = Math.round(pr.top - fr.top + (room < 260 ? 6 : 24)) + 'px';
  }
  function makers(items) {
    var sc = sec(S_CONTACT);
    if (!sc || document.getElementById('ntA-makers')) return;
    var tags = {};
    items.forEach(function (i) { (i.tags || []).forEach(function (t) { if (/^author-/.test(t)) { t = t.toLowerCase(); (tags[t] = tags[t] || []).push(i.id); } }); });
    var nMakers = Object.keys(tags).length;
    // the wall builds itself from the author- tags: names in MAKERS keep their spelling and order, any new studio is added
    // at the end automatically, and a maker with nothing in the shop drops off. Book authors stay out (they're in the count).
    fetch('/shop/books?format=json').then(function (r) { return r.json(); }).then(function (j) { return (j.items || []).map(function (i) { return i.id; }); }).catch(function () { return []; }).then(function (bookIds) {
      if (document.getElementById('ntA-makers')) return;
      var books = {}; bookIds.forEach(function (id) { books[id] = 1; });
      var known = {}, wall = [], A = window.AUTHORS || {}, names = {};
      Object.keys(A).forEach(function (k) { if (A[k] && A[k].name) names[k.toLowerCase()] = A[k].name; }); // display names from the AUTHORS list
      MAKERS.forEach(function (m) { known[m[0]] = 1; if (tags['author-' + m[0]]) wall.push([m[0], names[m[0]] || m[1]]); });
      Object.keys(tags).forEach(function (t) {
        var slug = t.replace(/^author-/, '');
        if (known[slug] || tags[t].every(function (id) { return books[id]; })) return;
        wall.push([slug, names[slug] || slug.split('-').map(function (w) { return w.charAt(0).toUpperCase() + w.slice(1); }).join(' ')]);
      });
      sc.insertAdjacentHTML('beforebegin',
        '<div class="ntA ntA-makers" id="ntA-makers"><p class="ntA-eyebrow">Makers + brands</p><h2 class="ntA-h">Who we stock</h2><p class="ntA-sub">The studios, makers and authors behind everything on our shelves. Tap a name to see what we’ve got from each.</p><div class="ntA-wall">' +
        wall.map(function (m) { return '<a href="/shop?maker=' + m[0] + '">' + esc(m[1]) + '</a>'; }).join('') +
        '</div><div class="ntA-nums"><div><b>' + items.length + '</b>things we’d happily keep</div><div><b>' + nMakers + '</b>makers, studios + authors</div><div><b>1</b>chief try-hard</div><div><b>0</b>private equity firms</div></div></div>');
    });
  }

  function run() {
    if (document.body.classList.contains('sqs-edit-mode-active')) return;
    document.body.classList.add('nt-about');
    if (!document.getElementById('nt-about-fonts')) {
      var l = document.createElement('link'); l.id = 'nt-about-fonts'; l.rel = 'stylesheet';
      l.href = 'https://fonts.googleapis.com/css2?family=Permanent+Marker&family=Reenie+Beanie&display=swap';
      document.head.appendChild(l);
    }
    sections();
    note();
    window.addEventListener('load', note);
    var nt; window.addEventListener('resize', function () { clearTimeout(nt); nt = setTimeout(note, 150); });
    loadItems().then(function (items) { collage(items); people(items); makers(items); note(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();

} catch (e) { console.error('[Nice Try] 63-about-page-upgrades-runs-only-on-about.js', e); }

/* ==== 65-seo-fixes.js ==== */
try {
(function () {
  if (document.body && document.body.classList.contains('sqs-edit-mode-active')) return;
  var path = location.pathname.replace(/\/$/, '') || '/';
  function swapTag(el, tag) {
    if (!el || el.tagName.toLowerCase() === tag) return;
    var cs = getComputedStyle(el), keep = ['font-family', 'font-size', 'font-weight', 'line-height', 'letter-spacing', 'text-transform', 'color', 'margin-top', 'margin-bottom', 'text-align', 'font-style'];
    var n = document.createElement(tag);
    Array.prototype.forEach.call(el.attributes, function (a) { n.setAttribute(a.name, a.value); });
    keep.forEach(function (p) { n.style.setProperty(p, cs.getPropertyValue(p), 'important'); });
    while (el.firstChild) n.appendChild(el.firstChild);
    el.parentNode.replaceChild(n, el);
  }
  function giftGuideAlts() {
    if (path !== '/2026-holiday-gift-guide') return;
    var imgs = Array.prototype.filter.call(document.querySelectorAll('img'), function (i) { return !(i.getAttribute('alt') || '').trim(); });
    if (!imgs.length) return;
    var all = [];
    function page(u) { return fetch(u).then(function (r) { return r.json(); }).then(function (j) { all = all.concat(j.items || []); var p = j.pagination; if (p && p.nextPage) return page(p.nextPageUrl + '&format=json'); }); }
    page('/shop?format=json').then(function () {
      var byUrl = {};
      all.forEach(function (i) { byUrl[i.fullUrl] = i.title; });
      imgs.forEach(function (img) {
        var a = img.closest('a');
        var href = a ? (a.getAttribute('href') || '').replace(/^https?:\/\/[^/]+/, '').replace(/\/$/, '') : '';
        var src = img.getAttribute('data-src') || img.src || '';
        var alt = byUrl[href] || '';
        if (!alt && /stanislav-rozhkov/.test(src)) alt = 'Wrapped holiday gifts piled under a dried-flower Christmas tree';
        if (!alt && /^\/shop\//.test(href)) alt = href.split('/').pop().replace(/-/g, ' ').replace(/\b\w/g, function (c) { return c.toUpperCase(); });
        img.setAttribute('alt', alt); // stays empty for the little 1-2-3 number badges, which are decoration
      });
    }).catch(function () {});
  }
  // one H1 per page: the first stays, any later H1s become H2s (look unchanged)
  function homeHeadings() {
    Array.prototype.forEach.call(document.querySelectorAll('h1'), function (h, i) { if (i > 0) swapTag(h, 'h2'); });
  }
  function shopH1() {
    if (!/^\/shop(\/[^p][^/]*)*$/.test(path) || document.querySelector('h1')) return;
    var h4 = document.querySelector('.fe-block-yui_3_17_2_1_1787863511724_1952 h4');
    if (!h4) return;
    var h1 = document.createElement('h1');
    h1.className = 'nt-sr-only';
    h4.setAttribute('aria-hidden', 'true');
    h4.parentNode.insertBefore(h1, h4);
    function sync() { h1.textContent = h4.textContent.replace(/\s+/g, ' ').trim(); }
    sync();
    new MutationObserver(sync).observe(h4, { childList: true, characterData: true, subtree: true });
  }
  function run() { giftGuideAlts(); homeHeadings(); shopH1(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(run, 0); }); else setTimeout(run, 0);
})();

} catch (e) { console.error('[Nice Try] 65-seo-fixes.js', e); }

/* ==== 67-gift-card-no-shipping-messages-e-gift-cards-are-.js ==== */
try {
(function(){if(/\/shop\/p\/[^/]*gift-card/.test(location.pathname)){document.documentElement.classList.add('nt-giftcard');function k(){var b=document.querySelector('.nt-ship-box');if(b)b.remove();}k();document.addEventListener('DOMContentLoaded',k);setTimeout(k,1500);}})();

} catch (e) { console.error('[Nice Try] 67-gift-card-no-shipping-messages-e-gift-cards-are-.js', e); }

/* ==== 69-shipping-faq-page-faq-styling-header-in-the-poli.js ==== */
try {
(function () {
  if (!/^\/faq\/?$/.test(location.pathname) || window.self !== window.top) return; // not inside the Squarespace editor
  document.documentElement.classList.add('nt-faq');
  var EMAIL = 'k@nicetrychi.com';
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function eyebrow(text) { var p = document.createElement('p'); p.className = 'ntF-eyebrow'; p.textContent = text; return p; }
  function linkEmails(root) {
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n, hits = [];
    while ((n = w.nextNode())) if (n.nodeValue.indexOf(EMAIL) > -1 && !(n.parentNode.closest && n.parentNode.closest('a'))) hits.push(n);
    hits.forEach(function (t) {
      var parts = t.nodeValue.split(EMAIL), frag = document.createDocumentFragment();
      parts.forEach(function (s, i) { if (i) { var a = document.createElement('a'); a.href = 'mailto:' + EMAIL; a.textContent = EMAIL; frag.appendChild(a); } if (s) frag.appendChild(document.createTextNode(s)); });
      t.parentNode.replaceChild(frag, t);
    });
  }
  function run() {
    var art = document.querySelector('article');
    if (!art || art.querySelector('.ntL-hero')) return;
    var secs = art.querySelectorAll('.page-section');
    if (!secs.length) return;
    // header in the same layout as the policy pages: title + short version + quick facts on the left, "On this page" on the right
    var top = secs[0], h1 = top.querySelector('h1, h2');
    var title = h1 ? h1.textContent.trim() : 'Shipping & FAQ';
    var introP = Array.prototype.filter.call(top.querySelectorAll('.sqs-html-content p'), function (p) { return p.textContent.trim().length > 20; })[0];
    var intro = introP ? introP.textContent.trim() : '';
    var hot = new Date() <= new Date(2026, 11, 16, 23, 59);
    var facts = ['Free US shipping over $' + (window.NT_FS || 100), 'Delivery in 4\u20136 days', '30-day returns', 'Ships from Chicago'];
    var toc = [], n = 0;
    Array.prototype.forEach.call(secs, function (s, i) {
      if (!i) return;
      var h = s.querySelector('h3, h2');
      if (!h) return;
      var num = ('0' + (++n)).slice(-2);
      h.id = h.id || 'section-' + h.textContent.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      if (!(h.previousElementSibling && h.previousElementSibling.className === 'ntF-eyebrow')) h.parentNode.insertBefore(eyebrow(num), h);
      toc.push('<li><a href="#' + h.id + '"><span>' + num + '</span>' + esc(h.textContent.trim()) + '</a></li>');
    });
    var hero = document.createElement('section');
    hero.className = 'ntL-hero';
    hero.innerHTML = '<div><p class="ntF-eyebrow">Help</p><h1>' + esc(title) + '</h1>' +
      (intro ? '<p class="ntL-short">' + esc(intro) + '</p>' : '') +
      '<ul class="ntF-facts">' + (Date.now() >= Date.UTC(2026, 11, 23, 6, 0, 0) && Date.now() < Date.UTC(2027, 0, 2, 6, 0, 0) ? '<li class="is-hot">Holiday break: orders ship Sat, Jan 2</li>' : '') + (hot ? '<li class="is-hot">Order by Wed, Dec 16 for Christmas</li>' : '') + facts.map(function (f) { return '<li>' + f + '</li>'; }).join('') + '</ul></div>' +
      (toc.length ? '<nav class="ntL-toc" aria-label="On this page"><p class="ntF-eyebrow">On this page</p><ol>' + toc.join('') + '</ol></nav>' : '');
    top.parentNode.insertBefore(hero, top);
    top.classList.add('ntF-hidden');
    var hdr = document.querySelector('#header, header');
    var hh = hdr ? Math.round(hdr.getBoundingClientRect().bottom) : 0;
    hero.style.paddingTop = (hh + (window.matchMedia('(max-width: 767px)').matches ? 40 : 64)) + 'px';
    linkEmails(art);
    var last = secs[secs.length - 1];
    if (last) last.insertAdjacentHTML('afterend',
      '<section class="ntF-cta"><p class="ntF-eyebrow">Still stuck?</p><h2>Say hi.</h2>' +
      '<p>Questions about an order, a gift or a product? Send us a note and we\u2019ll get back to you.</p>' +
      '<a class="ntF-btn" href="mailto:' + EMAIL + '">Email us</a></section>');
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();

} catch (e) { console.error('[Nice Try] 69-shipping-faq-page-faq-styling-header-in-the-poli.js', e); }

/* ==== 71-privacy-policy-return-policy-pages-styled-to-mat.js ==== */
try {
(function () {
  var PAGES = {
    '/privacy-policy': { short: 'The short version: we never sell your data. Want to see, fix or delete what we have? Email k@nicetrychi.com.', cta: 'Questions about your data?', ctaText: 'Ask us anything about how we handle your information and we’ll get back to you.' },
    '/return-policy': { short: 'The short version: you have 30 days to return unopened items, and if something arrives damaged, we’ll make it right.', cta: 'Need to start a return?', ctaText: 'Email us your order number and what’s going on, and we’ll send you instructions.' }
  };
  var cfg = PAGES[location.pathname.replace(/\/$/, '')];
  if (!cfg || window.self !== window.top) return; // not inside the Squarespace editor
  document.documentElement.classList.add('nt-legal');
  var EMAIL = 'k@nicetrychi.com';
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function linkEmails(root) {
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n, hits = [];
    while ((n = w.nextNode())) if (n.nodeValue.indexOf(EMAIL) > -1 && !(n.parentNode.closest && n.parentNode.closest('a'))) hits.push(n);
    hits.forEach(function (t) {
      var parts = t.nodeValue.split(EMAIL), frag = document.createDocumentFragment();
      parts.forEach(function (s, i) { if (i) { var a = document.createElement('a'); a.href = 'mailto:' + EMAIL; a.textContent = EMAIL; frag.appendChild(a); } if (s) frag.appendChild(document.createTextNode(s)); });
      t.parentNode.replaceChild(frag, t);
    });
  }
  function run() {
    var art = document.querySelector('article');
    if (!art || art.querySelector('.ntL-hero')) return;
    var sec = art.querySelector('.page-section');
    if (!sec) return;
    var title = sec.querySelector('h1, h2'), titleText = title ? title.textContent.trim() : document.title.split('|')[0].trim();
    // the small "Effective ..." line and the title live in their own blocks; hide those and rebuild them in the header
    var date = '';
    Array.prototype.forEach.call(sec.querySelectorAll('.fe-block'), function (b) {
      var t = (b.querySelector('.sqs-html-content') || b).textContent.trim();
      if (title && b.contains(title)) b.classList.add('ntL-hide');
      else if (/^effective\b/i.test(t) && t.length < 60) { date = t; b.classList.add('ntL-hide'); }
    });
    var heads = sec.querySelectorAll('.sqs-html-content h3'), toc = [];
    Array.prototype.forEach.call(heads, function (h, i) {
      var num = ('0' + (i + 1)).slice(-2);
      h.id = h.id || 'section-' + h.textContent.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      var eb = document.createElement('p'); eb.className = 'ntF-eyebrow'; eb.textContent = num;
      h.parentNode.insertBefore(eb, h);
      toc.push('<li><a href="#' + h.id + '"><span>' + num + '</span>' + esc(h.textContent.trim().replace(/\?$/, '')) + '</a></li>');
    });
    var hero = document.createElement('section');
    hero.className = 'ntL-hero';
    hero.innerHTML = '<div><p class="ntF-eyebrow">Legal</p><h1>' + esc(titleText) + '</h1>' + (date ? '<p class="ntL-date">' + esc(date) + '</p>' : '') +
      '<p class="ntL-short">' + esc(cfg.short) + '</p></div>' +
      (toc.length ? '<nav class="ntL-toc" aria-label="On this page"><p class="ntF-eyebrow">On this page</p><ol>' + toc.join('') + '</ol></nav>' : '');
    sec.parentNode.insertBefore(hero, sec);
    // the site header sits on top of the first section: give the new header room for it, and take that room off the old one
    var hdr = document.querySelector('#header, header');
    var hh = hdr ? Math.round(hdr.getBoundingClientRect().bottom) : 0;
    var secPad = parseFloat(getComputedStyle(sec).paddingTop) || 0;
    hero.style.paddingTop = (hh + (window.matchMedia('(max-width: 767px)').matches ? 40 : 64)) + 'px';
    if (secPad > 40) sec.style.paddingTop = '0px';
    // typed "●" bullets become the same orange squares as real lists
    Array.prototype.forEach.call(sec.querySelectorAll('.sqs-html-content p'), function (p) {
      var f = p.firstChild;
      if (f && f.nodeType === 3 && /^\s*[●•▪◦]\s*/.test(f.nodeValue)) { f.nodeValue = f.nodeValue.replace(/^\s*[●•▪◦]\s*/, ''); p.classList.add('ntL-bullet'); }
    });
    linkEmails(art);
    sec.insertAdjacentHTML('afterend',
      '<section class="ntF-cta"><p class="ntF-eyebrow">' + esc(cfg.cta) + '</p><h2>Say hi.</h2><p>' + esc(cfg.ctaText) + '</p>' +
      '<a class="ntF-btn" href="mailto:' + EMAIL + '">Email us</a></section>');
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();

} catch (e) { console.error('[Nice Try] 71-privacy-policy-return-policy-pages-styled-to-mat.js', e); }

/* ==== 73-site-wide-text-colors-by-background-one-rule-per.js ==== */
try {
(function () {
  if (window.self !== window.top) return; // not inside the Squarespace editor
  var MAROON = '#5C111E', CREAM = '#F9F4F0', ORANGE = '#FF5E3D', DEEP = '#BE3517';
  var RULES = {
    light:  { eb: ORANGE, h: MAROON, b: MAROON },
    pink:   { eb: MAROON, h: MAROON, b: MAROON },
    orange: { eb: MAROON, h: CREAM,  b: CREAM },
    maroon: { eb: ORANGE, h: CREAM,  b: CREAM }
  };
  if (document.documentElement.classList.contains('nt-rd')) { RULES.maroon = { eb: ORANGE, h: '#FFFFFF', b: '#FFFFFF' }; } // 2027 redesign: white on maroon
  function rgb(c) { var m = String(c).match(/[\d.]+/g); if (!m) return null; if (m.length > 3 && +m[3] === 0) return null; return m.slice(0, 3).map(Number); }
  function hsla(v) { // Squarespace section color comes as hsla(h,s%,l%,a)
    var m = String(v).match(/hsla?\(([\d.]+),\s*([\d.]+)%,\s*([\d.]+)%/); if (!m) return null;
    var h = +m[1] / 360, s = +m[2] / 100, l = +m[3] / 100;
    function f(n) { var k = (n + h * 12) % 12, a = s * Math.min(l, 1 - l); return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))); }
    return [f(0), f(8), f(4)];
  }
  function kind(c) {
    if (!c) return null;
    var near = function (r, g, b) { return Math.abs(c[0] - r) + Math.abs(c[1] - g) + Math.abs(c[2] - b) < 30; };
    if (near(92, 17, 30)) return 'maroon';
    if (near(255, 94, 61)) return 'orange';
    if (near(248, 201, 205)) return 'pink';
    if (near(249, 244, 240) || near(247, 230, 211) || near(255, 255, 255)) return 'light';
    return null;
  }
  function bgOf(el) {
    for (var e = el; e && e !== document.body; e = e.parentElement) {
      var c = rgb(getComputedStyle(e).backgroundColor);
      if (c) return kind(c);
      if (e.classList && e.classList.contains('page-section')) {
        var sb = e.querySelector(':scope > .section-background');
        if (sb && sb.querySelector('img, video')) return null; // photo behind the whole section
        var cs = sb && rgb(getComputedStyle(sb).backgroundColor);
        return kind(cs || hsla(getComputedStyle(e).getPropertyValue('--siteBackgroundColor')));
      }
    }
    return null;
  }
  function onPhoto(el) { // a photo block placed behind the text in the same grid
    var fe = el.closest('.fluid-engine'); if (!fe) return false;
    var r = el.getBoundingClientRect(), x = r.left + Math.min(20, r.width / 2), y = r.top + r.height / 2;
    return Array.prototype.some.call(fe.children, function (b) {
      if (b.contains(el) || !b.querySelector('img, video')) return false;
      var q = b.getBoundingClientRect(); return x >= q.left && x <= q.right && y >= q.top && y <= q.bottom;
    });
  }
  function skip(el) {
    if (document.documentElement.classList.contains('nt-rd') && el.closest('section[data-section-id^="6a2b14db"], section[data-section-id^="6ab2f2dd"], section[data-section-id^="6a8cc1e3"], section[data-section-id^="6b1d890e"], section[data-section-id^="6b346206"]')) return true; // 2027 redesign colors these in CSS
    return el.closest('section[data-section-id="6b1d890eda79ce4ccc44aa19"], section[data-section-id="6b346206056e9c6b91704ed9"], section[data-section-id="6ab2f2ddb59c901e34f1d1ee"], a, button, .product-list-item, .list-item, .summary-item, .ntF-facts, .ntL-toc, .accordion-item__title, .nt-tray, .nt-sheet, form, footer, header') ||
      el.closest('.fe-block') && parseFloat(getComputedStyle(el.closest('.fe-block')).borderTopWidth) > 0;
  }
  function isEyebrow(el) {
    if (/eyebrow/.test(el.className)) return true;
    var n = el.nextElementSibling, cs = getComputedStyle(el);
    if (cs.textTransform !== 'uppercase' || parseFloat(cs.fontSize) > 15 || el.textContent.trim().length > 40) return false;
    if (n && /^H[1-4]$/.test(n.tagName)) return true;
    // or a small label in its own text block sitting right above a headline block
    var fe = el.closest('.fluid-engine'); if (!fe) return false;
    var r = el.getBoundingClientRect();
    return Array.prototype.some.call(fe.querySelectorAll('h1, h2, h3, h4'), function (h) {
      var q = h.getBoundingClientRect();
      return q.top >= r.bottom - 2 && q.top - r.bottom < 60 && q.left < r.right && q.right > r.left;
    });
  }
  function paint(el, color) {
    if (!color) return;
    el.style.setProperty('color', color, 'important'); el.setAttribute('data-ntc', '1');
    // text colors picked in the editor sit on spans inside the line; bring those along (links keep their own color)
    Array.prototype.forEach.call(el.querySelectorAll('span, strong, em, b, i'), function (k) { if (!k.closest('a')) k.style.setProperty('color', color, 'important'); });
  }
  function run() {
    var art = document.querySelector('article'); if (!art) return;
    var els = art.querySelectorAll('h1, h2, h3, h4, p, .ntA-nums div, [class*="eyebrow"]');
    Array.prototype.forEach.call(els, function (el) {
      if (el.hasAttribute('data-ntc') || skip(el) || !el.textContent.trim()) return;
      if (el.tagName === 'P' && (el.matches('.sqsrte-large, .sqsrte-larger') || parseFloat(getComputedStyle(el).fontSize) >= 28)) return; // big headline-style lines (like Shop by collection) keep their own color, phones included (their font shrinks below 28px there)
      var k = bgOf(el); if (!k || onPhoto(el)) return;
      var r = RULES[k];
      if (isEyebrow(el)) paint(el, r.eb);
      else if (/^H[1-4]$/.test(el.tagName)) paint(el, r.h);
      else if (el.tagName === 'P' && el.closest('.sqs-html-content, .ntL-hero, .ntF-cta, .ntA, [class*="ntA-"]')) paint(el, r.b);
      else if (el.matches('.ntA-nums div')) paint(el, r.b);
    });
  }
  function go() { run(); setTimeout(run, 1200); setTimeout(run, 3000); }
  if (document.readyState === 'complete') go(); else window.addEventListener('load', go);
})();

} catch (e) { console.error('[Nice Try] 73-site-wide-text-colors-by-background-one-rule-per.js', e); }

/* ==== 75-homepage-small-about-us-teaser-placed-just-above.js ==== */
try {
(function () {
  if (window.self !== window.top) return; // not in the page editor
  if (location.pathname.replace(/\/+$/, '') !== '') return; // homepage only

  var TEXT = {
    eyebrow: 'An independent shop in Chicago',
    headline: 'Small shop. Big opinions.',
    body: 'Everything here is picked by hand, mostly from small studios and makers we love. No warehouse, no algorithm, no corporate buyers. Just cool stuff we’d happily keep for ourselves.',
    stats: [
      ['50+', 'independent makers + studios'],
      ['100%', 'picked by hand'],
      ['0', 'private equity firms']
    ],
    button: 'More about us',
    link: '/about'
  };
  var BEFORE = 'section[data-section-id="6a8cc1e372676961a942a90b"]'; // the newsletter sign-up section

  function build() {
    if (document.querySelector('.nt-hi')) return true;
    var target = document.querySelector(BEFORE);
    if (!target) return false;
    var s = document.createElement('section');
    s.className = 'nt-hi';
    s.setAttribute('aria-labelledby', 'nt-hi-h');
    s.innerHTML =
      '<div class="nt-hi-in">' +
        '<p class="nt-hi-eyebrow">' + TEXT.eyebrow + '</p>' +
        '<h2 class="nt-hi-h" id="nt-hi-h">' + TEXT.headline + '</h2>' +
        '<p class="nt-hi-p">' + TEXT.body + '</p>' +
        '<ul class="nt-hi-stats">' +
          TEXT.stats.map(function (x) { return '<li><b>' + x[0] + '</b>' + x[1] + '</li>'; }).join('') +
        '</ul>' +
        '<a class="nt-hi-btn" href="' + TEXT.link + '">' + TEXT.button + '</a>' +
      '</div>';
    target.parentNode.insertBefore(s, target);
    return true;
  }
  if (!build()) {
    var obs = new MutationObserver(function () { if (build()) obs.disconnect(); });
    obs.observe(document.documentElement, { childList: true, subtree: true });
  }
})();

} catch (e) { console.error('[Nice Try] 75-homepage-small-about-us-teaser-placed-just-above.js', e); }

/* ==== 76-color-block-mill-sets-pull-stock-from-the-indivi.js ==== */
try {
/*
Nice Try: Color Block mill sets pull stock from the individual Medium + Large mills.
*/
(function () {
  var ENTRIES = '/api/commerce/shopping-cart/entries';
  var PRODUCT_PATH = '/shop/p/color-block-salt-pepper-mill-maegen';
  // Set SKU -> [Medium SKU, Large SKU]
  var SETS = {
    'SQ9827932': ['SQ2226255', 'SQ5434565'], // Olive + Red
    'SQ3407454': ['SQ7333430', 'SQ4945110'], // Light Blue + Burgundy
    'SQ3832789': ['SQ5930509', 'SQ6250693'], // Lilac + Red
    'SQ0893548': ['SQ7745731', 'SQ5813966'], // Green + Gold
    'SQ7698855': ['SQ0067415', 'SQ4464190'], // Orange + Blue
    'SQ4724217': ['SQ5911876', 'SQ6548886']  // Blue + Red
  };
  var COLOR_TO_SET = {
    'Olive + Red': 'SQ9827932', 'Light Blue + Burgundy': 'SQ3407454', 'Lilac + Red': 'SQ3832789',
    'Green + Gold': 'SQ0893548', 'Orange + Blue': 'SQ7698855', 'Blue + Red': 'SQ4724217'
  };

  // Live stock for the mill: sku -> units available (Infinity if not tracked)
  function getStock() {
    return fetch(PRODUCT_PATH + '?format=json', { credentials: 'same-origin' })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        var s = {};
        ((j.item && j.item.variants) || []).forEach(function (v) {
          s[v.sku] = v.unlimited ? Infinity : (v.qtyInStock || 0);
        });
        return s;
      })
      .catch(function () { return null; });
  }
  function hasStock(s, parts, qty) {
    return !s || (s[parts[0]] >= qty && s[parts[1]] >= qty);
  }
  function bodyFor(data, sku) {
    var d = {}; for (var k in data) d[k] = data[k]; d.sku = sku; return JSON.stringify(d);
  }
  function postEntry(url, data, sku) {
    return window.__ntOrigFetch(url, {
      method: 'POST', credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' }, body: bodyFor(data, sku)
    });
  }
  function parseSet(url, body) {
    if (String(url).indexOf(ENTRIES) === -1 || typeof body !== 'string') return null;
    try { var d = JSON.parse(body); } catch (e) { return null; }
    var parts = d && SETS[d.sku];
    return parts ? { data: d, parts: parts, qty: d.quantity || 1 } : null;
  }

  // 1) Squarespace's own Add to Cart (and anything that clicks it) sends an XHR.
  var xOpen = XMLHttpRequest.prototype.open, xSend = XMLHttpRequest.prototype.send;
  XMLHttpRequest.prototype.open = function (m, u) { this.__ntUrl = u; return xOpen.apply(this, arguments); };
  XMLHttpRequest.prototype.send = function (body) {
    var xhr = this, set = parseSet(xhr.__ntUrl, body);
    if (!set) return xSend.apply(xhr, arguments);
    getStock().then(function (s) {
      if (!hasStock(s, set.parts, set.qty)) { soldOutNote(true); return xSend.call(xhr, bodyFor(set.data, 'SET-SOLD-OUT')); }
      return postEntry(xhr.__ntUrl, set.data, set.parts[0]).then(function (r) {
        if (!r.ok) throw new Error('medium');
        xSend.call(xhr, bodyFor(set.data, set.parts[1]));
      });
    }).catch(function () { xSend.call(xhr, bodyFor(set.data, 'SET-ERROR')); });
  };

  // 2) Custom quick-add buttons that use fetch.
  window.__ntOrigFetch = window.__ntOrigFetch || window.fetch.bind(window);
  window.fetch = function (input, opts) {
    var url = typeof input === 'string' ? input : (input && input.url);
    var set = opts && parseSet(url, opts.body);
    if (!set) return window.__ntOrigFetch.apply(window, arguments);
    return getStock().then(function (s) {
      if (!hasStock(s, set.parts, set.qty)) return postEntry(url, set.data, 'SET-SOLD-OUT');
      return postEntry(url, set.data, set.parts[0]).then(function (r) {
        if (!r.ok) return r;
        return postEntry(url, set.data, set.parts[1]);
      });
    });
  };

  // 3) On the mill page: if the chosen set color is out in either size, say so and disable Add to Cart.
  var note, disabledByUs = false, lastKey = '';
  function soldOutNote(show) {
    var btn = document.querySelector('.product-add-to-cart-button-wrapper .sqs-add-to-cart-button');
    if (!btn) return;
    if (!note) {
      note = document.createElement('p');
      note.className = 'nt-set-note';
      note.style.cssText = 'margin:.6em 0 0;font-size:.85em;color:hsla(350,69%,21%,1);';
      note.textContent = "This color's set is sold out right now. Try another color, or buy the sizes separately.";
      btn.parentNode.appendChild(note);
    }
    note.hidden = !show;
    if (show) { btn.disabled = true; disabledByUs = true; }
    else if (disabledByUs) { btn.disabled = false; disabledByUs = false; }
  }
  if (location.pathname.indexOf(PRODUCT_PATH) === 0) {
    setInterval(function () {
      var size = document.querySelector('select[name="variant-option-Size-select"]');
      var color = document.querySelector('.product-variants select[name="variant-option-Color-select"]');
      if (!size || !color) return;
      var key = size.value + '|' + color.value;
      if (key === lastKey) return;
      lastKey = key;
      var setSku = size.value === 'Set' && COLOR_TO_SET[color.value];
      if (!setSku) { soldOutNote(false); return; }
      getStock().then(function (s) { soldOutNote(!hasStock(s, SETS[setSku], 1)); });
    }, 400);
  }
})();

} catch (e) { console.error('[Nice Try] 76-color-block-mill-sets-pull-stock-from-the-indivi.js', e); }

/* ==== 78-homepage-round-ups-nye-hosting-puzzles-show-prod.js ==== */
try {
(function () {
  var SECTIONS = ['6b1d890eda79ce4ccc44aa19', '6b346206056e9c6b91704ed9', '6ab2f2ddb59c901e34f1d1ee', '6a2b14db35046d6b4eb7ad61'];
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function plural(n, w) { w = w.toLowerCase(); if (n === 1) return '1 ' + w; if (/(s|x|ch|sh)$/.test(w)) return n + ' ' + w + 'es'; if (/[^aeiou]y$/.test(w)) return n + ' ' + w.slice(0, -1) + 'ies'; return n + ' ' + w + 's'; }
  function money(cents) { var d = cents / 100; return '$' + (d % 1 ? d.toFixed(2) : String(d)); }
  function inStock(v) { return v.unlimited || v.qtyInStock > 0; }
  function vPrice(v) { var p = v.onSale ? (v.salePriceMoney || v.salePrice) : (v.priceMoney || v.price); if (p && typeof p === 'object') return Math.round(parseFloat(p.value) * 100); return p || 0; }
  function vImage(v) { var m = v.mainImage || v.image || null; return m && (m.assetUrl || m.url) ? (m.assetUrl || m.url) + '?format=100w' : ''; }
  var cache = {};
  function getProduct(href) { if (!cache[href]) { cache[href] = fetch(href + (href.indexOf('?') > -1 ? '&' : '?') + 'format=json').then(function (r) { return r.json(); }).then(function (j) { return j.item; }); } return cache[href]; }
  // on phones the tray opens as a sheet from the bottom of the screen, same as the shop page (61)
  var PHONE = window.matchMedia('(max-width: 767px)'), backdrop = null;
  function openTray(block) {
    block.classList.add('nt-tray-open');
    var tray = block._ntTray;
    if (!tray || !PHONE.matches) return;
    if (!backdrop) { backdrop = el('div', 'nt-sheet-backdrop'); backdrop.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); closeAll(null); }); }
    document.body.appendChild(backdrop);
    tray.classList.add('nt-sheet');
    document.body.appendChild(tray);
    document.body.classList.add('nt-sheet-on');
  }
  function closeTray(block) {
    block.classList.remove('nt-tray-open');
    var tray = block._ntTray;
    if (!tray || !tray.classList.contains('nt-sheet')) return;
    tray.classList.remove('nt-sheet');
    block._ntWrap.appendChild(tray);
    if (backdrop && backdrop.parentNode) backdrop.parentNode.removeChild(backdrop);
    document.body.classList.remove('nt-sheet-on');
  }
  function closeAll(except) { document.querySelectorAll('.product-block.nt-hp-opts.nt-tray-open').forEach(function (b) { if (b !== except) closeTray(b); }); }
  function setup(block) {
    if (block.classList.contains('nt-hp-opts')) return;
    var selects = block.querySelectorAll('.product-variants select'); if (!selects.length) return;
    var title = block.querySelector('.product-title'); var href = title && title.getAttribute('href');
    var atc = block.querySelector('.sqs-add-to-cart-button'); var imgWrap = block.querySelector('.image-container');
    if (!href || !atc || !imgWrap) return;
    block.classList.add('nt-hp-opts');
    var opts = [].map.call(selects, function (s) { return { select: s, name: s.name, values: [].filter.call(s.options, function (o) { return o.value; }).map(function (o) { return o.value; }) }; });
    var price = block.querySelector('.product-price');
    if (price && !block.querySelector('.nt-optcount')) { var main = opts.reduce(function (a, b) { return b.values.length > a.values.length ? b : a; }); price.parentNode.insertBefore(el('span', 'nt-optcount', plural(main.values.length, main.name)), price.nextSibling); }
    var tray = null, chosen = {}, bypass = false;
    function build(item) {
      var variants = (item.structuredContent && item.structuredContent.variants) || item.variants || [];
      var first = opts[0];
      tray = el('div', 'nt-tray'); tray.tabIndex = -1; tray.style.outline = 'none'; tray.setAttribute('role', 'dialog'); tray.setAttribute('aria-label', 'Pick a ' + first.name.toLowerCase());
      var top = el('div', 'nt-tray-top'); top.appendChild(el('p', 'nt-tray-h', 'Pick a ' + (opts.length > 1 ? 'option' : first.name.toLowerCase())));
      var x = el('button', 'nt-tray-x', '×'); x.type = 'button'; x.setAttribute('aria-label', 'Close');
      x.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); closeTray(block); atc.focus(); });
      top.appendChild(x); tray.appendChild(top);
      // photo + name row (only shown in the phone sheet)
      var prod = el('div', 'nt-tray-prod'), pic = imgWrap.querySelector('img'), thumb = null;
      if (pic) { thumb = el('img'); thumb.alt = ''; thumb.src = pic.currentSrc || pic.src || pic.getAttribute('data-src') || ''; prod.appendChild(thumb); }
      prod.appendChild(el('span', '', title.textContent.trim())); tray.appendChild(prod);
      var box = el('div', 'nt-opts'), add = el('button', 'nt-tray-add'), nudge = el('p', 'nt-tray-nudge', ''); add.type = 'button';
      function match() { return variants.filter(function (v) { return opts.every(function (o) { return !chosen[o.name] || (v.attributes || {})[o.name] === chosen[o.name]; }); }); }
      function full() { return opts.every(function (o) { return chosen[o.name]; }); }
      function refresh() {
        var m = match(); add.textContent = 'Add to cart · ' + money(m.length ? vPrice(m[0]) : vPrice(variants[0] || {}));
        opts.forEach(function (o) {
          o.buttons.forEach(function (b) {
            var val = b.getAttribute('data-value');
            var avail = variants.some(function (v) { var a = v.attributes || {}; if (a[o.name] !== val || !inStock(v)) return false; return opts.every(function (q) { return q === o || !chosen[q.name] || a[q.name] === chosen[q.name]; }); });
            b.classList.toggle('is-out', !avail); b.disabled = !avail;
            var sel = chosen[o.name] === val; b.classList.toggle('is-selected', sel); b.setAttribute('aria-checked', sel ? 'true' : 'false');
          });
          if (o.label) o.label.textContent = chosen[o.name] || '';
        });
      }
      opts.forEach(function (o) {
        var withImg = o.values.map(function (val) { var v = variants.filter(function (v) { return (v.attributes || {})[o.name] === val; })[0]; return v ? vImage(v) : ''; });
        var swatches = opts.length === 1 && !/size/i.test(o.name) && withImg.every(Boolean) && new Set(withImg).size === withImg.length;
        var row = el('div', 'nt-opt-row' + (swatches ? ' nt-opt-swatches' : '')); row.setAttribute('role', 'radiogroup'); row.setAttribute('aria-label', o.name);
        o.buttons = o.values.map(function (val, i) {
          var b = el('button', swatches ? 'nt-swatch' : 'nt-swatch nt-swatch-text', swatches ? null : val); b.type = 'button';
          b.setAttribute('role', 'radio'); b.setAttribute('data-value', val); b.setAttribute('title', val); b.setAttribute('aria-label', o.name + ': ' + val);
          if (swatches) { var im = el('img'); im.alt = ''; im.loading = 'lazy'; im.src = withImg[i]; b.appendChild(im); }
          b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); chosen[o.name] = val; nudge.textContent = ''; if (thumb && withImg[i]) thumb.src = withImg[i]; refresh(); });
          row.appendChild(b); return b;
        });
        box.appendChild(row); o.label = el('p', 'nt-opt-label', ''); box.appendChild(o.label);
      });
      tray.appendChild(box); tray.appendChild(add); tray.appendChild(nudge);
      add.addEventListener('click', function (e) {
        e.preventDefault(); e.stopPropagation();
        if (!full()) { nudge.textContent = 'Pick a ' + opts.filter(function (o) { return !chosen[o.name]; })[0].name.toLowerCase() + ' first.'; return; }
        opts.forEach(function (o) { o.select.value = chosen[o.name]; o.select.dispatchEvent(new Event('change', { bubbles: true })); });
        closeTray(block);
        setTimeout(function () { bypass = true; atc.click(); bypass = false; }, 60);
      });
      tray.addEventListener('click', function (e) { e.stopPropagation(); });
      imgWrap.appendChild(tray); block._ntTray = tray; block._ntWrap = imgWrap; refresh();
    }
    atc.addEventListener('click', function (e) {
      if (bypass) return; e.preventDefault(); e.stopImmediatePropagation(); closeAll(block);
      if (block.classList.contains('nt-tray-open')) { closeTray(block); return; }
      getProduct(href).then(function (item) { if (!tray) build(item); openTray(block); var f = PHONE.matches ? tray : tray.querySelector('button:not([disabled]):not(.nt-tray-x)'); if (f) f.focus({ preventScroll: true }); /* phones: focus the sheet itself so no color looks pre-picked */ });
    }, true);
    atc.setAttribute('aria-label', 'Choose ' + opts[0].name.toLowerCase() + ' and add to cart');
  }
  function run() { if (document.body.classList.contains('sqs-edit-mode-active')) return; SECTIONS.forEach(function (id) { document.querySelectorAll('section[data-section-id="' + id + '"] .product-block').forEach(setup); }); }
  document.addEventListener('click', function () { closeAll(null); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeAll(null); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
  window.addEventListener('load', run);
})();

} catch (e) { console.error('[Nice Try] 78-homepage-round-ups-nye-hosting-puzzles-show-prod.js', e); }

/* ==== 80-restock-tags-every-product-is-assumed-to-be-comi.js ==== */
try {
(function () {
  var TAG = 'not-restocking', LABEL = 'More on their way', CACHE_KEY = 'ntNotRestocking', CACHE_MS = 10 * 60 * 1000;
  function variantsOf(it) { return (it.structuredContent && it.structuredContent.variants) || it.variants || []; }
  function soldOut(it) { var vs = variantsOf(it); return vs.length > 0 && vs.every(function (v) { return !v.unlimited && v.qtyInStock <= 0; }); }
  function tagged(it) { return (it.tags || []).some(function (t) { return String(t).trim().toLowerCase() === TAG; }); }
  function slug(href) { var m = String(href || '').match(/\/shop\/p\/([^\/?#]+)/); return m ? decodeURIComponent(m[1]) : null; }
  function loadGone() {
    try { var c = JSON.parse(sessionStorage.getItem(CACHE_KEY) || 'null'); if (c && Date.now() - c.t < CACHE_MS) return Promise.resolve(c.ids); } catch (e) {}
    var ids = [];
    function page(offset) {
      return fetch('/shop?format=json' + (offset ? '&offset=' + offset : '')).then(function (r) { return r.json(); }).then(function (j) {
        (j.items || []).forEach(function (it) { if (tagged(it) && soldOut(it)) ids.push(it.urlId); });
        if (j.pagination && j.pagination.nextPage && j.pagination.nextPageOffset) return page(j.pagination.nextPageOffset);
      });
    }
    return page('').then(function () { try { sessionStorage.setItem(CACHE_KEY, JSON.stringify({ t: Date.now(), ids: ids })); } catch (e) {} return ids; }).catch(function () { return []; });
  }
  function hide(gone) {
    if (!gone.length) return;
    function isGone(a) { return gone.indexOf(slug(a.getAttribute('href'))) > -1; }
    document.querySelectorAll('.product-list-item').forEach(function (card) { var a = card.querySelector('a[href*="/shop/p/"]'); if (a && isGone(a)) card.classList.add('nt-gone'); });
    document.querySelectorAll('.fe-block, .summary-item, .sqs-block-product').forEach(function (b) { var links = [].slice.call(b.querySelectorAll('a[href*="/shop/p/"]')); if (links.length && links.every(isGone)) b.classList.add('nt-gone'); });
  }
  var keepSoldOut = false;
  function relabel() {
    if (keepSoldOut) return;
    var els = document.querySelectorAll('.product-mark, .sold-out, button, span, p, div');
    for (var i = 0; i < els.length; i++) { var e = els[i]; if (e.children.length) continue; if (/^\s*sold\s*out\s*$/i.test(e.textContent)) e.textContent = LABEL; }
  }
  function productPage() {
    if (!/^\/shop\/p\//.test(location.pathname)) return Promise.resolve();
    return fetch(location.pathname + '?format=json').then(function (r) { return r.json(); }).then(function (j) {
      var it = j.item;
      if (it && tagged(it) && soldOut(it)) {
        keepSoldOut = true; document.body.classList.add('nt-not-restocking');
        document.querySelectorAll('[class*="waitlist"], [class*="Waitlist"]').forEach(function (w) { w.classList.add('nt-gone'); });
      }
    }).catch(function () {});
  }
  var gone = [], timer = null;
  function apply() { hide(gone); relabel(); }
  function soon() { clearTimeout(timer); timer = setTimeout(apply, 150); }
  function start() {
    if (document.body.classList.contains('sqs-edit-mode-active')) return;
    Promise.all([loadGone(), productPage()]).then(function (r) { gone = r[0] || []; apply(); new MutationObserver(soon).observe(document.body, { childList: true, subtree: true }); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

} catch (e) { console.error('[Nice Try] 80-restock-tags-every-product-is-assumed-to-be-comi.js', e); }

/* ==== 82-nice-try-track-clicks-on-the-homepage-round-ups-.js ==== */
try {
/* Nice Try: track clicks on the homepage round-ups, category links, the sale filter and restock signups (GA4 events) */
(function () {
  var ROUNDUPS = {
    '6b1d890eda79ce4ccc44aa19': 'hosting_nye',
    '6b346206056e9c6b91704ed9': 'staying_in',
    '6ab2f2ddb59c901e34f1d1ee': 'fresh_start',
    '6a2b14db35046d6b4eb7ad61': 'stuff_we_love'
  };
  function send(name, params) {
    if (typeof window.gtag !== 'function') return;
    params = params || {};
    params.transport_type = 'beacon';
    window.gtag('event', name, params);
  }
  function txt(el) { return el ? el.textContent.replace(/\s+/g, ' ').trim().slice(0, 100) : ''; }
  function itemName(el) {
    var card = el.closest('.fe-block, .sqs-block-product, .product-block, .nt-tray');
    if (!card) return '';
    return txt(card.querySelector('.product-title, .nt-tray-prod span, h1, h2, h3, h4'));
  }
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;

    // Homepage round-ups
    var sec = t.closest('section[data-section-id]');
    var name = sec && ROUNDUPS[sec.getAttribute('data-section-id')];
    if (name) {
      var action = null;
      if (t.closest('.nt-swatch')) action = 'choose_option';
      else if (t.closest('.sqs-add-to-cart-button, .product-add-to-cart, [class*="add-to-cart"]')) action = 'add_to_cart';
      else if (t.closest('.sqs-block-button, .sqs-button-element--primary, .sqs-button-element--secondary')) action = 'section_button';
      else if (t.closest('a[href]')) action = 'product_link';
      if (action) {
        send('roundup_click', {
          roundup: name,
          click_type: action,
          product_name: action === 'section_button' ? '' : itemName(t),
          link_text: action === 'section_button' ? txt(t.closest('a, button')) : '',
          link_url: t.closest('a[href]') ? t.closest('a[href]').getAttribute('href') : ''
        });
      }
    }

    // Sale: shop page "On sale" toggle and the menu link
    if (t.closest('.nt-sale-btn')) {
      var on = !t.closest('.nt-sale-btn').classList.contains('is-selected');
      send('sale_filter_click', { click_type: on ? 'filter_on' : 'filter_off', page_path: location.pathname });
    } else {
      var a = t.closest('a[href]');
      if (a && /[?&]sale=1/.test(a.getAttribute('href') || '')) {
        send('sale_filter_click', { click_type: 'menu_link', page_path: location.pathname });
      }
    }

    // Category pages: any link to /shop/<category> (not a product page)
    var ca = t.closest('a[href]');
    if (ca) {
      var cm = (ca.getAttribute('href') || '').match(/^(?:https?:\/\/(?:www\.)?nicetrychi\.com)?\/shop\/([a-z0-9-]+)\/?(?:[?#].*)?$/i);
      if (cm && cm[1] !== 'p') {
        var from = 'other';
        var csec = ca.closest('section[data-section-id]');
        if (ca.closest('.header-menu, .header-menu-nav, [class*="nt-mm"]')) from = 'mobile_menu';
        else if (ca.closest('.header-nav, header, #header')) from = 'header_menu';
        else if (ca.closest('.nt-foot, footer, #footer-sections')) from = 'footer';
        else if (csec && /^6a31e8/.test(csec.getAttribute('data-section-id') || '')) from = 'homepage_collections';
        else if (ca.closest('.product-list-category-subnav-container, .nested-category-tree-wrapper, .nt-cats-panel')) from = 'shop_category_list';
        else if (location.pathname === '/') from = 'homepage_other';
        send('category_click', { category: cm[1].toLowerCase(), click_location: from, page_path: location.pathname });
      }
    }

    // Restock ("Notify me") signups on product pages
    var rs = t.closest('.product-restock-notification');
    if (rs && t.closest('button, [type="submit"]')) {
      var em = rs.querySelector('input[type="email"], input[name*="email" i]');
      if (em && /\S+@\S+\.\S+/.test(em.value || '')) {
        send('restock_signup', { product_name: txt(document.querySelector('.product-title, .ProductItem-details-title, h1')), page_path: location.pathname });
      }
    }
  }, true);
})();

} catch (e) { console.error('[Nice Try] 82-nice-try-track-clicks-on-the-homepage-round-ups-.js', e); }

/* ==== 84-nice-try-rocket-taper-candle-holder-optional-4-p.js ==== */
try {
/* Nice Try: Rocket Taper Candle Holder + optional 4-pack of Rocket Taper Candles, chosen on the holder page.
   The holder keeps its own stock; the candles are added to the cart as a second line item.
   The candles' own listing is hidden from the shop and its page sends visitors to the holder. */
(function () {
  var HOLDER_PATH = '/shop/p/rocket-taper-candle-holder-by-lex-pott';
  var HOLDER_ID = '6a95ca9f546eb9508c274c0e';
  var TAPER_PATH = '/shop/p/54-celsius-taper-candles-4-pack';
  var TAPER_ID = '6a95d834c90e0742ca2b79bd';
  var TAPER_PRICE = 15;
  var TAPERS = [['None', null], ['Cream', 'SQ6284393'], ['Orange', 'SQ3450563'], ['Lavender', 'SQ4139046'], ['Black', 'SQ6597460']];
  var path = location.pathname.replace(/\/$/, '');

  // 1) The candles' own page: send people to the holder
  if (path === TAPER_PATH && !/[?&]keep=1/.test(location.search)) {
    location.replace(HOLDER_PATH);
    return;
  }

  // 2) Hide the candles listing from shop grids, search results and product blocks
  function hideTaper() {
    var links = document.querySelectorAll('a[href*="54-celsius-taper-candles-4-pack"]');
    for (var i = 0; i < links.length; i++) {
      var card = links[i].closest('.product-list-item, .grid-item, .summary-item, .sqs-search-page-item, .search-result, .nt-tray-prod, li');
      if (card && !card.closest('.header, header, nav')) card.classList.add('nt-gone-taper');
    }
  }
  var hideQueued = false;
  function queueHide() {
    if (hideQueued) return;
    hideQueued = true;
    requestAnimationFrame(function () { hideQueued = false; hideTaper(); });
  }
  document.addEventListener('DOMContentLoaded', hideTaper);
  new MutationObserver(queueHide).observe(document.documentElement, { childList: true, subtree: true });

  if (path !== HOLDER_PATH) return;

  // 3) Holder page: add a "Candles" choice under Color
  var choice = null; // null = not chosen yet, 'None' or a color
  var prices = null; // holder Color -> price
  var tStock = null; // candle Color -> packs in stock
  fetch(TAPER_PATH + '?format=json', { credentials: 'same-origin' }).then(function (r) { return r.json(); }).then(function (j) {
    tStock = {};
    (j.item.variants || []).forEach(function (v) { tStock[v.attributes.Color] = v.unlimited ? Infinity : (v.qtyInStock || 0); });
    markStock();
  }).catch(function () {});
  function markStock() {
    if (!tStock) return;
    document.querySelectorAll('.nt-rocket-candles .nt-variant-btn').forEach(function (b) {
      var c = b.textContent.replace(/ \(sold out\)$/, '');
      if (c === 'None') return;
      var out = !(tStock[c] > 0);
      b.disabled = out; b.setAttribute('aria-disabled', out ? 'true' : 'false');
      b.title = out ? 'Sold out' : '';
      if (out && choice === c) { choice = null; b.classList.remove('is-selected'); updatePrice(); }
    });
  }
  function qtyWanted() {
    var q = document.querySelector('.product-detail .product-quantity-input input, .ProductItem-details .product-quantity-input input');
    return Math.max(1, parseInt(q && q.value, 10) || 1);
  }
  function money(n) { return '$' + n.toFixed(2); }
  fetch(HOLDER_PATH + '?format=json', { credentials: 'same-origin' }).then(function (r) { return r.json(); }).then(function (j) {
    prices = {};
    (j.item.variants || []).forEach(function (v) {
      prices[v.attributes.Color] = { p: parseFloat(v.priceMoney.value), sale: !!v.onSale };
    });
    updatePrice();
  }).catch(function () {});

  function priceEl() { return document.querySelector('.ProductItem-details .product-price, .product-details .product-price, .product-price'); }
  function updatePrice() {
    var el = priceEl();
    var sel = document.querySelector('select[name="variant-option-Color-select"]');
    if (!el || !prices || !sel) return;
    var info = prices[sel.value];
    if (!info || info.sale) return; // leave sale prices to Squarespace
    var want = money(info.p + ((choice && choice !== 'None') ? TAPER_PRICE : 0));
    if (el.textContent.trim() !== want) { el.__ntSet = true; el.textContent = want; setTimeout(function () { el.__ntSet = false; }, 0); }
  }

  function build() {
    // Kept outside Squarespace's own variant form so its Add to Cart checks don't see it
    var variants = document.querySelector('.product-detail .product-variants, .ProductItem-details .product-variants');
    var colorSet = variants && variants.querySelector('fieldset.variant-option[data-variant-option-name="Color"]');
    if (!colorSet || !colorSet.querySelector('.nt-variant-buttons')) return false; // wait for the Color buttons
    if (document.querySelector('.nt-rocket-candles')) return true;
    var fs = document.createElement('div');
    fs.className = 'nt-rocket-candles';
    var t = document.createElement('div');
    t.className = 'variant-option-title title';
    t.textContent = 'Candles (4-pack, +$15):';
    fs.appendChild(t);
    var row = document.createElement('div');
    row.className = 'nt-variant-buttons';
    row.setAttribute('role', 'radiogroup');
    row.setAttribute('aria-label', 'Candles');
    TAPERS.forEach(function (tp) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'nt-variant-btn';
      b.textContent = tp[0];
      b.setAttribute('role', 'radio');
      b.setAttribute('aria-checked', 'false');
      b.addEventListener('click', function (e) {
        e.preventDefault();
        choice = tp[0];
        row.querySelectorAll('.nt-variant-btn').forEach(function (x) {
          var on = x === b; x.classList.toggle('is-selected', on); x.setAttribute('aria-checked', on ? 'true' : 'false');
        });
        if (nudge) nudge.hidden = true;
        updatePrice();
      });
      row.appendChild(b);
    });
    fs.appendChild(row);
    variants.parentNode.insertBefore(fs, variants.nextSibling);
    markStock();
    return true;
  }

  var nudge = null;
  function showNudge() {
    var wrap = document.querySelector('.product-add-to-cart-button-wrapper') || document.querySelector('.sqs-add-to-cart-button');
    if (!wrap) return;
    if (!nudge) {
      nudge = document.createElement('p');
      nudge.className = 'nt-rocket-nudge';
      nudge.textContent = 'Pick your candles (or None) ↑';
      var row = wrap.parentNode; // the quantity + button row
      row.parentNode.insertBefore(nudge, row.nextSibling);
    }
    nudge.hidden = false;
  }

  // Block Add to Cart until candles are chosen
  document.addEventListener('click', function (e) {
    var btn = e.target.closest && e.target.closest('.product-add-to-cart-button-wrapper .sqs-add-to-cart-button, .ProductItem-details .sqs-add-to-cart-button');
    if (!btn || !document.querySelector('.nt-rocket-candles')) return;
    if (choice === null) { e.preventDefault(); e.stopImmediatePropagation(); showNudge(); return; }
    if (choice !== 'None' && tStock && qtyWanted() > tStock[choice]) {
      e.preventDefault(); e.stopImmediatePropagation(); showNudge();
      nudge.textContent = 'Only ' + tStock[choice] + ' pack' + (tStock[choice] === 1 ? '' : 's') + ' of ' + choice.toLowerCase() + ' candles left. Lower the quantity or pick another color.';
      return;
    }
    if (nudge) nudge.textContent = 'Pick your candles (or None) \u2191';
  }, true);

  // After the holder is added, add the chosen candles
  function crumb() { return (document.cookie.match(/(?:^|; )crumb=([^;]+)/) || [])[1] || ''; }
  function bumpCart(n) {
    document.querySelectorAll('.header-actions .cart-quantity, .sqs-cart-quantity, .icon-cart-quantity').forEach(function (el) {
      var v = parseInt(el.textContent, 10);
      if (!isNaN(v)) el.textContent = String(v + n);
    });
  }
  function addTapers(qty) {
    var sku = null;
    TAPERS.forEach(function (tp) { if (tp[0] === choice) sku = tp[1]; });
    if (!sku) return;
    var f = window.__ntOrigFetch || window.fetch;
    f('/api/commerce/shopping-cart/entries?crumb=' + encodeURIComponent(crumb()), {
      method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ itemId: TAPER_ID, sku: sku, quantity: qty, additionalFields: 'null' })
    }).then(function (r) {
      if (r.ok) {
        bumpCart(qty);
        if (window.gtag) window.gtag('event', 'cart_add', { product_name: 'Rocket Taper Candles (4 Pack)', item_variant: choice, transport_type: 'beacon' });
      }
    });
  }
  var xOpen = XMLHttpRequest.prototype.open, xSend = XMLHttpRequest.prototype.send;
  XMLHttpRequest.prototype.open = function (m, u) { this.__ntRocketUrl = u; return xOpen.apply(this, arguments); };
  XMLHttpRequest.prototype.send = function (body) {
    var xhr = this;
    try {
      if (String(xhr.__ntRocketUrl).indexOf('/api/commerce/shopping-cart/entries') > -1 && typeof body === 'string') {
        var d = JSON.parse(body);
        if (d && d.itemId === HOLDER_ID && choice && choice !== 'None') {
          var qty = d.quantity || 1;
          xhr.addEventListener('load', function () { if (xhr.status >= 200 && xhr.status < 300) addTapers(qty); });
        }
      }
    } catch (e) {}
    return xSend.apply(xhr, arguments);
  };
  var oFetch = window.fetch;
  window.fetch = function (url, opts) {
    var p = oFetch.apply(this, arguments);
    try {
      if (String(url).indexOf('/api/commerce/shopping-cart/entries') > -1 && opts && typeof opts.body === 'string') {
        var d = JSON.parse(opts.body);
        if (d && d.itemId === HOLDER_ID && choice && choice !== 'None') {
          var qty = d.quantity || 1;
          p.then(function (r) { if (r && r.ok) addTapers(qty); });
        }
      }
    } catch (e) {}
    return p;
  };

  // The candles are chosen above now, so drop them from 'Pairs well with' on this page
  function hideTaperAddOn() {
    document.querySelectorAll('.product-add-ons .add-on-card').forEach(function (c) {
      if (/rocket taper candles/i.test(c.textContent)) c.classList.add('nt-gone-taper');
    });
  }
  function init() {
    hideTaperAddOn();
    if (build()) {
      hideTaperAddOn();
      setTimeout(hideTaperAddOn, 1500);
      updatePrice();
      var el = priceEl();
      if (el) new MutationObserver(function () { if (!el.__ntSet) updatePrice(); }).observe(el, { childList: true, characterData: true, subtree: true });
      document.addEventListener('change', function () { setTimeout(updatePrice, 30); }, true);
      document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('.nt-variant-btn')) setTimeout(updatePrice, 30); }, true);
      return;
    }
    setTimeout(init, 300);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();

} catch (e) { console.error('[Nice Try] 84-nice-try-rocket-taper-candle-holder-optional-4-p.js', e); }

/* ==== 86-sold-out-quick-add-when-a-product-is-completely-.js ==== */
try {
(function () {
  function isOut(p) {
    if (!p) return false;
    if (p.soldOut) return true;
    var v = p.variants || [];
    return v.length > 0 && v.every(function (x) { return !x.unlimited && x.qtyInStock <= 0; });
  }
  function mark(btn) {
    if (!btn || btn.classList.contains('nt-out-btn')) return;
    btn.classList.add('nt-out-btn');
    btn.disabled = true;
    btn.setAttribute('aria-disabled', 'true');
    btn.setAttribute('aria-label', 'Sold out');
    btn.title = 'Sold out';
    btn.setAttribute('data-nt-label', 'Sold out');
    if (btn.classList.contains('nt-plus')) btn.textContent = 'Sold out';
    else if (btn.parentElement && getComputedStyle(btn.parentElement).position === 'absolute') {
      var css = { width: 'auto', 'min-width': '0', 'max-width': 'none', height: 'auto', 'white-space': 'nowrap',
        position: 'absolute', right: '0', left: 'auto', top: '50%', transform: 'translateY(-50%)' };
      Object.keys(css).forEach(function (k) { btn.style.setProperty(k, css[k], 'important'); });
    }
  }
  function scan() {
    document.querySelectorAll('.product-list-item.sold-out .nt-plus').forEach(function (btn) {
      mark(btn);
      if (btn.closest('.product-list-item').classList.contains('tag-not-restocking')) return; // hidden from listings anyway
      if (btn.textContent !== 'More on their way') btn.textContent = 'More on their way';
      if (btn.getAttribute('aria-label') !== 'More on their way') btn.setAttribute('aria-label', 'More on their way');
    });
    document.querySelectorAll('[data-product].product-block, .product-block [data-product]').forEach(function (el) {
      var p; try { p = JSON.parse(el.getAttribute('data-product')); } catch (e) { return; }
      if (!isOut(p)) return;
      var block = el.closest('.product-block') || el;
      block.classList.add('nt-block-out');
      block.querySelectorAll('.sqs-add-to-cart-button, .nt-plus').forEach(mark);
      block.querySelectorAll('.sqs-add-to-cart-button.nt-out-btn').forEach(function (btn) {
        var lab = (p.tags || []).indexOf('not-restocking') > -1 ? 'Sold out' : 'More on their way';
        if (btn.getAttribute('data-nt-label') !== lab) btn.setAttribute('data-nt-label', lab);
      });
    });
  }
  function start() {
    if (document.body.classList.contains('sqs-edit-mode-active')) return;
    scan();
    var t; new MutationObserver(function () { clearTimeout(t); t = setTimeout(scan, 150); })
      .observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

} catch (e) { console.error('[Nice Try] 86-sold-out-quick-add-when-a-product-is-completely-.js', e); }

/* ==== 88-carafe-mini-tumbler-extra-mini-tumblers-add-on-e.js ==== */
try {
/* Carafe + Mini Tumbler: "Extra mini tumblers" add-on. Extras match the carafe color and come out of the Mini Tumbler listing's stock. */
(function () {
  var CARAFE_PATH = '/shop/p/handblown-glass-bedside-carafe-tumblers';
  var TUMBLER = {
    path: '/shop/p/handblown-glass-bedside-carafe-tumblers-3769f',
    itemId: '6abd6c91cbc922516bf84250',
    price: 16,
    skus: { 'Sunflower': 'SQ5286724', 'Seaglass': 'SQ6163978' }
  };
  var CHOICES = [0, 1, 2, 3];
  if (location.pathname.replace(/\/$/, '') !== CARAFE_PATH) return;

  var stock = {};      // color -> units available (Infinity if unlimited)
  var wanted = 0;      // extra tumblers chosen
  var box, nudge, basePriceText;

  function variantsBlock() { return document.querySelector('.product-detail .product-variants, .ProductItem-details .product-variants'); }
  function carafeColor() {
    var pv = variantsBlock(); var s = pv && pv.querySelector('select');
    return s && s.value ? s.value : null;
  }
  function money(n) { return '$' + n.toFixed(2); }
  function priceEl() { return document.querySelector('.product-detail .product-price, .ProductItem-details .product-price'); }
  function updatePrice() {
    var el = priceEl(); if (!el) return;
    if (basePriceText == null) basePriceText = el.textContent.trim();
    var base = parseFloat(basePriceText.replace(/[^0-9.]/g, '')) || 0;
    el.textContent = wanted > 0 ? money(base + wanted * TUMBLER.price) : basePriceText;
  }
  function refresh() {
    if (!box) return;
    var avail = stock[carafeColor()]; if (avail == null) avail = 0;
    if (wanted > avail) wanted = 0;
    box.querySelectorAll('.nt-variant-btn').forEach(function (b) {
      var n = +b.getAttribute('data-qty');
      var off = n > 0 && n > avail;
      b.disabled = off; b.setAttribute('aria-disabled', off ? 'true' : 'false');
      var on = n === wanted;
      b.classList.toggle('is-selected', on); b.setAttribute('aria-checked', on ? 'true' : 'false');
    });
    nudge.textContent = avail === 0 ? 'Extra tumblers in this color are sold out.' : '';
    updatePrice();
  }
  function build() {
    var pv = variantsBlock(); if (!pv || document.querySelector('.nt-carafe-tumblers')) return !!pv;
    box = document.createElement('div'); box.className = 'nt-carafe-tumblers';
    var title = document.createElement('div'); title.className = 'variant-option-title title';
    title.textContent = 'Extra mini tumblers (+$16 each):';
    var group = document.createElement('div'); group.className = 'nt-variant-buttons';
    group.setAttribute('role', 'radiogroup'); group.setAttribute('aria-label', 'Extra mini tumblers');
    CHOICES.forEach(function (n) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'nt-variant-btn';
      b.setAttribute('role', 'radio'); b.setAttribute('data-qty', n);
      b.textContent = n === 0 ? 'None' : '+' + n;
      b.addEventListener('click', function () { if (!b.disabled) { wanted = n; refresh(); } });
      group.appendChild(b);
    });
    nudge = document.createElement('p'); nudge.className = 'nt-carafe-nudge';
    box.appendChild(title); box.appendChild(group); box.appendChild(nudge);
    pv.parentNode.insertBefore(box, pv.nextSibling);
    // follow carafe color changes (select or the site's color buttons)
    pv.addEventListener('change', function () { setTimeout(refresh, 0); });
    pv.addEventListener('click', function () { setTimeout(refresh, 50); });
    refresh();
    return true;
  }
  function loadStock() {
    return fetch(TUMBLER.path + String.fromCharCode(63) + 'format=json', { credentials: 'same-origin' })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        var it = j.item || {}; var vs = (it.structuredContent || it).variants || [];
        vs.forEach(function (v) {
          var c = v.attributes && v.attributes.Color;
          if (c && TUMBLER.skus[c] === v.sku) stock[c] = v.unlimited ? Infinity : (v.qtyInStock || 0);
        });
      })
      .catch(function () {});
  }
  function crumbValue() {
    var m = document.cookie.match(/(?:^|;\s*)crumb=([^;]+)/); return m ? m[1] : '';
  }
  function cartCount() {
    var el = document.querySelector('.sqs-cart-quantity'); return el ? (parseInt(el.textContent, 10) || 0) : 0;
  }
  function bumpCart(n) {
    document.querySelectorAll('.sqs-cart-quantity').forEach(function (el) {
      var cur = parseInt(el.textContent, 10) || 0; el.textContent = cur + n;
    });
  }
  function addTumblers(color, n) {
    var sku = TUMBLER.skus[color]; if (!sku || n < 1) return Promise.resolve();
    return fetch('/api/commerce/shopping-cart/entries' + String.fromCharCode(63) + 'crumb=' + encodeURIComponent(crumbValue()), {
      method: 'POST', credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ itemId: TUMBLER.itemId, sku: sku, quantity: n, additionalFields: 'null' })
    }).then(function (r) {
      if (r.ok) { bumpCart(n); stock[color] = (stock[color] || 0) - n; wanted = 0; refresh(); }
    }).catch(function () {});
  }
  function hookAddToCart() {
    document.addEventListener('click', function (e) {
      var btn = e.target.closest && e.target.closest('.product-detail .sqs-add-to-cart-button, .ProductItem-details .sqs-add-to-cart-button');
      if (!btn || wanted < 1) return;
      var color = carafeColor(); var n = wanted;
      if (!color || btn.classList.contains('cart-adding') || btn.getAttribute('aria-disabled') === 'true') return;
      // let Squarespace add the carafe first; add the extra tumblers only once the cart count goes up
      var startCount = cartCount(), waited = 0;
      (function poll() {
        if (cartCount() > startCount) { addTumblers(color, n); return; }
        if ((waited += 200) < 8000) setTimeout(poll, 200);
      })();
    }, true);
  }
  function init() {
    loadStock().then(function () {
      var tries = 0;
      (function wait() { if (build() || ++tries > 40) return; setTimeout(wait, 150); })();
    });
    hookAddToCart();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();

} catch (e) { console.error('[Nice Try] 88-carafe-mini-tumbler-extra-mini-tumblers-add-on-e.js', e); }

/* ==== 90-low-stock-note-on-product-pages-shows-only-1-lef.js ==== */
try {
/* Low-stock note on product pages. Shows "Only 1 left in stock!" when the selected variant (or the only variant) has exactly 1 left.
   Adds "More on their way soon." unless the product is tagged "not-restocking". Reads live stock from the product's JSON. */
(function () {
  var THRESHOLD = 1;
  var NO_RESTOCK_TAG = 'not-restocking';
  if (!/^\/shop\/p\//.test(location.pathname)) return;

  var item, note;
  function detail() { return document.querySelector('.product-detail, .ProductItem-details'); }
  function variants() { return ((item && (item.structuredContent || item).variants) || []); }
  function selectedVariant() {
    var vs = variants(); if (!vs.length) return null;
    if (vs.length === 1) return vs[0];
    var d = detail(); if (!d) return null;
    var chosen = {}, complete = true;
    var pv = d.querySelector('.product-meta .product-variants') || d.querySelector('.product-variants');
    if (!pv) return null;
    pv.querySelectorAll('select').forEach(function (s) {
      var name = s.getAttribute('data-variant-option-name') || s.getAttribute('aria-label') || '';
      if (!s.value) complete = false; else chosen[name] = s.value;
    });
    if (!complete) return null;
    var vals = Object.keys(chosen).map(function (k) { return chosen[k]; });
    for (var i = 0; i < vs.length; i++) {
      var a = vs[i].attributes || {};
      var av = Object.keys(a).map(function (k) { return a[k]; });
      if (vals.length === av.length && vals.every(function (v) { return av.indexOf(v) > -1; })) return vs[i];
    }
    return null;
  }
  function refresh() {
    if (!note) return;
    var v = selectedVariant();
    var low = v && !v.unlimited && v.qtyInStock > 0 && v.qtyInStock <= THRESHOLD;
    if (!low) { note.hidden = true; return; }
    var restocking = (item.tags || []).indexOf(NO_RESTOCK_TAG) === -1;
    note.textContent = 'Only ' + v.qtyInStock + ' left in stock!' + (restocking ? ' More on their way soon.' : '');
    note.hidden = false;
  }
  function build() {
    var d = detail(); var atc = d && (d.querySelector('.product-meta .product-add-to-cart') || d.querySelector('.product-add-to-cart'));
    if (!atc) return false;
    if (d.querySelector('.nt-low-stock')) return true;
    note = document.createElement('p'); note.className = 'nt-low-stock'; note.hidden = true;
    note.setAttribute('role', 'status');
    atc.parentNode.insertBefore(note, atc);
    d.addEventListener('change', function () { setTimeout(refresh, 0); });
    d.addEventListener('click', function () { setTimeout(refresh, 50); });
    refresh();
    return true;
  }
  function init() {
    fetch(location.pathname + String.fromCharCode(63) + 'format=json', { credentials: 'same-origin' })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        item = j.item; if (!item) return;
        var tries = 0;
        (function wait() { if (build() || ++tries > 40) return; setTimeout(wait, 150); })();
      })
      .catch(function () {});
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();

} catch (e) { console.error('[Nice Try] 90-low-stock-note-on-product-pages-shows-only-1-lef.js', e); }

/* ==== 92-notebook-covers-fill-it-with-4-notebooks.js ==== */
try {
/* Nice Try: Travel notebook covers. Choose "Cover only" or "Cover + notebooks".
   With notebooks, the shopper picks 1 to 4 Pocket Plus notebooks (the cover holds four). Each one is added to the cart
   as its own line item from the Travel Notebook (Pocket Plus) listing, so its stock is the real stock. */
(function () {
  var COVERS = {
    '/shop/p/clear-vinyl-travel-notebook-cover': '6ab6e18aae14e00b87af166c',
    '/shop/p/act-of-keeping-notebook-cover': '6a677c472863cf53bc4a1e12'
  };
  var NB_PATH = '/shop/p/travel-notebook-pocket-plus';
  var NB_ID = '6ab6e3c70c65b027d6f3e64b';
  var NEED = 4;
  var FREE4 = false; // true when the Squarespace "Your 4th notebook's on us" discount is active
  var path = location.pathname.replace(/\/$/, '');
  var COVER_ID = COVERS[path];
  if (!COVER_ID) return;

  var mode = null;          // null = not chosen yet, 'cover' or 'kit'
  var styles = [];          // [{name, sku, stock}]
  var picks = {};           // sku -> count per cover
  var nbPrice = 14;
  var box, picker, countLine, nudge, basePriceText;

  function q(sel) { return document.querySelector(sel); }
  function money(n) { return '$' + n.toFixed(2); }
  function picked() { var n = 0; for (var k in picks) n += picks[k]; return n; }
  function qtyWanted() {
    var el = q('.product-detail .product-quantity-input input, .ProductItem-details .product-quantity-input input');
    return Math.max(1, parseInt(el && el.value, 10) || 1);
  }
  function short(name) { return name; }

  function priceEl() { return q('.product-detail .product-price, .ProductItem-details .product-price'); }
  function updatePrice() {
    var el = priceEl(); if (!el) return;
    if (basePriceText == null) basePriceText = el.textContent.trim();
    var base = parseFloat(basePriceText.replace(/[^0-9.]/g, '')) || 0;
    var paid = FREE4 && picked() === NEED ? NEED - 1 : picked();
    var want = mode === 'kit' && picked() > 0 ? money(base + paid * nbPrice) : basePriceText;
    if (el.textContent.trim() !== want) { el.__ntSet = true; el.textContent = want; setTimeout(function () { el.__ntSet = false; }, 0); }
  }

  function render() {
    if (!box) return;
    box.querySelectorAll('.nt-nb-mode .nt-variant-btn').forEach(function (b) {
      var on = b.getAttribute('data-mode') === mode;
      b.classList.toggle('is-selected', on); b.setAttribute('aria-checked', on ? 'true' : 'false');
    });
    picker.hidden = mode !== 'kit';
    var n = picked(), qty = qtyWanted();
    countLine.textContent = !FREE4 ? (n === 0 ? 'The cover holds up to 4 travel notebooks, so mix, match or double up.' : n === NEED ? 'Fully loaded: 4 notebooks picked.' : n + ' picked. Room for ' + (NEED - n) + ' more, or add to cart as is.') : n === 0 ? 'The cover holds up to 4 travel notebooks, so mix, match or double up. Pick 4 and the 4th is on us.' : n === NEED ? 'Fully loaded. Your 4th notebook is on us.' : n === NEED - 1 ? '3 picked. Add a 4th, it\u2019s on us.' : n + ' picked. Room for ' + (NEED - n) + ' more, and the 4th is free.';
    countLine.classList.toggle('is-done', n > 0);
    picker.querySelectorAll('.nt-nb-row').forEach(function (row) {
      var sku = row.getAttribute('data-sku'); var st = styles.filter(function (s) { return s.sku === sku; })[0];
      var c = picks[sku] || 0;
      row.querySelector('.nt-nb-count').textContent = c;
      var out = !st || st.stock < qty;
      row.classList.toggle('is-out', out);
      row.querySelector('.nt-nb-minus').disabled = c === 0;
      row.querySelector('.nt-nb-plus').disabled = n >= NEED || !st || (c + 1) * qty > st.stock;
      row.querySelector('.nt-nb-name').title = out ? 'Sold out' : '';
    });
    updatePrice();
  }

  function build() {
    var ac = q('.product-detail .product-add-to-cart, .ProductItem-details .product-add-to-cart');
    if (!ac) return false;
    if (q('.nt-nb-kit')) return true;
    box = document.createElement('div'); box.className = 'nt-nb-kit';

    var t = document.createElement('div'); t.className = 'variant-option-title title';
    t.textContent = 'Notebooks:';
    var row = document.createElement('div'); row.className = 'nt-variant-buttons nt-nb-mode';
    row.setAttribute('role', 'radiogroup'); row.setAttribute('aria-label', 'Notebooks');
    [['cover', 'Cover only'], ['kit', FREE4 ? 'Cover + notebooks (4th one free)' : 'Cover + notebooks ($' + nbPrice + ' each)']].forEach(function (m) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'nt-variant-btn';
      b.setAttribute('role', 'radio'); b.setAttribute('data-mode', m[0]); b.textContent = m[1];
      b.addEventListener('click', function (e) {
        e.preventDefault(); mode = m[0];
        if (nudge) nudge.hidden = true;
        render();
      });
      row.appendChild(b);
    });

    picker = document.createElement('div'); picker.className = 'nt-nb-picker'; picker.hidden = true;
    countLine = document.createElement('p'); countLine.className = 'nt-nb-countline';
    picker.appendChild(countLine);
    styles.forEach(function (s) {
      var r = document.createElement('div'); r.className = 'nt-nb-row'; r.setAttribute('data-sku', s.sku);
      var name = document.createElement('span'); name.className = 'nt-nb-name'; name.textContent = short(s.name);
      var lab = document.createElement('span'); lab.className = 'nt-nb-label';
      if (s.img) { var im = document.createElement('img'); im.className = 'nt-nb-thumb'; im.src = s.img; im.alt = ''; im.loading = 'lazy'; im.width = 40; im.height = 40; lab.appendChild(im); }
      var txt = document.createElement('span'); txt.className = 'nt-nb-txt'; txt.appendChild(name);
      if (s.inside) {
        var pk = document.createElement('button'); pk.type = 'button'; pk.className = 'nt-nb-peek'; pk.textContent = 'Peek inside';
        pk.setAttribute('aria-label', 'Peek inside ' + s.name);
        pk.addEventListener('click', function (e) { e.preventDefault(); peek(s, pk); });
        txt.appendChild(pk);
        if (lab.firstChild) { lab.firstChild.style.cursor = 'zoom-in'; lab.firstChild.addEventListener('click', function () { peek(s, pk); }); }
      }
      lab.appendChild(txt);
      var ctl = document.createElement('span'); ctl.className = 'nt-nb-ctl';
      var minus = document.createElement('button'); minus.type = 'button'; minus.className = 'nt-nb-minus'; minus.textContent = '\u2212';
      minus.setAttribute('aria-label', 'One fewer ' + s.name);
      var count = document.createElement('span'); count.className = 'nt-nb-count'; count.setAttribute('aria-live', 'polite');
      var plus = document.createElement('button'); plus.type = 'button'; plus.className = 'nt-nb-plus'; plus.textContent = '+';
      plus.setAttribute('aria-label', 'One more ' + s.name);
      minus.addEventListener('click', function (e) { e.preventDefault(); if (picks[s.sku] > 0) picks[s.sku]--; render(); });
      plus.addEventListener('click', function (e) { e.preventDefault(); if (picked() < NEED) picks[s.sku] = (picks[s.sku] || 0) + 1; if (nudge) nudge.hidden = true; render(); });
      ctl.appendChild(minus); ctl.appendChild(count); ctl.appendChild(plus);
      r.appendChild(lab); r.appendChild(ctl);
      picker.appendChild(r);
    });

    box.appendChild(t); box.appendChild(row); box.appendChild(picker);
    ac.parentNode.insertBefore(box, ac);
    document.addEventListener('input', function (e) { if (e.target.closest && e.target.closest('.product-quantity-input')) render(); }, true);
    document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('.product-quantity-input')) setTimeout(render, 30); }, true);
    render();
    return true;
  }


  var peekBox, lastFocus;
  function peek(s, from) {
    lastFocus = from;
    if (!peekBox) {
      peekBox = document.createElement('div'); peekBox.className = 'nt-nb-peekbox'; peekBox.hidden = true;
      peekBox.setAttribute('role', 'dialog'); peekBox.setAttribute('aria-modal', 'true');
      peekBox.innerHTML = '<div class="nt-nb-peekcard"><button type="button" class="nt-nb-peekclose" aria-label="Close">\u00d7</button><p class="nt-nb-peektitle"></p><div class="nt-nb-peekimgs"></div></div>';
      document.body.appendChild(peekBox);
      peekBox.addEventListener('click', function (e) { if (e.target === peekBox || e.target.closest('.nt-nb-peekclose')) closePeek(); });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !peekBox.hidden) closePeek(); });
    }
    peekBox.querySelector('.nt-nb-peektitle').textContent = s.name;
    var wrap = peekBox.querySelector('.nt-nb-peekimgs'); wrap.innerHTML = '';
    [[s.inside, 'Inside pages of ' + s.name], [s.big, s.name + ' cover']].forEach(function (p) {
      if (!p[0]) return; var im = document.createElement('img'); im.src = p[0]; im.alt = p[1]; wrap.appendChild(im);
    });
    peekBox.hidden = false; document.documentElement.classList.add('nt-nb-noscroll');
    peekBox.querySelector('.nt-nb-peekclose').focus();
    if (window.gtag) window.gtag('event', 'notebook_peek', { item_variant: s.name });
  }
  function closePeek() { peekBox.hidden = true; document.documentElement.classList.remove('nt-nb-noscroll'); if (lastFocus) lastFocus.focus(); }

  function showNudge(msg) {
    var wrap = q('.product-detail .product-add-to-cart-button-wrapper, .ProductItem-details .product-add-to-cart-button-wrapper');
    if (!wrap) return;
    if (!nudge) {
      nudge = document.createElement('p'); nudge.className = 'nt-nb-nudge';
      var row = wrap.parentNode; row.parentNode.insertBefore(nudge, row.nextSibling);
    }
    nudge.textContent = msg; nudge.hidden = false;
  }

  // Block Add to Cart until the choice is complete
  document.addEventListener('click', function (e) {
    var btn = e.target.closest && e.target.closest('.product-detail .sqs-add-to-cart-button, .ProductItem-details .sqs-add-to-cart-button');
    if (!btn || !q('.nt-nb-kit')) return;
    if (mode === null) { e.preventDefault(); e.stopImmediatePropagation(); showNudge('Cover only, or cover + notebooks? Pick one above \u2191'); return; }
    if (mode === 'kit' && picked() === 0) { e.preventDefault(); e.stopImmediatePropagation(); showNudge('Pick at least 1 notebook above \u2191 (or choose Cover only)'); return; }
    if (mode === 'kit') {
      var qty = qtyWanted(), short = null;
      styles.forEach(function (s) { if ((picks[s.sku] || 0) * qty > s.stock) short = s; });
      if (short) { e.preventDefault(); e.stopImmediatePropagation(); showNudge('Only ' + short.stock + ' ' + short.name + ' left. Lower the quantity or swap one out.'); return; }
    }
    if (nudge) nudge.hidden = true;
  }, true);

  // After the cover is added, add the chosen notebooks as their own line items
  function crumb() { return (document.cookie.match(/(?:^|; )crumb=([^;]+)/) || [])[1] || ''; }
  function bumpCart(n) {
    document.querySelectorAll('.header-actions .cart-quantity, .sqs-cart-quantity, .icon-cart-quantity').forEach(function (el) {
      var v = parseInt(el.textContent, 10); if (!isNaN(v)) el.textContent = String(v + n);
    });
  }
  var oFetch = window.fetch;
  function addNotebooks(coverQty) {
    var f = window.__ntOrigFetch || oFetch;
    var list = styles.filter(function (s) { return picks[s.sku] > 0; });
    var chain = Promise.resolve();
    list.forEach(function (s) {
      var n = picks[s.sku] * coverQty;
      chain = chain.then(function () {
        return f('/api/commerce/shopping-cart/entries?crumb=' + encodeURIComponent(crumb()), {
          method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ itemId: NB_ID, sku: s.sku, quantity: n, additionalFields: 'null' })
        }).then(function (r) {
          if (r.ok) {
            bumpCart(n); s.stock -= n;
            if (window.gtag) window.gtag('event', 'cart_add', { product_name: 'Travel Notebook (Pocket Plus)', item_variant: s.name, transport_type: 'beacon' });
          }
        }).catch(function () {});
      });
    });
    chain.then(function () { picks = {}; render(); });
  }
  function watch(url, body, ok) {
    try {
      if (String(url).indexOf('/api/commerce/shopping-cart/entries') > -1 && typeof body === 'string') {
        var d = JSON.parse(body);
        if (d && d.itemId === COVER_ID && mode === 'kit' && picked() > 0) { var qty = d.quantity || 1; ok(function () { addNotebooks(qty); }); }
      }
    } catch (e) {}
  }
  var xOpen = XMLHttpRequest.prototype.open, xSend = XMLHttpRequest.prototype.send;
  XMLHttpRequest.prototype.open = function (m, u) { this.__ntNbUrl = u; return xOpen.apply(this, arguments); };
  XMLHttpRequest.prototype.send = function (body) {
    var xhr = this;
    watch(xhr.__ntNbUrl, body, function (go) { xhr.addEventListener('load', function () { if (xhr.status >= 200 && xhr.status < 300) go(); }); });
    return xSend.apply(xhr, arguments);
  };
  window.fetch = function (url, opts) {
    var p = oFetch.apply(this, arguments);
    watch(url, opts && opts.body, function (go) { p.then(function (r) { if (r && r.ok) go(); }); });
    return p;
  };

  function init() {
    (window.__ntOrigFetch || oFetch)(NB_PATH + '?format=json', { credentials: 'same-origin' })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        var it = j.item || {};
        var imgs = it.items || [];
        (it.variants || []).forEach(function (v) {
          var name = v.attributes && v.attributes.Style;
          if (!name || !v.sku) return;
          var img = v.mainImage && v.mainImage.assetUrl;
          var inside = '';
          var mid = v.mainImage && v.mainImage.id;
          for (var x = 0; x < imgs.length; x++) { if (imgs[x].id === mid) { var nx = imgs[x + 1]; if (nx && /^open\b/i.test(nx.title || '') && nx.assetUrl) inside = nx.assetUrl; break; } }
          styles.push({ name: name, sku: v.sku, stock: v.unlimited ? Infinity : (v.qtyInStock || 0), img: img ? img + '?format=100w' : '', big: img ? img + '?format=750w' : '', inside: inside ? inside + '?format=750w' : '' });
          if (v.priceMoney && v.priceMoney.value) nbPrice = parseFloat(v.priceMoney.value) || nbPrice;
        });
        if (!styles.some(function (s) { return s.stock >= NEED; }) && styles.reduce(function (a, s) { return a + Math.max(0, s.stock); }, 0) < NEED) return; // not enough notebooks: leave the page as it is
        var tries = 0;
        (function wait() {
          if (build()) {
            var el = priceEl();
            if (el) new MutationObserver(function () { if (!el.__ntSet) { basePriceText = null; updatePrice(); } }).observe(el, { childList: true, characterData: true, subtree: true });
            return;
          }
          if (++tries < 40) setTimeout(wait, 150);
        })();
      })
      .catch(function () {});
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();

} catch (e) { console.error('[Nice Try] 92-notebook-covers-fill-it-with-4-notebooks.js', e); }

/* ==== 94-travel-notebook-4th-free-callout.js ==== */
try {
/* Nice Try: Travel Notebook (Pocket Plus) page. Callout for the "4th notebook free" automatic discount
   (Squarespace discount "Your 4th notebook's on us": buy 3, get 1 free, any styles). Cross-links the covers. */
(function () {
  if (location.pathname.replace(/\/$/, '') !== '/shop/p/travel-notebook-pocket-plus') return;
  var FREE4 = false; // true when the Squarespace "Your 4th notebook's on us" discount is active
  var box, line;
  function qty() {
    var el = document.querySelector('.product-detail .product-quantity-input input, .ProductItem-details .product-quantity-input input');
    return Math.max(1, parseInt(el && el.value, 10) || 1);
  }
  function render() {
    if (!line) return;
    var q = qty();
    line.textContent = q === 3 ? 'Make it 4 and the 4th is on us.'
      : q >= 4 ? 'Your free notebook' + (q >= 8 ? 's come' : ' comes') + ' off at checkout.'
      : 'Mix any styles. The discount comes off at checkout.';
  }
  function build() {
    var ac = document.querySelector('.product-detail .product-add-to-cart, .ProductItem-details .product-add-to-cart');
    if (!ac) return false;
    if (document.querySelector('.nt-nb-deal')) return true;
    box = document.createElement('div'); box.className = 'nt-nb-deal';
    var h = document.createElement('p'); h.className = 'nt-nb-deal-head'; h.textContent = 'Buy 3, get your 4th free';
    line = document.createElement('p'); line.className = 'nt-nb-deal-line';
    var more = document.createElement('p'); more.className = 'nt-nb-deal-more';
    more.innerHTML = 'Need somewhere to keep them? The <a href="/shop/p/clear-vinyl-travel-notebook-cover">Clear Vinyl</a> and <a href="/shop/p/act-of-keeping-notebook-cover">Act of Keeping</a> covers hold four.';
    if (FREE4) { box.appendChild(h); box.appendChild(line); } else { box.classList.add('is-plain'); line = null; }
    box.appendChild(more);
    ac.parentNode.insertBefore(box, ac);
    document.addEventListener('input', function (e) { if (e.target.closest && e.target.closest('.product-quantity-input')) render(); }, true);
    document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('.product-quantity-input')) setTimeout(render, 30); }, true);
    render();
    return true;
  }
  var tries = 0;
  (function wait() { if (!build() && ++tries < 40) setTimeout(wait, 150); })();
})();

} catch (e) { console.error('[Nice Try] 94-travel-notebook-4th-free-callout.js', e); }

/* ==== 96-more-stuff-you-might-love-smarter-picks.js ==== */
try {
/* Nice Try (Dec 2026): "More stuff you might love" on product pages shows alternatives, not random items.
   Picks: same subcategory first, then same top category, then bestsellers. Never repeats this product's
   "Pairs well with" add-ons, never shows sold-out items, gift cards, or greeting cards (unless you're on a card).
   Within each group, products sharing the most descriptive tags go first, then bestsellers; ties rotate daily. Replaces Squarespace's own picks
   inside the existing section, so styling, quick add (+), maker names and stickers all still apply. */
(function () {
  if (!/^\/shop\/p\//.test(location.pathname)) return;
  var CACHE_KEY = 'ntRelData2', CACHE_MS = 30 * 60 * 1000;

  function slug(t) { return String(t).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, ''); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function money(v) { return '$' + Number(v).toFixed(2); }

  function load() {
    try {
      var c = JSON.parse(sessionStorage.getItem(CACHE_KEY) || 'null');
      if (c && Date.now() - c.t < CACHE_MS) return Promise.resolve(c);
    } catch (e) {}
    var f = window.__ntOrigFetch || window.fetch;
    return f('/shop?format=json', { credentials: 'same-origin' }).then(function (r) { return r.json(); }).then(function (j) {
      var parent = {}, giftCats = {}, cardCats = {};
      ((j.nestedCategories || {}).categories || []).forEach(function (top) {
        var isGift = /gift card/i.test(top.displayName), isCard = /greeting card/i.test(top.displayName);
        parent[top.id] = top.id; if (isGift) giftCats[top.id] = 1; if (isCard) cardCats[top.id] = 1;
        (function walk(kids) {
          (kids || []).forEach(function (k) { parent[k.id] = top.id; if (isGift) giftCats[k.id] = 1; if (isCard) cardCats[k.id] = 1; walk(k.children); });
        })(top.children);
      });
      var items = (j.items || []).map(function (it) {
        var vs = it.variants || [];
        var inStock = vs.some(function (v) { return v.unlimited || v.qtyInStock > 0; });
        var prices = vs.map(function (v) { return v.onSale ? +v.salePriceMoney.value : +v.priceMoney.value; });
        var full = vs.length ? +vs[0].priceMoney.value : 0;
        var imgs = (it.items || []).map(function (x) { return x.assetUrl; }).filter(Boolean);
        if (!imgs.length && it.assetUrl) imgs = [it.assetUrl];
        var cats = it.categoryIds || [];
        return {
          id: it.id, t: it.title, u: it.fullUrl, tags: (it.tags || []).map(slug),
          c: cats, p: cats.map(function (x) { return parent[x]; }).filter(Boolean),
          s: inStock ? 1 : 0, gift: (it.productType === 3 || it.productType === 'GIFT_CARD' || cats.some(function (x) { return giftCats[x]; })) ? 1 : 0,
          card: cats.some(function (x) { return cardCats[x]; }) ? 1 : 0,
          min: prices.length ? Math.min.apply(null, prices) : 0, max: prices.length ? Math.max.apply(null, prices) : 0,
          sale: vs.length === 1 && vs[0].onSale ? full : 0,
          img: imgs.slice(0, 2),
          add: ((it.productAddOnsConfiguration || {}).productAddOns || []).map(function (a) { return a.productId; }),
          url: it.urlId
        };
      });
      var data = { t: Date.now(), items: items };
      try { sessionStorage.setItem(CACHE_KEY, JSON.stringify(data)); } catch (e) {}
      return data;
    });
  }

  // simple daily-seeded shuffle so picks rotate but stay stable within a visit
  function seeded(arr, seed) {
    var a = arr.slice(), s = 0, i;
    for (i = 0; i < seed.length; i++) s = (s * 31 + seed.charCodeAt(i)) >>> 0;
    for (i = a.length - 1; i > 0; i--) { s = (s * 1103515245 + 12345) >>> 0; var k = s % (i + 1); var t = a[i]; a[i] = a[k]; a[k] = t; }
    return a;
  }

  function pick(data, me, n) {
    var skip = {}; skip[me.id] = 1; me.add.forEach(function (a) { skip[a] = 1; });
    var ok = data.items.filter(function (it) { return !skip[it.id] && it.s && !it.gift && (me.card || !it.card) && it.img.length; });
    var day = new Date().toISOString().slice(0, 10) + me.id;
    // specific tags (not gift/occasion/maker/merch tags) say what a product actually is
    var GENERIC = /^(gift|for-|author-|bestseller|popular|new|sale|kristins-pick|not-restocking|ships-|stocking|birthday|housewarming|wedding|host|hostess|holiday|christmas|small-batch|independent|artisan|made-in|family-made|modern|contemporary|minimalist|unique|cool|fun|cute)/;
    var mine = me.tags.filter(function (t) { return !GENERIC.test(t) && !/-gift$|gifts?-/.test(t); });
    function overlap(it) { var n = 0; for (var i = 0; i < it.tags.length; i++) if (mine.indexOf(it.tags[i]) >= 0) n++; return n; }
    function order(list) {
      var mixed = seeded(list, day);
      var rank = {}; mixed.forEach(function (it, i) { rank[it.id] = i; });
      return mixed.sort(function (a, b) {
        var oa = Math.min(overlap(a), 4), ob = Math.min(overlap(b), 4);
        if (oa !== ob) return ob - oa;
        var ba = a.tags.indexOf('bestseller') >= 0 ? 1 : 0, bb = b.tags.indexOf('bestseller') >= 0 ? 1 : 0;
        if (ba !== bb) return bb - ba;
        return rank[a.id] - rank[b.id];
      });
    }
    var used = {}, out = [];
    function take(list) { order(list).forEach(function (it) { if (out.length < n && !used[it.id]) { used[it.id] = 1; out.push(it); } }); }
    take(ok.filter(function (it) { return it.c.some(function (x) { return me.c.indexOf(x) >= 0; }); }));
    take(ok.filter(function (it) { return it.p.some(function (x) { return me.p.indexOf(x) >= 0; }); }));
    take(ok.filter(function (it) { return it.tags.indexOf('bestseller') >= 0; }));
    take(ok);
    return out;
  }

  function img(url, alt, cls, hover) {
    var set = [300, 500, 750, 1000].map(function (w) { return esc(url) + '?format=' + w + 'w ' + w + 'w'; }).join(', ');
    // hover photo loads right away (it's invisible until hover, and lazy images that are hidden never load)
    return '<img class="grid-item-image ' + cls + '" src="' + esc(url) + '?format=750w" srcset="' + set + '" sizes="(max-width: 767px) 50vw, 25vw" alt="' + esc(alt) +
      '"' + (hover ? ' aria-hidden="true"' : ' loading="lazy"') + ' decoding="async" style="display:block;object-position:50% 50%;">';
  }
  function card(it, i) {
    var price = it.min !== it.max ? 'from ' + money(it.min) : money(it.min);
    if (it.sale) price = '<span class="visually-hidden">Sale Price:</span> <span class="sale-price"> ' + money(it.min) + ' </span> <span class="visually-hidden">Original Price:</span> <span class="original-price"> ' + money(it.sale) + ' </span>';
    var hover = it.img[1];
    return '<div class="product-list-item is-loaded nt-rel-item ' + it.tags.map(function (t) { return 'tag-' + t; }).join(' ') + '" data-nt-rel="' + i + '">' +
      '<a class="product-list-item-link" href="' + esc(it.u) + '" aria-label="' + esc(it.t) + '">' +
      '<div class="product-list-image-wrapper"><figure class="product-list-item-image" data-test="plp-grid-image">' +
      '<div class="grid-image-wrapper' + (hover ? ' has-hover-img' : '') + '">' +
      img(it.img[0], it.t, 'grid-image-cover', false) + (hover ? img(hover, '', 'grid-image-hover', true) : '') +
      '</div></figure></div>' +
      '<section class="product-list-item-meta"><div class="product-list-title-price">' +
      '<div class="product-list-item-title"> ' + esc(it.t) + ' </div>' +
      '<div class="product-list-item-price"> ' + price + ' </div></div>' +
      '<div class="product-list-item-status"></div></section></a></div>';
  }

  function run(section) {
    var box = section.querySelector('.product-list-container');
    if (!box || box.getAttribute('data-nt-rel')) return;
    box.setAttribute('data-nt-rel', 'loading');
    // Take Squarespace's own cards out right away, before their photos and quick-add data load (they'd be replaced
    // anyway). They're kept in memory and put back if our picks can't be made.
    var native = Array.prototype.slice.call(box.children);
    var n = Math.max(4, Math.min(8, box.querySelectorAll('.product-list-item').length || 5));
    native.forEach(function (c) { box.removeChild(c); });
    function restore() { if (!box.children.length) native.forEach(function (c) { box.appendChild(c); }); box.setAttribute('data-nt-rel', 'native'); }
    load().then(function (data) {
      var path = location.pathname.replace(/\/$/, '');
      var me = data.items.filter(function (it) { return it.u === path; })[0];
      if (!me) { restore(); return; }
      var picks = pick(data, me, n);
      if (picks.length < 3) { restore(); return; }
      box.innerHTML = picks.map(card).join('');
      box.setAttribute('data-nt-rel', 'done');
      section.style.display = ''; section.hidden = false; section.classList.add('nt-rel-on');
      // hover photo: CSS fade to the second photo on desktop, like the shop page (src/101)
      box.addEventListener('click', function (e) {
        var c = e.target.closest('.nt-rel-item'); if (!c || e.target.closest('.nt-plus, .nt-tray')) return;
        var it = picks[+c.getAttribute('data-nt-rel')];
        if (window.gtag && it) window.gtag('event', 'related_click', { item_name: it.t, from_item: me.t, transport_type: 'beacon' });
      });
    }).catch(restore);
  }

  // Run as early as possible (this file loads at the end of the page, before Squarespace's image loader and quick add
  // start), so the original cards never fetch anything.
  function init() {
    var section = document.querySelector('.related-products-section');
    if (!section) return false;
    run(section); return true;
  }
  if (!init()) document.addEventListener('DOMContentLoaded', init);
})();

} catch (e) { console.error('[Nice Try] 96-more-stuff-you-might-love-smarter-picks.js', e); }

/* ==== 97-dessert-coupe-2-for-58-callout.js ==== */
try {
/* Nice Try: "1 / Set of 2" option buttons on products people buy in pairs (same look as other option buttons).
   Set of 2 sets the quantity to 2 and shows the pair price.
   - Dessert coupe: Squarespace automatic discount "Coupes are better in pairs: 2 for $58" (buy 1, get the 2nd $6 off) applies at checkout.
   - Carretto Aperitivo Glass: no discount, just a one-tap pair (Dec 2026). Button reads plain "Set of 2" (plainLabel), matching the mill set. */
(function () {
  var CFG = {
    '/shop/p/italian-stainless-steel-dessert-cup': { one: '1 coupe', pair: 58, save: 6 },
    '/shop/p/carretto-aperitivo-glass': { one: '1 glass', pair: 0, save: 0, plainLabel: true }
  };
  var cfg = CFG[location.pathname.replace(/\/$/, '')];
  if (!cfg) return;
  var PAIR, row, basePrice;
  function qtyInput() { return document.querySelector('.product-detail .product-quantity-input input, .ProductItem-details .product-quantity-input input'); }
  function qty() { var el = qtyInput(); return Math.max(1, parseInt(el && el.value, 10) || 1); }
  function setQty(n) {
    var el = qtyInput(); if (!el) return;
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, String(n));
    el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true }));
  }
  function priceEl() { return document.querySelector('.product-detail .product-price, .ProductItem-details .product-price'); }
  function render() {
    if (!row) return;
    var q = qty();
    row.querySelectorAll('.nt-variant-btn').forEach(function (b) {
      var on = +b.getAttribute('data-q') === q;
      b.classList.toggle('is-selected', on); b.setAttribute('aria-checked', on ? 'true' : 'false');
    });
    var p = priceEl(); if (!p) return;
    if (basePrice == null) basePrice = p.innerHTML;
    var want = q === 2 ? '$' + PAIR.toFixed(2) + (!cfg.save ? '' : ' <span class="nt-coupe-save" style="font-size:.55em !important;color:#FF5E3D !important;font-weight:700 !important;vertical-align:middle;margin-left:.4em">You save $' + cfg.save + '</span>') : basePrice;
    if (p.innerHTML !== want) p.innerHTML = want;
  }
  function build() {
    var ac = document.querySelector('.product-detail .product-add-to-cart, .ProductItem-details .product-add-to-cart');
    if (!ac) return false;
    if (document.querySelector('.nt-coupe-opts')) return true;
    var p0 = priceEl(); var one = p0 ? parseFloat(p0.textContent.replace(/[^0-9.]/g, '')) : 0;
    if (!one || !qtyInput()) return false;
    PAIR = cfg.pair || one * 2;
    var box = document.createElement('div'); box.className = 'nt-coupe-opts';
    var t = document.createElement('div'); t.className = 'variant-option-title title'; t.textContent = 'Buy:';
    row = document.createElement('div'); row.className = 'nt-variant-buttons';
    row.setAttribute('role', 'radiogroup'); row.setAttribute('aria-label', 'How many');
    [[1, cfg.one], [2, cfg.plainLabel ? 'Set of 2' : 'Set of 2 ($' + (PAIR % 1 ? PAIR.toFixed(2) : PAIR) + ')']].forEach(function (o) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'nt-variant-btn';
      b.setAttribute('role', 'radio'); b.setAttribute('data-q', o[0]); b.textContent = o[1];
      b.addEventListener('click', function (e) { e.preventDefault(); setQty(o[0]); render(); });
      row.appendChild(b);
    });
    box.appendChild(t); box.appendChild(row);
    ac.parentNode.insertBefore(box, ac);
    document.addEventListener('input', function (e) { if (e.target.closest && e.target.closest('.product-quantity-input')) render(); }, true);
    document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('.product-quantity-input')) setTimeout(render, 30); }, true);
    render();
    return true;
  }
  var tries = 0;
  (function wait() { if (!build() && ++tries < 40) setTimeout(wait, 150); })();
})();

} catch (e) { console.error('[Nice Try] 97-dessert-coupe-2-for-58-callout.js', e); }

/* ==== 99-clear-vinyl-cover-how-it-works-video.js ==== */
try {
/* Nice Try (Dec 2026): Clear Vinyl + Act of Keeping travel notebook covers, Commonplace Notebook Set, Hoptimist Bumble Oak, Hoptimist Lamp Chrome. "Watch how it works" link after the description's last paragraph, before the Product Details sections (both desktop and phone copies).
   Video starts at 1:58, where the cover setup begins.
   Opens Cloth & Paper's YouTube video in a pop-up. Nothing from YouTube loads until it's tapped (page stays fast);
   closing the pop-up removes the player so it stops. Uses youtube-nocookie and rel=0 (end suggestions limited to
   the same channel). Swap VIDEO for a self-hosted file later if Cloth & Paper shares one. */
(function () {
  var PAGES = {
    '/shop/p/clear-vinyl-travel-notebook-cover': { id: '2sFfFPae-js', start: 118 },
    '/shop/p/act-of-keeping-notebook-cover': { id: '2sFfFPae-js', start: 118 }, // same mechanism; video shows the plain clear cover
    '/shop/p/commonplace-notebook-set': { id: 'DnoKFyySlIM', start: 0 },
    '/shop/p/hoptimist-bumble-oak': { id: 'cathJGmWU-A', start: 0, label: 'Watch it bobble' }, // Hoptimist Bumble, Oak
    '/shop/p/hoptimist-lamp-chrome': { id: 'P4qDmahbF-A', start: 0, label: 'See it light up' } // shown in brown; chrome appears in the lineup ~0:14
  };
  var CFG = PAGES[location.pathname.replace(/\/$/, '')];
  if (!CFG) return;
  var VIDEO = CFG.id;
  var box, last;
  function close() {
    if (!box) return;
    box.hidden = true; box.querySelector('.nt-vid-frame').innerHTML = '';
    document.documentElement.classList.remove('nt-nb-noscroll');
    if (last) last.focus();
  }
  function open(from) {
    last = from;
    if (!box) {
      box = document.createElement('div'); box.className = 'nt-vid-box'; box.hidden = true;
      box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'How the cover works');
      box.innerHTML = '<div class="nt-vid-card"><button type="button" class="nt-vid-close" aria-label="Close">\u00d7</button><div class="nt-vid-frame"></div></div>';
      document.body.appendChild(box);
      box.addEventListener('click', function (e) { if (e.target === box || e.target.closest('.nt-vid-close')) close(); });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && box && !box.hidden) close(); });
    }
    box.querySelector('.nt-vid-frame').innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + VIDEO +
      '?autoplay=1&rel=0&modestbranding=1&playsinline=1&start=' + (CFG.start || 0) + '" title="How it works" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>';
    box.hidden = false; document.documentElement.classList.add('nt-nb-noscroll');
    box.querySelector('.nt-vid-close').focus();
    if (window.gtag) window.gtag('event', 'video_open', { item_name: document.title.split('|')[0].trim(), video_id: VIDEO });
  }
  function build() {
    var descs = document.querySelectorAll('.product-detail .product-description, .ProductItem-details .product-description');
    if (!descs.length) return false;
    if (document.querySelector('.nt-vid-link')) return true;
    descs.forEach(function (d) {
      // after the last paragraph of the description text (not inside the Product Details / About accordions)
      // [details] ... [/details] markers become accordions (src/11); stop at the first marker in case they aren't built yet
      var ps = [], hitMarker = false;
      [].forEach.call(d.querySelectorAll('p'), function (x) {
        var t = x.textContent.trim();
        if (/^\[\/?details/i.test(t)) hitMarker = true;
        if (!hitMarker && t && !x.closest('details, .accordion-item, [class*="accordion"]')) ps.push(x);
      });
      var first = ps[ps.length - 1];
      var acc = d.querySelector('details.product-details-section');
      if (acc && (!first || (first.compareDocumentPosition(acc) & Node.DOCUMENT_POSITION_PRECEDING))) first = null;
      var b = document.createElement('button'); b.type = 'button'; b.className = 'nt-vid-link';
      b.innerHTML = '<span class="nt-vid-play" aria-hidden="true">\u25B6\uFE0E</span><span class="nt-vid-text">' + (CFG.label || 'Watch how it works') + '</span>';
      b.addEventListener('click', function (e) { e.preventDefault(); open(b); });
      if (first && first.parentNode) first.parentNode.insertBefore(b, first.nextSibling); else if (acc) acc.parentNode.insertBefore(b, acc); else d.appendChild(b);
    });
    return true;
  }
  var tries = 0;
  (function wait() { if (!build() && ++tries < 40) setTimeout(wait, 150); })();
})();

} catch (e) { console.error('[Nice Try] 99-clear-vinyl-cover-how-it-works-video.js', e); }

/* ==== 105-redesign-2027-homepage.js ==== */
try {
/* Nice Try 2027 redesign, homepage pieces. Only runs when <html> has .nt-rd (see 000c switch).
   Builds the new hero, the gift card strip and "Who's picking", and lays the puzzles round-up on the 4-column grid.
   Copy lives here; Stuff We Love, Shop by collection, the puzzles round-up and the newsletter stay editable in Squarespace. */
(function () {
  if (window.self !== window.top) return;
  // hero photo in three sizes (4:3 crop of the kitchen photo, from img/ in this repo). The preload script in Header Code Injection must list the same files.
  var HERO_BASE = 'https://cdn.jsdelivr.net/gh/nicetrychi/nicetry-site@90fbc08741ed1d31a43cd102851de3302a83be28/img/hero-kitchen-';
  var HERO_IMG = HERO_BASE + '1104.webp';
  var HERO_SET = HERO_BASE + '640.webp 640w, ' + HERO_BASE + '828.webp 828w, ' + HERO_BASE + '1104.webp 1104w';
  var WHO_IMG = 'https://static1.squarespace.com/static/67b1089d1a3ae9357cfc065e/t/6b340df85708b369dae8127e/1798573560796/nt-who-boxes.jpg';
  var SHOW_WHO = false; // "Who's picking" is off for now; true builds it (also needs display:block back in 104)
  var COPY = {
    h1: 'Cool stuff for coolish people.',
    intro: 'Home goods, accessories and gifts from small makers and studios, hand-picked by and for people who notice the details.',
    pictured: [['Upton Record + Book Stand, Pale Yellow', '/shop/p/upton-lp-book-stand']],
    strip: ['Gift cards, emailed instantly.', 'For the one you remembered at 11pm.', 'Buy a gift card →', '/shop/p/nice-try-e-gift-card'],
    whoEb: "Who's picking",
    whoH: 'Small shop. Big opinions.',
    whoP: "Hi, I'm Kristin. Nice Try is my shop of home goods and gifts from small studios, chosen in Chicago with unreasonable care. If it's here, I'd put it in my own home, and I probably already have.",
    whoNote: 'Online for now. A Chicago storefront is coming soon.'
  };
  function on() { return document.documentElement.classList.contains('nt-rd'); }
  function isHome() { return location.pathname === '/' || location.pathname === ''; }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function sec(id) { return document.querySelector('section[data-section-id^="' + id + '"]'); }

  function hero() {
    if (document.querySelector('.nt-rd-hero')) return;
    var old = sec('6af24ef3'); if (!old) return;
    var pic = COPY.pictured.map(function (p) { return '<a href="' + p[1] + '">' + esc(p[0]) + '</a>'; }).join(', ');
    var s = el('section', 'nt-rd-hero');
    s.setAttribute('aria-label', 'Intro');
    s.innerHTML = '<div class="nt-rd-wrap"><div class="nt-rd-top"><h1>' + esc(COPY.h1) + '</h1><div class="nt-rd-side"><p>' + esc(COPY.intro) +
      '</p><div class="nt-rd-btns"><a class="nt-rd-btn is-solid" href="/shop?best=1">Shop bestsellers</a><a class="nt-rd-btn is-line" href="/shop">Shop everything</a></div></div></div>' +
      '<figure><img src="' + HERO_IMG + '" srcset="' + HERO_SET + '" sizes="(max-width: 767px) 88vw, 95vw" width="1104" height="828" alt="A cookbook open on the Upton Record + Book Stand in pale yellow, on a sunny kitchen counter" fetchpriority="high"><figcaption>Pictured: ' + pic + '</figcaption></figure></div>';
    old.parentNode.insertBefore(s, old);
    // the site header floats over the first section, so push the hero down by its height
    var hd = document.querySelector('#header, header.header');
    function pad() { if (!hd) return; var cs = getComputedStyle(hd); var over = cs.position === 'absolute' || cs.position === 'fixed'; s.style.paddingTop = over ? Math.round(hd.getBoundingClientRect().bottom + (cs.position === 'fixed' ? 0 : window.scrollY)) + 'px' : ''; }
    pad(); window.addEventListener('resize', pad); setTimeout(pad, 800);
    // the old hero's h1 is hidden with its section; keep one h1 on the page
    var oh = old.querySelector('h1'); if (oh) oh.setAttribute('aria-hidden', 'true');
  }

  function roundup(id, want, count) {
    var s = sec(id); if (!s || s.classList.contains('nt-rd-ru-done')) return;
    var fe = s.querySelector('.fluid-engine'); if (!fe) return;
    var blocks = Array.prototype.slice.call(fe.children).filter(function (b) { return b.classList.contains('fe-block'); });
    if (!blocks.length) return;
    var prods = blocks.filter(function (b) { return b.querySelector('.product-block'); });
    if (prods.length < 3) return;
    var texts = blocks.filter(function (b) { return !b.querySelector('.product-block') && (b.querySelector('.sqs-html-content') || b.querySelector('.sqs-block-button-element')); });
    var grid = el('div', 'nt-rd-ru'), col = el('div', 'nt-rd-ru-text');
    texts.sort(function (a, b) { return a.getBoundingClientRect().top - b.getBoundingClientRect().top; });
    texts.forEach(function (b) { col.appendChild(b); });
    grid.appendChild(col);
    // want: [[exact product slug, 'desktop' | 'mobile' | ''], ...]
    function slug(b) { var a = b.querySelector('a[href*="/p/"]'); return a ? a.getAttribute('href').split('/p/')[1].split(/[?#/]/)[0] : ''; }
    var pick = [];
    want.forEach(function (w) { var b = prods.filter(function (x) { return slug(x) === w[0]; })[0]; if (b) { if (w[1]) b.setAttribute('data-nt-only', w[1]); pick.push(b); } });
    if (pick.length < count) pick = prods.slice(0, count);
    pick.forEach(function (b) { grid.appendChild(b); });
    var wrap = el('div', 'nt-rd-wrap'); wrap.appendChild(grid);
    fe.parentNode.insertBefore(wrap, fe);
    s.classList.add('nt-rd-ru-done');
  }

  function strip() {
    if (document.querySelector('.nt-rd-strip')) return;
    var news = sec('6a8cc1e3'); if (!news) return;
    var s = el('section', 'nt-rd-strip');
    s.setAttribute('aria-label', 'Gift cards');
    s.innerHTML = '<div class="nt-rd-wrap"><p><strong>' + esc(COPY.strip[0]) + '</strong> ' + esc(COPY.strip[1]) + '</p><a href="' + COPY.strip[3] + '">' + esc(COPY.strip[2]) + '</a></div>';
    news.parentNode.insertBefore(s, news);
    if (!SHOW_WHO) return;
    var w = el('section', 'nt-rd-who');
    w.setAttribute('aria-label', 'About Nice Try');
    w.innerHTML = '<div class="nt-rd-wrap"><img src="' + WHO_IMG + '" alt="Two white mailer boxes stacked on a white table" loading="lazy"><div class="nt-rd-copy"><p class="nt-rd-eb">' + esc(COPY.whoEb) +
      '</p><h2>' + esc(COPY.whoH) + '</h2><p>' + esc(COPY.whoP) + '</p><p class="nt-rd-note">' + esc(COPY.whoNote) +
      '</p><div class="nt-rd-btns"><a class="nt-rd-btn is-line" href="/about">More about us</a></div></div></div>';
    news.parentNode.insertBefore(w, news);
  }

  // line the built sections up with Squarespace's own content edges (measured from the Stuff We Love heading block)
  function gutters() {
    var b = document.querySelector('section[data-section-id^="6a2b14db"] .fe-block-84abbab0f1e0b36aaf52');
    if (!b) return;
    var r = b.getBoundingClientRect(), W = document.documentElement.clientWidth;
    if (!r.width) return;
    var L = Math.round(r.left), R = Math.round(W - r.right);
    if (L < 8 || L > 200 || R < 8 || R > 200) return;
    document.documentElement.style.setProperty('--nt-gl', L + 'px');
    document.documentElement.style.setProperty('--nt-gr', R + 'px');
  }
  window.addEventListener('resize', function () { clearTimeout(window.__ntG); window.__ntG = setTimeout(function () { if (on() && isHome()) gutters(); }, 150); });

  // newsletter copy to match the design (the form itself still lives in Squarespace)
  function newsletter() {
    var s = sec('6a8cc1e3'); if (!s || s.getAttribute('data-nt-nl')) return;
    var d = s.querySelector('.newsletter-form-header-description'), b = s.querySelector('.newsletter-form-button-label'), e = s.querySelector('input[name="email"]');
    if (!d || !b) return;
    d.innerHTML = '<p>Join the list for new arrivals, restocks and the occasional strong opinion.</p>';
    b.textContent = 'Join \u2192';
    if (e) e.setAttribute('placeholder', 'Your email');
    s.setAttribute('data-nt-nl', '1');
  }

  // SEO + accessibility tidy-up for the homepage
  function semantics() {
    // "Shop by collection" is a styled paragraph in the editor: announce it as a level-2 heading
    var c = sec('6a31e836');
    if (c) Array.prototype.forEach.call(c.querySelectorAll('p'), function (p) { if (/^shop by collection$/i.test(p.textContent.trim())) { p.setAttribute('role', 'heading'); p.setAttribute('aria-level', '2'); } });
    // round-up eyebrows are H4s sitting above an H2: they're labels, not headings
    Array.prototype.forEach.call(document.querySelectorAll('.nt-rd-ru-text > .fe-block:first-child h4'), function (h) { h.setAttribute('role', 'none'); });
    Array.prototype.forEach.call(document.querySelectorAll('.product-block'), function (b) {
      var t = b.querySelector('.product-title'); if (!t) return;
      Array.prototype.forEach.call(b.querySelectorAll('.image-container img'), function (i) { if (!i.closest('.nt-tray') && !(i.getAttribute('alt') || '').trim()) i.setAttribute('alt', t.textContent.trim()); });
      // empty Squarespace overlay links: skip them for screen readers and keyboards
      Array.prototype.forEach.call(b.querySelectorAll('a.product-status-link'), function (a) { if (!a.textContent.trim()) { a.setAttribute('aria-hidden', 'true'); a.setAttribute('tabindex', '-1'); } });
    });
  }

  function go() {
    if (!on() || !isHome()) return;
    try { gutters(); } catch (e) {}
    try { hero(); } catch (e) {}
    try { newsletter(); } catch (e) {}
    try { strip(); } catch (e) {}
    // "Get your year together" round-up (replaced the Editions Sulo puzzles on Dec 29); 6 products, 2 rows
    try { roundup('6ab2f2dd', [['commonplace-notebook-set', ''], ['2027-gradient-floral-risograph-small-hanging-calendar', ''], ['act-of-keeping-notebook-cover', ''], ['the-to-do-notebook', ''], ['dumbo-bookend-architect-series-medium', ''], ['pretti-cool-concrete-terrazzo-catch-all', '']], 6); } catch (e) {}
    try { roundup('6b1d890e', [], 6); } catch (e) {}
    try { roundup('6b346206', [['dumont-throw', ''], ['sunburnt-soy-blend-wax-candle-8-oz-srh39-ef3pb', ''], ['emma-french-press-in-steel-1l', ''], ['espresso-cup-in-glow', ''], ['welcome-to-influences-1000-piece-jigsaw-puzzle-2mr8b', ''], ['coffee-for-here', '']], 6); } catch (e) {} // winter round-up (shows from Jan 1)
    try { semantics(); } catch (e) {}
  }
  // this script loads at the end of the page, so the old hero is already there: build the new one right away instead of waiting
  try { if (on() && isHome()) { gutters(); hero(); } } catch (e) {}
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  window.addEventListener('load', function () { go(); setTimeout(go, 1500); });
})();

} catch (e) { console.error('[Nice Try] 105-redesign-2027-homepage.js', e); }

/* ==== 106-redesign-2027-eyebrow-spacing.js ==== */
try {
/* 2027 redesign: one eyebrow-to-headline gap everywhere (20px, the "Who's picking" spacing). Only runs under .nt-rd. */
(function () {
  if (window.self !== window.top) return;
  var GAP = 20;
  function on() { return document.documentElement.classList.contains('nt-rd'); }
  function isHead(e) { return e && /^H[1-4]$/.test(e.tagName); }
  function looksEyebrow(el) {
    if (/eyebrow|nt-rd-eb/.test(el.className)) return true;
    var cs = getComputedStyle(el), t = el.textContent.trim();
    return t && t.length <= 40 && cs.textTransform === 'uppercase' && parseFloat(cs.fontSize) <= 15;
  }
  function visible(e) { var r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; }
  function run() {
    if (!on()) return;
    var main = document.querySelector('main, article') || document.body;
    // reset earlier fluid-engine nudges so we measure the real layout
    Array.prototype.forEach.call(document.querySelectorAll('[data-nt-ebshift]'), function (b) { b.style.removeProperty('transform'); b.removeAttribute('data-nt-ebshift'); });
    var cands = main.querySelectorAll('p, div[class*="eyebrow"], span[class*="eyebrow"]');
    Array.prototype.forEach.call(cands, function (el) {
      if (el.closest('.product-block, .product-list-item, .nt-rd-ru-text, nav, header, footer, form, button, a') || !visible(el) || !looksEyebrow(el)) return;
      // 1) headline right after it in the same block
      var n = el.nextElementSibling;
      if (isHead(n)) {
        el.style.setProperty('margin-bottom', GAP + 'px', 'important');
        n.style.setProperty('margin-top', '0', 'important');
        return;
      }
      // 2) eyebrow in its own fluid-engine block sitting above a headline block: nudge the eyebrow block
      var fe = el.closest('.fluid-engine'), blk = el.closest('.fe-block');
      if (!fe || !blk) return;
      var r = el.getBoundingClientRect(), best = null, bestD = 1e9;
      Array.prototype.forEach.call(fe.querySelectorAll('h1, h2, h3, h4'), function (h) {
        if (blk.contains(h) || !visible(h)) return;
        var q = h.getBoundingClientRect(), d = q.top - r.bottom;
        if (d > -4 && d < 120 && q.left < r.right && q.right > r.left && d < bestD) { best = h; bestD = d; }
      });
      if (!best) return;
      var shift = Math.round(bestD - GAP);
      if (Math.abs(shift) < 2) return;
      blk.style.setProperty('transform', 'translateY(' + shift + 'px)', 'important');
      blk.setAttribute('data-nt-ebshift', shift);
    });
  }
  var t;
  function later() { clearTimeout(t); t = setTimeout(run, 250); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
  window.addEventListener('load', function () { run(); setTimeout(run, 1600); });
  window.addEventListener('resize', later);
})();

} catch (e) { console.error('[Nice Try] 106-redesign-2027-eyebrow-spacing.js', e); }

/* ==== 107-mobile-header-shows-on-scroll-up.js ==== */
try {
/* Phones: the header slides away while scrolling down and comes back as soon as you scroll up,
   so the menu is always one small scroll away. Mid-page it shows just the logo/menu row (the announcement bar stays tucked up). */
(function () {
  if (window.self !== window.top) return;
  var mq = window.matchMedia('(max-width: 767px)');
  var hd, bar, last = 0, ticking = false;
  function setBar() { if (bar) document.documentElement.style.setProperty('--nt-bar-h', bar.offsetHeight + 'px'); }
  function update() {
    ticking = false;
    if (!hd || !mq.matches) return;
    var y = window.pageYOffset || 0, h = hd.offsetHeight;
    if (document.body.classList.contains('header--menu-open')) { last = y; return; }
    if (y <= h) { hd.classList.remove('nt-hh-hide', 'nt-hh-peek'); }
    else if (y > last + 6) { hd.classList.add('nt-hh-hide'); hd.classList.remove('nt-hh-peek'); }
    else if (y < last - 6) { hd.classList.remove('nt-hh-hide'); hd.classList.add('nt-hh-peek'); }
    if (Math.abs(y - last) > 6 || y <= h) last = y;
  }
  function init() {
    hd = document.getElementById('header'); if (!hd) return;
    bar = hd.querySelector('.header-announcement-bar-wrapper');
    document.documentElement.classList.add('nt-hh');
    setBar(); last = window.pageYOffset || 0;
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    window.addEventListener('resize', function () { setBar(); update(); });
    // the bar can be closed with its ×
    if (bar) new MutationObserver(setBar).observe(bar, { attributes: true, childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();

} catch (e) { console.error('[Nice Try] 107-mobile-header-shows-on-scroll-up.js', e); }

/* ==== 108-winter-round-up-maker-names.js ==== */
try {
/* Winter round-up (section 6b346206, shows from Jan 1 2027): maker name above each product title and the bestseller flag,
   same as the inline "addAuthors" script in the homepage's own header code does for the other round-ups. */
(function () {
  if (window.self !== window.top) return;
  var SEL = 'section[data-section-id^="6b346206"] .product-block .product-title';
  function run() {
    if (document.body.classList.contains('sqs-edit-mode-active')) return;
    document.querySelectorAll(SEL).forEach(function (t) {
      var prev = t.previousElementSibling;
      if (prev && prev.classList.contains('nt-card-author')) return;
      var href = (t.getAttribute('href') || '').split('?')[0];
      if (!href || t.getAttribute('data-nt-auth')) return;
      t.setAttribute('data-nt-auth', '1');
      fetch(href + '?format=json').then(function (r) { return r.json(); }).then(function (j) {
        var tags = (j.item && j.item.tags) || [];
        if (tags.some(function (x) { return String(x).toLowerCase() === 'bestseller'; })) { var pb = t.closest('.product-block'); if (pb) pb.classList.add('nt-bestseller'); }
        var tag = tags.filter(function (x) { return x.indexOf('author-') === 0; })[0];
        if (!tag) return;
        var slug = tag.slice(7), info = (window.AUTHORS || {})[slug];
        var p = document.createElement('p');
        p.className = 'nt-card-author';
        p.textContent = info && info.name ? info.name : slug.replace(/-/g, ' ');
        if (!(t.previousElementSibling && t.previousElementSibling.classList.contains('nt-card-author'))) t.parentNode.insertBefore(p, t);
      }).catch(function () {});
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
  window.addEventListener('load', function () { run(); setTimeout(run, 1500); });
})();

} catch (e) { console.error('[Nice Try] 108-winter-round-up-maker-names.js', e); }

/* ==== 109-product-data-real-brand-or-author.js ==== */
try {
/* Product pages: Squarespace's product data (JSON-LD) says the brand is "Nice Try" on everything.
   This swaps in the real maker from the product's "author-..." tag. When the tag is a person who wrote a book,
   it is labeled as the book's author and the wrong brand is removed. Runs in the browser, so Google sees it
   (it renders pages); crawlers that only read raw page code still see Squarespace's version.
   New book writer? Add the slug to WRITERS. */
(function () {
  var WRITERS = ['alison-roman', 'anastasia-miari', 'anthony-bourdain', 'cha-mccoy', 'david-shrigley', 'georgia-freedman',
    'jim-meehan', 'joshua-sims', 'maori-murota', 'matty-matheson', 'melanie-masarin', 'morgan-eckroth', 'rick-rubin',
    'sam-sifton', 'stefan-sagmeister', 'vaughn-vreeland'];
  function run() {
    if (!/^\/shop\/p\//.test(location.pathname)) return;
    var t = document.querySelector('.product-title'), h = t && t.closest('[class*="tag-author-"]');
    if (!h) return;
    var c = Array.prototype.filter.call(h.classList, function (x) { return x.indexOf('tag-author-') === 0; })[0];
    if (!c) return;
    var slug = c.slice(11).toLowerCase(), info = (window.AUTHORS || {})[slug];
    var name = (info && info.name) || slug.split('-').map(function (w) { return w.charAt(0).toUpperCase() + w.slice(1); }).join(' ');
    document.querySelectorAll('script[type="application/ld+json"]').forEach(function (s) {
      var d;
      try { d = JSON.parse(s.textContent); } catch (e) { return; }
      if (!d || d['@type'] !== 'Product') return;
      if (WRITERS.indexOf(slug) > -1) {
        delete d.brand;
        d['@type'] = ['Product', 'Book'];
        d.author = { '@type': 'Person', name: name.replace(/ & .*$/, '') };
      } else d.brand = { '@type': 'Brand', name: name };
      s.textContent = JSON.stringify(d);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();

} catch (e) { console.error('[Nice Try] 109-product-data-real-brand-or-author.js', e); }

/* ==== 110-homepage-skip-hidden-sections.js ==== */
try {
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

} catch (e) { console.error('[Nice Try] 110-homepage-skip-hidden-sections.js', e); }
