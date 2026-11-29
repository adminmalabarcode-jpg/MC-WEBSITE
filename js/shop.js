/* Shop page: product grid with category filter. */
(function () {
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  var cur = new URLSearchParams(location.search).get('cat') || 'all';
  if (cur !== 'all' && !MC.cat(cur)) cur = 'all';

  function render() {
    var f = document.getElementById('filters'); f.innerHTML = '';
    [{ id: 'all', name: 'All' }].concat(MC.CATEGORIES).forEach(function (c) {
      var b = document.createElement('button'); b.className = 'pill'; b.textContent = c.name; b.setAttribute('aria-pressed', c.id === cur);
      b.onclick = function () { cur = c.id; history.replaceState(null, '', c.id === 'all' ? 'shop.html' : 'shop.html?cat=' + c.id); render(); };
      f.appendChild(b);
    });
    var g = document.getElementById('grid'); g.innerHTML = '';
    MC.PRODUCTS.filter(function (p) { return cur === 'all' || p.cat === cur; }).forEach(function (p) {
      var card = document.createElement('article'); card.className = 'card glass';
      var saved = MC.store.isSaved(p.id);
      card.innerHTML = '<img src="' + esc(p.image) + '" alt="' + esc(p.name) + '">' +
        '<div class="card-row"><div><b>' + esc(p.name) + '</b><div class="eyebrow">' + esc(MC.cat(p.cat).name) + '</div></div><b>' + MC.money(p.price) + '</b></div>' +
        '<div class="card-actions"><a class="btn btn-line" href="wardrobe.html?try=' + encodeURIComponent(p.id) + '">Try on</a>' +
        '<button class="btn btn-gold" data-add>Add · M</button>' +
        '<button class="icon-btn" data-fav aria-pressed="' + saved + '" aria-label="' + (saved ? 'Remove from saved' : 'Save') + '"><svg width="20" height="20" viewBox="0 0 24 24" fill="' + (saved ? 'currentColor' : 'none') + '" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 20.5S3.5 15 3.5 9A4.5 4.5 0 0112 7a4.5 4.5 0 018.5 2c0 6-8.5 11.5-8.5 11.5z"/></svg></button></div>';
      card.querySelector('[data-add]').onclick = function () { MC.store.add(p.id, 'M', 1); MC.toast(p.name + ' (M) added to bag'); };
      card.querySelector('[data-fav]').onclick = function () { MC.toast(MC.store.toggleSaved(p.id) ? 'Saved ' + p.name : 'Removed from saved'); render(); };
      g.appendChild(card);
    });
  }
  document.addEventListener('DOMContentLoaded', render);
})();
