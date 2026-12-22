/* Form validation: add data-v="required|email|phone|min:6|match:#pw|num" to any input */
SS.url = p => SS_ROOT + p;
const V = window.V = {
  rules: {
    required: v => String(v).trim() !== '' || 'This field is required', email: v => /^\S+@\S+\.\S+$/.test(v) || 'Enter a valid email address',
    phone: v => /^[6-9]\d{9}$/.test(String(v).replace(/[\s-]/g, '').replace(/^\+91/, '')) || 'Enter a valid 10-digit Indian mobile number',
    min: (v, n) => String(v).length >= +n || `Use at least ${n} characters`, match: (v, s) => v === SS.$(s).value || 'Values do not match', num: v => (!isNaN(+v) && +v > 0) || 'Enter a valid number'
  },
  run(form) {
    let ok = true;
    SS.$$('[data-v]', form).forEach(i => {
      const lab = i.closest('label') || i.parentElement; let e = lab.querySelector('.err'); if (!e) { e = document.createElement('small'); e.className = 'err'; lab.append(e); }
      let msg = ''; for (const r of i.dataset.v.split('|')) { const [n, a] = r.split(':'); if (n !== 'required' && String(i.value).trim() === '') continue; const x = V.rules[n](i.value, a); if (x !== true) { msg = x; break; } }
      e.textContent = msg; i.classList.toggle('bad', !!msg); if (msg) ok = false;
    }); return ok;
  },
  bind(form, fn) { form.setAttribute('novalidate', ''); form.addEventListener('submit', async e => { e.preventDefault(); if (!V.run(form)) return SS.toast('Please fix the highlighted fields', 'err'); await SS.guard(fn)(Object.fromEntries(new FormData(form)), form); }); }
};
