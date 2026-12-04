/* Homely Finds — progressive enhancement only.
   The pages are complete HTML without this file; it adds the photo gallery,
   inline Facebook reels, search and category filters. */
(function(){
  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();

  // Missing photo -> house emoji instead of a broken-image icon
  document.addEventListener('error', function(e){
    var img = e.target;
    if (!(img instanceof HTMLImageElement)) return;
    if (img.closest('.gal-thumb')) { img.closest('.gal-thumb').style.visibility = 'hidden'; return; }
    var holder = img.closest('.gal-main') || img.closest('.mini-find');
    if (!holder) return;
    var span = document.createElement('span');
    span.className = img.closest('.mini-find') ? 'ph' : 'fallback';
    span.textContent = '🏠';
    img.replaceWith(span);
  }, true);

  var grid = document.getElementById('product-grid');
  if (!grid) return;

  /* ---------- gallery ---------- */
  function slide(g, i){
    var imgs = JSON.parse(g.dataset.imgs || '[]');
    var n = imgs.length;
    if (n < 2) return;
    i = (i + n) % n;
    g.dataset.index = i;
    var main = g.querySelector('.gal-main');
    var fb = main.querySelector('.fallback'); if (fb) fb.remove();
    var img = main.querySelector('img');
    if (!img){ img = document.createElement('img'); main.insertBefore(img, main.firstChild); }
    img.src = imgs[i];
    img.alt = (g.dataset.name || 'Product') + ' — photo ' + (i + 1);
    g.querySelector('.gal-count').textContent = (i + 1) + ' / ' + n;
    g.querySelectorAll('.gal-thumb').forEach(function(t, k){
      if (k === i) t.setAttribute('aria-current', 'true'); else t.removeAttribute('aria-current');
    });
  }

  /* ---------- Facebook reel (inline player, loaded only on click) ---------- */
  function toggleReel(a){
    var box = a.nextElementSibling;
    if (box && box.classList.contains('reel-box')) {
      box.remove();
      a.setAttribute('aria-expanded', 'false');
      a.lastChild.textContent = ' Watch the reel';
      return;
    }
    var name = a.closest('.card').querySelector('h3').textContent;
    box = document.createElement('div');
    box.className = 'reel-box';
    var f = document.createElement('iframe');
    f.className = 'reel-frame';
    f.title = name + ' — Facebook reel';
    f.loading = 'lazy';
    f.allow = 'autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share';
    f.allowFullscreen = true;
    f.src = 'https://www.facebook.com/plugins/video.php?href=' + encodeURIComponent(a.href) + '&show_text=false&width=476';
    var fall = document.createElement('span');
    fall.className = 'reel-fallback';
    fall.innerHTML = 'Video not loading? <a target="_blank" rel="noopener"></a>';
    var fa = fall.querySelector('a'); fa.href = a.href; fa.textContent = 'Open it on Facebook';
    box.appendChild(f); box.appendChild(fall);
    a.after(box);
    a.setAttribute('aria-expanded', 'true');
    a.lastChild.textContent = ' Hide the reel';
  }

  grid.addEventListener('click', function(e){
    var reel = e.target.closest('a.reel-btn');
    if (reel){ e.preventDefault(); toggleReel(reel); return; }
    var el = e.target.closest('[data-action]');
    if (!el) return;
    var g = el.closest('.gallery');
    if (!g) return;
    var cur = Number(g.dataset.index || 0);
    var act = el.dataset.action;
    if (act === 'prev') slide(g, cur - 1);
    else if (act === 'next') slide(g, cur + 1);
    else if (act === 'thumb') slide(g, Number(el.dataset.i));
  });

  /* ---------- search + category filter ---------- */
  var cards = Array.prototype.slice.call(grid.querySelectorAll('.card'));
  var input = document.getElementById('search-input');
  var count = document.getElementById('result-count');
  var empty = document.getElementById('empty-state');
  var catRow = document.getElementById('cat-row');
  var searchBar = document.getElementById('search-bar');
  var cat = 'all';
  if (searchBar) searchBar.hidden = false;
  if (catRow) catRow.hidden = false;

  function apply(){
    var q = input ? input.value.trim().toLowerCase() : '';
    var n = 0;
    cards.forEach(function(c){
      var ok = (cat === 'all' || c.dataset.cat === cat) && (!q || c.dataset.text.indexOf(q) !== -1);
      c.hidden = !ok;
      if (ok) n++;
    });
    if (count) count.textContent = n + ' find' + (n === 1 ? '' : 's');
    if (empty) empty.hidden = n > 0;
  }
  if (input) input.addEventListener('input', apply);
  if (catRow) catRow.addEventListener('click', function(e){
    var b = e.target.closest('.cat-chip');
    if (!b) return;
    cat = b.dataset.cat;
    catRow.querySelectorAll('.cat-chip').forEach(function(x){
      x.setAttribute('aria-pressed', x === b ? 'true' : 'false');
    });
    apply();
  });
  apply();
})();
