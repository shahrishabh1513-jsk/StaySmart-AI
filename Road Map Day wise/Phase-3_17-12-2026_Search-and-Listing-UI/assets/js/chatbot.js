const Chatbot = window.Chatbot = {
  async mount() {
    if (SS.$('.chatb')) return; document.body.insertAdjacentHTML('beforeend', (await SS.loadComp('chatbot-widget')).replaceAll('{{root}}', SS_ROOT));
    const b = SS.$('.chatb'), c = SS.$('.chat'); b.onclick = () => c.classList.toggle('open');
    SS.$('#cf').onsubmit = e => { e.preventDefault(); const i = SS.$('#ci'), t = i.value.trim(); if (!t) return; i.value = ''; Chatbot.send(t, SS.$('#msgs')); };
  },
  async send(t, box) {
    box.insertAdjacentHTML('beforeend', `<div class="m me">${SS.esc(t)}</div>`); box.scrollTop = box.scrollHeight;
    const r = await API.chat(t, Auth.user());
    box.insertAdjacentHTML('beforeend', `<div class="m">${SS.esc(r.reply)}${r.hotels.map(h => `<a href="${SS.url('customer/hotel-details.html?id=' + h.id)}">${SS.esc(h.name)} · ${SS.inr(h.price)}</a>`).join('')}</div>`); box.scrollTop = box.scrollHeight;
  }
};
SS.Pages['c-concierge'] = async () => {
  const cats = ['Beach', 'Heritage', 'Hill', 'Luxury', 'Business', 'Resort', 'River'];
  SS.main().innerHTML = `<section class="wrap page"><h1 class="h1">AI Concierge</h1><div class="cw"><div><div class="cbox" id="msgs"><div class="m">Namaste! 🙏 I'm your StaySmart concierge. Ask for hotels by city, budget or style, or use the trip planner.</div></div>
  <form id="cf" class="flex mt" style="flex-wrap:nowrap"><input id="ci" placeholder="e.g. heritage stay in Jaipur under 8000" autocomplete="off"><button class="btn">Send</button></form></div>
  <div class="grid" style="grid-template-columns:1fr;align-content:start"><div class="panel"><h3>Quick asks</h3><div class="cmini">${['Best hotels in India', 'Beach stay under 6000', 'Hotels in Udaipur', 'How does cancellation work?', 'Tell me about GST'].map(q => `<button data-q="${q}">${q}</button>`).join('')}</div></div>
  <div class="panel"><h3>Trip planner</h3><form id="pf2" class="form"><label>Budget per night (₹)<input name="budget" type="number" value="6000" data-v="num"></label><label>Days<input name="days" type="number" min="1" max="14" value="3"></label><label>Vibe<select name="vibe"><option value="">Any</option>${cats.map(c => `<option>${c}</option>`).join('')}</select></label><button class="btn block">Plan my trip</button></form></div></div></div><div id="plan" class="mt"></div></section>`;
  const box = SS.$('#msgs'); SS.$('#cf').onsubmit = e => { e.preventDefault(); const t = SS.$('#ci').value.trim(); if (t) { SS.$('#ci').value = ''; Chatbot.send(t, box); } };
  SS.$$('[data-q]').forEach(b => (b.onclick = () => Chatbot.send(b.dataset.q, box)));
  V.bind(SS.$('#pf2'), async d => { const l = await API.plan(d); SS.$('#plan').innerHTML = `<h2 style="margin-bottom:12px">Your ${d.days}-day idea</h2>` + (l.length ? `<div class="grid">${l.map(h => `<div class="panel rv"><span class="promo">Option ${h.day}</span><h3 style="margin-top:8px">${SS.esc(h.name)}</h3><p class="muted">📍 ${SS.esc(h.city)} · from ${SS.inr(h.price)}/night</p><p style="margin:8px 0">${SS.esc(h.tip)}</p><a class="btn sm" href="${SS.url('customer/hotel-details.html?id=' + h.id)}">View stay</a></div>`).join('')}</div>` : SS.empty('No matches', 'Try a higher budget or a different vibe.')); SS.reveal(); });
};
