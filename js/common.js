/* Shared on every page: bag + saved (stored in this browser), the drawer and toasts. */
(function () {
  var KEY_BAG = 'mc.bag', KEY_FAV = 'mc.saved';
  function load(k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode */ } }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }

  var bag = load(KEY_BAG, []);      // [{id, size, qty}]
  var saved = load(KEY_FAV, []);    // [id]
  var listeners = [];

  MC.store = {
    bag: function () { return bag; },
    isSaved: function (id) { return saved.indexOf(id) > -1; },
    add: function (id, size, qty) {
      var line = bag.filter(function (l) { return l.id === id && l.size === size; })[0];
      if (line) line.qty += qty || 1; else bag.push({ id: id, size: size, qty: qty || 1 });
      changed();
    },
    toggleSaved: function (id) {
      var i = saved.indexOf(id);
      if (i > -1) saved.splice(i, 1); else saved.push(id);
      changed();
      return i === -1;
    },
    onChange: function (fn) { listeners.push(fn); }
  };
  function changed() { save(KEY_BAG, bag); save(KEY_FAV, saved); counts(); render(); listeners.forEach(function (f) { f(); }); }

  var toastEl, toastT;
  MC.toast = function (msg) {
    if (!toastEl) { toastEl = document.createElement('div'); toastEl.className = 'toast'; toastEl.setAttribute('role', 'status'); document.body.appendChild(toastEl); }
    toastEl.textContent = msg; toastEl.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove('show'); }, 2600);
  };

  function counts() {
    var n = bag.reduce(function (a, l) { return a + l.qty; }, 0);
    document.querySelectorAll('[data-count="bag"]').forEach(function (el) { el.textContent = n; el.hidden = !n; });
    document.querySelectorAll('[data-count="saved"]').forEach(function (el) { el.textContent = saved.length; el.hidden = !saved.length; });
  }

  /* drawer */
  var tab = 'bag', scrim, drawer, list, foot;
  function build() {
    scrim = document.createElement('div'); scrim.className = 'scrim';
    drawer = document.createElement('aside'); drawer.className = 'drawer'; drawer.setAttribute('role', 'dialog');
    drawer.setAttribute('aria-label', 'Bag and saved pieces'); drawer.setAttribute('aria-hidden', 'true');
    drawer.innerHTML = '<div class="drawer-head"><div class="tabs" role="tablist">' +
      '<button role="tab" data-tab="bag">Bag</button><button role="tab" data-tab="saved">Saved</button></div>' +
      '<button class="icon-btn ring" data-close aria-label="Close"><svg width="18" height="18" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>' +
      '<div class="drawer-list"></div><div class="drawer-foot"></div>';
    document.body.appendChild(scrim); document.body.appendChild(drawer);
    list = drawer.querySelector('.drawer-list'); foot = drawer.querySelector('.drawer-foot');
    scrim.onclick = close; drawer.querySelector('[data-close]').onclick = close;
    drawer.querySelectorAll('[data-tab]').forEach(function (b) { b.onclick = function () { tab = b.dataset.tab; render(); }; });
  }
  function open(t) { tab = t; render(); scrim.classList.add('open'); drawer.classList.add('open'); drawer.setAttribute('aria-hidden', 'false'); drawer.querySelector('[data-close]').focus(); }
  function close() { scrim.classList.remove('open'); drawer.classList.remove('open'); drawer.setAttribute('aria-hidden', 'true'); }
  MC.openDrawer = open;

  function render() {
    if (!drawer) return;
    drawer.querySelectorAll('[data-tab]').forEach(function (b) { b.setAttribute('aria-selected', b.dataset.tab === tab); });
    list.innerHTML = ''; foot.innerHTML = '';
    if (tab === 'bag') {
      if (!bag.length) { list.innerHTML = '<p class="empty">Your bag is empty. Try something on in the Virtual Wardrobe.</p>'; return; }
      var total = 0, unpriced = false;
      bag.forEach(function (l, i) {
        var p = MC.product(l.id); if (!p) return;
        var priced = typeof p.price === 'number'; if (priced) total += p.price * l.qty; else unpriced = true;
        var row = document.createElement('div'); row.className = 'line';
        row.innerHTML = '<img src="' + esc(p.image) + '" alt=""><div><b>' + esc(p.name) + '</b><small>' + esc(MC.cat(p.cat).name) + ' · Size ' + esc(l.size) + '</small>' +
          '<div class="qty"><button aria-label="One fewer">−</button><span>' + l.qty + '</span><button aria-label="One more">+</button></div></div><b>' + (priced ? MC.money(p.price * l.qty) : MC.money(null)) + '</b>';
        var b = row.querySelectorAll('button');
        b[0].onclick = function () { l.qty--; if (l.qty < 1) bag.splice(i, 1); changed(); };
        b[1].onclick = function () { l.qty++; changed(); };
        list.appendChild(row);
      });
      foot.innerHTML = '<div class="total"><span>Total</span><span>' + MC.money(total) + '</span></div>' + (unpriced ? '<small style="color:var(--fg-2)">Some prices are not set yet.</small>' : '');
      var pay = document.createElement('button'); pay.className = 'btn btn-gold'; pay.style.cssText = 'width:100%;margin-top:12px';
      pay.textContent = 'Checkout'; pay.onclick = function () { MC.toast('Checkout is not connected yet'); };
      foot.appendChild(pay);
    } else {
      if (!saved.length) { list.innerHTML = '<p class="empty">Nothing saved yet. Tap the heart on a piece to keep it here.</p>'; return; }
      saved.forEach(function (id) {
        var p = MC.product(id); if (!p) return;
        var row = document.createElement('div'); row.className = 'line';
        row.innerHTML = '<img src="' + esc(p.image) + '" alt=""><div><b>' + esc(p.name) + '</b><small>' + esc(MC.cat(p.cat).name) + ' · ' + MC.money(p.price) + '</small></div>' +
          '<a class="icon-btn ring" href="wardrobe.html?try=' + encodeURIComponent(id) + '" aria-label="Try ' + esc(p.name) + ' on"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M8 3L4 6l2 4 2-1v12h8V9l2 1 2-4-4-3a4 4 0 01-8 0z"/></svg></a>';
        list.appendChild(row);
      });
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    build(); counts();
    document.querySelectorAll('[data-open="bag"]').forEach(function (b) { b.onclick = function () { open('bag'); }; });
    document.querySelectorAll('[data-open="saved"]').forEach(function (b) { b.onclick = function () { open('saved'); }; });
    document.querySelectorAll('[data-open="account"]').forEach(function (b) { b.onclick = function () { MC.toast('Sign-in is not set up yet'); }; });
    document.querySelectorAll('[data-open="search"]').forEach(function (b) { b.onclick = function () { location.href = 'shop.html'; }; });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
    var y = document.getElementById('year'); if (y) y.textContent = new Date().getFullYear();
  });
})();
