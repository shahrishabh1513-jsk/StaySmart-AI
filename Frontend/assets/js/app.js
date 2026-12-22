/* Core helpers, boot sequence and shared UI building blocks. Designed & developed by RT1504 */
const SS = window.SS = { Pages: {}, tpl: {}, t0: Date.now() };
SS.$ = (s, r = document) => r.querySelector(s); SS.$$ = (s, r = document) => [...r.querySelectorAll(s)];
SS.inr = n => '₹' + Number(n || 0).toLocaleString('en-IN');
SS.esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
SS.fmtD = d => d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' }) : '–';
SS.iso = (n = 0) => new Date(Date.now() - new Date().getTimezoneOffset() * 6e4 + n * 864e5).toISOString().slice(0, 10);
SS.nights = (a, b) => Math.max(1, Math.round((new Date(b) - new Date(a)) / 864e5));
SS.q = k => new URLSearchParams(location.search).get(k);
SS.img = p => { p = p || 'assets/images/hotels/default.svg'; if (/^(https?:|data:|\/)/.test(p)) return p; return SS_CONFIG.IMG_BASE && p.startsWith('assets/images/') ? SS_CONFIG.IMG_BASE.replace(/\/?$/, '/') + p.slice(14) : SS_ROOT + p; };
SS.PH = 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500"><rect width="800" height="500" fill="#E3F2EF"/><path d="M0 500V360h90V280h70v80h60V220h120V360h70V160l70-60 70 60v200h80V280h110v80h60v140z" fill="#14948C" opacity=".25"/><text x="400" y="440" text-anchor="middle" font-family="Georgia,serif" font-size="30" fill="#0F4C4A">Image coming soon</text></svg>');
/* any broken image tries the other extensions (.jpg .jpeg .png .webp .avif .svg) then a placeholder: drop your photo in with the same name and it just works */
document.addEventListener('error', e => { const i = e.target; if (!(i instanceof HTMLImageElement) || i.dataset.fb === 'done') return; const m = i.src.match(/^(.*)\.(svg|jpg|jpeg|png|webp|avif)(\?.*)?$/i), tried = (i.dataset.tried || '').split(',').filter(Boolean); if (m) { const cur = m[2].toLowerCase(); if (!tried.includes(cur)) tried.push(cur); const nx = ['jpg', 'jpeg', 'png', 'webp', 'avif', 'svg'].find(x => !tried.includes(x)); if (nx) { i.dataset.tried = tried.join(','); i.src = m[1] + '.' + nx; return; } } i.dataset.fb = 'done'; i.src = SS.PH; }, true);
SS.facImg = n => (API.list('facilities').find(f => f.name === n) || {}).image || 'assets/images/amenities/default.svg';
SS.slideshow = (el, ms = 5000) => { const s = SS.$$('.sl', el); if (!s.length) return null; let i = 0, t; const dots = SS.$$('.dot2', el.parentElement); const go = k => { s[i].classList.remove('on'); i = (k + s.length) % s.length; s[i].classList.add('on'); el.idx = i; dots.forEach((d, j) => d.classList.toggle('on', j === i)); el.dispatchEvent(new CustomEvent('slide', { detail: i })); }; s[0].classList.add('on'); el.idx = 0; dots.forEach((d, j) => { d.classList.toggle('on', !j); d.onclick = () => el.go(j); }); const play = () => { clearInterval(t); if (s.length > 1) t = setInterval(() => { if (!document.body.contains(el)) return clearInterval(t); go(i + 1); }, ms); }; play(); el.go = k => { go(k); play(); }; el.next = () => el.go(i + 1); el.prev = () => el.go(i - 1); return el; };
SS.pageBanner = () => { const el = SS.$('#pbanner'), d = document.body.dataset.banner; if (!el || !d) return; const [t, s] = d.split('|'), k = (document.body.dataset.page.length * 3 + t.length) % 5; el.className = 'pbanner' + (document.body.classList.contains('is-dash') ? ' compact' : ''); el.innerHTML = `<div class="sl-wrap">${[0, 1, 2].map(j => `<div class="sl"><img src="${SS_ROOT}assets/images/banners/banner-${(k + j) % 5 + 1}.svg" alt=""></div>`).join('')}</div><div class="pb-txt"><h2>${SS.esc(t)}</h2><p>${SS.esc(s || '')}</p></div>`; SS.slideshow(SS.$('.sl-wrap', el), 5200); };
SS.lightbox = (srcs, labels, start = 0) => { let i = start; const m = SS.modal(`<div class="lb"><img id="lbi" alt=""><button class="garrow l" id="lbp" aria-label="Previous">‹</button><button class="garrow r" id="lbn" aria-label="Next">›</button><p id="lbc"></p></div>`, true); m.firstChild.classList.add('lbs'); const show = () => { SS.$('#lbi', m).src = SS.img(srcs[i]); SS.$('#lbc', m).textContent = `${labels[i] || ''}  ·  ${i + 1} / ${srcs.length}`; }, mv = d => { i = (i + d + srcs.length) % srcs.length; show(); }; SS.$('#lbp', m).onclick = () => mv(-1); SS.$('#lbn', m).onclick = () => mv(1); const key = e => { if (!SS.$('.modal')) return document.removeEventListener('keydown', key); if (e.key === 'ArrowRight') mv(1); if (e.key === 'ArrowLeft') mv(-1); if (e.key === 'Escape') SS.closeModal(); }; document.addEventListener('keydown', key); show(); };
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
SS.closeModal = () => { SS.$$('.modal').forEach(m => m.remove()); if (SS.live?.pending) setTimeout(SS.live.refresh, 300); };
SS.confirm = (msg, yes = 'Yes, continue') => new Promise(res => { const m = SS.modal(`<h2>Please confirm</h2><p class="muted" style="margin:8px 0 18px">${msg}</p><div class="flex"><button class="btn" id="cy">${yes}</button><button class="btn ghost" data-close>Cancel</button></div>`); SS.$('#cy', m).onclick = () => { SS.closeModal(); res(true); }; m.addEventListener('click', e => { if (e.target === m || e.target.hasAttribute('data-close')) res(false); }); });
SS.guard = fn => async (...a) => { try { return await fn(...a); } catch (e) { SS.toast(e.message || 'Something went wrong', 'err'); } };
SS.main = () => SS.$('#main');
SS.reveal = () => { const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); if (e.target.dataset.count) SS.count(e.target); } }), { threshold: .1 }); SS.$$('.rv:not(.in),[data-count]').forEach(el => io.observe(el)); };
SS.count = el => { const to = +el.dataset.count, suf = el.dataset.suf || '', dec = el.dataset.dec; let t0; const step = t => { t0 ??= t; const p = Math.min(1, (t - t0) / 1100), v = to * (1 - Math.pow(1 - p, 3)); el.textContent = (dec ? v.toFixed(1) : Math.round(v).toLocaleString('en-IN')) + suf; if (p < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); };
SS.csv = (name, head, rows) => { const b = new Blob([[head, ...rows].map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n')], { type: 'text/csv' }); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; a.click(); };
/* ---- live data: pages that show shared data refresh themselves when anything changes (any tab, any role) ---- */
SS.st = {};
SS.LIVE = ['c-dashboard', 'c-bookings', 'c-booking-details', 'c-wishlist', 'h-dashboard', 'h-bookings', 'h-booking-details', 'h-rooms', 'h-forecast', 'h-insights', 's-dashboard', 's-hotels', 's-approvals', 's-users', 's-bookings', 's-analytics', 's-ai'];
SS.live = {
  pending: false, t: null, on: false,
  fire() { clearTimeout(SS.live.t); SS.live.t = setTimeout(SS.live.refresh, 350); },
  async refresh() {
    const k = document.body.dataset.page; Auth.refresh();
    if (SS.LIVE.includes(k)) {
      const m = SS.main(), a = document.activeElement;
      if (SS.$('.modal') || (m && a && m.contains(a) && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))) { SS.live.pending = true; return; }
      if (!Auth.guard()) return; SS.live.pending = false;
      try { await SS.Pages[k](); SS.reveal(); } catch (e) { console.error(e); }
    }
    Nav.init(); window.Notifs?.refresh(); const l = SS.$('#live'); if (l) { l.classList.remove('pulse'); void l.offsetWidth; l.classList.add('pulse'); }
  },
  onSync() { if (API.sync()) SS.live.fire(); },
  start() {
    if (SS.live.on) return; SS.live.on = true;
    window.addEventListener('storage', e => { if (e.key === API.KEY + '_ver') SS.live.onSync(); });
    setInterval(SS.live.onSync, 3000); setInterval(() => { if (API.tick()) SS.live.fire(); }, 30000);
    document.addEventListener('focusout', () => { if (SS.live.pending) setTimeout(SS.live.refresh, 300); });
  }
};
/* loader control */
SS.showLoader = txt => { const l = SS.$('#ss-loader'); if (!l) return; if (txt) SS.$('.ld-txt', l).textContent = txt; l.classList.add('show'); };
SS.hideLoader = () => { const l = SS.$('#ss-loader'); document.documentElement.classList.remove('loading'); l && l.classList.remove('show'); };
SS.go = (url, txt, ms) => { SS.showLoader(txt); setTimeout(() => (location.href = url.startsWith('http') || url.startsWith('/') ? url : SS_ROOT + url.replace(/^\.?\//, '')), ms ?? SS_CONFIG.LOADER_MS * .8); };
SS.loadJSON = async name => { try { const r = await fetch(SS_ROOT + 'data/sample-' + name + '.json'); if (!r.ok) throw 0; return await r.json(); } catch { if (window.__EMBED?.data?.[name]) return window.__EMBED.data[name]; throw new Error('Could not load sample data. Open the site through a local server (see README).'); } };
SS.loadComp = async n => { try { const r = await fetch(SS_ROOT + 'components/' + n + '.html'); if (!r.ok) throw 0; return await r.text(); } catch { return window.__EMBED?.components?.[n] || ''; } };
/* shared card builders (templates live in /components) */
SS.hotelCard = (h, o = {}) => { const u = Auth.user(), cmp = JSON.parse(localStorage.getItem('ss_cmp') || '[]'); return SS.fill(SS.tpl.hotelCard, { id: h.id, href: SS_ROOT + 'customer/hotel-details.html?id=' + h.id + (o.qs || ''), img: SS.img(h.image), hue: h.hue, name: SS.esc(h.name), cat: SS.esc(h.category), loc: SS.esc(h.area + ', ' + h.city), rating: h.rating, price: SS.inr(h.price), tags: h.amenities.slice(0, 3).map(a => `<i>${SS.esc(a)}</i>`).join(''), img2: SS.img((h.gallery && h.gallery[0]) || h.image), heartOn: u?.wishlist?.includes(h.id) ? 'on' : '', cmpOn: cmp.includes(h.id) ? 'checked' : '', why: h.why ? `<p class="why">✨ ${SS.esc(h.why)}</p>` : '' }); };
SS.roomCard = (r, o = {}) => SS.fill(SS.tpl.roomCard, { img: SS.img(r.image), type: SS.esc(r.type), img2: SS.img((r.gallery || [])[1] || r.image), meta: `Up to ${r.capacity} guests`, chips: r.amenities.map(a => `<span class="rchip"><img src="${SS.img(SS.facImg(a))}" alt="">${SS.esc(a)}</span>`).join(''), badge: r.left === undefined ? '' : r.left < 1 ? '<span class="badge bad">Sold out</span>' : r.left <= 2 ? `<span class="badge warn">Only ${r.left} left</span>` : '<span class="badge ok">Available</span>', price: SS.inr(r.price), total: r.quote ? `${SS.inr(r.quote.total)} total incl. ${r.quote.gstRate}% GST · ${r.quote.nights} night${r.quote.nights > 1 ? 's' : ''}` : '', action: o.action || '' });
/* "coming in a later phase" page (used by the phase-wise builds) */
SS.Pages.stub = () => {
  const [name, phase, date, note] = (document.body.dataset.stub || 'This page|Later phase|TBD|').split('|'), p = new URLSearchParams(location.search);
  const echo = p.get('city') !== null || p.get('ci') ? `<div class="panel" style="max-width:520px;margin:18px auto;text-align:left"><b>Your search was received</b><dl class="kv mt"><dt>Destination</dt><dd>${SS.esc(p.get('city') || 'All of India')}</dd><dt>Check-in</dt><dd>${p.get('ci') ? SS.fmtD(p.get('ci')) : '–'}</dd><dt>Check-out</dt><dd>${p.get('co') ? SS.fmtD(p.get('co')) : '–'}</dd><dt>Guests</dt><dd>${SS.esc(p.get('g') || '–')}</dd></dl><p class="muted" style="font-size:13px">The results screen is built in the phase shown above.</p></div>` : '';
  SS.main().innerHTML = `<section class="wrap page center"><img src="${SS.url('assets/logos/logo.png')}" alt="The StaySmart AI" style="height:64px;margin-bottom:14px"><p><span class="promo">${SS.esc(phase)} · ${SS.esc(date)}</span></p><h1 class="h1" style="margin-top:14px">${SS.esc(name)}</h1><p class="muted" style="max-width:560px;margin:0 auto">${SS.esc(note) || 'This screen is planned for the phase shown above. The navigation bar and footer you see here are already live.'}</p>${echo}<div class="flex mt" style="justify-content:center"><a class="btn" href="${SS.url('index.html')}">Home</a><a class="btn ghost" href="${SS.url('docs/style-guide.html')}">Style guide</a><a class="btn ghost" href="${SS.url('docs/wireframes.html')}">Wireframes</a></div></section>`;
};
/* boot */
document.addEventListener('DOMContentLoaded', async () => {
  try {
    await Nav.include(); SS.tpl.hotelCard = await SS.loadComp('hotel-card'); SS.tpl.roomCard = await SS.loadComp('room-card');
    if (!Auth.guard()) return;
    await API.init(); Auth.refresh(); Nav.init(); SS.pageBanner(); if (API.settings().maintenance && Auth.user()?.role !== "super_admin") document.body.insertAdjacentHTML("afterbegin", "<div class=\"mbanner\">🛠️ Scheduled maintenance: some features may be slow.</div>");
    const p = document.body.dataset.page; if (SS.Pages[p]) await SS.Pages[p]();
    if (!document.body.classList.contains('is-dash') && !/^(h|s)-login$/.test(document.body.dataset.page)) window.Chatbot?.mount();
    window.Notifs?.init(); window.Wishlist?.bind(); SS.reveal(); SS.live.start();
  } catch (e) { console.error(e); const m = SS.main(); if (m) m.innerHTML = SS.empty('We hit a snag', SS.esc(e.message)); }
  const wait = Math.max(0, (sessionStorage.getItem('ss_seen') ? SS_CONFIG.LOADER_MS * .5 : SS_CONFIG.FIRST_LOADER_MS) - (Date.now() - SS.t0));
  sessionStorage.setItem('ss_seen', '1'); setTimeout(SS.hideLoader, wait);
});
window.addEventListener('pageshow', e => { if (e.persisted) SS.hideLoader(); });
