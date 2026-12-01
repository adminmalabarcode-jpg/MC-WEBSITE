/* Malabar Code store logic: catalog, prices, offers, bag, wishlist, orders.
   No framework and no server: the bag, wishlist and orders live in this browser (localStorage). */
(function () {
  'use strict';
  var MC = (window.MC = window.MC || {});
  var KEYS = { draft: 'mc.catalog.draft', bag: 'mc.bag', saved: 'mc.saved', coupon: 'mc.coupon', orders: 'mc.orders', mySize: 'mc.mysize', gender: 'mc.gender' };
  MC.KEYS = KEYS;

  function read(key, fallback) {
    try { var v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch (e) { return fallback; }
  }
  function write(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* storage full or blocked */ }
  }
  MC.read = read;
  MC.write = write;

  /* The catalog: admin edits saved on this device win over the published file, so the owner can preview them. */
  var draft = read(KEYS.draft, null);
  MC.usingDraft = !!(draft && draft.products);
  MC.catalog = MC.usingDraft ? draft : (window.MC_CATALOG || { settings: {}, sizes: [], categories: [], products: [], offers: [], moods: [] });
  MC.settings = MC.catalog.settings || {};
  MC.sizes = MC.catalog.sizes || ['S', 'M', 'L', 'XL', 'XXL'];

  /* ---------- helpers ---------- */
  MC.esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  MC.isNum = function (n) { return typeof n === 'number' && isFinite(n); };
  MC.money = function (n) { return MC.isNum(n) ? '₹' + Math.round(n).toLocaleString('en-IN') : 'Price TBA'; };
  MC.param = function (name) { return new URLSearchParams(location.search).get(name); };
  MC.safeHex = function (h) { return /^#[0-9a-fA-F]{3,8}$/.test(h || '') ? h : '#CCCCCC'; };
  MC.safeImg = function (src) { return /^(assets\/|https:\/\/)[^"'<>\s]+$/.test(src || '') ? src : ''; };

  var TEE = 'M30 8L18 12 2 30l12 12 8-6v68h56V36l8 6 12-12-16-18-12-4c-4 8-12 12-20 12S34 16 30 8z';
  MC.teeSVG = function (hex) {
    return '<svg viewBox="0 0 100 110" aria-hidden="true"><path d="' + TEE + '" fill="' + MC.safeHex(hex) + '" stroke="rgba(0,0,0,0.08)"></path></svg>';
  };
  MC.hangerSVG = function (hex) {
    return '<svg viewBox="0 0 100 150" aria-hidden="true">' +
      '<path d="M50 4a6 6 0 1 1 6 6v6" fill="none" stroke="#6B6B66" stroke-width="2.5"></path>' +
      '<path d="M14 34L50 16l36 18" fill="none" stroke="#6B6B66" stroke-width="2.5"></path>' +
      '<path transform="translate(0 24)" d="' + TEE + '" fill="' + MC.safeHex(hex) + '" stroke="rgba(0,0,0,0.08)"></path></svg>';
  };
  /* Photo of a colour, or the drawn tee when there is no photo yet. */
  MC.visual = function (colour, alt) {
    var src = colour && colour.images && MC.safeImg(colour.images[0]);
    return src ? '<img src="' + MC.esc(src) + '" alt="' + MC.esc(alt || '') + '" loading="lazy">' : MC.teeSVG(colour && colour.hex);
  };

  /* ---------- catalog queries ---------- */
  MC.categories = function (gender) {
    return (MC.catalog.categories || []).filter(function (c) {
      return c.visible !== false && (!gender || !c.gender || c.gender.indexOf(gender) > -1);
    });
  };
  MC.category = function (id) { return (MC.catalog.categories || []).filter(function (c) { return c.id === id; })[0] || null; };
  MC.products = function (filter) {
    filter = filter || {};
    var hidden = {};
    (MC.catalog.categories || []).forEach(function (c) { if (c.visible === false) hidden[c.id] = true; });
    return (MC.catalog.products || []).filter(function (p) {
      if (p.status !== 'live' || hidden[p.cat]) return false;
      if (filter.cat && p.cat !== filter.cat) return false;
      if (filter.gender && p.gender && p.gender.indexOf(filter.gender) < 0) return false;
      if (filter.mood && (p.moods || []).indexOf(filter.mood) < 0) return false;
      if (filter.tag && (p.tags || []).indexOf(filter.tag) < 0) return false;
      return true;
    });
  };
  MC.product = function (id) {
    return (MC.catalog.products || []).filter(function (p) { return p.id === id && p.status === 'live'; })[0] || null;
  };
  MC.colour = function (p, name) {
    var cs = (p && p.colours) || [];
    return cs.filter(function (c) { return c.name === name; })[0] || cs[0] || null;
  };
  MC.stock = function (p, colourName, size) {
    var c = MC.colour(p, colourName);
    return c && c.stock && MC.isNum(c.stock[size]) ? c.stock[size] : 0;
  };
  /* Sizes with any stock in any colour. */
  MC.sizesInStock = function (p) {
    return MC.sizes.filter(function (s) {
      return (p.colours || []).some(function (c) { return c.stock && c.stock[s] > 0; });
    });
  };

  /* ---------- offers and prices ---------- */
  function today() { return new Date().toISOString().slice(0, 10); }
  function offerLive(o) {
    var d = today();
    return o.active && (!o.starts || o.starts <= d) && (!o.ends || o.ends >= d);
  }
  function offerFits(o, p) {
    var s = o.scope || { type: 'all' };
    if (s.type === 'category') return (s.ids || []).indexOf(p.cat) > -1;
    if (s.type === 'product') return (s.ids || []).indexOf(p.id) > -1;
    return true;
  }
  function cut(o, price) {
    if (!MC.isNum(price) || !MC.isNum(o.value)) return 0;
    var c = o.type === 'pct' ? price * o.value / 100 : o.type === 'flat' ? o.value : 0;
    return Math.max(0, Math.min(price, c));
  }
  MC.offerByCode = function (code) {
    code = String(code || '').trim().toUpperCase();
    if (!code) return null;
    return (MC.catalog.offers || []).filter(function (o) { return o.code && o.code.toUpperCase() === code && offerLive(o); })[0] || null;
  };
  /* Best automatic offer for a product (no code needed). Only one offer counts per item: the biggest. */
  MC.autoOffer = function (p) {
    var best = null, bestCut = 0;
    (MC.catalog.offers || []).forEach(function (o) {
      if (o.code || !offerLive(o) || !offerFits(o, p)) return;
      var c = cut(o, p.price);
      if (c > bestCut) { best = o; bestCut = c; }
    });
    return best;
  };
  /* What the shopper pays for one piece before any typed coupon. */
  MC.unitPrice = function (p) {
    if (!MC.isNum(p.price)) return null;
    var o = MC.autoOffer(p);
    return Math.round(p.price - (o ? cut(o, p.price) : 0));
  };
  MC.refPrice = function (p) {
    if (MC.isNum(p.mrp) && MC.isNum(p.price) && p.mrp > p.price) return p.mrp;
    return MC.autoOffer(p) && MC.isNum(p.price) ? p.price : null;
  };
  MC.pctOff = function (p) {
    var now = MC.unitPrice(p), ref = MC.refPrice(p);
    return MC.isNum(now) && MC.isNum(ref) && ref > now ? Math.round((1 - now / ref) * 100) : 0;
  };
  MC.priceHTML = function (p) {
    var now = MC.unitPrice(p), ref = MC.refPrice(p), off = MC.pctOff(p);
    return '<strong>' + MC.money(now) + '</strong>' +
      (ref ? '<s>' + MC.money(ref) + '</s>' : '') +
      (off ? '<span class="off">' + off + '% off</span>' : '');
  };

  /* ---------- bag ---------- */
  MC.bag = function () { return read(KEYS.bag, []); };
  function saveBag(b) { write(KEYS.bag, b); MC.emit(); }
  MC.addToBag = function (pid, colour, size, qty) {
    var b = MC.bag(), found = false;
    b.forEach(function (l) { if (l.pid === pid && l.colour === colour && l.size === size) { l.qty += qty || 1; found = true; } });
    if (!found) b.push({ pid: pid, colour: colour, size: size, qty: qty || 1 });
    saveBag(b);
  };
  MC.setQty = function (i, qty) {
    var b = MC.bag();
    if (!b[i]) return;
    if (qty < 1) b.splice(i, 1); else b[i].qty = qty;
    saveBag(b);
  };
  MC.bagCount = function () { return MC.bag().reduce(function (n, l) { return n + l.qty; }, 0); };
  MC.coupon = function () { return read(KEYS.coupon, ''); };
  MC.setCoupon = function (code) { write(KEYS.coupon, code || ''); MC.emit(); };

  /* Lines with product data and every total the bag and checkout need. */
  MC.totals = function (payMethod) {
    var lines = [], items = 0, ref = 0, priced = true;
    MC.bag().forEach(function (l, i) {
      var p = (MC.catalog.products || []).filter(function (x) { return x.id === l.pid; })[0];
      if (!p || p.status !== 'live') return;
      var unit = MC.unitPrice(p), r = MC.refPrice(p);
      if (!MC.isNum(unit)) priced = false;
      var line = { index: i, p: p, colour: MC.colour(p, l.colour), size: l.size, qty: l.qty, unit: unit, ref: r,
        sub: MC.isNum(unit) ? unit * l.qty : null, inStock: MC.stock(p, l.colour, l.size) >= l.qty };
      items += line.sub || 0;
      ref += (MC.isNum(r) ? r : unit || 0) * l.qty;
      lines.push(line);
    });
    var code = MC.coupon(), couponOffer = MC.offerByCode(code), couponCut = 0, couponNote = '';
    if (code && !couponOffer) couponNote = 'This code is not active.';
    if (couponOffer) {
      if (MC.isNum(couponOffer.minOrder) && items < couponOffer.minOrder) {
        couponNote = 'Add ' + MC.money(couponOffer.minOrder - items) + ' more to use ' + couponOffer.code + '.';
      } else {
        lines.forEach(function (l) { if (offerFits(couponOffer, l.p) && MC.isNum(l.unit)) couponCut += cut(couponOffer, l.unit) * l.qty; });
        couponCut = Math.round(couponCut);
        if (!couponCut) couponNote = couponOffer.code + ' does not apply to these items.';
      }
    }
    var s = MC.settings, after = items - couponCut;
    var free = MC.isNum(s.freeDeliveryAbove) ? after >= s.freeDeliveryAbove : false;
    var delivery = lines.length && MC.isNum(s.deliveryFee) && !free ? s.deliveryFee : 0;
    var cod = payMethod === 'cod' && MC.isNum(s.codFee) ? s.codFee : 0;
    return {
      lines: lines, count: lines.reduce(function (n, l) { return n + l.qty; }, 0), priced: priced,
      items: items, refTotal: ref, offerSavings: Math.max(0, ref - items),
      coupon: couponCut ? couponOffer.code : '', couponCut: couponCut, couponNote: couponNote,
      delivery: delivery, deliveryKnown: MC.isNum(s.deliveryFee) || MC.isNum(s.freeDeliveryAbove),
      codFee: cod, total: after + delivery + cod, savings: Math.max(0, ref - items) + couponCut,
      toFree: MC.isNum(s.freeDeliveryAbove) && !free ? s.freeDeliveryAbove - after : 0,
      freePct: MC.isNum(s.freeDeliveryAbove) && s.freeDeliveryAbove > 0 ? Math.min(100, Math.round(after / s.freeDeliveryAbove * 100)) : 0
    };
  };

  /* ---------- wishlist ---------- */
  MC.saved = function () { return read(KEYS.saved, []); };
  MC.isSaved = function (id) { return MC.saved().indexOf(id) > -1; };
  MC.toggleSaved = function (id) {
    var s = MC.saved(), i = s.indexOf(id);
    if (i > -1) s.splice(i, 1); else s.push(id);
    write(KEYS.saved, s); MC.emit();
    return i < 0;
  };

  /* ---------- size finder ---------- */
  /* Starting rule of thumb by weight, nudged by height and fit preference. Tune it to your size chart. */
  MC.recommendSize = function (heightCm, weightKg, fit) {
    var i = weightKg < 60 ? 0 : weightKg < 72 ? 1 : weightKg < 84 ? 2 : weightKg < 96 ? 3 : 4;
    if (heightCm > 183 && i < 4) i += 1;
    if (fit === 'snug' && i > 0) i -= 1;
    return MC.sizes[Math.min(i, MC.sizes.length - 1)];
  };

  /* ---------- orders (kept on this device until a backend is connected) ---------- */
  MC.placeOrder = function (details) {
    var t = MC.totals(details.pay);
    var order = {
      id: 'MC' + Date.now().toString(36).toUpperCase(),
      placed: new Date().toISOString(), status: 'new', pay: details.pay, customer: details.customer,
      lines: t.lines.map(function (l) { return { pid: l.p.id, name: l.p.name, colour: l.colour && l.colour.name, size: l.size, qty: l.qty, unit: l.unit }; }),
      coupon: t.coupon, couponCut: t.couponCut, delivery: t.delivery, codFee: t.codFee, total: t.total, priced: t.priced
    };
    var all = read(KEYS.orders, []);
    all.unshift(order);
    write(KEYS.orders, all);
    write(KEYS.bag, []);
    write(KEYS.coupon, '');
    MC.emit();
    return order;
  };
  MC.orderText = function (o) {
    var c = o.customer || {};
    return ['New order ' + o.id + ' – ' + (MC.settings.storeName || 'Malabar Code')]
      .concat(o.lines.map(function (l) { return '• ' + l.name + ' (' + l.colour + ', ' + l.size + ') × ' + l.qty + ' – ' + MC.money(l.unit); }))
      .concat([
        o.coupon ? 'Coupon ' + o.coupon + ': −' + MC.money(o.couponCut) : '',
        'Total: ' + (o.priced ? MC.money(o.total) : 'to be confirmed'),
        'Payment: ' + ({ upi: 'UPI', cod: 'Cash on delivery' }[o.pay] || o.pay),
        'Name: ' + c.name, 'Phone: +91 ' + c.phone,
        'Address: ' + [c.address, c.city, c.pincode].filter(Boolean).join(', ') + (c.type ? ' (' + c.type + ')' : '')
      ]).filter(Boolean).join('\n');
  };
  MC.waLink = function (text) {
    var n = String(MC.settings.whatsapp || '').replace(/\D/g, '');
    return n ? 'https://wa.me/' + n + '?text=' + encodeURIComponent(text) : '';
  };
  MC.upiLink = function (amount, note) {
    var id = String(MC.settings.upiId || '').trim();
    if (!id || !MC.isNum(amount)) return '';
    return 'upi://pay?pa=' + encodeURIComponent(id) + '&pn=' + encodeURIComponent(MC.settings.storeName || 'Malabar Code') +
      '&am=' + amount.toFixed(2) + '&cu=INR&tn=' + encodeURIComponent(note || 'Malabar Code order');
  };

  /* ---------- change events (bag count in the header etc.) ---------- */
  var subs = [];
  MC.on = function (fn) { subs.push(fn); };
  MC.emit = function () { subs.forEach(function (fn) { try { fn(); } catch (e) { console.error(e); } }); };
  window.addEventListener('storage', function () { MC.emit(); });
})();
