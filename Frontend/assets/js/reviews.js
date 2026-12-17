const Reviews = window.Reviews = {
  modal(hid, name = '') {
    let r = 5; const m = SS.modal(`<h2>Rate your stay</h2><p class="muted">${SS.esc(name)}</p><div class="stars-in mt" id="st">${[1, 2, 3, 4, 5].map(i => `<button type="button" data-s="${i}" class="on">★</button>`).join('')}</div><label class="mt">Your review<textarea id="rc" placeholder="What did you like?"></textarea></label><button class="btn block mt" id="rs">Submit review</button>`);
    SS.$$('#st button', m).forEach(b => (b.onclick = () => { r = +b.dataset.s; SS.$$('#st button', m).forEach(x => x.classList.toggle('on', +x.dataset.s <= r)); }));
    SS.$('#rs', m).onclick = SS.guard(async () => { await API.addReview(Auth.user(), hid, r, SS.$('#rc', m).value.trim()); SS.closeModal(); SS.toast('Thanks for your review!'); if (document.body.dataset.page === 'c-reviews') SS.Pages['c-reviews'](); });
  }
};
SS.Pages['c-reviews'] = async () => {
  const u = Auth.user(), mine = await API.myReviews(u.id), done = new Set(mine.map(r => r.hotelId)), bk = (await API.myBookings(u.id)).filter(b => ['completed', 'checked_in', 'confirmed'].includes(b.status) && !done.has(b.hotelId)), seen = new Set(), todo = bk.filter(b => !seen.has(b.hotelId) && seen.add(b.hotelId));
  SS.$('#main').innerHTML = `<h1 class="h1">My reviews</h1><div class="panel mt"><h3>Waiting for your review</h3>${todo.map(b => `<div class="room"><div><b>${SS.esc(b.hotelName)}</b><p class="muted">${SS.esc(b.city)} · stayed ${SS.fmtD(b.checkIn)}</p></div><button class="btn sm" data-rv="${b.hotelId}|${SS.esc(b.hotelName)}">Write review</button></div>`).join('') || '<p class="muted">You have reviewed every stay. Thank you!</p>'}</div>
  <h3 style="margin:24px 0 12px;font-family:'DM Serif Display';font-size:24px;font-weight:400">Published reviews</h3>${mine.length ? `<div class="grid">${mine.map(r => `<div class="quote"><p>${SS.stars(r.rating)}</p><span style="color:var(--text)">${SS.esc(r.comment) || 'Great stay!'}</span><span>${SS.esc(r.hotelName)} · ${SS.fmtD(r.createdAt)}</span></div>`).join('')}</div>` : '<p class="muted">No reviews yet.</p>'}`;
  SS.$$('[data-rv]').forEach(b => (b.onclick = () => { const [id, n] = b.dataset.rv.split('|'); Reviews.modal(id, n); }));
};
