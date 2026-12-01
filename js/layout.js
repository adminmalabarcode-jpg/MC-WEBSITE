/* Shared page chrome: glass header, trust strip, footer, search sheet. */
(function () {
  'use strict';
  var MC = window.MC, esc = MC.esc;

  MC.icons = {
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
    heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10z"/></svg>',
    bag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M5 8h14l-1 12H6L5 8zM9 8V6a3 3 0 016 0v2"/></svg>',
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/></svg>',
    back: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>',
    close: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    chevron: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>',
    arrow: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    swipe: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M8 7l-5 5 5 5M16 7l5 5-5 5"/></svg>',
    trash: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 7h16M10 7V4h4v3M6 7l1 13h10l1-13"/></svg>',
    tag: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M20 12l-8 8-9-9V3h8l9 9z"/></svg>',
    truck: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M3 7h11v9H3zM14 10h4l3 3v3h-7M7 19a2 2 0 100-4 2 2 0 000 4zM17 19a2 2 0 100-4 2 2 0 000 4z"/></svg>',
    lock: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/></svg>'
  };

  function strip() {
    var s = MC.settings, bits = [];
    if (MC.isNum(s.freeDeliveryAbove)) bits.push('Free delivery over ' + MC.money(s.freeDeliveryAbove));
    bits.push(s.codEnabled !== false ? 'COD &amp; UPI' : 'UPI payments');
    if (MC.isNum(s.exchangeDays)) bits.push(s.exchangeDays + '-day size exchange');
    return bits.map(function (b) { return '<span>' + b + '</span>'; }).join('<span aria-hidden="true">·</span>');
  }

  MC.renderChrome = function (opts) {
    opts = opts || {};
    document.body.insertAdjacentHTML('afterbegin', '<div class="blobs" aria-hidden="true"><span></span><span></span><span></span></div>');
    var head = document.querySelector('[data-mc-header]');
    if (head) {
      head.className = 'site-head';
      head.innerHTML =
        '<div class="bar glass">' +
        '<a class="wordmark" href="index.html">' + esc(MC.settings.storeName || 'Malabar Code') + '</a>' +
        '<nav class="head-links" aria-label="Main"><a href="rack.html?g=men">Men</a><a href="rack.html?g=women">Women</a><a href="rack.html?tag=new">New</a></nav>' +
        '<button class="icon-btn" type="button" data-search aria-label="Search">' + MC.icons.search + '</button>' +
        '<a class="icon-btn" href="rack.html?saved=1" aria-label="Wishlist">' + MC.icons.heart + '<span class="badge" data-saved-count hidden></span></a>' +
        '<a class="icon-btn" href="bag.html" data-bag-link aria-label="Bag">' + MC.icons.bag + '<span class="badge" data-bag-count hidden></span></a>' +
        '<a class="icon-btn" href="orders.html" aria-label="My orders">' + MC.icons.user + '</a>' +
        '</div>' +
        (opts.strip ? '<div class="strip">' + strip() + '</div>' : '') +
        (MC.usingDraft ? '<div class="preview-note">Preview: you are seeing unpublished admin changes saved on this device.</div>' : '');
      head.querySelector('[data-search]').addEventListener('click', openSearch);
    }
    var foot = document.querySelector('[data-mc-footer]');
    if (foot) {
      foot.className = 'foot';
      var wa = MC.waLink('Hi ' + (MC.settings.storeName || 'Malabar Code') + '!');
      foot.innerHTML = '<div style="font-family:var(--head);font-weight:700;font-size:18px;color:var(--ink)">' + esc(MC.settings.storeName || 'Malabar Code') + '</div>' +
        '<div class="links"><a href="orders.html">My orders</a><a href="rack.html">Shop all</a>' + (wa ? '<a href="' + esc(wa) + '" target="_blank" rel="noopener">WhatsApp us</a>' : '') + '</div>';
    }
    function counts() {
      var b = MC.bagCount(), s = MC.saved().length;
      document.querySelectorAll('[data-bag-count]').forEach(function (el) { el.textContent = b; el.hidden = !b; });
      document.querySelectorAll('[data-bag-link]').forEach(function (el) { el.setAttribute('aria-label', 'Bag, ' + b + ' item' + (b === 1 ? '' : 's')); });
      document.querySelectorAll('[data-saved-count]').forEach(function (el) { el.textContent = s; el.hidden = !s; });
    }
    MC.on(counts);
    counts();
  };

  /* ---------- sheets ---------- */
  var lastFocus = null;
  MC.openSheet = function (html, label) {
    MC.closeSheet();
    lastFocus = document.activeElement;
    var scrim = document.createElement('div');
    scrim.className = 'scrim';
    scrim.setAttribute('data-sheet', '');
    var sheet = document.createElement('section');
    sheet.className = 'sheet';
    sheet.setAttribute('role', 'dialog');
    sheet.setAttribute('aria-modal', 'true');
    sheet.setAttribute('aria-label', label);
    sheet.setAttribute('data-sheet', '');
    sheet.innerHTML = '<span class="grab" aria-hidden="true"></span>' + html;
    document.body.appendChild(scrim);
    document.body.appendChild(sheet);
    scrim.addEventListener('click', MC.closeSheet);
    sheet.querySelectorAll('[data-close]').forEach(function (b) { b.addEventListener('click', MC.closeSheet); });
    document.addEventListener('keydown', escClose);
    var f = sheet.querySelector('input, button:not([data-close])') || sheet.querySelector('button');
    if (f) f.focus();
    return sheet;
  };
  function escClose(e) { if (e.key === 'Escape') MC.closeSheet(); }
  MC.closeSheet = function () {
    var open = document.querySelectorAll('[data-sheet]');
    if (!open.length) return;
    open.forEach(function (el) { el.remove(); });
    document.removeEventListener('keydown', escClose);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  };

  function openSearch() {
    var sheet = MC.openSheet(
      '<div class="sheet-head"><h2>Search</h2><button class="close" type="button" data-close aria-label="Close">' + MC.icons.close + '</button></div>' +
      '<label><span class="sr-only">Search tees</span><input class="field-input" type="search" placeholder="Search tees, colours, categories" data-q style="width:100%"></label>' +
      '<div class="search-results" data-results></div>', 'Search');
    var input = sheet.querySelector('[data-q]'), out = sheet.querySelector('[data-results]');
    function run() {
      var q = input.value.trim().toLowerCase();
      var list = MC.products().filter(function (p) {
        if (!q) return (p.tags || []).indexOf('bestseller') > -1;
        var cat = MC.category(p.cat);
        var hay = [p.name, cat && cat.name, p.fit].concat((p.colours || []).map(function (c) { return c.name; })).join(' ').toLowerCase();
        return hay.indexOf(q) > -1;
      }).slice(0, 8);
      out.innerHTML = list.length ? list.map(function (p) {
        return '<a href="product.html?id=' + encodeURIComponent(p.id) + '"><span class="th">' + MC.visual(p.colours[0], '') + '</span>' +
          '<span><b style="display:block;font-size:14px">' + esc(p.name) + '</b><span class="price" style="font-size:13px">' + MC.priceHTML(p) + '</span></span></a>';
      }).join('') : '<p class="msg">Nothing matches “' + esc(input.value) + '”.</p>';
    }
    input.addEventListener('input', run);
    run();
  }

  /* Product card used on rails and grids. */
  MC.cardHTML = function (p) {
    var tag = (p.tags || []).indexOf('new') > -1 ? 'New' : (p.tags || []).indexOf('bestseller') > -1 ? 'Bestseller' : '';
    var low = MC.sizesInStock(p).length && MC.sizesInStock(p).length <= 2 ? 'Few left' : '';
    var label = low || tag;
    return '<a class="pcard" href="product.html?id=' + encodeURIComponent(p.id) + '">' +
      '<span class="ph">' + MC.visual(p.colours[0], p.name) + (label ? '<span class="tag">' + label + '</span>' : '') + '</span>' +
      '<span class="nm">' + esc(p.name) + '</span><span class="price">' + MC.priceHTML(p) + '</span></a>';
  };

  MC.toast = function (text) {
    var t = document.createElement('div');
    t.setAttribute('role', 'status');
    t.textContent = text;
    t.style.cssText = 'position:fixed;left:50%;bottom:96px;transform:translateX(-50%);z-index:60;background:#111;color:#fff;padding:12px 18px;border-radius:999px;font-size:14px;font-weight:500;box-shadow:0 10px 30px rgba(0,0,0,.2)';
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 2200);
  };
})();
