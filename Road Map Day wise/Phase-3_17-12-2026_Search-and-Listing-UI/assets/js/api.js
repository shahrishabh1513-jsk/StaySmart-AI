/* Demo data layer: a localStorage "database" seeded from /data/*.json. Same method names a real REST backend would expose.
   To connect the Node backend later, replace the bodies here with fetch(SS_CONFIG.API_URL + ...). */
(function () {
  const KEY = 'ss_db_v4'; let db = null, myVer = null; const save = () => { localStorage.setItem(KEY, JSON.stringify(db)); localStorage.setItem(KEY + '_ver', (myVer = Date.now() + '-' + Math.random())); };
  const uid = p => p + Math.random().toString(36).slice(2, 8);
  const add = (d, n) => { const x = new Date(d); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
  const nights = (a, b) => Math.round((new Date(b) - new Date(a)) / 864e5);
  const today = () => SS.iso(0);
  const err = m => Promise.reject(new Error(m));
  const H = id => db.hotels.find(h => h.id === id);
  const price = h => { const p = Math.min(...db.rooms.filter(r => r.hotelId === h.id && r.active).map(r => r.price)); return { ...h, price: isFinite(p) ? p : 0 }; };
  const quote = (room, ci, co, rooms = 1) => {
    const h = H(room.hotelId), pr = h?.pricing || { weekend: 0, season: 0 }, n = nights(ci, co); let sub = 0;
    for (let i = 0; i < n; i++) { const wk = [5, 6].includes(new Date(add(ci, i)).getUTCDay()); sub += Math.round(room.price * (1 + (wk ? pr.weekend : 0) / 100) * (1 + pr.season / 100)); }
    sub *= rooms; const g = db.settings.gst, rate = sub / (n * rooms) <= g.limit ? g.low : g.high, gst = Math.round(sub * rate / 100);
    return { nights: n, subtotal: sub, gstRate: rate, gst, total: sub + gst };
  };
  const overlap = (b, ci, co) => b.status !== 'cancelled' && b.checkIn < co && b.checkOut > ci;
  const left = (room, ci, co) => room.units - db.bookings.filter(b => b.roomId === room.id && overlap(b, ci, co)).reduce((s, b) => s + b.rooms, 0);
  const invNo = () => `SSA-${new Date().getFullYear()}-${1001 + db.bookings.length}`;
  const push = n => { db.notifs.push({ id: uid('n'), role: 'all', at: today(), ts: Date.now(), ...n }); if (db.notifs.length > 250) db.notifs.shift(); };
const bump = k => { db.ai[k]++; if (!bump.t) bump.t = setTimeout(() => { bump.t = 0; if (localStorage.getItem(KEY + '_ver') === myVer) localStorage.setItem(KEY, JSON.stringify(db)); }, 3000); };
const safe = u => { const { password, ...r } = u; return r; };
  const live = hid => db.bookings.filter(b => b.hotelId === hid && b.status !== 'cancelled');
  const unitsOf = hid => db.rooms.filter(r => r.hotelId === hid).reduce((s, r) => s + r.units, 0) || 1;

  const API = window.API = {
    quote, left, KEY,
    async init() {
      if (db) return; const raw = localStorage.getItem(KEY); if (raw) { db = JSON.parse(raw); myVer = localStorage.getItem(KEY + '_ver'); API.roll(); API.tick(); return; }
      const [hh, rr, uu, bb] = await Promise.all(['hotels', 'rooms', 'users', 'bookings'].map(SS.loadJSON));
      db = { hotels: hh.hotels, destinations: hh.destinations, facilities: hh.facilities, rooms: rr, users: uu.users, staff: uu.staff, reviews: bb.reviews, bookings: [], notifs: [], chatLog: [], ai: { recs: 0, forecasts: 0 }, seededOn: today(), settings: { gst: { limit: 7500, low: 5, high: 18 }, commission: 10, cancelHours: 24, maintenance: false, supportEmail: 'support@staysmart.in', ai: { recommendations: true, forecasting: true, chatbot: true } } };
      const t = today(); let n = 0;
      bb.bookings.forEach(s => {
        const room = db.rooms.find(r => r.id === s.r), u = db.users.find(x => x.id === s.u), ci = add(t, s.o), co = add(ci, s.n), q = quote(room, ci, co, s.k), past = co <= t, txn = 'TXN' + (100000000 + n * 7919);
        db.bookings.push({ id: 'b' + (++n), invoiceNo: `SSA-2026-${1000 + n}`, userId: u.id, guest: { name: u.name, email: u.email, phone: u.phone }, hotelId: s.h, roomId: s.r, roomType: room.type, checkIn: ci, checkOut: co, rooms: s.k, guests: 2, request: '', ...q, seed: true, status: s.x ? 'cancelled' : past ? 'completed' : 'confirmed', paymentStatus: s.x ? 'refund_initiated' : 'paid', paymentMethod: ['upi', 'card', 'netbanking', 'wallet'][n % 4], txnId: txn, createdAt: add(ci, -9) });
      });
      const T = Date.now(); db.notifs = [{ id: 'n1', role: 'all', text: 'Welcome to The StaySmart AI 🎉', at: t, ts: T }, { id: 'n2', role: 'customer', text: 'Use the AI Concierge to plan your next trip', at: t, ts: T }, { id: 'n3', role: 'hotel_admin', text: 'Forecast shows high weekend demand. Review pricing.', at: t, ts: T }, { id: 'n4', role: 'super_admin', text: '3 hotels are waiting for approval', at: t, ts: T }];
      save();
    },
    sync() { const v = localStorage.getItem(KEY + '_ver'); if (v && v !== myVer) { db = JSON.parse(localStorage.getItem(KEY)); myVer = v; return true; } return false; },
    roll() { const t = today(), d = nights(db.seededOn || t, t); if (d > 0) { db.bookings.forEach(b => { if (b.seed) { b.checkIn = add(b.checkIn, d); b.checkOut = add(b.checkOut, d); b.createdAt = add(b.createdAt, d); if (b.status === 'completed' && b.checkOut > t) b.status = 'confirmed'; } }); db.seededOn = t; save(); } },
    tick() {
      let ch = false; const t = today(), now = Date.now();
      db.bookings.forEach(b => {
        if (b.status === 'pending' && b.paymentStatus === 'unpaid' && b.createdTs && now - b.createdTs > 15 * 60000) { b.status = 'cancelled'; push({ role: 'customer', userId: b.userId, text: `Booking ${b.invoiceNo} expired because payment was not completed` }); ch = true; }
        else if (['confirmed', 'checked_in'].includes(b.status) && b.checkOut <= t) { b.status = 'completed'; if (b.paymentStatus === 'pay_at_hotel') b.paymentStatus = 'paid'; ch = true; }
      }); if (ch) save(); return ch;
    },
    async notify(n) { push(n); save(); },
    reset() { localStorage.removeItem(KEY); localStorage.removeItem(KEY + '_ver'); ['customer', 'hotel_admin', 'super_admin'].forEach(r => localStorage.removeItem('ss_user_' + r)); db = null; },
    persist: save, db: () => db,
    /* ---- auth ---- */
    async login(email, pw, realm) { const u = db.users.find(x => x.email === String(email).toLowerCase()); if (!u || u.password !== pw) return err('Incorrect email or password'); if (u.blocked) return err('This account is blocked. Contact support.'); if (realm && u.role !== realm) { const w = { customer: 'Guest', hotel_admin: 'Hotel Partner', super_admin: 'Super Admin' }[u.role]; return err(`This account belongs to the ${w} portal. Please use the ${w} login.`); } return safe(u); },
    async register(b) { const e = b.email.toLowerCase(); if (db.users.some(u => u.email === e)) return err('This email is already registered'); const u = { id: uid('u'), name: b.name, email: e, phone: b.phone || '', password: b.password, role: 'customer', city: b.city || '', wishlist: [], blocked: false, points: 100 }; db.users.push(u); save(); return safe(u); },
    async resetPassword(email, pw) { const u = db.users.find(x => x.email === email.toLowerCase()); if (!u) return err('No account found with this email'); u.password = pw; save(); return true; },
    async hasUser(email) { return db.users.some(x => x.email === email.toLowerCase()); },
    me: id => { const u = db?.users.find(x => x.id === id); return u ? safe(u) : null; },
    async updateProfile(id, p) { const u = db.users.find(x => x.id === id); Object.assign(u, p); save(); return safe(u); },
    async changePassword(id, cur, nw) { const u = db.users.find(x => x.id === id); if (u.password !== cur) return err('Current password is incorrect'); u.password = nw; save(); return true; },
    /* ---- hotels ---- */
    async hotels(q = {}) {
      let l = db.hotels.filter(h => h.status === 'approved').map(price);
      if (q.q) { const s = q.q.toLowerCase(); l = l.filter(h => [h.name, h.city, h.state, h.area].join(' ').toLowerCase().includes(s)); }
      if (q.city) l = l.filter(h => h.city === q.city); if (q.category) l = l.filter(h => h.category === q.category); if (q.stars) l = l.filter(h => h.stars >= +q.stars);
      if (q.maxPrice) l = l.filter(h => h.price <= +q.maxPrice); if (q.rating) l = l.filter(h => h.rating >= +q.rating);
      if (q.amenity) l = l.filter(h => h.amenities.includes(q.amenity));
      if (q.ci && q.co) l = l.filter(h => db.rooms.some(r => r.hotelId === h.id && r.active && left(r, q.ci, q.co) > 0));
      const s = { price_asc: (a, b) => a.price - b.price, price_desc: (a, b) => b.price - a.price, rating: (a, b) => b.rating - a.rating }; return l.sort(s[q.sort] || s.rating);
    },
    async cities() { return db.destinations; },
    async hotel(id) { const h = H(id); if (!h) return err('Hotel not found'); return { hotel: price(h), rooms: db.rooms.filter(r => r.hotelId === id && r.active), reviews: db.reviews.filter(r => r.hotelId === id).slice().reverse() }; },
    async hotelsByIds(ids) { return ids.map(H).filter(Boolean).map(price); },
    async roomsFor(hid, ci, co) { return db.rooms.filter(r => r.hotelId === hid && r.active).map(r => ({ ...r, left: left(r, ci, co), quote: quote(r, ci, co, 1) })); },
    room: id => db.rooms.find(r => r.id === id),
    /* ---- bookings ---- */
    async createBooking(u, b) {
      const room = db.rooms.find(r => r.id === b.roomId); if (!room) return err('Room not found'); const rooms = Math.min(4, Math.max(1, +b.rooms || 1)), guests = Math.max(1, +b.guests || 1);
      if (b.checkIn < today()) return err('Check-in cannot be in the past'); if (b.checkOut <= b.checkIn) return err('Check-out must be after check-in');
      if (guests > room.capacity * rooms) return err(`This room fits ${room.capacity} guests per room`); if (left(room, b.checkIn, b.checkOut) < rooms) return err('Not enough rooms available for these dates');
      const bk = { id: uid('b'), invoiceNo: invNo(), userId: u.id, guest: { name: b.guestName || u.name, email: u.email, phone: b.phone || u.phone }, hotelId: room.hotelId, roomId: room.id, roomType: room.type, checkIn: b.checkIn, checkOut: b.checkOut, rooms, guests, request: b.request || '', ...quote(room, b.checkIn, b.checkOut, rooms), status: 'pending', paymentStatus: 'unpaid', createdAt: today(), createdTs: Date.now() };
      db.bookings.push(bk); save(); return bk;
    },
    async pay(id, method, d = {}) {
      const b = db.bookings.find(x => x.id === id); if (!b) return err('Booking not found'); if (b.paymentStatus === 'paid') return err('Already paid'); if (b.status === 'cancelled') return err('Booking is cancelled');
      if (method === 'upi' && !/^[\w.\-]{2,}@[\w]{2,}$/.test(d.upiId || '')) return err('Enter a valid UPI ID, e.g. name@okhdfc');
      if (method === 'card') { if (!/^\d{16}$/.test(String(d.cardNumber || '').replace(/\s/g, ''))) return err('Enter a valid 16-digit card number'); if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(d.expiry || '')) return err('Enter expiry as MM/YY'); if (!/^\d{3}$/.test(d.cvv || '')) return err('Enter a 3-digit CVV'); }
      const online = method !== 'pay_at_hotel'; Object.assign(b, { status: 'confirmed', paymentStatus: online ? 'paid' : 'pay_at_hotel', paymentMethod: method, txnId: (online ? 'TXN' : 'PAH') + Date.now().toString().slice(-9) }); const h = H(b.hotelId); push({ role: 'hotel_admin', hotelId: b.hotelId, text: `New booking ${b.invoiceNo}: ${b.roomType} ×${b.rooms} · ${SS.inr(b.total)} from ${b.guest.name}` }); push({ role: 'customer', userId: b.userId, text: `Booking ${b.invoiceNo} confirmed at ${h.name}` }); save(); return b;
    },
    async booking(id) { const b = db.bookings.find(x => x.id === id); if (!b) return err('Booking not found'); return { booking: b, hotel: H(b.hotelId) }; },
    async myBookings(uid_) { return db.bookings.filter(b => b.userId === uid_).slice().reverse().map(b => ({ ...b, hotelName: H(b.hotelId)?.name, city: H(b.hotelId)?.city, image: H(b.hotelId)?.image })); },
    async cancel(id) { const b = db.bookings.find(x => x.id === id); if (['cancelled', 'completed', 'checked_in'].includes(b.status)) return err('This booking cannot be cancelled'); const refundable = b.paymentStatus === 'paid' && b.checkIn >= add(today(), 1); Object.assign(b, { status: 'cancelled', paymentStatus: refundable ? 'refund_initiated' : b.paymentStatus }); push({ role: 'hotel_admin', hotelId: b.hotelId, text: `Booking ${b.invoiceNo} was cancelled by the guest` }); save(); return b; },
    /* ---- wishlist & reviews ---- */
    async toggleWish(uid_, hid) { const u = db.users.find(x => x.id === uid_), i = u.wishlist.indexOf(hid); i < 0 ? u.wishlist.push(hid) : u.wishlist.splice(i, 1); save(); return { wishlist: u.wishlist, added: i < 0 }; },
    async addReview(u, hid, rating, comment) { if (!db.bookings.some(b => b.userId === u.id && b.hotelId === hid && b.status !== 'cancelled')) return err('Only guests who booked this hotel can review it'); const h = H(hid), n = db.reviews.filter(r => r.hotelId === hid).length; db.reviews.push({ id: uid('rv'), hotelId: hid, userId: u.id, name: u.name, rating, comment, createdAt: today() }); h.rating = Math.round(((h.rating * n + rating) / (n + 1)) * 10) / 10; h.reviewCount++; push({ role: 'hotel_admin', hotelId: hid, text: `${u.name} left a ${rating}★ review` }); save(); return true; },
    async myReviews(uid_) { return db.reviews.filter(r => r.userId === uid_).map(r => ({ ...r, hotelName: H(r.hotelId)?.name })); },
    /* ---- AI ---- */
    async recommendations(u) {
      if (!db.settings.ai.recommendations) return []; bump('recs'); const wl = u?.wishlist || [], mine = u ? db.bookings.filter(b => b.userId === u.id).map(b => b.hotelId) : [];
      const known = [...new Set([...wl, ...mine])].map(H).filter(Boolean), cities = new Set(known.map(h => h.city)), cats = new Set(known.map(h => h.category));
      return (await API.hotels()).map(h => { let s = h.rating * 2, why = 'Top rated across India'; if (cats.has(h.category)) { s += 2; why = `Matches your love for ${h.category.toLowerCase()} stays`; } if (cities.has(h.city)) { s += 3; why = `Because you like ${h.city}`; } return { ...h, score: s, why }; }).filter(h => !mine.includes(h.id)).sort((a, b) => b.score - a.score).slice(0, 6);
    },
    async forecast(hid, days = 14) {
      bump('forecasts'); const units = unitsOf(hid), bks = live(hid), occ = d => bks.filter(b => b.checkIn <= d && b.checkOut > d).reduce((s, b) => s + b.rooms, 0) / units;
      let past = 0; for (let i = 1; i <= 30; i++) past += occ(add(today(), -i)); past /= 30; const seas = m => [1.1, 1.1, .9, .75, .7, .65, .7, .75, .85, 1, 1.15, 1.25][m], out = [];
      for (let i = 0; i < days; i++) { const d = add(today(), i), dt = new Date(d), wk = [0, 5, 6].includes(dt.getUTCDay()) ? 1.15 : .95, on = occ(d), f = Math.min(1, Math.max(on, past * seas(dt.getUTCMonth()) * wk)); out.push({ date: d, onBooks: Math.round(on * 100), forecast: Math.round(f * 100) }); }
      const avg = Math.round(out.reduce((s, x) => s + x.forecast, 0) / days), peak = out.reduce((a, b) => (b.forecast > a.forecast ? b : a));
      return { days: out, avg, peak, advice: avg > 75 ? 'High demand expected: consider raising rates by 10–15%.' : avg < 40 ? 'Soft demand expected: try an early-bird or weekday offer.' : 'Demand looks steady: keep current pricing.', suggestedWeekend: avg > 75 ? 15 : avg < 40 ? 0 : 8 };
    },
    async chat(msg, u) {
      const s = db.settings.ai; if (!s.chatbot) return { reply: 'The assistant is paused by the admin right now. Please browse hotels directly.', hotels: [] };
      db.chatLog.unshift({ q: msg, at: new Date().toISOString(), user: u?.name || 'Guest' }); db.chatLog = db.chatLog.slice(0, 50); save();
      const m = msg.toLowerCase(), ds = db.destinations, city = ds.find(c => m.includes(c.city.toLowerCase())), bud = (m.match(/(?:under|below|budget|upto|up to|within)\s*(?:rs\.?|₹)?\s*(\d{3,6})/) || [])[1];
      const cat = ['beach', 'heritage', 'hill', 'luxury', 'business', 'river', 'resort'].find(c => m.includes(c));
      if (city || bud || cat) { const l = (await API.hotels({ city: city?.city, maxPrice: bud, category: cat && cat[0].toUpperCase() + cat.slice(1) })).slice(0, 3); return l.length ? { reply: `Top picks${city ? ' in ' + city.city : ''}${cat ? ' (' + cat + ')' : ''}${bud ? ' under ₹' + Number(bud).toLocaleString('en-IN') : ''}:`, hotels: l } : { reply: 'I could not find a match. Try another city or a higher budget.', hotels: [] }; }
      const R = [[/^(hi|hello|hey|namaste)\b/, 'Namaste! 🙏 Try "hotels in Jaipur", "beach stay under 6000" or ask about GST, payments and cancellation.'], [/cancel|refund/, `You can cancel from My Bookings. Cancellations at least ${db.settings.cancelHours} hours before check-in are refunded in 5–7 working days.`], [/pay|upi|card|wallet|netbanking/, 'We accept UPI, cards, net banking, wallets and Pay at Hotel.'], [/gst|tax/, `GST is ${db.settings.gst.low}% up to ₹${db.settings.gst.limit.toLocaleString('en-IN')} per night and ${db.settings.gst.high}% above.`], [/check.?in|check.?out|timing/, 'Standard check-in is 12:00 PM and check-out 11:00 AM.'], [/contact|support|help/, `Write to ${db.settings.supportEmail}. Our team led by Tanisha Mistry will help.`], [/best|top|recommend|suggest|popular/, null]];
      for (const [re, a] of R) if (re.test(m)) return a ? { reply: a, hotels: [] } : { reply: 'Our guests rate these the highest:', hotels: (await API.hotels()).slice(0, 3) };
      return { reply: 'I can help with hotels by city, budget or style, plus GST, payments and cancellations. What would you like?', hotels: [] };
    },
    async plan(p) { const l = (await API.hotels({ maxPrice: p.budget, category: p.vibe || undefined })).slice(0, 3); return l.map((h, i) => ({ ...h, day: i + 1, tip: `${p.days} day${p.days > 1 ? 's' : ''} in ${h.city}: ${['explore local markets and landmarks', 'try regional cuisine and a guided tour', 'relax with the hotel experiences'][i % 3]}.` })); },
    /* ---- hotel admin ---- */
    async hotelDashboard(hid) {
      const h = H(hid), all = db.bookings.filter(b => b.hotelId === hid), lv = all.filter(b => b.status !== 'cancelled'), t = today(), inHouse = lv.filter(b => b.checkIn <= t && b.checkOut > t).reduce((s, b) => s + b.rooms, 0);
      return { hotel: h, stats: { revenue: lv.reduce((s, b) => s + b.total, 0), bookings: lv.length, pending: all.filter(b => b.status === 'pending').length, occupancy: Math.round(inHouse / unitsOf(hid) * 100), rating: h.rating, cancelled: all.length - lv.length }, recent: all.slice(-8).reverse() };
    },
    async hotelBookings(hid) { return db.bookings.filter(b => b.hotelId === hid).slice().reverse(); },
    async setBookingStatus(id, status) { const b = db.bookings.find(x => x.id === id); b.status = status; if (status === 'completed' && b.paymentStatus === 'pay_at_hotel') b.paymentStatus = 'paid'; push({ role: 'customer', userId: b.userId, text: `Your booking ${b.invoiceNo} is now ${status.replace('_', ' ')}` }); save(); return b; },
    async updateHotel(hid, p) { Object.assign(H(hid), p); save(); return H(hid); },
    async hotelRooms(hid) { return db.rooms.filter(r => r.hotelId === hid); },
    async addRoom(hid, r) { const room = { id: uid(hid + '-'), hotelId: hid, type: r.type, price: +r.price, capacity: +r.capacity || 2, units: +r.units || 1, active: true, amenities: r.amenities || ['King/Twin Bed', 'Smart TV', 'Mini Bar'], image: r.image || 'assets/images/rooms/default-1.svg', gallery: r.gallery && r.gallery.length ? r.gallery : [r.image || 'assets/images/rooms/default-1.svg'] }; db.rooms.push(room); save(); return room; },
    async updateRoom(id, p) { Object.assign(db.rooms.find(r => r.id === id), p); save(); },
    async deleteRoom(id) { db.rooms = db.rooms.filter(r => r.id !== id); save(); },
    list: n => db[n], 
    async addItem(n, o) { const it = { id: uid(n[0]), ...o }; db[n].push(it); save(); return it; },
    async delItem(n, id) { db[n] = db[n].filter(x => x.id !== id); save(); },
    async updItem(n, id, p) { Object.assign(db[n].find(x => x.id === id), p); save(); },
    async setPricing(hid, p) { H(hid).pricing = p; save(); },
    async insights(hid) {
      const all = db.bookings.filter(b => b.hotelId === hid), lv = all.filter(b => b.status !== 'cancelled'), byRoom = {}; lv.forEach(b => (byRoom[b.roomType] = (byRoom[b.roomType] || 0) + b.total));
      const wd = [0, 0, 0, 0, 0, 0, 0]; lv.forEach(b => wd[new Date(b.checkIn).getUTCDay()]++); const canc = all.length ? Math.round((all.length - lv.length) / all.length * 100) : 0, avgStay = lv.length ? (lv.reduce((s, b) => s + b.nights, 0) / lv.length).toFixed(1) : 0;
      const guests = {}; lv.forEach(b => (guests[b.guest.name] = (guests[b.guest.name] || 0) + 1)); const repeat = Object.values(guests).filter(n => n > 1).length;
      const tips = []; const top = Object.entries(byRoom).sort((a, b) => b[1] - a[1])[0]; if (top) tips.push({ t: '', m: `<b>${top[0]}</b> brings the most revenue. Keep it well stocked on weekends.` });
      if (canc > 8) tips.push({ t: 'warn', m: `Cancellation rate is <b>${canc}%</b>. Consider a small non-refundable discount.` }); if (+avgStay < 2.5) tips.push({ t: 'warn', m: `Average stay is only <b>${avgStay} nights</b>. Offer a 3-night package.` });
      tips.push({ t: '', m: `<b>${repeat}</b> guests have booked more than once. Reward them with loyalty offers.` }); const bd = wd.indexOf(Math.max(...wd)); tips.push({ t: '', m: `Most check-ins happen on <b>${['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][bd]}</b>.` });
      return { byRoom, wd, canc, avgStay, repeat, tips };
    },
    async report(hid, from, to) { const l = live(hid).filter(b => b.checkIn >= from && b.checkIn <= to), days = {}; l.forEach(b => { const d = days[b.checkIn] ||= { rev: 0, n: 0 }; d.rev += b.total; d.n++; }); return { rows: l, days, revenue: l.reduce((s, b) => s + b.total, 0), gst: l.reduce((s, b) => s + b.gst, 0) }; },
    /* ---- super admin ---- */
    async stats() { const lv = db.bookings.filter(b => b.status !== 'cancelled'), byCity = {}; lv.forEach(b => { const c = H(b.hotelId)?.city; byCity[c] = (byCity[c] || 0) + b.total; }); return { users: db.users.filter(u => u.role === 'customer').length, hotels: db.hotels.filter(h => h.status === 'approved').length, pending: db.hotels.filter(h => h.status === 'pending').length, bookings: lv.length, revenue: lv.reduce((s, b) => s + b.total, 0), byCity: Object.entries(byCity).sort((a, b) => b[1] - a[1]).slice(0, 8), recent: db.bookings.slice(-6).reverse().map(b => ({ ...b, hotelName: H(b.hotelId)?.name })) }; },
    async allHotels() { return db.hotels.map(price); },
    async setHotelStatus(id, status) { H(id).status = status; push({ role: 'hotel_admin', hotelId: id, text: `Your hotel is now ${status}` }); if (status === 'approved') push({ role: 'super_admin', text: `${H(id).name} is live on the platform` }); save(); },
    async users(role) { return db.users.filter(u => (role ? u.role === role : true)).map(safe); },
    async setBlocked(id, v) { db.users.find(u => u.id === id).blocked = v; save(); },
    async createHotelAdmin(b) { if (db.users.some(u => u.email === b.email.toLowerCase())) return err('Email already exists'); db.users.push({ id: uid('u'), name: b.name, email: b.email.toLowerCase(), phone: b.phone || '', password: b.password, role: 'hotel_admin', hotelId: b.hotelId, city: '', wishlist: [], blocked: false, points: 0 }); save(); },
    async allBookings() { return db.bookings.slice().reverse().map(b => ({ ...b, hotelName: H(b.hotelId)?.name, city: H(b.hotelId)?.city })); },
    async analytics() {
      const lv = db.bookings.filter(b => b.status !== 'cancelled'), m = {}, cat = {}, pay = {}, st = {}; lv.forEach(b => { const k = b.checkIn.slice(0, 7); m[k] = (m[k] || 0) + b.total; const c = H(b.hotelId)?.category; cat[c] = (cat[c] || 0) + 1; pay[b.paymentMethod] = (pay[b.paymentMethod] || 0) + 1; }); db.bookings.forEach(b => (st[b.status] = (st[b.status] || 0) + 1));
      return { monthly: Object.entries(m).sort().slice(-7), cat: Object.entries(cat), pay: Object.entries(pay), st: Object.entries(st), commission: Math.round(lv.reduce((s, b) => s + b.subtotal, 0) * db.settings.commission / 100) };
    },
    async aiStats() { return { chats: db.chatLog.length, log: db.chatLog.slice(0, 8), recs: db.ai.recs, forecasts: db.ai.forecasts, settings: db.settings.ai }; },
    settings: () => db.settings, async saveSettings(s) { Object.assign(db.settings, s); save(); },
    notifs: u => { const r = u?.role || 'customer'; return db.notifs.filter(n => n.userId ? n.userId === u?.id : n.hotelId ? (r === 'hotel_admin' && u.hotelId === n.hotelId) : (n.role === 'all' || n.role === r)).slice(-10).reverse(); },
    pushNotif(role, text) { push({ role, text }); save(); }
  };
  /* always work on the freshest data: pull other tabs' changes in before any write */
  ['register', 'resetPassword', 'updateProfile', 'changePassword', 'createBooking', 'pay', 'cancel', 'toggleWish', 'addReview', 'setBookingStatus', 'updateHotel', 'addRoom', 'updateRoom', 'deleteRoom', 'addItem', 'delItem', 'updItem', 'setPricing', 'setHotelStatus', 'setBlocked', 'createHotelAdmin', 'saveSettings', 'notify'].forEach(n => { const f = API[n]; API[n] = function (...x) { API.sync(); return f.apply(this, x); }; });
})();
