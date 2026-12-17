SS.toast = (m, t = '') => { let w = SS.$('#toasts'); if (!w) { w = document.createElement('div'); w.id = 'toasts'; document.body.append(w); } const e = document.createElement('div'); e.className = 'toast ' + t; e.textContent = m; w.append(e); setTimeout(() => e.remove(), 3600); };
const Notifs = window.Notifs = {
  init() {
    const b = SS.$('#bell'), p = SS.$('#npanel'); if (!b || !p) return; const u = Auth.user(), l = API.notifs(u?.role || 'customer');
    p.innerHTML = '<h5>Notifications</h5>' + (l.map(n => `<p>${SS.esc(n.text)}<small>${SS.fmtD(n.at)}</small></p>`).join('') || '<p class="muted">You are all caught up.</p>');
    const d = SS.$('.dot', b), seen = +localStorage.getItem('ss_nseen_' + (u?.id || 'g')) || 0; if (l.length > seen) d.textContent = l.length - seen; else d.classList.add('hide');
    b.onclick = e => { e.stopPropagation(); p.classList.toggle('open'); d.classList.add('hide'); localStorage.setItem('ss_nseen_' + (u?.id || 'g'), l.length); };
    document.addEventListener('click', () => p.classList.remove('open'));
  }
};
