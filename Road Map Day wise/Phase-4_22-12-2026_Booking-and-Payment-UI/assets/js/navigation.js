const Nav = window.Nav = {
  async include() { for (const el of SS.$$('[data-include]')) { const h = await SS.loadComp(el.dataset.include); el.outerHTML = h.replaceAll('{{root}}', SS_ROOT); } },
  init() {
    const u = Auth.user();
    SS.$$('[data-user-name]').forEach(e => (e.textContent = u ? u.name : '')); SS.$$('[data-user-first]').forEach(e => (e.textContent = u ? u.name.split(' ')[0] : ''));
    SS.$$('[data-user-role]').forEach(e => (e.textContent = u ? ({ customer: 'Guest', hotel_admin: 'Hotel Admin', super_admin: 'Super Admin' })[u.role] : ''));
    SS.$$('[data-user-avatar]').forEach(i => (i.src = SS.avatar(u))); SS.$$('[data-hotel-name]').forEach(e => { const h = u?.hotelId && API.db().hotels.find(x => x.id === u.hotelId); e.textContent = h ? h.name : ''; });
    SS.$$('[data-auth-only]').forEach(e => e.classList.toggle('hide', !u)); SS.$$('[data-guest-only]').forEach(e => e.classList.toggle('hide', !!u));
    SS.$$('[data-dash-link]').forEach(a => (a.href = SS.url(u ? Auth.home(u.role) : 'login.html')));
    SS.$$('a[data-nav]').forEach(a => { if (a.pathname === location.pathname) a.classList.add('on'); });
    SS.$$('[data-logout]').forEach(b => (b.onclick = e => { e.preventDefault(); Auth.logout(); }));
    SS.$$('[data-sidebar-toggle]').forEach(b => (b.onclick = () => SS.$('.side')?.classList.toggle('open')));
    SS.$$('[data-burger]').forEach(b => (b.onclick = () => SS.$('#nav')?.classList.toggle('open')));
    const g = SS.$('#gh'), p = SS.$('#pj'), y = SS.$('#yr'); if (g) g.href = SS_CONFIG.GITHUB; if (p) p.href = SS_CONFIG.PROJECT; if (y) y.textContent = new Date().getFullYear();
    SS.$$('[data-title]').forEach(e => (document.title = e.dataset.title + ' · The StaySmart AI'));
  }
};
/* animated loader between pages */
document.addEventListener('click', e => {
  const a = e.target.closest('a[href]'); if (!a || a.target || e.ctrlKey || e.metaKey || e.shiftKey || a.hasAttribute('download')) return;
  const h = a.getAttribute('href'); if (!h || h.startsWith('#') || /^(mailto:|tel:|javascript:)/.test(h) || (a.origin !== location.origin) || a.pathname === location.pathname && !a.search) return;
  if (a.pathname === location.pathname && a.search === location.search) return; e.preventDefault(); SS.go(a.href);
});
