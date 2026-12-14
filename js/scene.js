/* Driv – Fjellheimen: et lagdelt SVG-landskap som vokser med det du gjør.
   Stjerner = gode valg denne måneden. Varden = økter denne uka. Toppen = høydemeter.
   Alt du låser opp på toppene, bygges inn i landskapet. */
(function () {
  const STONE = ['#A9ABA3', '#8E928C', '#BFC1B8', '#9A9D95', '#B4B6AD', '#878B85'];

  function vardeStones(n, base, x, scale = 1) {
    const out = [];
    for (let i = 0; i < n; i++) {
      out.push({ rx: Math.max(6.5, 15.5 - i * 1.7) * scale, ry: (5.4 - i * 0.22) * scale, cy: base - (5 + i * 9) * scale, dx: (((i * 37) % 7) - 3) * 0.75 * scale + x });
    }
    return out;
  }

  function stoneSvg(s, i, cls) {
    const c = STONE[i % STONE.length];
    return `<g class="${cls || ''}"><ellipse cx="${s.dx}" cy="${s.cy}" rx="${s.rx}" ry="${s.ry}" fill="${c}" stroke="#2B3639" stroke-opacity=".35" stroke-width=".8"/>` +
      `<ellipse cx="${s.dx - s.rx * 0.22}" cy="${s.cy - s.ry * 0.38}" rx="${s.rx * 0.55}" ry="${s.ry * 0.28}" fill="#fff" opacity=".22"/></g>`;
  }

  function smallVarde(x, y, s) {
    const st = vardeStones(4, y, x, s);
    return st.map((p, i) => stoneSvg(p, i + 2)).join('');
  }

  // Punkter langs stien opp toppen (hytta til toppen), brukt for turgåeren.
  const TRAIL = [[150, 168], [178, 160], [166, 148], [194, 138], [182, 124], [206, 112], [196, 98], [214, 86], [207, 72], [214, 60]];
  function along(pts, f) {
    const seg = []; let tot = 0;
    for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(l); tot += l; }
    let d = Math.max(0, Math.min(1, f)) * tot;
    for (let i = 0; i < seg.length; i++) { if (d <= seg[i]) { const t = d / seg[i]; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t]; } d -= seg[i]; }
    return pts[pts.length - 1];
  }

  // Tilfeldige, men faste stjerneplasser
  function starSpots(n, seed) {
    const r = E.rng(seed); const out = [];
    for (let i = 0; i < n; i++) out.push([150 + r() * 245, 8 + r() * 62, 0.6 + r() * 0.9, r() * 4]);
    return out;
  }

  const U = {
    baal: () => `<g class="u-baal" transform="translate(96 231)"><circle r="22" fill="url(#glo)" class="flicker-glow"/>
      <path d="M-8 3 L8 -1 M-8 -1 L8 3" stroke="#5A3B26" stroke-width="2.6" stroke-linecap="round"/>
      <path class="flame" d="M0 -14 C5 -8 6 -3 3 1 C1 3 -1 3 -3 1 C-6 -3 -4 -8 0 -14 Z" fill="#F2B45A"/>
      <path class="flame f2" d="M0 -8 C3 -5 3 -2 1.5 0.5 C0.5 1.5 -0.5 1.5 -1.5 0.5 C-3 -2 -2 -5 0 -8 Z" fill="#FBE3A6"/></g>`,
    telt: () => `<g transform="translate(52 228)"><path d="M-17 4 L0 -20 L17 4 Z" fill="#C9744A"/><path d="M0 -20 L17 4 L9 4 Z" fill="#9E5636"/>
      <path d="M-3 4 L0 -7 L3 4 Z" fill="#2B1C16"/><path d="M0 -20 L0 -24" stroke="#6B4A36" stroke-width="1.2"/></g>`,
    bjork: () => [[20, 222, 1], [34, 226, 0.8], [376, 220, 0.95]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 6 L0 -26" stroke="#E9E4D8" stroke-width="2.4"/>
      <path d="M0 -2 L0 0 M0 -12 L0 -10 M0 -20 L0 -18" stroke="#3A3A35" stroke-width="2.4"/>
      <ellipse cx="0" cy="-30" rx="9" ry="13" fill="#5E7A4F"/><ellipse cx="-3" cy="-34" rx="5" ry="7" fill="#7C9A62" opacity=".8"/></g>`).join(''),
    kano: () => `<g transform="translate(150 198)" class="bob"><path d="M-16 0 Q0 7 16 0 Q0 2 -16 0 Z" fill="#B5562F"/><path d="M-13 0.5 L13 0.5" stroke="#E8B27E" stroke-width=".8"/>
      <path d="M-4 -1 L6 3" stroke="#7A5A3A" stroke-width="1.2" stroke-linecap="round"/></g>`,
    brygge: () => `<g><path d="M276 205 L322 202" stroke="#7C5B3D" stroke-width="4" stroke-linecap="round"/>
      <path d="M282 205 L282 213 M298 204 L298 212 M314 203 L314 211" stroke="#5B412C" stroke-width="2"/></g>`,
    hytte: (lys) => `<g transform="translate(334 216)">
      <path d="M-22 -2 L0 -22 L22 -2 Z" fill="#5A3A2C"/><path d="M-24 -1 L0 -24 L24 -1" fill="none" stroke="#3E271E" stroke-width="2.4" stroke-linejoin="round"/>
      <rect x="-18" y="-3" width="36" height="20" fill="#8C4A33"/><path d="M-18 2 L18 2 M-18 7 L18 7 M-18 12 L18 12" stroke="#6D3826" stroke-width=".8"/>
      <rect x="-14" y="3" width="8" height="14" fill="#3B241B"/>
      <rect x="2" y="1" width="10" height="8" fill="${lys ? '#F7CF7A' : '#2E2420'}" stroke="#E6D7BC" stroke-width="1.2"/>
      ${lys ? '<circle cx="7" cy="5" r="16" fill="url(#glo)" opacity=".55"/>' : ''}
      <rect x="10" y="-20" width="5" height="10" fill="#4A3027"/>
      ${lys ? '<g class="smoke"><circle cx="12.5" cy="-24" r="2.6"/><circle cx="14" cy="-30" r="3.4"/><circle cx="12" cy="-37" r="4"/></g>' : ''}</g>`,
    rein: () => [[116, 176, 1], [128, 178, 0.85], [139, 175, 0.9]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})" fill="#3B3F44">
      <ellipse cx="0" cy="0" rx="5" ry="2.6"/><path d="M4 -1 L6.5 -5 L8 -4.5 L6 -0.5 Z"/><path d="M-3.5 1.5 L-3.8 5.5 M-1 2 L-1 5.5 M2 2 L2.2 5.5 M3.8 1.5 L4 5.5" stroke="#3B3F44" stroke-width=".9"/>
      <path d="M6.5 -5 L5 -9 M6.5 -5 L8.5 -8.5 M5.6 -7.4 L4 -8" stroke="#3B3F44" stroke-width=".6" fill="none"/></g>`).join(''),
    badstue: () => `<g transform="translate(372 212)"><path d="M-11 -1 L0 -11 L11 -1 Z" fill="#4D3A2E"/><rect x="-9" y="-1" width="18" height="11" fill="#7A5038"/>
      <rect x="-3" y="2" width="6" height="8" fill="#2E1F18"/><rect x="5" y="-13" width="3" height="6" fill="#3E2C22"/></g>`,
    flagg: () => `<g transform="translate(306 216)"><path d="M0 0 L0 -34" stroke="#E8E2D6" stroke-width="1.4"/><circle cx="0" cy="-35" r="1.4" fill="#E9C46A"/>
      <path class="wave" d="M0 -33 L16 -30 L0 -26 Z" fill="#C8102E"/><path class="wave" d="M0 -31 L11 -29.6 L0 -28 Z" fill="#fff" opacity=".9"/></g>`,
    orn: () => `<g class="orn"><path d="M0 0 Q5 -4 10 0 Q15 -4 20 0" fill="none" stroke="#1D2730" stroke-width="1.6" stroke-linecap="round"/></g>`,
    lykter: () => [[300, 224], [290, 232], [312, 236], [270, 238]].map(([x, y]) => `<g><circle cx="${x}" cy="${y}" r="7" fill="url(#glo)" opacity=".6"/><path d="M${x} ${y + 6} L${x} ${y}" stroke="#2B2B2B" stroke-width="1"/><rect x="${x - 1.6}" y="${y - 3}" width="3.2" height="4" rx="1" fill="#FBD58C"/></g>`).join(''),
    mane: () => `<g><circle cx="352" cy="38" r="22" fill="url(#maneglo)"/><circle cx="352" cy="38" r="10" fill="#F6EFD9"/><circle cx="348" cy="35" r="2" fill="#E3D9BD"/><circle cx="355" cy="41" r="1.4" fill="#E3D9BD"/></g>`,
    benk: () => `<g transform="translate(262 232)"><path d="M-10 0 L10 0" stroke="#7C5B3D" stroke-width="2.6" stroke-linecap="round"/><path d="M-10 -5 L10 -5" stroke="#7C5B3D" stroke-width="2" stroke-linecap="round"/><path d="M-8 0 L-8 5 M8 0 L8 5 M-8 -5 L-8 0 M8 -5 L8 0" stroke="#5B412C" stroke-width="1.4"/></g>`,
    stjerneskudd: () => `<path class="skudd" d="M300 20 L340 6" stroke="url(#skudd)" stroke-width="1.6" stroke-linecap="round"/>`,
    moskus: () => `<g transform="translate(180 226)" fill="#3A2F2A"><path d="M-9 0 Q-9 -9 0 -9 Q8 -9 10 -3 L12 1 Q10 3 8 2 L8 5 L5 5 L5 2 L-4 2 L-4 5 L-7 5 L-7 2 Q-9 2 -9 0 Z"/><path d="M8 -5 Q12 -7 11 -2" stroke="#D9D0BF" stroke-width="1" fill="none"/></g>`,
    storvarde: () => smallVarde(28, 240, 1.25),
  };

  function nordlys() {
    return `<g class="nordlys" opacity=".75"><path d="M0 70 C60 20 120 80 180 40 S300 10 400 50 L400 90 C300 50 220 100 160 80 S60 60 0 100 Z" fill="url(#nl1)"/>
      <path d="M40 40 C100 0 180 50 240 20 S340 0 400 20 L400 40 C320 30 250 60 200 50 S90 30 40 60 Z" fill="url(#nl2)"/></g>`;
  }

  // o: { stones, goal, fullWeeks, stars, cons, progress, unlocked:Set, fresh (nylig låst opp), drop, peakName }
  function render(o) {
    const u = o.unlocked || new Set();
    const has = k => u.has(k);
    const sno = has('sno');
    const freshCls = k => (o.fresh === k ? ' fresh' : '');
    const consBox = [26, 12, 120, 62];
    const cons = o.cons; const lit = Math.min(o.stars, cons ? cons.s.length : 0);
    const consPts = cons ? cons.s.map(([x, y]) => [consBox[0] + x * consBox[2], consBox[1] + y * consBox[3]]) : [];
    const extra = Math.max(0, o.stars - lit);
    const spots = starSpots(Math.min(extra, 80), 7);
    const dim = starSpots(26, 99).map(([x, y]) => `<circle cx="${x - 140 + (x % 3)}" cy="${y}" r=".55" fill="#fff" opacity=".35"/>`).join('');
    const hiker = along(TRAIL, o.progress || 0);
    const vs = vardeStones(Math.max(o.goal, o.stones), 238, 226, 1.22);
    const stonesSvg = vs.map((s, i) => {
      if (i < o.stones) return stoneSvg(s, i, (o.drop && i === o.stones - 1) ? 'drop' : '');
      if (i < o.goal) return `<ellipse cx="${s.dx}" cy="${s.cy}" rx="${s.rx}" ry="${s.ry}" fill="none" stroke="#E8E1D2" stroke-opacity=".38" stroke-width=".9" stroke-dasharray="2.4 2.6"/>`;
      return '';
    }).join('');
    const full = o.stones >= o.goal;
    const top = vs[Math.max(0, Math.min(o.stones, o.goal) - 1)];
    const ridge = [];
    for (let i = 0; i < Math.min(o.fullWeeks, 10); i++) ridge.push(smallVarde(74 + i * 11.5 + (i % 2) * 2, 183 - Math.sin(i * 0.8) * 1.6 - (i > 5 ? (i - 5) * 0.8 : 0), 0.38));

    return `<svg class="scene" viewBox="${o.vb || '0 0 400 250'}" preserveAspectRatio="${o.par || 'xMidYMid slice'}" role="img" aria-label="Fjellheimen din">
<defs>
  <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#162438"/><stop offset=".42" stop-color="#2C405F"/><stop offset=".72" stop-color="#7D7189"/><stop offset=".9" stop-color="#D79A79"/><stop offset="1" stop-color="#EDBE8E"/></linearGradient>
  <radialGradient id="sol" cx=".55" cy="1" r=".6"><stop offset="0" stop-color="#FBD9A5" stop-opacity=".9"/><stop offset=".5" stop-color="#F0A774" stop-opacity=".25"/><stop offset="1" stop-color="#F0A774" stop-opacity="0"/></radialGradient>
  <radialGradient id="glo"><stop offset="0" stop-color="#F7C979" stop-opacity=".9"/><stop offset=".5" stop-color="#E8944F" stop-opacity=".3"/><stop offset="1" stop-color="#E8944F" stop-opacity="0"/></radialGradient>
  <radialGradient id="maneglo"><stop offset="0" stop-color="#FFF6DC" stop-opacity=".5"/><stop offset="1" stop-color="#FFF6DC" stop-opacity="0"/></radialGradient>
  <radialGradient id="stjerne"><stop offset="0" stop-color="#FFF4D2"/><stop offset=".35" stop-color="#F5CF7E" stop-opacity=".7"/><stop offset="1" stop-color="#F5CF7E" stop-opacity="0"/></radialGradient>
  <linearGradient id="vann" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C48E84"/><stop offset=".35" stop-color="#5D6C86"/><stop offset="1" stop-color="#2A3A50"/></linearGradient>
  <linearGradient id="skudd" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff"/></linearGradient>
  <linearGradient id="nl1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7BF0B4" stop-opacity="0"/><stop offset=".55" stop-color="#57E0A0" stop-opacity=".45"/><stop offset="1" stop-color="#2FB4A0" stop-opacity="0"/></linearGradient>
  <linearGradient id="nl2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B98BEA" stop-opacity="0"/><stop offset=".6" stop-color="#86E3C3" stop-opacity=".35"/><stop offset="1" stop-color="#86E3C3" stop-opacity="0"/></linearGradient>
  <linearGradient id="fjell" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4A5874"/><stop offset="1" stop-color="#34415A"/></linearGradient>
  <linearGradient id="topp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#55617E"/><stop offset="1" stop-color="#2E3A50"/></linearGradient>
</defs>
<rect width="400" height="250" fill="url(#sky)"/>
<rect width="400" height="250" fill="url(#sol)"/>
${has('nordlys') ? nordlys() : ''}
${dim}
${has('mane') ? `<g class="${freshCls('mane')}">${U.mane()}</g>` : ''}
${has('stjerneskudd') ? U.stjerneskudd() : ''}
<g class="stars">
  ${cons ? cons.l.map(([a, b]) => (a < lit && b < lit) ? `<path d="M${consPts[a][0]} ${consPts[a][1]} L${consPts[b][0]} ${consPts[b][1]}" stroke="#F5D58F" stroke-opacity="${lit >= cons.s.length ? '.6' : '.35'}" stroke-width=".7"/>` : '').join('') : ''}
  ${consPts.map((p, i) => i < lit ? `<g class="star${i === lit - 1 && o.newStar ? ' new' : ''}" style="animation-delay:${(i * 0.37) % 3}s"><circle cx="${p[0]}" cy="${p[1]}" r="5" fill="url(#stjerne)"/><circle cx="${p[0]}" cy="${p[1]}" r="1.4" fill="#FFF7DF"/></g>` : `<circle cx="${p[0]}" cy="${p[1]}" r="1" fill="#fff" opacity=".18"/>`).join('')}
  ${spots.map((p, i) => `<g class="star${o.newStar && i === spots.length - 1 && lit >= consPts.length ? ' new' : ''}" style="animation-delay:${p[3]}s"><circle cx="${p[0]}" cy="${p[1]}" r="${3.2 * p[2]}" fill="url(#stjerne)"/><circle cx="${p[0]}" cy="${p[1]}" r="${0.9 * p[2]}" fill="#FFF7DF"/></g>`).join('')}
</g>
${has('orn') ? `<g class="${freshCls('orn')}">${U.orn()}</g>` : ''}
<path d="M0 150 L30 128 L58 140 L92 110 L120 126 L150 104 L176 122 L210 98 L240 118 L270 96 L300 120 L330 100 L362 122 L400 108 L400 180 L0 180 Z" fill="#6E7491" opacity=".55"/>
${sno ? '<path d="M92 110 L84 116 L96 116 Z M150 104 L143 110 L156 110 Z M270 96 L262 103 L277 103 Z M330 100 L323 106 L337 106 Z" fill="#EEF0F4" opacity=".75"/>' : ''}
<path d="M0 162 L40 140 L70 152 L104 132 L128 146 L150 140 L214 52 L262 120 L282 112 L320 136 L352 124 L400 142 L400 190 L0 190 Z" fill="url(#fjell)"/>
<path d="M214 52 L150 140 L180 140 L196 120 L208 128 Z" fill="#2B3549" opacity=".45"/>
<path d="M214 52 L222 66 L216 64 L211 70 L206 63 Z" fill="#E9EDF2" opacity="${sno ? '.95' : '.7'}"/>
<path d="M${TRAIL.map(p => p.join(' ')).join(' L')}" fill="none" stroke="#F0E6D2" stroke-opacity=".35" stroke-width=".9" stroke-dasharray="2 2.4"/>
<path d="M214 52 L214 42" stroke="#F3EEE4" stroke-width=".9"/><path d="M214 42 L222 45 L214 48 Z" fill="${o.progress >= 1 ? '#E9B85E' : '#E8E1D2'}" opacity=".95"/>
${window.Avatar ? (o.cheer ? '' : `<g class="hiker-me">${Avatar.place(hiker[0], hiker[1] + 1, 24, 'stand')}</g>`) : `<g class="hiker" transform="translate(${hiker[0].toFixed(1)} ${hiker[1].toFixed(1)})"><circle r="6" fill="url(#glo)"/><circle r="1.9" fill="#FFE6B0"/></g>`}
<path d="M0 186 C40 178 80 184 120 180 C170 176 210 186 260 182 C310 178 360 186 400 180 L400 200 L0 200 Z" fill="#26364A"/>
${has('rein') ? `<g class="${freshCls('rein')}">${U.rein()}</g>` : ''}
<g class="ridge">${ridge.join('')}</g>
<rect x="0" y="193" width="400" height="16" fill="url(#vann)"/>
<path d="M30 198 L70 198 M110 203 L170 203 M220 199 L250 199 M300 205 L360 205" stroke="#F2C9A6" stroke-opacity=".35" stroke-width=".7" class="shimmer"/>
${has('kano') ? `<g class="${freshCls('kano')}">${U.kano()}</g>` : ''}
${has('brygge') ? `<g class="${freshCls('brygge')}">${U.brygge()}</g>` : ''}
<path d="M0 209 C60 204 120 212 180 208 C240 204 300 212 400 206 L400 250 L0 250 Z" fill="#1E2D33"/>
<path d="M0 222 C80 216 160 228 240 222 C300 218 360 226 400 222 L400 250 L0 250 Z" fill="#182429"/>
${has('storvarde') ? `<g class="${freshCls('storvarde')}">${U.storvarde()}</g>` : ''}
${has('bjork') ? `<g class="${freshCls('bjork')}">${U.bjork()}</g>` : ''}
${has('telt') ? `<g class="${freshCls('telt')}">${U.telt()}</g>` : ''}
${has('baal') ? `<g class="${freshCls('baal')}">${U.baal()}</g>` : ''}
${has('moskus') ? `<g class="${freshCls('moskus')}">${U.moskus()}</g>` : ''}
${has('flagg') ? `<g class="${freshCls('flagg')}">${U.flagg()}</g>` : ''}
${has('hytte') ? `<g class="${freshCls('hytte')}${freshCls('lys')}">${U.hytte(has('lys'))}</g>` : ''}
${has('badstue') ? `<g class="${freshCls('badstue')}">${U.badstue()}</g>` : ''}
${has('lykter') ? `<g class="${freshCls('lykter')}">${U.lykter()}</g>` : ''}
${has('benk') ? `<g class="${freshCls('benk')}">${U.benk()}</g>` : ''}
<g class="varde${full ? ' full' : ''}">
  <ellipse cx="226" cy="238" rx="24" ry="3.6" fill="#000" opacity=".25"/>
  ${full && top ? `<circle cx="${top.dx}" cy="${top.cy - 6}" r="26" fill="url(#glo)" class="vardeglo"/>` : ''}
  ${stonesSvg}
  ${o.drop ? `<g class="sparks" transform="translate(${(vs[o.stones - 1] || vs[0]).dx} ${(vs[o.stones - 1] || vs[0]).cy})">${[0, 1, 2, 3, 4, 5, 6].map(i => `<circle r="${1 + (i % 3) * 0.4}" cx="${(i - 3) * 4}" cy="0" fill="#F5CF7E" style="--dy:-${30 + (i * 7) % 26}px;animation-delay:${0.55 + i * 0.07}s"/>`).join('')}</g>` : ''}
</g>
${o.cheer && window.Avatar ? `<g class="cheer-me">${Avatar.place(186, 241, 46, 'cheer')}</g>` : ''}
</svg>`;
  }

  window.Scene = { render, vardeStones, stoneSvg, smallVarde, U };
})();
