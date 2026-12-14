/* Driv – UI-kjerne: escaping, ark, varsler, lyd, vibrasjon, diagrammer. */
(function () {
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const nf1 = n => (Math.round(n * 10) / 10).toLocaleString('nb-NO', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const nf = n => (Math.round(n * 10) / 10).toLocaleString('nb-NO');
  const mmss = s => { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const calm = () => document.documentElement.dataset.rolig === '1' || matchMedia('(prefers-reduced-motion: reduce)').matches;

  function haptic(p) { if (Store.S.profile.haptics && navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) { try { navigator.vibrate(p || 12); } catch (e) { /* ingen vibrasjon */ } } }

  let ac = null;
  function audio() { if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } } if (ac.state === 'suspended') ac.resume(); return ac; }
  function tone(f, d = 0.14, vol = 0.07, when = 0, type = 'sine') {
    if (!Store.S.profile.sound) return; const a = audio(); if (!a) return;
    const t = a.currentTime + when; const o = a.createOscillator(); const g = a.createGain();
    o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g).connect(a.destination); o.start(t); o.stop(t + d + 0.02);
  }
  const sound = {
    tap: () => tone(880, 0.05, 0.03),
    stone: () => { tone(196, 0.18, 0.09, 0, 'triangle'); tone(392, 0.25, 0.05, 0.05); tone(587, 0.4, 0.04, 0.16); },
    chime: () => { tone(659, 0.18, 0.05); tone(880, 0.22, 0.05, 0.09); tone(1319, 0.45, 0.04, 0.2); },
    star: () => { tone(1175, 0.2, 0.035); tone(1568, 0.35, 0.03, 0.08); },
    beep: () => tone(988, 0.12, 0.09, 0, 'square'),
    go: () => { tone(1319, 0.35, 0.1, 0, 'square'); },
    summit: () => { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.5, 0.05, i * 0.12)); },
  };

  // ---------- varsler ----------
  function toast(html, o = {}) {
    let host = $('#toasts'); if (!host) { host = document.createElement('div'); host.id = 'toasts'; document.body.appendChild(host); }
    const t = document.createElement('div'); t.className = 'toast' + (o.tone ? ' ' + o.tone : '');
    t.innerHTML = `<div class="toast-ic">${ic(o.icon || 'check')}</div><div class="toast-tx">${html}</div>` +
      (o.hm ? `<div class="toast-hm">+${o.hm} hm</div>` : '') + (o.undo ? `<button class="toast-undo">Angre</button>` : '');
    host.appendChild(t);
    requestAnimationFrame(() => t.classList.add('in'));
    const close = () => { t.classList.remove('in'); setTimeout(() => t.remove(), 300); };
    const tm = setTimeout(close, o.ms || (o.undo ? 4800 : 2800));
    if (o.undo) t.querySelector('.toast-undo').onclick = () => { clearTimeout(tm); close(); o.undo(); };
    while (host.children.length > 3) host.firstChild.remove();
  }

  function flyHm(n, x, y) {
    if (!n) return;
    const f = document.createElement('div'); f.className = 'hmfly'; f.textContent = '+' + n + ' hm';
    f.style.left = (x == null ? innerWidth / 2 : x) + 'px'; f.style.top = (y == null ? innerHeight / 2 : y) + 'px';
    document.body.appendChild(f); setTimeout(() => f.remove(), 1300);
  }

  // ---------- ark (bottom sheet) ----------
  const stack = [];
  function sheet(o) {
    const w = document.createElement('div'); w.className = 'sheet-wrap' + (o.full ? ' full' : '');
    w.innerHTML = `<div class="sheet-bg"></div><div class="sheet ${o.cls || ''}" role="dialog" aria-modal="true" aria-label="${esc(o.title || '')}">
      <div class="sheet-grip"></div>
      ${o.title != null ? `<div class="sheet-head"><h2 class="sheet-title">${o.title}</h2><button class="icon-btn sheet-x" aria-label="Lukk">${ic('x')}</button></div>` : ''}
      <div class="sheet-body">${o.body || ''}</div></div>`;
    document.body.appendChild(w);
    const api = {
      el: w.querySelector('.sheet'), wrap: w,
      close: () => { if (api.closed) return; api.closed = true; w.classList.remove('in'); setTimeout(() => w.remove(), 280); const i = stack.indexOf(api); if (i >= 0) stack.splice(i, 1); o.onClose && o.onClose(); },
      set: html => { w.querySelector('.sheet-body').innerHTML = html; },
    };
    w.querySelector('.sheet-bg').onclick = () => { if (!o.sticky) api.close(); };
    const x = w.querySelector('.sheet-x'); if (x) x.onclick = api.close;
    // dra ned for å lukke
    const grip = w.querySelector('.sheet-grip'); const sh = api.el; let y0 = null, dy = 0;
    const start = e => { if (o.sticky) return; if (sh.scrollTop > 0 && e.target !== grip) return; y0 = (e.touches ? e.touches[0] : e).clientY; dy = 0; sh.style.transition = 'none'; };
    const move = e => { if (y0 == null) return; dy = Math.max(0, (e.touches ? e.touches[0] : e).clientY - y0); if (dy > 4) sh.style.transform = `translateY(${dy}px)`; };
    const end = () => { if (y0 == null) return; sh.style.transition = ''; sh.style.transform = ''; if (dy > 110) api.close(); y0 = null; };
    grip.addEventListener('touchstart', start, { passive: true }); sh.querySelector('.sheet-head')?.addEventListener('touchstart', start, { passive: true });
    window.addEventListener('touchmove', move, { passive: true }); window.addEventListener('touchend', end);
    stack.push(api);
    requestAnimationFrame(() => requestAnimationFrame(() => w.classList.add('in')));
    if (o.mount) o.mount(api);
    return api;
  }
  const topSheet = () => stack[stack.length - 1];
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && stack.length) topSheet().close(); });

  function confirmSheet(title, text, yes, o = {}) {
    const s = sheet({
      title, body: `<p class="muted">${text}</p><div class="btn-row"><button class="btn ghost" data-x="no">${o.no || 'Avbryt'}</button><button class="btn ${o.danger ? 'danger' : 'primary'}" data-x="yes">${o.yes || 'Ja'}</button></div>`,
    });
    s.el.querySelector('[data-x=no]').onclick = s.close;
    s.el.querySelector('[data-x=yes]').onclick = () => { s.close(); yes(); };
  }

  // ---------- trinnvelger ----------
  function stepper(name, val, o = {}) {
    const shown = val == null || val === '' ? '–' : (o.fmt ? o.fmt(val) : Number(val).toLocaleString('nb-NO', { minimumFractionDigits: o.dec || 0, maximumFractionDigits: o.dec || 0 }));
    return `<div class="stepper${o.cls ? ' ' + o.cls : ''}" data-name="${name}" data-val="${val == null ? '' : val}" data-unit="${o.unit || ''}" data-step="${o.step || 1}" data-min="${o.min ?? 0}" data-max="${o.max ?? 9999}" data-dec="${o.dec || 0}" ${o.data || ''}>
      <button class="st-btn" data-st="-1" aria-label="Mindre">${ic('minus')}</button>
      <button class="st-val" data-st="edit">${esc(shown)}${o.unit ? `<small>${o.unit}</small>` : ''}</button>
      <button class="st-btn" data-st="1" aria-label="Mer">${ic('plus')}</button></div>`;
  }

  // ---------- diagrammer ----------
  function lineChart(pts, o = {}) {
    // pts: [{x: dagnummer, y, label}]
    if (pts.length < 2) return `<div class="chart-empty">${o.empty || 'Trenger minst to målinger for å tegne en graf.'}</div>`;
    const W = 340, H = o.h || 150, pl = 34, pr = 10, pt = 12, pb = 22;
    let ys = pts.map(p => p.y).concat(o.target != null ? [o.target] : []).concat((o.avg || []).map(p => p.y));
    let y0 = Math.min(...ys), y1 = Math.max(...ys); const padY = Math.max(0.5, (y1 - y0) * 0.15); y0 -= padY; y1 += padY;
    const x0 = pts[0].x, x1 = pts[pts.length - 1].x || 1;
    const X = x => pl + (x - x0) / Math.max(1, x1 - x0) * (W - pl - pr); const Y = y => pt + (1 - (y - y0) / (y1 - y0)) * (H - pt - pb);
    const ticks = 3; let grid = '';
    for (let i = 0; i <= ticks; i++) { const v = y0 + (y1 - y0) * i / ticks; const yy = Y(v); grid += `<path d="M${pl} ${yy} L${W - pr} ${yy}" class="ch-grid"/><text x="${pl - 6}" y="${yy + 3}" class="ch-lbl" text-anchor="end">${nf(v)}</text>`; }
    const line = pts.map((p, i) => (i ? 'L' : 'M') + X(p.x).toFixed(1) + ' ' + Y(p.y).toFixed(1)).join(' ');
    const area = line + ` L${X(pts[pts.length - 1].x)} ${H - pb} L${X(pts[0].x)} ${H - pb} Z`;
    const avg = o.avg && o.avg.length > 1 ? `<path d="${o.avg.map((p, i) => (i ? 'L' : 'M') + X(p.x).toFixed(1) + ' ' + Y(p.y).toFixed(1)).join(' ')}" class="ch-avg"/>` : '';
    const tgt = o.target != null ? `<path d="M${pl} ${Y(o.target)} L${W - pr} ${Y(o.target)}" class="ch-target"/><text x="${W - pr}" y="${Y(o.target) - 4}" class="ch-lbl" text-anchor="end">Mål ${nf(o.target)}</text>` : '';
    const labels = (o.xLabels || []).map((l, i, a) => `<text x="${X(l.x)}" y="${H - 6}" class="ch-lbl" text-anchor="${a.length > 1 && i === 0 ? 'start' : a.length > 1 && i === a.length - 1 ? 'end' : 'middle'}">${l.t}</text>`).join('');
    const dots = pts.length <= 40 ? pts.map(p => `<circle cx="${X(p.x)}" cy="${Y(p.y)}" r="2.4" class="ch-dot"/>`).join('') : '';
    const last = pts[pts.length - 1];
    return `<svg class="chart ${o.cls || ''}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.label || 'Graf')}">${grid}${tgt}<path d="${area}" class="ch-area"/><path d="${line}" class="ch-line"/>${avg}${dots}<circle cx="${X(last.x)}" cy="${Y(last.y)}" r="4.2" class="ch-last"/>${labels}</svg>`;
  }

  function barChart(bars, o = {}) {
    const W = 340, H = o.h || 130, pb = 20, pt = 14; const n = bars.length; const bw = (W - 8) / n;
    const max = Math.max(o.goal || 0, ...bars.map(b => b.v), 1);
    const Y = v => pt + (1 - v / max) * (H - pt - pb);
    const g = o.goal ? `<path d="M0 ${Y(o.goal)} L${W} ${Y(o.goal)}" class="ch-target"/><text x="${W - 2}" y="${Y(o.goal) - 4}" class="ch-lbl" text-anchor="end">Mål ${o.goal}</text>` : '';
    return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.label || 'Søylediagram')}">${g}${bars.map((b, i) => {
      const x = 4 + i * bw + bw * 0.18, w = bw * 0.64, y = Y(b.v), h = Math.max(0, H - pb - y);
      return `<rect x="${x}" y="${y}" width="${w}" height="${h || 0.001}" rx="${Math.min(4, w / 2)}" class="ch-bar${b.hi ? ' hi' : ''}${b.full ? ' full' : ''}"/>` + (b.v ? `<text x="${x + w / 2}" y="${y - 3}" class="ch-lbl" text-anchor="middle">${b.v}</text>` : '') + `<text x="${x + w / 2}" y="${H - 5}" class="ch-lbl" text-anchor="middle">${b.t}</text>`;
    }).join('')}</svg>`;
  }

  function ring(f, size = 64, stroke = 6, cls = '') {
    const r = (size - stroke) / 2; const c = 2 * Math.PI * r; const off = c * (1 - Math.max(0, Math.min(1, f)));
    return `<svg class="ring ${cls}" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" class="ring-bg" stroke-width="${stroke}"/><circle cx="${size / 2}" cy="${size / 2}" r="${r}" class="ring-fg" stroke-width="${stroke}" stroke-dasharray="${c}" stroke-dashoffset="${off}" transform="rotate(-90 ${size / 2} ${size / 2})"/></svg>`;
  }

  function download(name, text) {
    const b = new Blob([text], { type: 'application/json' }); const a = document.createElement('a');
    a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }

  window.UI = { esc, $, $$, nf, nf1, mmss, calm, haptic, sound, toast, flyHm, sheet, topSheet, confirmSheet, stepper, lineChart, barChart, ring, download, stack };
})();
