const Wishlist = window.Wishlist = {
  badge() { const n = JSON.parse(localStorage.getItem('ss_cmp') || '[]').length; SS.$$('.cmpc').forEach(e => { e.textContent = n; e.classList.toggle('hide', !n); }); },
  bind() {
    Wishlist.badge();
    document.addEventListener('click', SS.guard(async e => {
      const b = e.target.closest('[data-wish]'); if (!b) return; e.preventDefault(); const u = Auth.user();
      if (!u) { SS.toast('Please login to save hotels', 'err'); return SS.go('login.html?next=' + encodeURIComponent(location.href.replace(SS_ROOT, ''))); }
      const r = await API.toggleWish(u.id, b.dataset.wish); Auth.set(API.me(u.id)); SS.$$(`[data-wish="${b.dataset.wish}"]`).forEach(x => x.classList.toggle('on', r.added)); SS.toast(r.added ? 'Added to wishlist ♥' : 'Removed from wishlist');
      if (document.body.dataset.page === 'c-wishlist') SS.Pages['c-wishlist']();
    }));
    document.addEventListener('change', e => {
      const c = e.target.closest('[data-cmp]'); if (!c) return; let l = JSON.parse(localStorage.getItem('ss_cmp') || '[]');
      if (c.checked) { if (l.length >= 3) { c.checked = false; return SS.toast('You can compare up to 3 hotels', 'err'); } l.push(c.dataset.cmp); SS.toast('Added to compare (' + l.length + '/3)'); } else l = l.filter(x => x !== c.dataset.cmp);
      localStorage.setItem('ss_cmp', JSON.stringify(l)); Wishlist.badge();
    });
  }
};
SS.Pages['c-wishlist'] = async () => {
  const u = Auth.user(), l = await API.hotelsByIds(u.wishlist || []);
  SS.$('#main').innerHTML = `<h1 class="h1">Your wishlist</h1>` + (l.length ? `<div class="grid">${l.map(h => SS.hotelCard(h)).join('')}</div>` : SS.empty('Nothing saved yet', 'Tap the heart on any hotel to save it here.', `<a class="btn mt" href="${SS.url('customer/hotels.html')}">Browse hotels</a>`)); SS.reveal();
};
