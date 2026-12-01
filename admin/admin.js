/* Malabar Code admin.
   Edits a draft of the catalog saved in this browser. The shop on this same browser shows the draft as a preview.
   To go live for everyone: Publish → download catalog.js → upload it to data/ in the GitHub repo. */
(function () {
  'use strict';
  var MC = window.MC, esc = MC.esc, isNum = MC.isNum;
  var DRAFT = MC.KEYS.draft;
  var db = JSON.parse(JSON.stringify(MC.catalog));
  db.settings = db.settings || {};
  db.categories = db.categories || [];
  db.products = db.products || [];
  db.offers = db.offers || [];
  db.moods = db.moods || [];
  var SIZES = db.sizes || ['S', 'M', 'L', 'XL', 'XXL'];
  var view = document.querySelector('[data-view]');
  var ui = { cat: 'all', status: 'All', q: '', sel: [] };

  /* ---------- storage ---------- */
  function dirty() { return MC.usingDraft || localStorage.getItem(DRAFT) !== null; }
  function save(msg) {
    try { localStorage.setItem(DRAFT, JSON.stringify(db)); }
    catch (e) { toast('Could not save: this browser storage is full.'); return; }
    drawPublishBar();
    if (msg) toast(msg);
  }
  function toast(t) {
    var el = document.createElement('div');
    el.setAttribute('role', 'status');
    el.textContent = t;
    el.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:60;background:#111;color:#fff;padding:12px 18px;border-radius:999px;font-size:14px;font-weight:500;box-shadow:0 10px 30px rgba(0,0,0,.2)';
    document.body.appendChild(el);
    setTimeout(function () { el.remove(); }, 2400);
  }
  function drawPublishBar() {
    var bar = document.querySelector('[data-publish-bar]');
    bar.hidden = !dirty() || location.hash === '#publish';
    bar.innerHTML = '<span class="sp">You have changes that only you can see. Customers see them after you publish.</span><a class="abtn sm dark" href="#publish">Publish</a>';
  }

  /* ---------- helpers ---------- */
  function slug(s) { return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'item'; }
  function uniqueId(base, list) { var id = base, n = 2; while (list.some(function (x) { return x.id === id; })) id = base + '-' + n++; return id; }
  function num(v) { var n = parseFloat(v); return isFinite(n) ? n : null; }
  function cat(id) { return db.categories.filter(function (c) { return c.id === id; })[0]; }
  function prod(id) { return db.products.filter(function (p) { return p.id === id; })[0]; }
  function img(src) { var s = MC.safeImg(src); return s && s.indexOf('assets/') === 0 ? '../' + s : s; }
  function visual(colour) {
    var s = colour && colour.images && img(colour.images[0]);
    return s ? '<img src="' + esc(s) + '" alt="">' : MC.teeSVG(colour && colour.hex);
  }
  function lowSizes(p) {
    var out = [];
    (p.colours || []).forEach(function (c) { SIZES.forEach(function (s) { var n = (c.stock || {})[s]; if (isNum(n) && n > 0 && n < 5) out.push(c.name + ' ' + s); }); });
    return out;
  }
  function hasPhotos(p) { return (p.colours || []).length && p.colours.every(function (c) { return (c.images || []).length; }); }
  function priceBad(p) { return isNum(p.price) && isNum(p.mrp) && p.price > p.mrp; }
  function today() { return new Date().toISOString().slice(0, 10); }
  function offerLive(o) { var d = today(); return o.active && (!o.starts || o.starts <= d) && (!o.ends || o.ends >= d); }
  function offerBadge(o) { return o.type === 'pct' ? (isNum(o.value) ? o.value + '%' : '%') : '₹' + (isNum(o.value) ? o.value : ''); }
  function scopeText(o) {
    var s = o.scope || { type: 'all' };
    if (s.type === 'category') return (s.ids || []).map(function (id) { return (cat(id) || {}).name || id; }).join(', ') || 'No category picked';
    if (s.type === 'product') return (s.ids || []).length + ' product' + ((s.ids || []).length === 1 ? '' : 's');
    return 'Whole store';
  }

  var ICON = {
    dash: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
    tee: 'M8 3l-5 3 2 4 2-1v12h10V9l2 1 2-4-5-3a4 4 0 01-8 0z',
    offer: 'M20 12l-8 8-9-9V3h8l9 9zM7.5 6.5v2',
    gear: 'M12 15a3 3 0 100-6 3 3 0 000 6zM12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9L7 7M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1',
    up: 'M12 15V3M7 8l5-5 5 5M4 15v4a2 2 0 002 2h12a2 2 0 002-2v-4',
    plus: 'M12 5v14M5 12h14',
    layers: 'M3 7l9-4 9 4-9 4-9-4zM3 12l9 4 9-4'
  };
  function svg(d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>'; }

  function attention() {
    var list = [];
    var low = db.products.filter(function (p) { return p.status === 'live' && lowSizes(p).length; });
    if (low.length) list.push({ tone: '#B42318', t: low.length + ' product' + (low.length > 1 ? 's are' : ' is') + ' low on stock', s: low.slice(0, 2).map(function (p) { return p.name + ' · ' + lowSizes(p).slice(0, 3).join(', '); }).join(' — '), go: '#product/' + low[0].id, cta: 'Restock' });
    var bad = db.products.filter(priceBad);
    if (bad.length) list.push({ tone: '#B42318', t: bad.length + ' selling price' + (bad.length > 1 ? 's are' : ' is') + ' above MRP', s: 'Shoppers would see a wrong discount', go: '#product/' + bad[0].id, cta: 'Fix price' });
    var unpriced = db.products.filter(function (p) { return p.status === 'live' && !isNum(p.price); });
    if (unpriced.length) list.push({ tone: '#C2410C', t: unpriced.length + ' live product' + (unpriced.length > 1 ? 's have' : ' has') + ' no price', s: 'They show “Price TBA” in the shop', go: '#product/' + unpriced[0].id, cta: 'Add price' });
    var nophoto = db.products.filter(function (p) { return !hasPhotos(p); });
    if (nophoto.length) list.push({ tone: '#C2410C', t: nophoto.length + ' product' + (nophoto.length > 1 ? 's are' : ' is') + ' missing photos', s: 'A drawn tee shows instead', go: '#product/' + nophoto[0].id, cta: 'Add photos' });
    var soon = db.offers.filter(function (o) { if (!offerLive(o) || !o.ends) return false; var d = (new Date(o.ends) - new Date(today())) / 864e5; return d <= 3; });
    if (soon.length) list.push({ tone: '#C2410C', t: '“' + soon[0].title + '” ends ' + soon[0].ends, s: scopeText(soon[0]), go: '#offer/' + soon[0].id, cta: 'Extend' });
    var s = db.settings;
    if (!s.whatsapp) list.push({ tone: '#B42318', t: 'No WhatsApp number set', s: 'Orders can’t reach you until you add one', go: '#settings', cta: 'Set up' });
    return list;
  }

  function nav() {
    var h = location.hash || '#dashboard', att = attention().length;
    var cur = h.indexOf('#product') === 0 ? '#products' : h.indexOf('#offer') === 0 ? '#offers' : h;
    var link = function (href, label, d, n) {
      return '<a class="ad-link" href="' + href + '"' + (cur === href ? ' aria-current="page"' : '') + '>' + svg(d) + '<span>' + label + '</span>' + (n ? '<span class="n">' + n + '</span>' : '') + '</a>';
    };
    document.querySelector('[data-nav]').innerHTML =
      '<div class="ad-group">Overview</div>' + link('#dashboard', 'Dashboard', ICON.dash, att) +
      '<div class="ad-group">Catalog</div>' + link('#products', 'Products &amp; categories', ICON.tee) + link('#offers', 'Price &amp; offers', ICON.offer) +
      '<div class="ad-group">Store</div>' + link('#settings', 'Settings', ICON.gear) + link('#publish', 'Publish', ICON.up);
  }

  /* ---------- views ---------- */
  function dashboard() {
    var live = db.products.filter(function (p) { return p.status === 'live'; }).length;
    var lowCount = db.products.reduce(function (n, p) { return n + lowSizes(p).length; }, 0);
    var offers = db.offers.filter(offerLive).length;
    var att = attention();
    view.innerHTML =
      '<div class="ad-head"><div><h1>Store overview</h1><p>What needs fixing and what to do next.</p></div><div class="ad-actions"><a class="abtn dark" href="#product/new">' + svg(ICON.plus) + 'Add product</a></div></div>' +
      '<div class="kpis">' +
      '<div class="kpi"><span>Live products</span><b>' + live + '</b><small>' + (db.products.length - live) + ' draft or hidden</small></div>' +
      '<div class="kpi"><span>Categories</span><b>' + db.categories.filter(function (c) { return c.visible !== false; }).length + '</b><small>shown in the shop</small></div>' +
      '<div class="kpi"><span>Low-stock sizes</span><b style="color:var(--bad)">' + lowCount + '</b><small>under 5 pieces</small></div>' +
      '<div class="kpi"><span>Active offers</span><b style="color:#C2410C">' + offers + '</b><small>running today</small></div></div>' +
      '<div class="cols"><section class="card grow" aria-label="Needs attention"><h2>Needs attention</h2>' +
      (att.length ? att.map(function (a) {
        return '<div class="todo"><span class="dot" style="background:' + a.tone + '"></span><span style="flex:1;min-width:0"><b>' + esc(a.t) + '</b><small>' + esc(a.s) + '</small></span><a class="abtn sm dark" href="' + a.go + '">' + a.cta + '</a></div>';
      }).join('') : '<p class="notice ok" style="margin:0">All good. Nothing needs fixing.</p>') +
      '</section><section class="side qa" aria-label="Quick actions">' +
      '<a href="#product/new">' + svg(ICON.plus) + 'Add product</a><a href="#products" data-newcat>' + svg(ICON.layers) + 'New category</a>' +
      '<a href="#offer/new">' + svg(ICON.offer) + 'Create offer</a><a href="#publish">' + svg(ICON.up) + 'Publish changes</a></section></div>' +
      '<p class="notice info" style="margin:0">Sales and order numbers appear here once a backend is connected. Until then orders arrive on WhatsApp.</p>';
    view.querySelector('[data-newcat]').addEventListener('click', function () { setTimeout(addCategory, 0); });
  }

  function products() {
    var cats = db.categories;
    var list = db.products.filter(function (p) {
      if (ui.cat !== 'all' && p.cat !== ui.cat) return false;
      if (ui.status === 'Live' && p.status !== 'live') return false;
      if (ui.status === 'Draft' && p.status === 'live') return false;
      if (ui.status === 'Low stock' && !lowSizes(p).length) return false;
      if (ui.q && (p.name + ' ' + p.id).toLowerCase().indexOf(ui.q.toLowerCase()) < 0) return false;
      return true;
    });
    ui.sel = ui.sel.filter(function (id) { return list.some(function (p) { return p.id === id; }); });
    view.innerHTML =
      '<div class="ad-head"><div><h1>Products &amp; categories</h1><p>Pick a category on the left. Arrows set the order on the shop home page.</p></div>' +
      '<div class="ad-actions"><a class="abtn dark" href="#product/new' + (ui.cat !== 'all' ? '?cat=' + encodeURIComponent(ui.cat) : '') + '">' + svg(ICON.plus) + 'Add product</a></div></div>' +
      '<div class="cols"><aside class="card side" style="max-width:300px;padding:14px" aria-label="Categories">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><h2 style="margin:0">Categories</h2><button class="mini" type="button" data-addcat aria-label="New category">' + svg(ICON.plus) + '</button></div>' +
      '<div class="rail-cats"><div class="cat-row' + (ui.cat === 'all' ? ' on' : '') + '"><button class="pick" type="button" data-cat="all"><span class="sw" style="background:#111"></span>All products</button><span class="tag draft">' + db.products.length + '</span></div>' +
      cats.map(function (c, i) {
        var n = db.products.filter(function (p) { return p.cat === c.id; }).length;
        return '<div class="cat-row' + (ui.cat === c.id ? ' on' : '') + '"><button class="pick" type="button" data-cat="' + esc(c.id) + '"><span class="sw" style="background:' + MC.safeHex(c.tint) + '"></span><span style="flex:1;min-width:0">' + esc(c.name) + ' <small style="color:var(--muted)">' + n + '</small></span></button>' +
          '<span class="tag ' + (c.visible === false ? 'hidden' : 'live') + '">' + (c.visible === false ? 'Hidden' : 'Live') + '</span>' +
          '<button class="mini" type="button" data-up="' + i + '" aria-label="Move ' + esc(c.name) + ' up"' + (i ? '' : ' disabled') + '>↑</button>' +
          '<button class="mini" type="button" data-editcat="' + i + '" aria-label="Edit ' + esc(c.name) + '">✎</button></div>';
      }).join('') + '</div></aside>' +
      '<section class="grow stack">' +
      '<div class="toolbar"><label class="search"><span class="sr-only">Search products</span>' + MC.icons_search() + '<input data-q placeholder="Search name or ID" value="' + esc(ui.q) + '"></label>' +
      ['All', 'Live', 'Draft', 'Low stock'].map(function (s) { return '<button class="chip" type="button" data-status="' + s + '" aria-pressed="' + (ui.status === s) + '">' + s + '</button>'; }).join('') + '</div>' +
      (ui.sel.length ? '<div class="bulk" role="toolbar" aria-label="Bulk actions"><b style="font-size:13px;padding:0 6px">' + ui.sel.length + ' selected</b><span style="flex:1"></span>' +
        '<button class="abtn" type="button" data-bulk="price">Change price</button>' +
        '<label><span class="sr-only">Move to category</span><select data-bulk-move><option value="">Move to…</option>' + cats.map(function (c) { return '<option value="' + esc(c.id) + '">' + esc(c.name) + '</option>'; }).join('') + '</select></label>' +
        '<button class="abtn" type="button" data-bulk="live">Make live</button><button class="abtn" type="button" data-bulk="hide">Hide</button>' +
        '<button class="abtn" type="button" data-bulk="clear" style="background:#fff;color:#111">Clear</button></div>' : '') +
      '<div class="tbl-wrap"><table class="tbl"><thead><tr><th style="width:36px"><input type="checkbox" data-all aria-label="Select all" style="width:18px;height:18px;accent-color:#111"' + (list.length && ui.sel.length === list.length ? ' checked' : '') + '></th><th>Product</th><th>Price</th><th>Stock by size</th><th>Status</th><th>Live</th></tr></thead><tbody>' +
      (list.length ? list.map(function (p) {
        var stock = SIZES.map(function (s) {
          var n = (p.colours || []).reduce(function (t, c) { return t + ((c.stock || {})[s] || 0); }, 0);
          return '<span class="sc ' + (n === 0 ? 'out' : n < 5 ? 'low' : 'ok') + '" title="' + n + ' in stock">' + s + '</span>';
        }).join('');
        var st = priceBad(p) ? '<span class="tag bad">Price above MRP</span>' : !isNum(p.price) ? '<span class="tag warn">No price</span>' : !hasPhotos(p) ? '<span class="tag warn">No photos</span>' : '<span class="tag live">Ready</span>';
        return '<tr><td><input type="checkbox" data-sel="' + esc(p.id) + '" aria-label="Select ' + esc(p.name) + '" style="width:18px;height:18px;accent-color:#111"' + (ui.sel.indexOf(p.id) > -1 ? ' checked' : '') + '></td>' +
          '<td><a href="#product/' + encodeURIComponent(p.id) + '" style="display:flex;align-items:center;gap:12px"><span class="th">' + visual(p.colours[0]) + '</span><span><b style="display:block;font-weight:500">' + esc(p.name) + '</b><small style="color:var(--muted)">' + esc((cat(p.cat) || {}).name || 'No category') + ' · ' + (p.colours || []).length + ' colour' + ((p.colours || []).length === 1 ? '' : 's') + '</small></span></a></td>' +
          '<td style="white-space:nowrap"><b>' + MC.money(p.price) + '</b>' + (isNum(p.mrp) ? ' <s style="color:var(--faint);font-size:12px">' + MC.money(p.mrp) + '</s>' : '') + '</td>' +
          '<td><div class="chips">' + stock + '</div></td><td>' + st + '</td>' +
          '<td><button class="switch" type="button" role="switch" aria-checked="' + (p.status === 'live') + '" aria-label="Show ' + esc(p.name) + ' in the shop" data-live="' + esc(p.id) + '"><span></span></button></td></tr>';
      }).join('') : '<tr><td colspan="6"><div class="empty-ad">No products here yet. <a href="#product/new" style="text-decoration:underline">Add one</a>.</div></td></tr>') +
      '</tbody></table></div></section></div>';

    view.querySelectorAll('[data-cat]').forEach(function (b) { b.addEventListener('click', function () { ui.cat = b.dataset.cat; ui.sel = []; products(); }); });
    view.querySelectorAll('[data-status]').forEach(function (b) { b.addEventListener('click', function () { ui.status = b.dataset.status; products(); }); });
    var q = view.querySelector('[data-q]');
    q.addEventListener('input', function () { ui.q = q.value; var pos = q.selectionStart; products(); var nq = view.querySelector('[data-q]'); nq.focus(); nq.setSelectionRange(pos, pos); });
    view.querySelector('[data-addcat]').addEventListener('click', addCategory);
    view.querySelectorAll('[data-up]').forEach(function (b) { b.addEventListener('click', function () { var i = +b.dataset.up; var c = db.categories.splice(i, 1)[0]; db.categories.splice(i - 1, 0, c); save(); products(); }); });
    view.querySelectorAll('[data-editcat]').forEach(function (b) { b.addEventListener('click', function () { editCategory(+b.dataset.editcat); }); });
    view.querySelectorAll('[data-live]').forEach(function (b) { b.addEventListener('click', function () { var p = prod(b.dataset.live); p.status = p.status === 'live' ? 'hidden' : 'live'; save(p.status === 'live' ? 'Now live' : 'Hidden from the shop'); products(); }); });
    view.querySelectorAll('[data-sel]').forEach(function (b) { b.addEventListener('change', function () { var id = b.dataset.sel; ui.sel = b.checked ? ui.sel.concat(id) : ui.sel.filter(function (x) { return x !== id; }); products(); }); });
    var all = view.querySelector('[data-all]');
    all.addEventListener('change', function () { ui.sel = all.checked ? list.map(function (p) { return p.id; }) : []; products(); });
    view.querySelectorAll('[data-bulk]').forEach(function (b) { b.addEventListener('click', function () { bulk(b.dataset.bulk); }); });
    var mv = view.querySelector('[data-bulk-move]');
    if (mv) mv.addEventListener('change', function () { if (!mv.value) return; ui.sel.forEach(function (id) { prod(id).cat = mv.value; }); save('Moved ' + ui.sel.length + ' product(s)'); ui.sel = []; products(); });
  }
  MC.icons_search = function () { return '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#5F5F5A" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>'; };

  function bulk(kind) {
    if (kind === 'clear') { ui.sel = []; return products(); }
    if (kind === 'live' || kind === 'hide') { ui.sel.forEach(function (id) { prod(id).status = kind === 'live' ? 'live' : 'hidden'; }); save(kind === 'live' ? 'Made live' : 'Hidden'); return products(); }
    if (kind === 'price') {
      dialog('Change price for ' + ui.sel.length + ' product(s)',
        '<div class="grid2"><label class="fld">Set selling price (₹)<input type="number" min="0" data-set></label><label class="fld">Set MRP (₹)<input type="number" min="0" data-mrp><small>Leave empty to keep</small></label></div>',
        'Apply', function (d) {
          var p = num(d.querySelector('[data-set]').value), m = num(d.querySelector('[data-mrp]').value);
          if (p === null && m === null) return false;
          ui.sel.forEach(function (id) { var x = prod(id); if (p !== null) x.price = p; if (m !== null) x.mrp = m; });
          save('Prices updated'); products();
        });
    }
  }

  /* Small modal used for categories and bulk price. */
  function dialog(title, body, okLabel, onOk, extra) {
    var wrap = document.createElement('div');
    wrap.innerHTML = '<div class="scrim" data-dlg></div><section class="sheet" role="dialog" aria-modal="true" aria-label="' + esc(title) + '" data-dlg>' +
      '<div class="sheet-head"><h2 style="font-size:20px">' + esc(title) + '</h2><button class="close" type="button" data-x aria-label="Close">✕</button></div>' + body +
      '<div style="display:flex;gap:10px;flex-wrap:wrap">' + (extra || '') + '<span style="flex:1"></span><button class="abtn" type="button" data-x>Cancel</button><button class="abtn dark" type="button" data-ok>' + esc(okLabel) + '</button></div></section>';
    document.body.appendChild(wrap);
    var close = function () { wrap.remove(); document.removeEventListener('keydown', key); };
    var key = function (e) { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', key);
    wrap.querySelectorAll('[data-x], .scrim').forEach(function (b) { b.addEventListener('click', close); });
    wrap.querySelector('[data-ok]').addEventListener('click', function () { if (onOk(wrap) !== false) close(); });
    var f = wrap.querySelector('input, select'); if (f) f.focus();
    return wrap;
  }
  function catForm(c) {
    return '<label class="fld">Name<input data-n value="' + esc(c.name || '') + '" placeholder="e.g. Oversized"></label>' +
      '<div class="grid2"><label class="fld">Tile colour<input type="color" data-t value="' + MC.safeHex(c.tint || '#E9E6DF') + '" style="padding:2px"></label>' +
      '<div class="fld">Shown for<div class="checks"><label><input type="checkbox" data-gm' + (!c.gender || c.gender.indexOf('men') > -1 ? ' checked' : '') + '>Men</label><label><input type="checkbox" data-gw' + (!c.gender || c.gender.indexOf('women') > -1 ? ' checked' : '') + '>Women</label></div></div></div>' +
      '<label class="checks"><label><input type="checkbox" data-v' + (c.visible === false ? '' : ' checked') + '>Show in the shop</label></label>';
  }
  function readCat(d, c) {
    var n = d.querySelector('[data-n]').value.trim();
    if (!n) { d.querySelector('[data-n]').setAttribute('aria-invalid', 'true'); return false; }
    var g = []; if (d.querySelector('[data-gm]').checked) g.push('men'); if (d.querySelector('[data-gw]').checked) g.push('women');
    c.name = n; c.tint = d.querySelector('[data-t]').value; c.gender = g.length ? g : ['men', 'women']; c.visible = d.querySelector('[data-v]').checked;
    return true;
  }
  function addCategory() {
    if (location.hash !== '#products') location.hash = '#products';
    dialog('New category', catForm({}), 'Save category', function (d) {
      var c = {};
      if (!readCat(d, c)) return false;
      c.id = uniqueId(slug(c.name), db.categories);
      db.categories.push(c); ui.cat = c.id; save('Category added'); products();
    });
  }
  function editCategory(i) {
    var c = db.categories[i], n = db.products.filter(function (p) { return p.cat === c.id; }).length;
    var d = dialog('Edit category', catForm(c) + (n ? '<p class="msg" style="margin:0">' + n + ' product(s) in this category. Move them before deleting it.</p>' : ''), 'Save', function (w) {
      if (!readCat(w, c)) return false;
      save('Category saved'); products();
    }, n ? '' : '<button class="abtn danger" type="button" data-del>Delete</button>');
    var del = d.querySelector('[data-del]');
    if (del) del.addEventListener('click', function () { db.categories.splice(i, 1); ui.cat = 'all'; save('Category deleted'); d.remove(); products(); });
  }

  /* Re-render without losing the keyboard focus (fields re-render after each change). */
  function keepFocus(render) {
    var a = document.activeElement, sel = null;
    if (a && view.contains(a)) {
      for (var i = 0; i < a.attributes.length; i++) {
        var at = a.attributes[i];
        if (/^data-/.test(at.name)) { sel = '[' + at.name + (at.value ? '="' + (window.CSS && CSS.escape ? CSS.escape(at.value) : at.value) + '"' : '') + ']'; break; }
      }
    }
    render();
    if (sel) { var n = view.querySelector(sel); if (n) n.focus(); }
  }
  function later(fn) { setTimeout(function () { keepFocus(fn); }, 0); }

  /* ---------- product editor ---------- */
  function editor(id) {
    var isNew = id === 'new' || id.indexOf('new?') === 0;
    var p = isNew ? null : prod(decodeURIComponent(id));
    if (!isNew && !p) { view.innerHTML = '<div class="empty-ad">That product was not found. <a href="#products" style="text-decoration:underline">Back to products</a></div>'; return; }
    var startCat = (id.split('cat=')[1] || '') || (db.categories[0] || {}).id || '';
    var e = p ? JSON.parse(JSON.stringify(p)) : { id: '', name: '', cat: decodeURIComponent(startCat), gender: ['men', 'women'], price: null, mrp: null, fit: 'Regular', fabric: '', gsm: null, care: '', desc: '', modelNote: '', hsn: '', gst: null, moods: [], tags: ['new'], status: 'draft', added: today(), colours: [{ name: 'Black', hex: '#1F1F1F', images: [], stock: {} }] };
    var active = 0;

    function draw() {
      var bad = priceBad(e), off = isNum(e.price) && isNum(e.mrp) && e.mrp > e.price ? Math.round((1 - e.price / e.mrp) * 100) : 0;
      var checks = [['Name', !!e.name.trim()], ['Photos for every colour', hasPhotos(e)], ['Valid price', isNum(e.price) && !bad], ['Stock in some size', (e.colours || []).some(function (c) { return SIZES.some(function (s) { return (c.stock || {})[s] > 0; }); })]];
      var col = e.colours[active] || e.colours[0];
      view.innerHTML =
        '<div class="savebar"><a class="mini" href="#products" aria-label="Back to products">←</a><span class="t">' + esc(e.name || 'New product') + '</span>' +
        (p ? '<a class="abtn sm" href="../product.html?id=' + encodeURIComponent(p.id) + '" target="_blank" rel="noopener">View in shop ↗</a><button class="abtn sm danger" type="button" data-delete>Delete</button>' : '') +
        '<button class="abtn sm" type="button" data-save="draft">Save as draft</button><button class="abtn sm dark" type="button" data-save="live"' + (bad || !e.name.trim() ? ' disabled' : '') + '>' + (e.status === 'live' && p ? 'Save' : 'Save &amp; make live') + '</button></div>' +
        '<div class="cols"><div class="grow stack">' +
        '<section class="card stack"><h2 style="margin:0">Details</h2>' +
        '<label class="fld">Product name<input data-k="name" value="' + esc(e.name) + '" placeholder="e.g. Kerala Coast Oversized Tee"></label>' +
        '<div class="grid2"><label class="fld">Category<select data-k="cat">' + db.categories.map(function (c) { return '<option value="' + esc(c.id) + '"' + (c.id === e.cat ? ' selected' : '') + '>' + esc(c.name) + '</option>'; }).join('') + '</select></label>' +
        '<label class="fld">Fit<select data-k="fit">' + ['Oversized', 'Regular', 'Fitted', 'Slim'].map(function (f) { return '<option' + (f === e.fit ? ' selected' : '') + '>' + f + '</option>'; }).join('') + '</select></label>' +
        '<label class="fld">Fabric<input data-k="fabric" value="' + esc(e.fabric) + '" placeholder="100% cotton"></label>' +
        '<label class="fld">GSM<input data-k="gsm" data-num type="number" value="' + (isNum(e.gsm) ? e.gsm : '') + '"></label></div>' +
        '<label class="fld">Description<textarea data-k="desc" rows="3" placeholder="Short and scannable">' + esc(e.desc) + '</textarea></label>' +
        '<div class="grid2"><label class="fld">Wash care<input data-k="care" value="' + esc(e.care) + '" placeholder="Machine wash cold, inside out"></label>' +
        '<label class="fld">Model note<input data-k="modelNote" value="' + esc(e.modelNote) + '" placeholder="Model is 5′10″, wears M"></label></div>' +
        '<div class="fld">For<div class="checks"><label><input type="checkbox" data-g="men"' + (e.gender.indexOf('men') > -1 ? ' checked' : '') + '>Men</label><label><input type="checkbox" data-g="women"' + (e.gender.indexOf('women') > -1 ? ' checked' : '') + '>Women</label></div></div>' +
        '<div class="fld">Moods<div class="checks">' + db.moods.map(function (m) { return '<label><input type="checkbox" data-mood="' + esc(m) + '"' + (e.moods.indexOf(m) > -1 ? ' checked' : '') + '>' + esc(m) + '</label>'; }).join('') + '</div></div>' +
        '<div class="fld">Badges<div class="checks"><label><input type="checkbox" data-tag="new"' + (e.tags.indexOf('new') > -1 ? ' checked' : '') + '>New</label><label><input type="checkbox" data-tag="bestseller"' + (e.tags.indexOf('bestseller') > -1 ? ' checked' : '') + '>Bestseller</label></div></div></section>' +

        '<section class="card stack"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><h2 style="margin:0">Colours, photos &amp; stock</h2><button class="abtn sm" type="button" data-addcol>+ Colour</button></div>' +
        e.colours.map(function (c, i) {
          return '<div class="colour-card"><div class="top">' +
            '<label class="fld" style="flex:1 1 160px">Colour name<input data-cn="' + i + '" value="' + esc(c.name) + '"></label>' +
            '<label class="fld">Swatch<input type="color" data-ch="' + i + '" value="' + MC.safeHex(c.hex) + '"></label>' +
            (e.colours.length > 1 ? '<button class="abtn sm danger" type="button" data-rmcol="' + i + '">Remove</button>' : '') + '</div>' +
            '<label class="fld">Photo paths, one per line<textarea rows="2" data-ci="' + i + '" placeholder="assets/products/' + esc(slug(e.name || 'tee')) + '-' + esc(slug(c.name)) + '-1.jpg">' + esc((c.images || []).join('\n')) + '</textarea><small>Upload the photos to assets/products/ in GitHub, then list them here. The first one is the cover.</small></label>' +
            '<div class="stock-grid">' + SIZES.map(function (s) { var n = (c.stock || {})[s]; return '<label>' + s + '<input type="number" min="0" data-cs="' + i + '|' + s + '" value="' + (isNum(n) ? n : '') + '" placeholder="0"' + (isNum(n) && n > 0 && n < 5 ? ' class="low"' : '') + '></label>'; }).join('') + '</div></div>';
        }).join('') + '<p class="msg" style="margin:0">Red boxes = fewer than 5 left.</p></section>' +

        '<section class="card stack"><h2 style="margin:0">Pricing</h2><div class="grid2">' +
        '<label class="fld">MRP (₹)<input type="number" min="0" data-k="mrp" data-num value="' + (isNum(e.mrp) ? e.mrp : '') + '"><small>Crossed-out price. Optional.</small></label>' +
        '<label class="fld">Selling price (₹)<input type="number" min="0" data-k="price" data-num value="' + (isNum(e.price) ? e.price : '') + '"' + (bad ? ' aria-invalid="true"' : '') + '></label></div>' +
        '<div class="notice ' + (bad ? 'bad' : off ? 'ok' : 'info') + '" data-pmsg>' + (bad ? 'Selling price is higher than MRP. Fix it before making this live.' : off ? 'Shoppers see ' + off + '% off.' : 'Enter MRP and selling price to show a discount.') + '</div></section>' +

        '<section class="card stack"><h2 style="margin:0">GST</h2><div class="grid2">' +
        '<label class="fld">HSN code<input data-k="hsn" value="' + esc(e.hsn || '') + '"></label>' +
        '<label class="fld">GST rate (%)<input type="number" min="0" data-k="gst" data-num value="' + (isNum(e.gst) ? e.gst : '') + '"></label></div></section></div>' +

        '<aside class="side stack"><section class="card stack"><h2 style="margin:0">How shoppers see it</h2><div class="preview-card"><div class="ph">' + visual(col) +
        (off ? '<span class="pill ink" style="position:absolute;top:10px;left:10px">' + off + '% OFF</span>' : '') + '</div>' +
        '<div style="padding:12px 6px 4px"><b style="display:block;font-size:14px">' + esc(e.name || 'Product name') + '</b><span class="price" style="font-size:14px"><strong>' + MC.money(e.price) + '</strong>' + (isNum(e.mrp) && e.mrp > (e.price || 0) ? '<s>' + MC.money(e.mrp) + '</s>' : '') + '</span>' +
        '<div class="swatches" style="margin-top:10px;gap:6px">' + e.colours.map(function (c, i) { return '<button type="button" class="swatch" style="width:28px;height:28px;background:' + MC.safeHex(c.hex) + '" aria-label="Preview ' + esc(c.name) + '" aria-checked="' + (i === active) + '" data-prev="' + i + '"></button>'; }).join('') + '</div></div></div></section>' +
        '<section class="card stack"><h2 style="margin:0">Ready to go live?</h2>' + checks.map(function (k) { return '<div style="display:flex;gap:10px;align-items:center;font-size:13px"><span class="tag ' + (k[1] ? 'live' : 'bad') + '">' + (k[1] ? '✓' : '!') + '</span>' + k[0] + '</div>'; }).join('') + '</section></aside></div>';
      bind();
    }

    function bind() {
      view.querySelectorAll('[data-k]').forEach(function (el) {
        el.addEventListener('change', function () { e[el.dataset.k] = el.hasAttribute('data-num') ? num(el.value) : el.value; later(draw); });
      });
      var nm = view.querySelector('[data-k="name"]');
      nm.addEventListener('input', function () { e.name = nm.value; view.querySelector('.savebar .t').textContent = e.name || 'New product'; });
      view.querySelectorAll('[data-g]').forEach(function (el) { el.addEventListener('change', function () { e.gender = Array.prototype.map.call(view.querySelectorAll('[data-g]:checked'), function (x) { return x.dataset.g; }); }); });
      view.querySelectorAll('[data-mood]').forEach(function (el) { el.addEventListener('change', function () { e.moods = Array.prototype.map.call(view.querySelectorAll('[data-mood]:checked'), function (x) { return x.dataset.mood; }); }); });
      view.querySelectorAll('[data-tag]').forEach(function (el) { el.addEventListener('change', function () { e.tags = Array.prototype.map.call(view.querySelectorAll('[data-tag]:checked'), function (x) { return x.dataset.tag; }); }); });
      view.querySelectorAll('[data-cn]').forEach(function (el) { el.addEventListener('change', function () { e.colours[+el.dataset.cn].name = el.value.trim() || 'Colour'; later(draw); }); });
      view.querySelectorAll('[data-ch]').forEach(function (el) { el.addEventListener('change', function () { e.colours[+el.dataset.ch].hex = el.value; active = +el.dataset.ch; later(draw); }); });
      view.querySelectorAll('[data-ci]').forEach(function (el) {
        el.addEventListener('change', function () {
          var bad = [];
          e.colours[+el.dataset.ci].images = el.value.split(/\n+/).map(function (s) { return s.trim(); }).filter(function (s) { if (!s) return false; if (!MC.safeImg(s)) { bad.push(s); return false; } return true; });
          if (bad.length) toast('Skipped: paths must start with assets/ or https://');
          later(draw);
        });
      });
      view.querySelectorAll('[data-cs]').forEach(function (el) {
        el.addEventListener('change', function () { var k = el.dataset.cs.split('|'), c = e.colours[+k[0]]; c.stock = c.stock || {}; var n = num(el.value); c.stock[k[1]] = n === null ? 0 : Math.max(0, Math.round(n)); later(draw); });
      });
      view.querySelector('[data-addcol]').addEventListener('click', function () { e.colours.push({ name: 'New colour', hex: '#CCCCCC', images: [], stock: {} }); active = e.colours.length - 1; draw(); });
      view.querySelectorAll('[data-rmcol]').forEach(function (b) { b.addEventListener('click', function () { e.colours.splice(+b.dataset.rmcol, 1); active = 0; draw(); }); });
      view.querySelectorAll('[data-prev]').forEach(function (b) { b.addEventListener('click', function () { active = +b.dataset.prev; draw(); }); });
      view.querySelectorAll('[data-save]').forEach(function (b) {
        b.addEventListener('click', function () {
          e.name = e.name.trim();
          if (!e.name) { toast('Add a product name first'); view.querySelector('[data-k="name"]').focus(); return; }
          if (b.dataset.save === 'live' && priceBad(e)) return;
          e.status = b.dataset.save === 'live' ? 'live' : 'draft';
          if (!e.gender.length) e.gender = ['men', 'women'];
          if (!p) { e.id = uniqueId(slug(e.name), db.products); db.products.unshift(e); p = e; }
          else { var i = db.products.indexOf(p); db.products[i] = e; p = e; }
          e = JSON.parse(JSON.stringify(p));
          save(p.status === 'live' ? 'Saved and live' : 'Saved as draft');
          if (location.hash !== '#product/' + p.id) history.replaceState(null, '', '#product/' + p.id);
          nav(); draw();
        });
      });
      var del = view.querySelector('[data-delete]');
      if (del) del.addEventListener('click', function () {
        dialog('Delete “' + p.name + '”?', '<p class="msg" style="margin:0">It disappears from the shop after you publish. Hide it instead if it may come back.</p>', 'Delete', function () {
          db.products.splice(db.products.indexOf(p), 1);
          db.offers.forEach(function (o) { if (o.scope && o.scope.type === 'product') o.scope.ids = (o.scope.ids || []).filter(function (x) { return x !== p.id; }); });
          save('Product deleted'); location.hash = '#products';
        });
      });
    }
    draw();
  }

  /* ---------- offers ---------- */
  function offers() {
    var tabs = { Active: function (o) { return offerLive(o); }, Scheduled: function (o) { return o.active && o.starts && o.starts > today(); }, Off: function (o) { return !o.active || (o.ends && o.ends < today()); } };
    ui.otab = ui.otab || 'Active';
    var list = db.offers.filter(tabs[ui.otab]);
    view.innerHTML =
      '<div class="ad-head"><div><h1>Price &amp; offers</h1><p>Automatic discounts and coupon codes. One automatic offer per item: the biggest wins. A coupon adds on top.</p></div><div class="ad-actions"><a class="abtn dark" href="#offer/new">' + svg(ICON.plus) + 'Create offer</a></div></div>' +
      '<div class="seg" role="tablist" aria-label="Offer status" style="align-self:flex-start">' + Object.keys(tabs).map(function (t) { return '<button type="button" role="tab" data-ot="' + t + '" aria-selected="' + (ui.otab === t) + '">' + t + ' · ' + db.offers.filter(tabs[t]).length + '</button>'; }).join('') + '</div>' +
      '<div class="stack">' + (list.length ? list.map(function (o) {
        return '<article class="offer-row"><span class="bdg">' + esc(offerBadge(o)) + '</span><div style="flex:1 1 200px;min-width:0"><b style="display:block;font-size:15px">' + esc(o.title) + '</b><small style="color:var(--muted)">' + esc(scopeText(o)) + ' · ' + esc(o.starts || 'now') + ' → ' + esc(o.ends || 'no end') + (isNum(o.minOrder) ? ' · min ' + MC.money(o.minOrder) : '') + '</small></div>' +
          '<span class="tag ' + (o.code ? 'draft code' : 'live') + '">' + (o.code ? esc(o.code) : 'Automatic') + '</span>' +
          '<button class="switch" type="button" role="switch" aria-checked="' + !!o.active + '" aria-label="Turn ' + esc(o.title) + ' on or off" data-ot-toggle="' + esc(o.id) + '"><span></span></button>' +
          '<a class="abtn sm" href="#offer/' + encodeURIComponent(o.id) + '">Edit</a></article>';
      }).join('') : '<div class="card empty-ad">No offers here. <a href="#offer/new" style="text-decoration:underline">Create one</a>.</div>') + '</div>';
    view.querySelectorAll('[data-ot]').forEach(function (b) { b.addEventListener('click', function () { ui.otab = b.dataset.ot; offers(); }); });
    view.querySelectorAll('[data-ot-toggle]').forEach(function (b) { b.addEventListener('click', function () { var o = db.offers.filter(function (x) { return x.id === b.dataset.otToggle; })[0]; o.active = !o.active; save(o.active ? 'Offer on' : 'Offer off'); offers(); }); });
  }

  function offerEditor(id) {
    var o = id === 'new' ? null : db.offers.filter(function (x) { return x.id === decodeURIComponent(id); })[0];
    if (id !== 'new' && !o) { location.hash = '#offers'; return; }
    var e = o ? JSON.parse(JSON.stringify(o)) : { id: '', title: '', type: 'pct', value: 10, code: '', scope: { type: 'all', ids: [] }, minOrder: null, starts: today(), ends: '', active: true };
    e.scope = e.scope || { type: 'all', ids: [] };
    e.scope.ids = e.scope.ids || [];
    function draw() {
      var preview = e.type === 'pct' ? (isNum(e.value) ? e.value : '–') + '% OFF' : '₹' + (isNum(e.value) ? e.value : '–') + ' OFF';
      var overlap = db.offers.filter(function (x) { return x.id !== e.id && x.active && !x.code && !e.code && (x.scope.type === 'all' || e.scope.type === 'all' || x.scope.type === e.scope.type && (x.scope.ids || []).some(function (i) { return e.scope.ids.indexOf(i) > -1; })); });
      view.innerHTML =
        '<div class="savebar"><a class="mini" href="#offers" aria-label="Back to offers">←</a><span class="t">' + esc(e.title || 'New offer') + '</span>' +
        (o ? '<button class="abtn sm danger" type="button" data-del>Delete</button>' : '') + '<button class="abtn sm dark" type="button" data-save>Save offer</button></div>' +
        '<div class="cols"><div class="grow stack">' +
        '<section class="card stack"><h2 style="margin:0">1 · Type</h2><label class="fld">Offer name (only you see this)<input data-k="title" value="' + esc(e.title) + '" placeholder="e.g. Monsoon sale"></label>' +
        '<div class="checks" role="radiogroup" aria-label="Offer type">' + [['pct', 'Percentage off'], ['flat', 'Flat ₹ off per item']].map(function (t) { return '<label><input type="radio" name="otype" value="' + t[0] + '"' + (e.type === t[0] ? ' checked' : '') + '>' + t[1] + '</label>'; }).join('') + '</div>' +
        '<label class="fld">' + (e.type === 'pct' ? 'Discount (%)' : 'Amount off (₹)') + '<input type="number" min="1" data-k="value" data-num value="' + (isNum(e.value) ? e.value : '') + '"></label></section>' +
        '<section class="card stack"><h2 style="margin:0">2 · Who &amp; what</h2><label class="fld">Applies to<select data-scope><option value="all"' + (e.scope.type === 'all' ? ' selected' : '') + '>Whole store</option><option value="category"' + (e.scope.type === 'category' ? ' selected' : '') + '>Categories</option><option value="product"' + (e.scope.type === 'product' ? ' selected' : '') + '>Chosen products</option></select></label>' +
        (e.scope.type === 'category' ? '<div class="checks">' + db.categories.map(function (c) { return '<label><input type="checkbox" data-sid="' + esc(c.id) + '"' + (e.scope.ids.indexOf(c.id) > -1 ? ' checked' : '') + '>' + esc(c.name) + '</label>'; }).join('') + '</div>' : '') +
        (e.scope.type === 'product' ? '<div class="checks">' + db.products.map(function (p) { return '<label><input type="checkbox" data-sid="' + esc(p.id) + '"' + (e.scope.ids.indexOf(p.id) > -1 ? ' checked' : '') + '>' + esc(p.name) + '</label>'; }).join('') + '</div>' : '') +
        '<label class="fld">Coupon code<input data-k="code" value="' + esc(e.code) + '" placeholder="Leave empty = applies automatically" style="text-transform:uppercase"></label>' +
        (overlap.length ? '<div class="notice info">Overlaps with “' + esc(overlap[0].title) + '”. Shoppers get whichever discount is bigger.</div>' : '') + '</section>' +
        '<section class="card stack"><h2 style="margin:0">3 · Limits &amp; schedule</h2><div class="grid2">' +
        '<label class="fld">Minimum order (₹)<input type="number" min="0" data-k="minOrder" data-num value="' + (isNum(e.minOrder) ? e.minOrder : '') + '"><small>Coupons only. Empty = none.</small></label>' +
        '<label class="fld">Starts<input type="date" data-k="starts" value="' + esc(e.starts) + '"></label><label class="fld">Ends<input type="date" data-k="ends" value="' + esc(e.ends) + '"><small>Empty = no end date</small></label></div>' +
        '<label class="checks"><label><input type="checkbox" data-active' + (e.active ? ' checked' : '') + '>Offer is on</label></label></section></div>' +
        '<aside class="side card stack"><h2 style="margin:0">Badge preview</h2><div class="preview-card"><div class="ph">' + MC.teeSVG('#1F1F1F') + '<span class="pill ink" style="position:absolute;top:10px;left:10px">' + esc(preview) + '</span></div></div>' +
        (e.code ? '<p class="msg" style="margin:0">Shoppers type <b class="code">' + esc(e.code.toUpperCase()) + '</b> in the bag.</p>' : '<p class="msg" style="margin:0">Applies by itself, no code needed.</p>') + '</aside></div>';
      view.querySelectorAll('[data-k]').forEach(function (el) { el.addEventListener('change', function () { e[el.dataset.k] = el.hasAttribute('data-num') ? num(el.value) : el.dataset.k === 'code' ? el.value.trim().toUpperCase().replace(/[^A-Z0-9]/g, '') : el.value; later(draw); }); });
      view.querySelectorAll('[name=otype]').forEach(function (el) { el.addEventListener('change', function () { e.type = el.value; later(draw); }); });
      view.querySelector('[data-scope]').addEventListener('change', function (ev) { e.scope = { type: ev.target.value, ids: [] }; later(draw); });
      view.querySelectorAll('[data-sid]').forEach(function (el) { el.addEventListener('change', function () { e.scope.ids = Array.prototype.map.call(view.querySelectorAll('[data-sid]:checked'), function (x) { return x.dataset.sid; }); later(draw); }); });
      view.querySelector('[data-active]').addEventListener('change', function (ev) { e.active = ev.target.checked; });
      view.querySelector('[data-save]').addEventListener('click', function () {
        if (!e.title.trim()) { toast('Give the offer a name'); return; }
        if (!isNum(e.value) || e.value <= 0 || (e.type === 'pct' && e.value > 90)) { toast(e.type === 'pct' ? 'Discount must be 1–90%' : 'Enter an amount'); return; }
        if (e.scope.type !== 'all' && !e.scope.ids.length) { toast('Pick at least one ' + (e.scope.type === 'category' ? 'category' : 'product')); return; }
        if (e.code && db.offers.some(function (x) { return x.id !== e.id && (x.code || '').toUpperCase() === e.code; })) { toast('Another offer already uses that code'); return; }
        if (e.ends && e.starts && e.ends < e.starts) { toast('End date is before the start date'); return; }
        if (!o) { e.id = uniqueId(slug(e.title), db.offers); db.offers.push(e); } else db.offers[db.offers.indexOf(o)] = e;
        save('Offer saved'); location.hash = '#offers';
      });
      var del = view.querySelector('[data-del]');
      if (del) del.addEventListener('click', function () { db.offers.splice(db.offers.indexOf(o), 1); save('Offer deleted'); location.hash = '#offers'; });
    }
    draw();
  }

  /* ---------- settings ---------- */
  function settings() {
    var s = db.settings;
    var f = function (k, label, hint, type) {
      var v = s[k];
      return '<label class="fld">' + label + '<input data-s="' + k + '"' + (type ? ' type="' + type + '"' : '') + ' value="' + esc(v == null ? '' : v) + '">' + (hint ? '<small>' + hint + '</small>' : '') + '</label>';
    };
    view.innerHTML =
      '<div class="ad-head"><div><h1>Settings</h1><p>Shown across the shop, the bag and checkout.</p></div><div class="ad-actions"><button class="abtn dark" type="button" data-save>Save settings</button></div></div>' +
      '<section class="card stack"><h2 style="margin:0">Orders &amp; payments</h2><div class="grid2">' +
      f('whatsapp', 'WhatsApp number', 'With country code, digits only, e.g. 919876543210. Orders arrive here.', 'tel') +
      f('upiId', 'UPI ID', 'e.g. yourname@bank. Shows a “Pay with UPI app” button after ordering.') + '</div>' +
      '<label class="checks"><label><input type="checkbox" data-cod' + (s.codEnabled === false ? '' : ' checked') + '>Offer cash on delivery</label></label></section>' +
      '<section class="card stack"><h2 style="margin:0">Delivery &amp; exchange</h2><div class="grid2">' +
      f('freeDeliveryAbove', 'Free delivery above (₹)', 'Empty = no free-delivery bar', 'number') + f('deliveryFee', 'Delivery fee below that (₹)', 'Empty = confirmed on WhatsApp', 'number') +
      f('codFee', 'COD fee (₹)', 'Empty or 0 = no fee', 'number') + f('exchangeDays', 'Free size exchange (days)', 'Empty = not promised', 'number') + '</div></section>' +
      '<section class="card stack"><h2 style="margin:0">Shop</h2>' + f('storeName', 'Store name', '') +
      '<label class="fld">Moods (one per line)<textarea rows="5" data-moods>' + esc(db.moods.join('\n')) + '</textarea><small>The “Shop by mood” chips on the home page.</small></label></section>';
    view.querySelector('[data-save]').addEventListener('click', function () {
      var nums = ['freeDeliveryAbove', 'deliveryFee', 'codFee', 'exchangeDays'];
      view.querySelectorAll('[data-s]').forEach(function (el) {
        var k = el.dataset.s;
        s[k] = nums.indexOf(k) > -1 ? num(el.value) : k === 'whatsapp' ? el.value.replace(/\D/g, '') : el.value.trim();
      });
      if (s.whatsapp && s.whatsapp.length < 11) { toast('Add the country code to the WhatsApp number (91…)'); return; }
      s.codEnabled = view.querySelector('[data-cod]').checked;
      db.moods = view.querySelector('[data-moods]').value.split(/\n+/).map(function (m) { return m.trim(); }).filter(Boolean);
      save('Settings saved'); settings(); nav();
    });
  }

  /* ---------- publish ---------- */
  function fileText() {
    return '/* Malabar Code catalog — published from the admin panel on ' + new Date().toISOString().slice(0, 10) + '.\n' +
      '   Edit it in /admin, then publish again. Field notes are in the README. */\n' +
      'window.MC_CATALOG = ' + JSON.stringify(db, null, 2) + ';\n';
  }
  function publish() {
    var text = fileText();
    view.innerHTML =
      '<div class="ad-head"><div><h1>Publish</h1><p>Your changes are saved in this browser. Customers see them after these steps.</p></div></div>' +
      '<div class="cols"><section class="card grow stack"><h2 style="margin:0">Make it live for everyone</h2><ol class="steps">' +
      '<li>Download the new <b>catalog.js</b> (or copy it).</li>' +
      '<li>On GitHub open <b>MC-WEBSITE → data → catalog.js</b>, tap the pencil (Edit), select all, paste, and commit. Or use <b>Add file → Upload files</b> in the data folder.</li>' +
      '<li>Wait a minute for GitHub Pages to update, then open the shop.</li>' +
      '<li>Come back and tap <b>I’ve published</b> so this browser stops showing the preview banner.</li></ol>' +
      '<div class="ad-actions"><button class="abtn dark" type="button" data-dl>Download catalog.js</button><button class="abtn" type="button" data-copy>Copy file text</button></div>' +
      '<label class="fld">File contents<textarea class="export" readonly data-text></textarea></label></section>' +
      '<aside class="side card stack"><h2 style="margin:0">This version</h2><div style="font-size:14px;line-height:1.8">' + db.products.length + ' products (' + db.products.filter(function (p) { return p.status === 'live'; }).length + ' live)<br>' + db.categories.length + ' categories<br>' + db.offers.length + ' offers</div>' +
      '<button class="abtn" type="button" data-done' + (dirty() ? '' : ' disabled') + '>I’ve published</button>' +
      '<button class="abtn danger" type="button" data-discard' + (dirty() ? '' : ' disabled') + '>Discard my changes</button>' +
      '<p class="msg" style="margin:0">Both clear the draft in this browser. Discard brings back what is live now.</p></aside></div>';
    view.querySelector('[data-text]').value = text;
    view.querySelector('[data-dl]').addEventListener('click', function () {
      var a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([text], { type: 'text/javascript' }));
      a.download = 'catalog.js';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
    });
    view.querySelector('[data-copy]').addEventListener('click', function () {
      var ta = view.querySelector('[data-text]');
      (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(function () { toast('Copied'); }, function () { ta.select(); toast('Selected. Copy it with Ctrl/Cmd + C'); });
    });
    var clear = function (msg) { localStorage.removeItem(DRAFT); toast(msg); setTimeout(function () { location.reload(); }, 600); };
    view.querySelector('[data-done]').addEventListener('click', function () { clear('Draft cleared'); });
    view.querySelector('[data-discard]').addEventListener('click', function () {
      dialog('Discard your changes?', '<p class="msg" style="margin:0">Everything you changed since the last publish is lost.</p>', 'Discard', function () { clear('Changes discarded'); });
    });
  }

  /* ---------- router ---------- */
  function route() {
    var h = (location.hash || '#dashboard').slice(1);
    nav(); drawPublishBar();
    if (h.indexOf('product/') === 0) editor(h.slice(8));
    else if (h.indexOf('offer/') === 0) offerEditor(h.slice(6));
    else if (h === 'products') products();
    else if (h === 'offers') offers();
    else if (h === 'settings') settings();
    else if (h === 'publish') publish();
    else dashboard();
    window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', route);
  route();
})();
