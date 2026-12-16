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
