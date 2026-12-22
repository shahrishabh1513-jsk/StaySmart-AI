SS.Pages['h-forecast'] = async () => {
  const draw = async days => {
    const f = await API.forecast(Auth.user().hotelId, days);
    SS.$('#fcb').innerHTML = `<div class="kpis">${SS.kpi('Average forecast', f.avg + '%', '📈')}${SS.kpi('Peak day', SS.fmtD(f.peak.date), '🔥')}${SS.kpi('Peak occupancy', f.peak.forecast + '%', '🏨')}${SS.kpi('Suggested weekend uplift', f.suggestedWeekend + '%', '💡')}</div><div class="sugg" style="margin-bottom:18px">🤖 ${SS.esc(f.advice)} <a class="link" href="${SS.url('hotel-admin/pricing.html')}">Adjust pricing →</a></div><div class="panel"><h3>Occupancy forecast vs bookings on hand</h3><div id="fl"></div></div><div class="mt">${SS.table(['Date', 'Day', 'Booked', 'Forecast', 'Demand'], f.days.map(x => `<tr><td>${SS.fmtD(x.date)}</td><td>${new Date(x.date).toLocaleDateString('en-IN', { weekday: 'short', timeZone: 'UTC' })}</td><td>${x.onBooks}%</td><td>${x.forecast}%</td><td><div class="pbar" style="width:140px"><i style="width:${x.forecast}%"></i></div></td></tr>`))}</div>`;
    Charts.line(SS.$('#fl'), f.days.map(x => x.date.slice(5)), [{ name: 'Forecast %', data: f.days.map(x => x.forecast) }, { name: 'Booked %', data: f.days.map(x => x.onBooks) }]);
  };
  SS.main().innerHTML = `<div class="tools"><label>Horizon<select id="hz"><option value="14">Next 14 days</option><option value="30">Next 30 days</option></select></label></div><div id="fcb"></div>`; const hz = SS.st.hz || 14; SS.$('#hz').value = hz; SS.$('#hz').onchange = e => { SS.st.hz = +e.target.value; draw(+e.target.value); }; await draw(hz);
};
SS.Pages['h-insights'] = async () => {
  const i = await API.insights(Auth.user().hotelId), r = Object.entries(i.byRoom);
  SS.main().innerHTML = `<div class="kpis">${SS.kpi('Cancellation rate', i.canc + '%', '❌')}${SS.kpi('Average stay', i.avgStay + ' nights', '🛏️')}${SS.kpi('Repeat guests', i.repeat, '🔁')}${SS.kpi('Room types earning', r.length, '🏷️')}</div>
  <h3 class="serif" style="font-size:24px;margin-bottom:10px">AI insights</h3>${i.tips.map(t => `<div class="insight ${t.t}"><span>💡</span><div>${t.m}</div></div>`).join('')}
  <div class="cols2 mt"><div class="panel"><h3>Revenue by room type</h3><div id="c1"></div></div><div class="panel"><h3>Check-ins by weekday</h3><div id="c2"></div></div></div>`;
  Charts.donut(SS.$('#c1'), r.map(([k, v]) => [k, v]), { center: Charts.short(r.reduce((s, x) => s + x[1], 0)), label: 'revenue (₹)' }); Charts.bar(SS.$('#c2'), ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], [{ name: 'Check-ins', data: i.wd }]);
};
