/* Loaded in <head>: global config + brand loader (line draws a hotel skyline, logo wipes in, line retracts) */
(function () {
  const s = document.currentScript.src; window.SS_ROOT = s.slice(0, s.indexOf('assets/js/config.js'));
  window.SS_CONFIG = {
    APP: 'The StaySmart AI', CEO: 'Rishabh Shah', MANAGEMENT: 'Tanisha Mistry', DEV: 'RT1504',
    GITHUB: 'https://github.com/RT1504', PROJECT: 'https://github.com/RT1504/staysmart-ai',   // <- edit your links
    USE_BACKEND: false, API_URL: 'http://localhost:5000/api',                                    // front-end runs on a built-in demo database
    IMG_BASE: '',   // optional: folder or CDN that holds hotels/, rooms/, amenities/ ... (leave empty to use assets/images/)
    LOADER_MS: 850, FIRST_LOADER_MS: 1900, GST: { limit: 7500, low: 5, high: 18 }
  };
  const R = SS_ROOT, d = document.documentElement; d.classList.add('loading');
  const l = document.createElement('div'); l.id = 'ss-loader'; l.setAttribute('role', 'status'); l.setAttribute('aria-label', 'Loading');
  l.innerHTML = `<div class="ld-box"><svg class="ld-svg" viewBox="0 0 600 150"><defs><linearGradient id="ldg" x1="0" x2="1"><stop offset="0" stop-color="#1fb5aa"/><stop offset=".6" stop-color="#0F4C4A"/><stop offset="1" stop-color="#E0A84B"/></linearGradient></defs><path class="ld-line" pathLength="1" d="M10 128H170Q190 128 196 112V84H226V58H250V30L280 12L310 30V58H334V84H364V112Q370 128 390 128H590"/></svg><img class="ld-logo" src="${R}assets/logos/logo.png" alt="The StaySmart AI"><p class="ld-txt">Finding your perfect stay…</p></div>`;
  d.appendChild(l);
})();
