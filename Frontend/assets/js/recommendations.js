const Recs = window.Recs = {
  async render(el, n = 3, title = 'Picked for you') {
    const l = (await API.recommendations(Auth.user())).slice(0, n); if (!l.length) { el.innerHTML = ''; return; }
    el.innerHTML = `<h2>${title}</h2><p class="sub">Our recommendation engine learns from your wishlist and past stays.</p><div class="grid">${l.map(h => SS.hotelCard(h)).join('')}</div>`; SS.reveal();
  }
};
