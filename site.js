/* Homely Finds — progressive enhancement only.
   Every page is complete HTML without this file. It adds the photo gallery,
   inline Facebook reels, the product-details popup, search and category filters. */
(function(){
  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();

  var hasDialog = typeof HTMLDialogElement === 'function';

  // Missing photo -> house emoji instead of a broken-image icon
  document.addEventListener('error', function(e){
    var img = e.target;
    if (!(img instanceof HTMLImageElement)) return;
    var thumb = img.closest('.gal-thumb');
    if (thumb) { thumb.style.visibility = 'hidden'; return; }
    var holder = img.closest('.gal-main') || img.closest('.mini-find');
    if (!holder) return;
    var span = document.createElement('span');
    span.className = img.closest('.mini-find') ? 'ph' : 'fallback';
    span.textContent = '🏠';
    img.replaceWith(span);
  }, true);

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
  function closeReel(a){
    var box = a.nextElementSibling;
    if (box && box.classList.contains('reel-box')) box.remove();
    a.setAttribute('aria-expanded', 'false');
    a.lastChild.textContent = ' Watch the reel';
  }
  function toggleReel(a){
    var box = a.nextElementSibling;
    if (box && box.classList.contains('reel-box')) { closeReel(a); return; }
    box = document.createElement('div');
    box.className = 'reel-box';
    var f = document.createElement('iframe');
    f.className = 'reel-frame';
    f.title = (a.dataset.name || 'Product') + ' — Facebook reel';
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

  /* ---------- product details popup (native <dialog>) ---------- */
  function openModal(dlg, slug){
    if (!dlg.open) dlg.showModal();
    try { history.replaceState(null, '', '#details-' + slug); } catch (err) {}
    var body = dlg.querySelector('.modal-inner'); if (body) dlg.scrollTop = 0;
  }
  // 'close' doesn't bubble, so listen in the capture phase
  document.addEventListener('close', function(e){
    var dlg = e.target;
    if (!dlg || !dlg.classList || !dlg.classList.contains('modal')) return;
    dlg.querySelectorAll('a.reel-btn').forEach(closeReel); // stops any playing video
    if (location.hash.indexOf('#details-') === 0) {
      try { history.replaceState(null, '', location.pathname + location.search); } catch (err) {}
    }
  }, true);

  /* ---------- one click handler for everything ---------- */
  document.addEventListener('click', function(e){
    var reel = e.target.closest('a.reel-btn');
    if (reel){ e.preventDefault(); toggleReel(reel); return; }

    var act = e.target.closest('[data-action]');
    if (act){
      var g = act.closest('.gallery');
      if (g){
        var cur = Number(g.dataset.index || 0);
        var a = act.dataset.action;
        if (a === 'prev') slide(g, cur - 1);
        else if (a === 'next') slide(g, cur + 1);
        else if (a === 'thumb') slide(g, Number(act.dataset.i));
      }
      return;
    }

    var det = e.target.closest('a[data-details]');
    if (det && hasDialog){
      var dlg = document.getElementById('modal-' + det.dataset.details);
      if (dlg){ e.preventDefault(); openModal(dlg, det.dataset.details); }
      return;
    }

    var close = e.target.closest('[data-close]');
    if (close){ close.closest('dialog').close(); return; }

    // click on the dimmed backdrop (the target is the <dialog> itself)
    if (e.target.tagName === 'DIALOG' && e.target.classList.contains('modal')) e.target.close();
  });

  // Deep link: index.html#details-<product> (on load, and when the hash changes)
  function openFromHash(){
    if (!hasDialog || location.hash.indexOf('#details-') !== 0) return;
    var slug = location.hash.slice(9);
    var d = document.getElementById('modal-' + slug);
    if (d && !d.open) openModal(d, slug);
  }
  window.addEventListener('hashchange', openFromHash);
  openFromHash();

  /* ---------- search + category filter (home page only) ---------- */
  var grid = document.getElementById('product-grid');
  if (!grid) return;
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
