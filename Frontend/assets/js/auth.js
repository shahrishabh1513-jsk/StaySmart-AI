const Auth = window.Auth = {
  user() { try { return JSON.parse(localStorage.getItem('ss_user') || 'null'); } catch { return null; } },
  set(u) { localStorage.setItem('ss_user', JSON.stringify(u)); },
  refresh() { const u = Auth.user(); if (!u) return; const f = API.me(u.id); f && !f.blocked ? Auth.set(f) : localStorage.removeItem('ss_user'); },
  home: r => ({ customer: 'customer/dashboard.html', hotel_admin: 'hotel-admin/dashboard.html', super_admin: 'super-admin/dashboard.html' })[r] || 'index.html',
  logout() { localStorage.removeItem('ss_user'); SS.go('index.html', 'Signing you out…'); },
  guard() {
    const d = document.body.dataset, u = Auth.user(), here = location.href.replace(SS_ROOT, '');
    if ((d.role || d.auth === 'required') && !u) { SS.go('login.html?next=' + encodeURIComponent(here)); return false; }
    if (d.role && u.role !== d.role) { SS.go(Auth.home(u.role)); return false; } return true;
  }
};
const demoBtns = `<div class="sep">try a demo account</div><div class="pm"><button type="button" class="btn ghost sm" data-demo="guest@staysmart.in|Guest@123">Guest</button><button type="button" class="btn ghost sm" data-demo="tanisha@staysmart.in|Admin@123">Hotel admin</button><button type="button" class="btn ghost sm" data-demo="ceo@staysmart.in|Admin@123">Super admin</button></div>`;
const doLogin = async (email, pw) => { const u = await API.login(email, pw); Auth.set(u); SS.toast('Welcome, ' + u.name.split(' ')[0] + '!'); SS.go(SS.q('next') || Auth.home(u.role), 'Signing you in…'); };
SS.Pages.login = () => {
  SS.main().innerHTML = `<div class="authw"><div class="authc rv"><img class="lg" src="${SS.url('assets/logos/logo.png')}" alt="The StaySmart AI"><h1>Welcome back</h1><p class="muted" style="margin:6px 0 18px">Login to book, manage trips and download invoices.</p>
  <form id="lf" class="form"><label>Email<input name="email" type="email" data-v="required|email" autocomplete="email"></label><label>Password<input name="password" type="password" data-v="required" autocomplete="current-password"></label>
  <div class="flex between"><span></span><a class="link" href="${SS.url('forgot-password.html')}">Forgot password?</a></div><button class="btn block">Login</button></form>${demoBtns}
  <p class="center muted mt">New here? <a class="link" href="${SS.url('register.html')}">Create an account</a></p></div></div>`;
  V.bind(SS.$('#lf'), d => doLogin(d.email, d.password));
  SS.$$('[data-demo]').forEach(b => (b.onclick = SS.guard(() => doLogin(...b.dataset.demo.split('|')))));
};
SS.Pages.register = () => {
  SS.main().innerHTML = `<div class="authw"><div class="authc rv"><img class="lg" src="${SS.url('assets/logos/logo.png')}" alt="The StaySmart AI"><h1>Create your account</h1><p class="muted" style="margin:6px 0 18px">Join in a minute and earn 100 welcome points.</p>
  <form id="rf" class="form"><label>Full name<input name="name" data-v="required|min:3"></label><div class="row2"><label>Email<input name="email" type="email" data-v="required|email"></label><label>Mobile<input name="phone" placeholder="98XXXXXXXX" data-v="required|phone"></label></div>
  <label>City<input name="city" placeholder="e.g. Ahmedabad"></label><div class="row2"><label>Password<input id="pw" name="password" type="password" data-v="required|min:6"></label><label>Confirm<input name="confirm" type="password" data-v="required|match:#pw"></label></div>
  <label class="flex" style="flex-direction:row"><input type="checkbox" id="tc" style="width:auto"> I agree to the Terms and Privacy Policy</label><button class="btn block">Sign up</button></form>
  <p class="center muted mt">Already registered? <a class="link" href="${SS.url('login.html')}">Login</a></p></div></div>`;
  V.bind(SS.$('#rf'), async d => { if (!SS.$('#tc').checked) throw new Error('Please accept the terms to continue'); const u = await API.register(d); Auth.set(u); SS.toast('Account created. Welcome!'); SS.go(SS.q('next') || Auth.home('customer'), 'Setting up your account…'); });
};
SS.Pages.forgot = () => {
  let email = '', otp = '';
  const step1 = () => { SS.main().innerHTML = `<div class="authw"><div class="authc rv"><img class="lg" src="${SS.url('assets/logos/logo.png')}" alt=""><h1>Forgot password?</h1><p class="muted" style="margin:6px 0 18px">Enter your email and we will send a 6-digit code.</p><form id="f1" class="form"><label>Email<input name="email" type="email" data-v="required|email"></label><button class="btn block">Send code</button></form><p class="center mt"><a class="link" href="${SS.url('login.html')}">Back to login</a></p></div></div>`;
    V.bind(SS.$('#f1'), async d => { if (!(await API.hasUser(d.email))) throw new Error('No account found with this email'); email = d.email; otp = String(100000 + Math.floor(Math.random() * 900000)); SS.toast('Demo code (normally emailed): ' + otp); step2(); }); };
  const step2 = () => { SS.main().innerHTML = `<div class="authw"><div class="authc"><h1>Reset password</h1><p class="muted" style="margin:6px 0 18px">Code sent to ${SS.esc(email)}. In this demo it appears in the green notice at the top.</p><form id="f2" class="form"><label>6-digit code<input name="otp" class="otp" maxlength="6" data-v="required|min:6"></label><label>New password<input id="np" name="pw" type="password" data-v="required|min:6"></label><label>Confirm password<input name="c" type="password" data-v="required|match:#np"></label><button class="btn block">Update password</button></form></div></div>`;
    V.bind(SS.$('#f2'), async d => { if (d.otp !== otp) throw new Error('Incorrect code'); await API.resetPassword(email, d.pw); SS.toast('Password updated. Please login.'); SS.go('login.html'); }); };
  step1();
};
SS.Pages.notfound = () => { SS.main().innerHTML = `<div class="wrap page center"><h1 style="font-size:96px;color:var(--teal)">404</h1><h2>This page took a wrong turn</h2><p class="muted" style="margin:10px 0 22px">The page you are looking for does not exist or has moved.</p><a class="btn" href="${SS.url('index.html')}">Back to home</a> <a class="btn ghost" href="${SS.url('customer/hotels.html')}">Browse hotels</a></div>`; };
