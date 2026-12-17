/* Core helpers, boot sequence and shared UI building blocks. Designed & developed by RT1504 */
const SS = window.SS = { Pages: {}, tpl: {}, t0: Date.now() };
SS.$ = (s, r = document) => r.querySelector(s); SS.$$ = (s, r = document) => [...r.querySelectorAll(s)];
SS.inr = n => '₹' + Number(n || 0).toLocaleString('en-IN');
SS.esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
SS.fmtD = d => d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' }) : '–';
SS.iso = (n = 0) => new Date(Date.now() - new Date().getTimezoneOffset() * 6e4 + n * 864e5).toISOString().slice(0, 10);
SS.nights = (a, b) => Math.max(1, Math.round((new Date(b) - new Date(a)) / 864e5));
SS.q = k => new URLSearchParams(location.search).get(k);
SS.img = p => (p && /^(https?:|data:)/.test(p) ? p : SS_ROOT + (p || 'assets/images/hotels/h1.svg'));
SS.avatar = u => SS_ROOT + 'assets/images/avatars/' + (u ? u.id : 'default') + '.svg';
SS.big = n => (n >= 1e7 ? '₹' + (n / 1e7).toFixed(2) + ' Cr' : n >= 1e5 ? '₹' + (n / 1e5).toFixed(2) + ' L' : SS.inr(n));
SS.stars = n => '★'.repeat(Math.round(n)) + '☆'.repeat(5 - Math.round(n));
SS.fill = (t, o) => (t || '').replace(/{{(\w+)}}/g, (m, k) => o[k] ?? '');
SS.statusBadge = s => `<span class="badge ${({ confirmed: 'ok', completed: 'ok', checked_in: 'ok', approved: 'ok', paid: 'ok', active: 'ok', pending: 'warn', pay_at_hotel: 'warn', refund_initiated: 'warn', cancelled: 'bad', rejected: 'bad', suspended: 'bad', blocked: 'bad', unpaid: 'bad' })[s] || ''}">${SS.esc(String(s).replace(/_/g, ' '))}</span>`;
SS.kpi = (label, value, icon = '📊') => `<div class="kpi rv"><div class="ki">${icon}</div><div><b>${value}</b><span>${label}</span></div></div>`;
SS.table = (cols, rows, empty = 'Nothing here yet.') => `<div class="tw"><table><thead><tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.join('') || `<tr><td colspan="${cols.length}" class="muted">${empty}</td></tr>`}</tbody></table></div>`;
SS.empty = (title, msg = '', cta = '') => `<div class="empty"><h3>${title}</h3><p class="muted">${msg}</p>${cta}</div>`;
SS.skeleton = (n = 3) => Array.from({ length: n }, () => '<div class="skeleton" style="margin-bottom:14px"></div>').join('');
SS.modal = (html, wide) => { SS.closeModal(); const m = document.createElement('div'); m.className = 'modal'; m.innerHTML = `<div class="sheet ${wide ? 'wide' : ''}"><button class="x" aria-label="Close" data-close>×</button>${html}</div>`; m.addEventListener('click', e => { if (e.target === m || e.target.hasAttribute('data-close')) SS.closeModal(); }); document.body.append(m); return m; };
SS.closeModal = () => SS.$$('.modal').forEach(m => m.remove());
SS.confirm = (msg, yes = 'Yes, continue') => new Promise(res => { const m = SS.modal(`<h2>Please confirm</h2><p class="muted" style="margin:8px 0 18px">${msg}</p><div class="flex"><button class="btn" id="cy">${yes}</button><button class="btn ghost" data-close>Cancel</button></div>`); SS.$('#cy', m).onclick = () => { SS.closeModal(); res(true); }; m.addEventListener('click', e => { if (e.target === m || e.target.hasAttribute('data-close')) res(false); }); });
SS.guard = fn => async (...a) => { try { return await fn(...a); } catch (e) { SS.toast(e.message || 'Something went wrong', 'err'); } };
SS.main = () => SS.$('#main');
SS.reveal = () => { const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); if (e.target.dataset.count) SS.count(e.target); } }), { threshold: .1 }); SS.$$('.rv:not(.in),[data-count]').forEach(el => io.observe(el)); };
SS.count = el => { const to = +el.dataset.count, suf = el.dataset.suf || '', dec = el.dataset.dec; let t0; const step = t => { t0 ??= t; const p = Math.min(1, (t - t0) / 1100), v = to * (1 - Math.pow(1 - p, 3)); el.textContent = (dec ? v.toFixed(1) : Math.round(v).toLocaleString('en-IN')) + suf; if (p < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); };
SS.csv = (name, head, rows) => { const b = new Blob([[head, ...rows].map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n')], { type: 'text/csv' }); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; a.click(); };
/* loader control */
SS.showLoader = txt => { const l = SS.$('#ss-loader'); if (!l) return; if (txt) SS.$('.ld-txt', l).textContent = txt; l.classList.add('show'); };
SS.hideLoader = () => { const l = SS.$('#ss-loader'); document.documentElement.classList.remove('loading'); l && l.classList.remove('show'); };
SS.go = (url, txt, ms) => { SS.showLoader(txt); setTimeout(() => (location.href = url.startsWith('http') || url.startsWith('/') ? url : SS_ROOT + url.replace(/^\.?\//, '')), ms ?? SS_CONFIG.LOADER_MS * .8); };
SS.loadJSON = async name => { try { const r = await fetch(SS_ROOT + 'data/sample-' + name + '.json'); if (!r.ok) throw 0; return await r.json(); } catch { if (window.__EMBED?.data?.[name]) return window.__EMBED.data[name]; throw new Error('Could not load sample data. Open the site through a local server (see README).'); } };
SS.loadComp = async n => { try { const r = await fetch(SS_ROOT + 'components/' + n + '.html'); if (!r.ok) throw 0; return await r.text(); } catch { return window.__EMBED?.components?.[n] || ''; } };
/* shared card builders (templates live in /components) */
SS.hotelCard = (h, o = {}) => { const u = Auth.user(), cmp = JSON.parse(localStorage.getItem('ss_cmp') || '[]'); return SS.fill(SS.tpl.hotelCard, { id: h.id, href: SS_ROOT + 'customer/hotel-details.html?id=' + h.id + (o.qs || ''), img: SS.img(h.image), hue: h.hue, name: SS.esc(h.name), cat: SS.esc(h.category), loc: SS.esc(h.area + ', ' + h.city), rating: h.rating, price: SS.inr(h.price), tags: h.amenities.slice(0, 3).map(a => `<i>${SS.esc(a)}</i>`).join(''), heartOn: u?.wishlist?.includes(h.id) ? 'on' : '', cmpOn: cmp.includes(h.id) ? 'checked' : '', why: h.why ? `<p class="why">✨ ${SS.esc(h.why)}</p>` : '' }); };
SS.roomCard = (r, o = {}) => SS.fill(SS.tpl.roomCard, { img: SS.img(r.image), type: SS.esc(r.type), meta: `Up to ${r.capacity} guests · ${r.amenities.map(SS.esc).join(', ')}`, badge: r.left === undefined ? '' : r.left < 1 ? '<span class="badge bad">Sold out</span>' : r.left <= 2 ? `<span class="badge warn">Only ${r.left} left</span>` : '<span class="badge ok">Available</span>', price: SS.inr(r.price), total: r.quote ? `${SS.inr(r.quote.total)} total incl. ${r.quote.gstRate}% GST · ${r.quote.nights} night${r.quote.nights > 1 ? 's' : ''}` : '', action: o.action || '' });
/* boot */
document.addEventListener('DOMContentLoaded', async () => {
  try {
    await Nav.include(); SS.tpl.hotelCard = await SS.loadComp('hotel-card'); SS.tpl.roomCard = await SS.loadComp('room-card');
    if (!Auth.guard()) return;
    await API.init(); Auth.refresh(); Nav.init(); if (API.settings().maintenance && Auth.user()?.role !== "super_admin") document.body.insertAdjacentHTML("afterbegin", "<div class=\"mbanner\">🛠️ Scheduled maintenance: some features may be slow.</div>");
    const p = document.body.dataset.page; if (SS.Pages[p]) await SS.Pages[p]();
    if (!document.body.classList.contains('is-dash')) Chatbot.mount();
    Notifs.init(); Wishlist.bind(); SS.reveal();
  } catch (e) { console.error(e); const m = SS.main(); if (m) m.innerHTML = SS.empty('We hit a snag', SS.esc(e.message)); }
  const wait = Math.max(0, (sessionStorage.getItem('ss_seen') ? SS_CONFIG.LOADER_MS * .5 : SS_CONFIG.FIRST_LOADER_MS) - (Date.now() - SS.t0));
  sessionStorage.setItem('ss_seen', '1'); setTimeout(SS.hideLoader, wait);
});
window.addEventListener('pageshow', e => { if (e.persisted) SS.hideLoader(); });
