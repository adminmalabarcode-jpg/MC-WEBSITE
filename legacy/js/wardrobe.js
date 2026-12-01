/* Virtual Wardrobe page */
(function () {
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  var CHECK = '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#2a1d12" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"/></svg>';
  var HOOK = '<svg width="30" height="16" viewBox="0 0 56 28" fill="none" stroke="#dcc6a8" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M28 27V18q0-5 5-5t5-5q0-6-7-6t-7 6"/><path d="M28 18L3 26h50z"/></svg>';

  /* ---------- state ---------- */
  var models = MC.MODELS.map(function (m) { return Object.assign({}, m, { outfit: Object.assign({}, m.start), original: m.image }); });
  var active = models[0];
  var topCat, botCat, focus, size = 'L', compare = false;
  function syncPanels(m) {
    topCat = MC.product(m.outfit.top).cat;
    botCat = m.outfit.dress ? MC.product(m.outfit.dress).cat : MC.product(m.outfit.bottom).cat;
    focus = m.outfit.dress || m.outfit.top;
  }
  syncPanels(active);
  function outfitName(m) {
    return m.outfit.dress ? MC.product(m.outfit.dress).name : MC.product(m.outfit.top).name + ' and ' + MC.product(m.outfit.bottom).name;
  }
  var jobs = {}; // model id -> token, to drop stale results

  /* ---------- placeholder mannequin (used until a real photo is added) ---------- */
  var BOT = {
    male: { long: 'M50 205 H110 L116 404 H86 L80 250 L74 404 H44 Z', short: 'M50 205 H110 L114 292 H84 L80 250 L76 292 H46 Z' },
    female: { long: 'M52 198 H108 L124 404 H86 L80 250 L74 404 H36 Z', short: 'M52 198 H108 L114 286 H84 L80 248 L76 286 H46 Z' }
  };
  function mannequin(m) {
    var t = MC.product(m.outfit.top), b = MC.product(m.outfit.bottom), f = m.id === 'female';
    var d = m.outfit.dress && MC.product(m.outfit.dress);
    var bd = BOT[f ? 'female' : 'male'].long;
    var skin = f ? '#d6a37f' : '#b98460', neck = f ? '#c8946f' : '#a87553', hair = f ? '#241913' : '#1c1510';
    return '<svg viewBox="0 0 160 440" role="img" aria-label="' + esc(m.label) + ' mannequin in ' + esc(outfitName(m)) + '">' +
      (f ? '<path d="M54 40 Q52 8 80 8 Q108 8 106 40 L112 118 Q96 108 98 62 Q80 44 62 62 Q64 108 48 118 Z" fill="' + hair + '"/>' : '') +
      '<rect x="' + (f ? 56 : 53) + '" y="200" width="20" height="205" rx="9" fill="' + skin + '"/><rect x="' + (f ? 84 : 86) + '" y="200" width="20" height="205" rx="9" fill="' + skin + '"/>' +
      (d ? '' : '<path d="' + bd + '" fill="' + b.color + '" style="transition:fill .5s"/>') +
      '<rect x="40" y="399" width="38" height="16" rx="8" fill="#f2ece4"/><rect x="82" y="399" width="38" height="16" rx="8" fill="#f2ece4"/>' +
      '<path d="M44 104 L32 214 M116 104 L128 214" stroke="' + skin + '" stroke-width="' + (f ? 13 : 15) + '" stroke-linecap="round"/>' +
      (d ? '<path d="M54 86 Q80 98 106 86 L124 104 L118 146 L108 144 L108 196 L132 372 L28 372 L52 196 L52 144 L42 146 L36 104 Z" fill="' + d.color + '" stroke="rgba(0,0,0,.18)" stroke-width="1.5" style="transition:fill .5s"/>'
         : '<path d="M50 88 Q80 100 110 88 L134 108 L128 190 L114 187 L112 128 L112 210 L48 210 L48 128 L46 187 L32 190 L26 108 Z" fill="' + t.color + '" style="transition:fill .5s"/>') +
      '<path d="M58 90 Q80 104 102 90" stroke="rgba(0,0,0,.25)" stroke-width="3" fill="none"/>' +
      '<rect x="72" y="62" width="16" height="30" rx="6" fill="' + neck + '"/><circle cx="80" cy="42" r="' + (f ? 22 : 24) + '" fill="' + skin + '"/>' +
      (f ? '<path d="M58 40 Q56 14 80 14 Q104 14 102 40 Q94 24 80 26 Q66 28 58 40Z" fill="' + hair + '"/>'
         : '<path d="M56 42 Q53 13 80 13 Q107 13 104 42 Q98 26 80 27 Q62 26 56 42Z" fill="' + hair + '"/>') + '</svg>';
  }

  /* ---------- models in the arch ---------- */
  function renderModels() {
    var box = $('models'); box.innerHTML = '';
    models.forEach(function (m) {
      var b = document.createElement('button');
      b.className = 'model'; b.setAttribute('aria-pressed', m === active);
      b.setAttribute('aria-label', 'Style the ' + m.label.toLowerCase() + ' model');
      b.innerHTML = '<div class="frame"></div><span class="tag">' + esc(m.label) + '</span>';
      b.onclick = function () { setActive(m); };
      box.appendChild(b);
      m.el = b.querySelector('.frame');
      paintModel(m);
    });
  }

  function paintModel(m) {
    if (!m.el) return;
    if (m.placeholder) { m.el.innerHTML = mannequin(m); return; }
    var showOriginal = compare && m === active;
    var cached = MC.tryon.cached(m, m.outfit);
    var src = showOriginal ? m.image : (cached || m.shown || m.image);
    m.el.innerHTML = '<img alt="' + esc(m.label + (showOriginal ? ' — original photo' : ' wearing ' + outfitName(m))) + '" src="' + esc(src) + '">';
    if (!cached && !showOriginal) fit(m);
  }

  function fit(m) {
    var token = (jobs[m.id] || 0) + 1; jobs[m.id] = token;
    var overlay = document.createElement('div'); overlay.className = 'fitting';
    overlay.innerHTML = '<span class="spinner"></span><span>Fitting ' + esc(outfitName(m)) + '…</span>';
    m.el.appendChild(overlay);
    if (m === active) status('Dressing the ' + m.label.toLowerCase() + ' model. This takes about 20–40 seconds.');
    MC.tryon.dress(m, m.outfit, function (sec) {
      if (jobs[m.id] === token) overlay.lastChild.textContent = 'Fitting… ' + sec + 's';
    }).then(function (url) {
      if (jobs[m.id] !== token) return;
      m.shown = url;
      var img = new Image(); img.onload = function () { if (jobs[m.id] === token) { paintModel(m); if (m === active) status('AI fit preview · tap a model to style them'); } }; img.src = url;
    }).catch(function (err) {
      if (jobs[m.id] !== token) return;
      overlay.remove();
      if (err.offline) status('AI try-on is not connected yet, so the model shows the original photo.');
      else { status(err.message); MC.toast('Could not dress the model: ' + err.message); }
    });
  }

  function status(t) { $('status').textContent = t; }

  function setActive(m) {
    active = m; compare = false; $('toolCompare').setAttribute('aria-pressed', 'false');
    syncPanels(m);
    render();
  }

  /* ---------- picking clothes ---------- */
  function wear(id) {
    var p = MC.product(id), c = MC.cat(p.cat);
    if (c.slot === 'dress') active.outfit.dress = id;
    else { active.outfit[c.slot] = id; active.outfit.dress = null; }
    focus = id;
    if (c.panel === 'left') topCat = p.cat; else botCat = p.cat;
    render(); paintModel(active);
  }

  /* ---------- render everything except the models ---------- */
  function render() {
    // who
    var who = $('who'); who.innerHTML = '';
    models.forEach(function (m) {
      var b = document.createElement('button'); b.setAttribute('aria-pressed', m === active);
      b.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c1-4 4-5.5 7.5-5.5s6.5 1.5 7.5 5.5"/></svg>' + esc(m.label);
      b.onclick = function () { setActive(m); };
      who.appendChild(b);
    });
    document.querySelectorAll('.model').forEach(function (el, i) { el.setAttribute('aria-pressed', models[i] === active); });

    // categories
    [['catsTop', 'left'], ['catsBottom', 'right']].forEach(function (pair) {
      var box = $(pair[0]); box.innerHTML = '';
      MC.CATEGORIES.filter(function (c) { return c.panel === pair[1]; }).forEach(function (c) {
        var b = document.createElement('button'), on = (pair[1] === 'left' ? topCat : botCat) === c.id;
        b.setAttribute('aria-pressed', on);
        b.innerHTML = '<img src="' + esc(MC.inCat(c.id)[0].image) + '" alt="">' + esc(c.name);
        b.onclick = function () { if (pair[1] === 'left') topCat = c.id; else botCat = c.id; render(); };
        box.appendChild(b);
      });
    });

    // racks
    rack('rackTop', 'topsTitle', 'topsAll', topCat, active.outfit.dress ? null : active.outfit.top);
    rack('rackBottom', 'botTitle', 'botAll', botCat, active.outfit.dress || active.outfit.bottom);

    // product bar
    var p = MC.product(focus), c = MC.cat(p.cat);
    $('pbImg').src = p.image; $('pbImg').alt = p.name;
    $('pbCat').textContent = c.name; $('pbName').textContent = p.name; $('pbPrice').textContent = MC.money(p.price); $('pbDesc').textContent = p.desc || '';
    var sw = $('swatches'); sw.innerHTML = '';
    MC.inCat(p.cat).forEach(function (q) {
      var b = document.createElement('button'); b.className = 'swatch'; b.setAttribute('aria-pressed', q.id === p.id); b.setAttribute('aria-label', q.name); b.title = q.name;
      b.innerHTML = '<img src="' + esc(q.image) + '" alt="">'; b.onclick = function () { wear(q.id); };
      sw.appendChild(b);
    });
    var sz = $('sizes'); sz.innerHTML = '';
    MC.SIZES.forEach(function (s) {
      var b = document.createElement('button'); b.className = 'pill'; b.textContent = s; b.setAttribute('aria-pressed', s === size);
      b.onclick = function () { size = s; render(); };
      sz.appendChild(b);
    });
    var saved = MC.store.isSaved(p.id);
    $('fav').setAttribute('aria-pressed', saved); $('fav').setAttribute('aria-label', saved ? 'Remove from saved' : 'Save piece');

    if (active.placeholder) status('Mannequin preview. Add a real photo of the ' + active.label.toLowerCase() + ' model to see the AI fit.');
  }

  function rack(boxId, titleId, linkId, catId, selected) {
    var c = MC.cat(catId), items = MC.inCat(catId), box = $(boxId);
    $(titleId).innerHTML = esc(c.name) + '<small>(' + items.length + (items.length === 1 ? ' item' : ' items') + ')</small>';
    $(linkId).href = 'shop.html?cat=' + c.id;
    box.innerHTML = '';
    items.forEach(function (p) {
      var b = document.createElement('button'); b.className = 'piece'; b.setAttribute('aria-pressed', p.id === selected);
      b.setAttribute('aria-label', p.name + ', ' + MC.money(p.price));
      b.innerHTML = '<img src="' + esc(p.image) + '" alt=""><span class="check">' + CHECK + '</span>';
      b.onclick = function () { wear(p.id); };
      box.appendChild(b);
    });
  }

  function deco() {
    function fill(id, list) {
      $(id).innerHTML = list.map(function (p, i) { return '<div class="hang" style="--i:' + i + '">' + HOOK + '<img src="' + esc(p.image) + '" alt=""></div>'; }).join('');
    }
    var all = MC.PRODUCTS;
    fill('decoL', all.filter(function (_, i) { return i % 2 === 0; }).slice(0, 6));
    fill('decoR', all.filter(function (_, i) { return i % 2 === 1; }).slice(0, 6));
  }

  /* ---------- tools ---------- */
  $('toolUpload').onclick = function () { $('upload').click(); };
  $('upload').onchange = function () {
    var file = this.files && this.files[0]; this.value = '';
    if (!file) return;
    if (file.size > 15e6) { MC.toast('Please choose a photo under 15 MB'); return; }
    var url = URL.createObjectURL(file);
    MC.tryon.toJpeg(url, 1024).then(function (jpeg) {
      URL.revokeObjectURL(url);
      active.image = jpeg; active.placeholder = false; active.shown = null; active.imageKey = 'u' + Date.now(); active.label = 'You';
      MC.toast('Using your photo. Your photo stays in this browser tab and the try-on service.');
      render(); renderModels();
    }).catch(function () { MC.toast('That photo could not be read'); });
  };
  $('toolCompare').onclick = function () {
    if (active.placeholder) { MC.toast('Add a real model photo first'); return; }
    compare = !compare; this.setAttribute('aria-pressed', compare); paintModel(active);
    status(compare ? 'Showing the original photo' : 'AI fit preview · tap a model to style them');
  };
  $('toolZoom').onclick = function () {
    $('lbBody').innerHTML = models.map(function (m) {
      var inner = m.placeholder ? mannequin(m) : '<img alt="" src="' + esc(MC.tryon.cached(m, m.outfit) || m.shown || m.image) + '">';
      return '<figure>' + inner + '<figcaption>' + esc(m.label) + ' · ' + esc(outfitName(m)) + '</figcaption></figure>';
    }).join('');
    $('lightbox').classList.add('open'); $('lightbox').setAttribute('aria-hidden', 'false'); $('lbClose').focus();
  };
  function closeLb() { $('lightbox').classList.remove('open'); $('lightbox').setAttribute('aria-hidden', 'true'); }
  $('lbClose').onclick = closeLb;
  $('lightbox').onclick = function (e) { if (e.target === this) closeLb(); };
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeLb(); });

  $('reset').onclick = function () {
    MC.MODELS.forEach(function (orig, i) {
      var m = models[i]; m.outfit = Object.assign({}, orig.start);
      if (m.imageKey) { m.image = orig.image; m.placeholder = orig.placeholder; m.imageKey = null; m.label = orig.label; m.shown = null; }
    });
    setActive(active); renderModels(); MC.toast('Outfits reset');
  };

  document.querySelectorAll('.nav-arrow').forEach(function (b) {
    b.onclick = function () { b.parentNode.querySelector('.rack').scrollBy({ left: 200 * Number(b.dataset.scroll), behavior: 'smooth' }); };
  });

  $('fav').onclick = function () { var p = MC.product(focus); MC.toast(MC.store.toggleSaved(p.id) ? 'Saved ' + p.name : 'Removed from saved'); };
  $('addBag').onclick = function () { var p = MC.product(focus); MC.store.add(p.id, size, 1); MC.toast(p.name + ' (' + size + ') added to bag'); };
  MC.store.onChange(function () { var s = MC.store.isSaved(focus); $('fav').setAttribute('aria-pressed', s); });

  /* ---------- start ---------- */
  var tryParam = new URLSearchParams(location.search).get('try');
  deco(); render(); renderModels();
  if (tryParam && MC.product(tryParam)) wear(tryParam);
})();
