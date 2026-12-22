const REALMS = { customer: { home: 'customer/dashboard.html', login: 'login.html' }, hotel_admin: { home: 'hotel-admin/dashboard.html', login: 'hotel-admin/login.html' }, super_admin: { home: 'super-admin/dashboard.html', login: 'super-admin/login.html' } };
/* Each portal (guest / hotel partner / super admin) keeps its OWN session, so all three can be signed in at once in different tabs. */
const Auth = window.Auth = {
  realm: () => document.body.dataset.realm || 'customer',
  user(r = Auth.realm()) { try { return JSON.parse(localStorage.getItem('ss_user_' + r) || 'null'); } catch { return null; } },
  set(u) { localStorage.setItem('ss_user_' + u.role, JSON.stringify(u)); },
  refresh() { const r = Auth.realm(), u = Auth.user(r); if (!u) return; const f = API.me(u.id); f && !f.blocked && f.role === r ? Auth.set(f) : localStorage.removeItem('ss_user_' + r); },
  home: r => REALMS[r]?.home || 'index.html', loginUrl: r => REALMS[r]?.login || 'login.html',
  logout() { const r = Auth.realm(); localStorage.removeItem('ss_user_' + r); SS.go(r === 'customer' ? 'index.html' : Auth.loginUrl(r), 'Signing you out…'); },
  guard() {
    const d = document.body.dataset, r = Auth.realm(), u = Auth.user();
    if ((d.role || d.auth === 'required') && !u) { SS.go(Auth.loginUrl(r) + '?next=' + encodeURIComponent(location.href.replace(SS_ROOT, ''))); return false; } return true;
  }
};
const PORTALS = {
  customer: { tag: 'Guest login', title: 'Welcome back', sub: 'Login to book stays, manage trips and download GST invoices.', cls: 'a-cust', pts: ['Instant booking with UPI, cards and more', 'AI recommendations picked for you', 'GST invoices in one tap'], demos: [['Guest demo', 'guest@staysmart.in', 'Guest@123']] },
  hotel_admin: { tag: 'Hotel partner portal', title: 'Hotel partner login', sub: 'Manage rooms, rates, bookings and demand forecasts for your property.', cls: 'a-hotel', pts: ['Live bookings and occupancy', 'AI demand forecast and pricing tips', 'Rooms, facilities, staff and reports'], demos: [['The Taj Mahal Palace, Mumbai', 'tanisha@staysmart.in', 'Admin@123'], ['Rambagh Palace, Jaipur', 'manoj@staysmart.in', 'Admin@123'], ['Taj Exotica, Goa', 'savio@staysmart.in', 'Admin@123']] },
  super_admin: { tag: 'Control center', title: 'Super admin login', sub: 'Platform control for approvals, analytics, settings and AI monitoring.', cls: 'a-super', pts: ['Approve hotels and manage users', 'Revenue analytics across India', 'Monitor and switch AI modules'], demos: [['Rishabh Shah (CEO)', 'ceo@staysmart.in', 'Admin@123']] }
};
SS.artSlides = r => { setTimeout(() => SS.slideshow(SS.$('#artsl'), 5500), 0); const n = { customer: [1, 2, 3], hotel_admin: [4, 5, 2], super_admin: [5, 3, 1] }[r]; return `<div class="sl-wrap" id="artsl">${n.map(k => `<div class="sl"><img src="${SS.url('assets/images/banners/banner-' + k + '.svg')}" alt=""></div>`).join('')}</div><div class="art-ov"></div>`; };
SS.authShell = (realm, inner) => { const P = PORTALS[realm]; return `<div class="authsplit ${P.cls}"><div class="auth-art">${SS.artSlides(realm)}<span class="promo">${P.tag}</span><h2>${realm === 'customer' ? 'Smart stays, smarter experiences.' : realm === 'hotel_admin' ? 'Run your hotel smarter.' : 'Everything, at a glance.'}</h2><ul>${P.pts.map(x => `<li>${x}</li>`).join('')}</ul><img src="${SS.url('assets/logos/logo.png')}" alt="The StaySmart AI" class="auth-logo"></div><div class="auth-form"><div class="authc">${inner}</div></div></div>`; };
function authPage(realm) {
  const P = PORTALS[realm], u = Auth.user(realm); if (u) return SS.go(SS.q('next') || Auth.home(realm), 'Welcome back…');
  const others = Object.keys(PORTALS).filter(k => k !== realm).map(k => `<a class="link" href="${SS.url(REALMS[k].login)}">${PORTALS[k].tag}</a>`).join(' · ');
  SS.main().innerHTML = `<div class="authsplit ${P.cls}"><div class="auth-art">${SS.artSlides(realm)}<span class="promo">${P.tag}</span><h2>${realm === 'customer' ? 'Smart stays, smarter experiences.' : realm === 'hotel_admin' ? 'Run your hotel smarter.' : 'Everything, at a glance.'}</h2><ul>${P.pts.map(x => `<li>${x}</li>`).join('')}</ul><img src="${SS.url('assets/logos/logo.png')}" alt="The StaySmart AI" class="auth-logo"></div>
  <div class="auth-form"><div class="authc rv"><h1>${P.title}</h1><p class="muted" style="margin:6px 0 18px">${P.sub}</p><form id="lf" class="form"><label>Email<input name="email" type="email" data-v="required|email" autocomplete="email"></label><label>Password<input name="password" type="password" data-v="required" autocomplete="current-password"></label>
  <div class="flex between"><span></span><a class="link" href="${SS.url('forgot-password.html?realm=' + realm)}">Forgot password?</a></div><button class="btn block">Login</button></form>
  <div class="sep">demo account${P.demos.length > 1 ? 's' : ''}</div><div class="pm">${P.demos.map(d => `<button type="button" class="btn ghost sm" data-demo="${d[1]}|${d[2]}">${d[0]}</button>`).join('')}</div>
  ${realm === 'customer' ? `<p class="center muted mt">New here? <a class="link" href="${SS.url('register.html')}">Create an account</a></p>` : ''}<p class="center muted" style="font-size:13px;margin-top:14px">Other portals: ${others}</p></div></div></div>`;
  const go = async (email, pw) => { const x = await API.login(email, pw, realm); Auth.set(x); SS.toast('Welcome, ' + x.name.split(' ')[0] + '!'); SS.go(SS.q('next') || Auth.home(realm), 'Signing you in…'); };
  V.bind(SS.$('#lf'), d => go(d.email, d.password)); SS.$$('[data-demo]').forEach(b => (b.onclick = SS.guard(() => go(...b.dataset.demo.split('|')))));
}
SS.Pages.login = () => authPage('customer'); SS.Pages['h-login'] = () => authPage('hotel_admin'); SS.Pages['s-login'] = () => authPage('super_admin');
SS.Pages.register = () => {
  SS.main().innerHTML = SS.authShell('customer', `<h1>Create your account</h1><p class="muted" style="margin:6px 0 18px">Join in a minute and earn 100 welcome points.</p>
  <form id="rf" class="form"><label>Full name<input name="name" data-v="required|min:3"></label><div class="row2"><label>Email<input name="email" type="email" data-v="required|email"></label><label>Mobile<input name="phone" placeholder="98XXXXXXXX" data-v="required|phone"></label></div>
  <label>City<input name="city" placeholder="e.g. Ahmedabad"></label><div class="row2"><label>Password<input id="pw" name="password" type="password" data-v="required|min:6"></label><label>Confirm<input name="confirm" type="password" data-v="required|match:#pw"></label></div>
  <label class="flex" style="flex-direction:row"><input type="checkbox" id="tc" style="width:auto"> I agree to the Terms and Privacy Policy</label><button class="btn block">Sign up</button></form>
  <p class="center muted mt">Already registered? <a class="link" href="${SS.url('login.html')}">Login</a></p>`);
  V.bind(SS.$('#rf'), async d => { if (!SS.$('#tc').checked) throw new Error('Please accept the terms to continue'); const u = await API.register(d); Auth.set(u); SS.toast('Account created. Welcome!'); SS.go(SS.q('next') || Auth.home('customer'), 'Setting up your account…'); });
};
SS.Pages.forgot = () => {
  let email = '', otp = ''; const realm = SS.q('realm') || 'customer', back = SS.url(REALMS[realm]?.login || 'login.html');
  const step1 = () => { SS.main().innerHTML = SS.authShell(realm, `<h1>Forgot password?</h1><p class="muted" style="margin:6px 0 18px">Enter your email and we will send a 6-digit code.</p><form id="f1" class="form"><label>Email<input name="email" type="email" data-v="required|email"></label><button class="btn block">Send code</button></form><p class="center mt"><a class="link" href="${back}">Back to login</a></p>`);
    V.bind(SS.$('#f1'), async d => { if (!(await API.hasUser(d.email))) throw new Error('No account found with this email'); email = d.email; otp = String(100000 + Math.floor(Math.random() * 900000)); SS.toast('Demo code (normally emailed): ' + otp); step2(); }); };
  const step2 = () => { SS.main().innerHTML = SS.authShell(realm, `<h1>Reset password</h1><p class="muted" style="margin:6px 0 18px">Code sent to ${SS.esc(email)}. In this demo it appears in the green notice at the top.</p><form id="f2" class="form"><label>6-digit code<input name="otp" class="otp" maxlength="6" data-v="required|min:6"></label><label>New password<input id="np" name="pw" type="password" data-v="required|min:6"></label><label>Confirm password<input name="c" type="password" data-v="required|match:#np"></label><button class="btn block">Update password</button></form>`);
    V.bind(SS.$('#f2'), async d => { if (d.otp !== otp) throw new Error('Incorrect code'); await API.resetPassword(email, d.pw); SS.toast('Password updated. Please login.'); SS.go((REALMS[realm]?.login) || 'login.html'); }); };
  step1();
};
SS.Pages.notfound = () => { SS.main().innerHTML = `<div class="wrap page center"><h1 style="font-size:96px;color:var(--teal)">404</h1><h2>This page took a wrong turn</h2><p class="muted" style="margin:10px 0 22px">The page you are looking for does not exist or has moved.</p><a class="btn" href="${SS.url('index.html')}">Back to home</a> <a class="btn ghost" href="${SS.url('customer/hotels.html')}">Browse hotels</a></div>`; };
