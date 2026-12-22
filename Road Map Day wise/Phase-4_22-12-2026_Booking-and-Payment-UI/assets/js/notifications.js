SS.toast = (m, t = '') => { let w = SS.$('#toasts'); if (!w) { w = document.createElement('div'); w.id = 'toasts'; document.body.append(w); } const e = document.createElement('div'); e.className = 'toast ' + t; e.textContent = m; w.append(e); setTimeout(() => e.remove(), 4200); };
SS.ago = ts => { const s = Math.max(1, Math.round((Date.now() - ts) / 1000)); return s < 60 ? 'just now' : s < 3600 ? Math.round(s / 60) + ' min ago' : s < 86400 ? Math.round(s / 3600) + ' h ago' : Math.round(s / 86400) + ' d ago'; };
const Notifs = window.Notifs = {
  last: 0, list: () => API.notifs(Auth.user()), key: () => 'ss_nseen_' + (Auth.user()?.id || 'g'),
  init() {
    const b = SS.$('#bell'), p = SS.$('#npanel'); if (!b || !p) return; Notifs.last = Math.max(0, ...Notifs.list().map(n => n.ts || 0)); Notifs.draw();
    b.onclick = e => { e.stopPropagation(); p.classList.toggle('open'); if (p.classList.contains('open')) { localStorage.setItem(Notifs.key(), Date.now()); SS.$('.dot', b).classList.add('hide'); } };
    document.addEventListener('click', () => p.classList.remove('open'));
  },
  draw() {
    const p = SS.$('#npanel'), b = SS.$('#bell'); if (!p || !b) return; const l = Notifs.list(), seen = +localStorage.getItem(Notifs.key()) || 0, n = l.filter(x => (x.ts || 0) > seen).length;
    p.innerHTML = '<h5>Notifications</h5>' + (l.map(x => `<p>${SS.esc(x.text)}<small>${x.ts ? SS.ago(x.ts) : SS.fmtD(x.at)}</small></p>`).join('') || '<p class="muted">You are all caught up.</p>');
    const d = SS.$('.dot', b); d.textContent = n; d.classList.toggle('hide', !n || p.classList.contains('open'));
  },
  refresh() {
    if (!SS.$('#bell')) return; const fresh = Notifs.list().filter(x => (x.ts || 0) > Notifs.last).reverse();
    fresh.forEach(x => SS.toast('🔔 ' + x.text)); if (fresh.length) Notifs.last = Math.max(...fresh.map(x => x.ts)); Notifs.draw();
  }
};
