/* Tiny dependency-free SVG charts */
const Charts = window.Charts = {
  pal: ['#14948C', '#0F4C4A', '#E0A84B', '#c24a3a', '#7a9e9b', '#a3d5cf'],
  short: v => v >= 1e7 ? (v / 1e7).toFixed(1) + 'Cr' : v >= 1e5 ? (v / 1e5).toFixed(1) + 'L' : v >= 1e3 ? Math.round(v / 1e3) + 'k' : Math.round(v),
  legend: s => (s.length > 1 ? `<div class="legend">${s.map((x, i) => `<span><i style="background:${Charts.pal[i]}"></i>${SS.esc(x.name)}</span>`).join('')}</div>` : ''),
  frame(el, labels, series, h) {
    const p = { l: 46, r: 10, t: 14, b: 30 }, W = Math.max(340, el.clientWidth || 600), max = Math.max(1, ...series.flatMap(s => s.data)) * 1.1, y = v => h - p.b - (v / max) * (h - p.t - p.b); let g = '';
    for (let i = 0; i <= 4; i++) { const v = max * i / 4; g += `<line x1="${p.l}" x2="${W - p.r}" y1="${y(v)}" y2="${y(v)}" class="gl"/><text x="${p.l - 6}" y="${y(v) + 4}" class="ax" text-anchor="end">${Charts.short(v)}</text>`; }
    const bw = (W - p.l - p.r) / labels.length, step = Math.max(1, Math.ceil(labels.length / Math.max(1, Math.floor((W - p.l - p.r) / 56)))), lab = labels.map((l, i) => i % step ? '' : `<text x="${p.l + i * bw + bw / 2}" y="${h - 10}" class="ax" text-anchor="middle">${SS.esc(l)}</text>`).join(''); return { W, p, y, bw, g, lab };
  },
  bar(el, labels, series, o = {}) {
    const h = o.h || 230, f = Charts.frame(el, labels, series, h), gw = f.bw * .7 / series.length; let b = '';
    series.forEach((s, si) => s.data.forEach((v, i) => { b += `<rect class="bar" x="${f.p.l + i * f.bw + f.bw * .15 + si * gw}" y="${f.y(v)}" width="${gw - 2}" height="${h - f.p.b - f.y(v)}" rx="4" fill="${Charts.pal[si]}" style="animation-delay:${i * 40}ms"><title>${SS.esc(labels[i])}: ${o.money ? SS.inr(v) : v}</title></rect>`; }));
    el.innerHTML = `<div class="chart-scroll"><svg viewBox="0 0 ${f.W} ${h}">${f.g}${b}${f.lab}</svg></div>${Charts.legend(series)}`;
  },
  line(el, labels, series, o = {}) {
    const h = o.h || 230, f = Charts.frame(el, labels, series, h); let b = '';
    series.forEach((s, si) => { const pts = s.data.map((v, i) => `${f.p.l + i * f.bw + f.bw / 2},${f.y(v)}`); const c = Charts.pal[si]; if (si === 0) b += `<polygon points="${f.p.l + f.bw / 2},${h - f.p.b} ${pts.join(' ')} ${f.p.l + (s.data.length - 1) * f.bw + f.bw / 2},${h - f.p.b}" fill="${c}" opacity=".12"/>`; b += `<polyline points="${pts.join(' ')}" fill="none" stroke="${c}" stroke-width="3" stroke-linejoin="round"/>` + s.data.map((v, i) => `<circle cx="${f.p.l + i * f.bw + f.bw / 2}" cy="${f.y(v)}" r="4" fill="${c}"><title>${SS.esc(labels[i])}: ${o.money ? SS.inr(v) : v}</title></circle>`).join(''); });
    el.innerHTML = `<div class="chart-scroll"><svg viewBox="0 0 ${f.W} ${h}">${f.g}${b}${f.lab}</svg></div>${Charts.legend(series)}`;
  },
  donut(el, items, o = {}) {
    const tot = items.reduce((s, i) => s + i[1], 0) || 1, C = 2 * Math.PI * 56; let acc = 0;
    const arcs = items.map((it, i) => { const len = it[1] / tot * C, a = `<circle cx="80" cy="80" r="56" fill="none" stroke="${Charts.pal[i % 6]}" stroke-width="26" stroke-dasharray="${len} ${C - len}" stroke-dashoffset="${-acc}"><title>${SS.esc(it[0])}: ${it[1]}</title></circle>`; acc += len; return a; }).join('');
    el.innerHTML = `<div class="donutw"><svg viewBox="0 0 160 160"><g transform="rotate(-90 80 80)">${arcs}</g><text x="80" y="78" text-anchor="middle" font-size="22" font-family="DM Serif Display" fill="#0F4C4A">${o.center ?? tot}</text><text x="80" y="96" text-anchor="middle" font-size="10" fill="#6b7f7d">${o.label || 'total'}</text></svg><div class="legend">${items.map((it, i) => `<span><i style="background:${Charts.pal[i % 6]}"></i>${SS.esc(String(it[0]).replace(/_/g, ' '))} · ${Math.round(it[1] / tot * 100)}%</span>`).join('')}</div></div>`;
  },
  forecast(el, days) { el.innerHTML = `<div class="fc">${days.map(x => `<div class="fb" title="${x.date}: ${x.forecast}% forecast, ${x.onBooks}% booked"><i style="height:calc(${x.forecast}% - 18px)"></i><b style="height:calc(${x.onBooks}% - 18px)"></b><small>${x.date.slice(8)}</small></div>`).join('')}</div>`; }
};
