/* Driv – avataren din.
   Personen selv, satt sammen av noen få valg: frisyre, hår, hud, treningstøy, sko og det
   man har på hodet. Den gjør øvelsene (figure.js tegner klærne på skjelettet), går opp
   stien i fjellheimen, jubler ved varden og står på toppene. Hodet tegnes i sitt eget
   koordinatsystem (x fram, y opp, hodets radius = 1), så hår og caps følger med når
   figuren ligger på benken eller henger i stanga. Forfra er x mot høyre. */
(function () {
  const HAIR_STYLES = { kort: 'Kort hår', halvlangt: 'Halvlangt hår', langt: 'Langt hår', hestehale: 'Hestehale', knute: 'Hår i knute', kroller: 'Krøller', skallet: 'Uten hår' };
  const HAIR = { lys: ['#D9B56C', 'Lyst'], rod: ['#A85A32', 'Rødlig'], brun: ['#6B4A33', 'Brunt'], mork: ['#2A2320', 'Mørkt'], gra: ['#B3B0A8', 'Grått'] };
  const SKIN = { s1: ['#F6DCC8', 'Lys hudtone'], s2: ['#E9BE9C', 'Lys til middels hudtone'], s3: ['#CD9A72', 'Middels hudtone'], s4: ['#9B6B49', 'Middels til mørk hudtone'], s5: ['#68452F', 'Mørk hudtone'] };
  const CLOTH = {
    glo: ['#D9773A', 'Oransje'], rust: ['#B5503E', 'Rød'], oker: ['#D6A447', 'Gul'], mose: ['#6E9A64', 'Grønn'], fjord: ['#4F86A0', 'Blå'],
    natt: ['#41538A', 'Mørkeblå'], lyng: ['#9A6E8A', 'Lilla'], rosa: ['#D98C9F', 'Rosa'], hvit: ['#ECE7DD', 'Hvit'], gra: ['#8D9296', 'Grå'], grafitt: ['#474E53', 'Grafitt'],
  };
  const SHOES = { hvit: ['#EEEAE2', 'Hvite sko'], grafitt: ['#3A4045', 'Mørke sko'], glo: ['#E28A45', 'Oransje sko'], fjord: ['#5B93AC', 'Blå sko'], rosa: ['#E3A0B0', 'Rosa sko'], mose: ['#7FA273', 'Grønne sko'] };
  const TOP_STYLES = { tskjorte: 'T-skjorte', singlet: 'Singlet', lang: 'Langermet' };
  const BOT_STYLES = { shorts: 'Shorts', tights: 'Lang' };
  const HEADWEAR = { ingen: 'Ingenting', pannebaand: 'Pannebånd', caps: 'Caps', lue: 'Lue', hijab: 'Hijab' };
  const INK = '#2B221C';

  const DEFAULT = { style: 'kort', hair: 'brun', skin: 's2', top: 'fjord', topStyle: 'tskjorte', bot: 'grafitt', botStyle: 'shorts', shoes: 'hvit', hw: 'ingen', hwc: 'glo', glasses: false, beard: false };
  const ok = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k);

  // Leser en lagret avatar. En ukjent del faller tilbake til standard, så én rar verdi ikke tar hele avataren.
  function parse(v) {
    if (!v || typeof v !== 'object') return Object.assign({}, DEFAULT);
    return {
      style: ok(HAIR_STYLES, v.style) ? v.style : DEFAULT.style, hair: ok(HAIR, v.hair) ? v.hair : DEFAULT.hair, skin: ok(SKIN, v.skin) ? v.skin : DEFAULT.skin,
      top: ok(CLOTH, v.top) ? v.top : DEFAULT.top, topStyle: ok(TOP_STYLES, v.topStyle) ? v.topStyle : DEFAULT.topStyle,
      bot: ok(CLOTH, v.bot) ? v.bot : DEFAULT.bot, botStyle: ok(BOT_STYLES, v.botStyle) ? v.botStyle : DEFAULT.botStyle,
      shoes: ok(SHOES, v.shoes) ? v.shoes : DEFAULT.shoes, hw: ok(HEADWEAR, v.hw) ? v.hw : DEFAULT.hw, hwc: ok(CLOTH, v.hwc) ? v.hwc : DEFAULT.hwc,
      glasses: !!v.glasses, beard: !!v.beard,
    };
  }

  const shade = (hex, k = 0.2) => '#' + [1, 3, 5].map(i => Math.round(parseInt(hex.slice(i, i + 2), 16) * (1 - k)).toString(16).padStart(2, '0')).join('');

  let cache = null, cacheVer = -1, cacheSrc;
  const Av = {
    ver: 1, draft: null, HAIR_STYLES, HAIR, SKIN, CLOTH, SHOES, TOP_STYLES, BOT_STYLES, HEADWEAR, DEFAULT, parse,
    saved: () => !!(window.Store && Store.S && Store.S.avatar),
    get() {
      const src = Av.draft || (window.Store && Store.S && Store.S.avatar);
      if (src !== cacheSrc) { cacheSrc = src; Av.ver++; } // ny lagret avatar (f.eks. etter import) tegnes på nytt
      if (cacheVer !== Av.ver || !cache) { cache = parse(src); cacheVer = Av.ver; }
      return cache;
    },
    bump() { Av.ver++; },
    // Fargene til en avatar: nær side og (mørkere) bortre side.
    pal(ch) {
      ch = ch || Av.get();
      const skin = SKIN[ch.skin][0], top = CLOTH[ch.top][0], bot = CLOTH[ch.bot][0], shoe = SHOES[ch.shoes][0];
      return { skin, skinS: shade(skin, .16), top, topS: shade(top), bot, botS: shade(bot), shoe, shoeS: shade(shoe, .18), hair: HAIR[ch.hair][0], hw: CLOTH[ch.hwc][0], hwS: shade(CLOTH[ch.hwc][0], .18), ink: INK };
    },
  };

  // ---------- hodet ----------
  // T(x, y) gjør et punkt i hodets system om til "x y" i tegningen. R er hodets radius i tegningen.
  function builder(T, R) {
    let d = '';
    const b = {
      M: (x, y) => { d += 'M' + T(x, y); return b; },
      L: (x, y) => { d += 'L' + T(x, y); return b; },
      Q: (a, c, x, y) => { d += 'Q' + T(a, c) + ' ' + T(x, y); return b; },
      arc(rad, p1, p2, move) {
        const n = Math.max(2, Math.ceil(Math.abs(p2 - p1) / 12));
        for (let i = 0; i <= n; i++) { const p = (p1 + (p2 - p1) * i / n) * Math.PI / 180; d += (i === 0 && move ? 'M' : 'L') + T(Math.cos(p) * rad, Math.sin(p) * rad); }
        return b;
      },
      circ(x, y, rad) { const [cx, cy] = T(x, y).split(' ').map(Number); const r = rad * R; d += `M${(cx - r).toFixed(2)} ${cy.toFixed(2)}a${r.toFixed(2)} ${r.toFixed(2)} 0 1 0 ${(2 * r).toFixed(2)} 0a${r.toFixed(2)} ${r.toFixed(2)} 0 1 0 ${(-2 * r).toFixed(2)} 0`; return b; },
      Z: () => { d += 'Z'; return b; },
      d: () => d,
    };
    return b;
  }

  // Hår, ansikt og hodeplagg som en liste av {d, fill, stroke, sw, rule}, tegnet over hodesirkelen.
  // front: sett forfra. Ellers fra siden med ansiktet mot høyre.
  function headItems(ch, P, T, R, front) {
    const out = []; const S = () => builder(T, R);
    const fill = (b, f, rule) => out.push({ d: b.d(), fill: f, rule });
    const line = (b, s, sw) => out.push({ d: b.d(), stroke: s, sw: sw * R });
    const hijab = ch.hw === 'hijab';
    const cap = (b, side) => side ? b.arc(1.13, 50, 212, true).L(-0.55, -0.42).Q(-0.3, 0.42, 0.42, 0.62).Z() : b.arc(1.12, 8, 172, true).L(-0.98, 0.22).Q(0, 0.95, 0.98, 0.22).Z();
    // hår
    if (!hijab && ch.style !== 'skallet') {
      const b = S(); const st = ch.style;
      if (!front) {
        if (st === 'kort') cap(b, true);
        else if (st === 'halvlangt') b.arc(1.15, 52, 198, true).L(-1.17, -1.0).Q(-0.95, -1.22, -0.62, -1.08).L(-0.42, -0.15).Q(-0.25, 0.45, 0.45, 0.64).Z();
        else if (st === 'langt') b.arc(1.16, 52, 192, true).L(-1.25, -2.25).Q(-0.95, -2.6, -0.55, -2.3).L(-0.45, -0.5).Q(-0.28, 0.42, 0.45, 0.64).Z();
        else if (st === 'hestehale') { cap(b, true); b.M(-0.9, 0.55).Q(-1.95, 0.75, -1.9, -0.45).Q(-1.85, -1.25, -1.4, -1.55).Q(-1.55, -0.6, -0.95, 0.05).Z(); }
        else if (st === 'knute') { cap(b, true); b.circ(-0.84, 0.88, 0.42); }
        else if (st === 'kroller') { b.arc(1.0, 50, 215, true).L(-0.5, -0.42).Q(-0.3, 0.42, 0.42, 0.62).Z(); [45, 75, 105, 135, 165, 195, 222].forEach(p => b.circ(Math.cos(p * Math.PI / 180) * 0.92, Math.sin(p * Math.PI / 180) * 0.92, 0.4)); }
      } else {
        if (st === 'kort') cap(b, false);
        else if (st === 'halvlangt') b.arc(1.15, -25, 205, true).L(-1.0, -0.55).L(-0.78, 0.28).Q(0, 0.85, 0.78, 0.28).L(1.0, -0.55).Z();
        else if (st === 'langt') b.arc(1.16, -30, 210, true).L(-1.2, -1.95).Q(-0.95, -2.1, -0.72, -1.9).L(-0.75, 0.28).Q(0, 0.85, 0.75, 0.28).L(0.72, -1.9).Q(0.95, -2.1, 1.2, -1.95).Z();
        else if (st === 'hestehale') { cap(b, false); b.M(0.95, 0.5).Q(1.55, 0.45, 1.45, -0.55).Q(1.25, -0.1, 0.92, 0.12).Z(); }
        else if (st === 'knute') { cap(b, false); b.circ(0, 1.22, 0.42); }
        else if (st === 'kroller') { cap(b, false); [12, 38, 64, 90, 116, 142, 168].forEach(p => b.circ(Math.cos(p * Math.PI / 180) * 0.95, Math.sin(p * Math.PI / 180) * 0.95, 0.38)); }
      }
      fill(b, P.hair);
    }
    // skjegg
    if (ch.beard && !hijab) {
      const b = S();
      if (!front) b.M(0.62, -0.08).arc(1.08, -22, -118).L(-0.35, -0.62).Q(0.05, -0.3, 0.62, -0.08).Z();
      else b.M(-0.92, -0.15).Q(-0.95, -1.25, 0, -1.22).Q(0.95, -1.25, 0.92, -0.15).Q(0.6, -0.5, 0.3, -0.45).Q(0, -0.62, -0.3, -0.45).Q(-0.6, -0.5, -0.92, -0.15).Z();
      fill(b, P.hair);
    }
    // øyne
    fill(front ? S().circ(-0.36, 0.08, 0.12).circ(0.36, 0.08, 0.12) : S().circ(0.56, 0.14, 0.13), P.ink);
    if (ch.glasses) line(front ? S().circ(-0.38, 0.08, 0.27).circ(0.38, 0.08, 0.27).M(-0.11, 0.1).L(0.11, 0.1) : S().circ(0.6, 0.14, 0.27).M(0.34, 0.2).L(-0.15, 0.22), P.ink, 0.11);
    // hodeplagg
    const hw = ch.hw;
    if (hw === 'pannebaand') fill(front ? S().M(-1.04, 0.3).L(-1.0, 0.62).Q(0, 0.75, 1.0, 0.62).L(1.04, 0.3).Q(0, 0.42, -1.04, 0.3).Z() : S().M(1.04, 0.26).L(0.95, 0.6).Q(0, 0.72, -1.02, 0.62).L(-1.06, 0.28).Q(0, 0.38, 1.04, 0.26).Z(), P.hw);
    else if (hw === 'caps') {
      if (front) { fill(S().arc(1.1, 0, 180, true).Q(0, 0.3, 1.1, 0).Z(), P.hw); fill(S().M(-1.05, 0.12).Q(0, -0.28, 1.05, 0.12).Q(0, 0.02, -1.05, 0.12).Z(), P.hwS); }
      else { fill(S().arc(1.1, 12, 188, true).Q(0, 0.2, 1.07, 0.23).Z(), P.hw); fill(S().M(0.72, 0.42).L(1.95, 0.3).L(1.92, 0.14).L(0.72, 0.2).Z(), P.hwS); }
    } else if (hw === 'lue') {
      if (front) { fill(S().arc(1.16, -4, 184, true).Q(0, 0.1, 1.16, -0.08).Z(), P.hw); fill(S().M(-1.16, 0).L(-1.12, 0.42).Q(0, 0.6, 1.12, 0.42).L(1.16, 0).Q(0, 0.18, -1.16, 0).Z(), P.hwS); fill(S().circ(0, 1.3, 0.32), P.hw); }
      else { fill(S().arc(1.16, 8, 194, true).Q(0, 0.15, 1.15, 0.16).Z(), P.hw); fill(S().M(1.15, 0.16).L(1.12, 0.5).Q(0, 0.55, -1.13, 0.42).L(-1.15, 0.06).Q(0, 0.15, 1.15, 0.16).Z(), P.hwS); fill(S().circ(-0.2, 1.32, 0.32), P.hw); }
    } else if (hijab) {
      if (front) { const b = S().arc(1.22, 180, 0, true).L(1.22, -0.9).Q(1.3, -1.9, 0.9, -2.1).L(-0.9, -2.1).Q(-1.3, -1.9, -1.22, -0.9).Z(); b.arc(0.8, 0, 360, true).Z(); fill(b, P.hw, 'evenodd'); }
      else fill(S().M(0.6, 0.9).arc(1.22, 70, 262).L(-0.7, -2.05).Q(0.1, -2.2, 0.5, -1.85).Q(0.85, -1.3, 0.6, -0.85).Q(0.22, 0, 0.6, 0.9).Z(), P.hw);
    }
    return out;
  }
  Av.headItems = headItems;
  Av.frame = (c, r, ang, front) => {
    // ang: hodets retning i figurens vinkler (180 = opp). Forfra: alltid opp.
    const R = Math.PI / 180;
    const u = front ? [0, -1] : [Math.sin(ang * R), Math.cos(ang * R)];
    const f = front ? [1, 0] : [Math.sin((ang - 90) * R), Math.cos((ang - 90) * R)];
    return (x, y) => (c[0] + (f[0] * x + u[0] * y) * r).toFixed(2) + ' ' + (c[1] + (f[1] * x + u[1] * y) * r).toFixed(2);
  };

  // ---------- liten figur forfra (fjellet, feiringer, knappen, velgeren) ----------
  // Tegnet i et 48 x 72-rutenett med føttene ved (24, 70).
  function body(ch, pose) {
    const P = Av.pal(ch); const cheer = pose === 'cheer';
    const ln = (d, c, w) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
    const armL = cheer ? 'M15.8 28.5 L10.6 20 L9.8 10.5' : 'M15.8 28.5 L13.8 37.5 L13.4 46';
    const armR = cheer ? 'M32.2 28.5 L37.4 20 L38.2 10.5' : 'M32.2 28.5 L34.2 37.5 L34.6 46';
    const slL = ch.topStyle === 'lang' ? (cheer ? 'M15.8 28.5 L10.6 20 L10 13' : 'M15.8 28.5 L13.8 37.5 L13.5 43.5') : ch.topStyle === 'tskjorte' ? (cheer ? 'M15.8 28.5 L13.4 24.6' : 'M15.8 28.5 L14.8 33.4') : '';
    const slR = slL ? slL.replace(/(\d+(\.\d+)?) (\d+(\.\d+)?)/g, (m, x, _, y) => (48 - x).toFixed(1) + ' ' + y) : '';
    const tights = ch.botStyle === 'tights';
    const legs = 'M20.4 46 L19.8 57 L19.4 67.6 M27.6 46 L28.2 57 L28.6 67.6';
    const pants = tights ? 'M20.4 46 L19.8 57 L19.5 65.6 M27.6 46 L28.2 57 L28.5 65.6' : 'M20.4 46 L20 54.5 M27.6 46 L28 54.5';
    const T = Av.frame([24, 14.6], 8.2, 180, true);
    const head = headItems(ch, P, T, 8.2, true).map(it => `<path d="${it.d}" ${it.fill ? `fill="${it.fill}"` : 'fill="none"'} ${it.stroke ? `stroke="${it.stroke}" stroke-width="${it.sw.toFixed(2)}" stroke-linecap="round"` : ''} ${it.rule ? `fill-rule="${it.rule}"` : ''}/>`).join('');
    return `${ln(legs, P.skin, 5.2)}${ln(pants, P.bot, 6)}
      <ellipse cx="18.8" cy="69" rx="3.8" ry="2.1" fill="${P.shoe}"/><ellipse cx="29.2" cy="69" rx="3.8" ry="2.1" fill="${P.shoe}"/>
      <path d="M15.6 44 L32.4 44 L32.7 51 L15.3 51 Z" fill="${P.bot}"/>
      ${ln(armL + ' ' + armR, P.skin, 4.4)}${slL ? ln(slL + ' ' + slR, P.top, 5.4) : ''}
      <path d="M16.6 26.6 Q24 24.8 31.4 26.6 L32.6 46 L15.4 46 Z" fill="${P.top}"/>
      ${ch.topStyle === 'singlet' ? `<path d="M16.6 26.6 L18.6 26.2 M31.4 26.6 L29.4 26.2" stroke="${P.skin}" stroke-width="2.2" stroke-linecap="round"/>` : ''}
      ${ln('M24 21.5 L24 26', P.skin, 4.4)}
      <circle cx="24" cy="14.6" r="8.2" fill="${P.skin}"/>${head}`;
  }
  // Hel figur som svg-element (bredde/høyde i px), eller som <g> plassert med føttene i (x, y) og høyde h.
  Av.svg = (ch, pose, cls) => `<svg class="av-svg ${cls || ''}" viewBox="2 -4 44 76" aria-hidden="true">${body(ch || Av.get(), pose)}</svg>`;
  Av.place = (x, y, h, pose, ch) => { const s = h / 72; return `<g class="me" transform="translate(${(x - 24 * s).toFixed(1)} ${(y - 70 * s).toFixed(1)}) scale(${s.toFixed(3)})">${body(ch || Av.get(), pose)}</g>`; };
  Av.portrait = (ch, cls) => `<svg class="av-portrait ${cls || ''}" viewBox="6 -2 36 36" aria-hidden="true">${body(ch || Av.get(), 'stand')}</svg>`;

  // ---------- å lage avataren ----------
  function sw(k, map, cur, label, quiet) {
    return `<div class="field">${quiet ? '' : `<div class="lbl">${label}</div>`}<div class="av-sws" role="radiogroup" aria-label="${label}">${Object.keys(map).map(v => `<button class="av-sw ${cur === v ? 'on' : ''}" role="radio" aria-checked="${cur === v}" aria-label="${map[v][1]}" title="${map[v][1]}" data-k="${k}" data-v="${v}" style="background:${map[v][0]}">${cur === v ? ic('check') : ''}</button>`).join('')}</div></div>`;
  }
  function seg(k, map, cur, label) {
    return `<div class="seg" role="radiogroup" aria-label="${label}">${Object.keys(map).map(v => `<button class="${cur === v ? 'on' : ''}" data-k="${k}" data-v="${v}">${map[v]}</button>`).join('')}</div>`;
  }
  function faces(k, map, d, label, part) {
    return `<div class="field"><div class="lbl">${label}</div><div class="av-faces" role="radiogroup" aria-label="${label}">${Object.keys(map).map(v => `<button class="av-face ${d[k] === v ? 'on' : ''}" role="radio" aria-checked="${d[k] === v}" aria-label="${map[v]}" title="${map[v]}" data-k="${k}" data-v="${v}">${Av.portrait(Object.assign({}, d, part(v)))}</button>`).join('')}</div></div>`;
  }

  Av.edit = (o = {}) => {
    const first = o.first || !Av.saved();
    const d = Av.draft = parse(Av.get()); Av.bump();
    let t0 = performance.now(); let saved = false;
    const draw = () => {
      const hijab = d.hw === 'hijab';
      return `<p class="muted">${first ? 'Avataren er deg i appen. Den gjør øvelsene, går opp fjellet ditt og jubler når du er ferdig. Velg det som ligner, eller det du har lyst på.' : 'Endre det du vil. Avataren gjør øvelsene og følger deg rundt i appen.'}</p>
        <div class="av-stage"><div class="av-front">${Av.svg(d, 'stand')}</div><div class="av-side"><div class="fig-box" id="avSide"></div></div></div>
        ${faces('style', HAIR_STYLES, d, 'Frisyre', v => ({ style: v, hw: 'ingen', beard: false, glasses: false }))}
        ${hijab || d.style === 'skallet' ? '' : sw('hair', HAIR, d.hair, 'Hårfarge')}
        ${sw('skin', SKIN, d.skin, 'Hud')}
        <div class="field"><div class="lbl">Overdel</div>${seg('topStyle', TOP_STYLES, d.topStyle, 'Overdel')}</div>${sw('top', CLOTH, d.top, 'Farge på overdelen', true)}
        <div class="field"><div class="lbl">Underdel</div>${seg('botStyle', BOT_STYLES, d.botStyle, 'Underdel')}</div>${sw('bot', CLOTH, d.bot, 'Farge på underdelen', true)}
        ${sw('shoes', SHOES, d.shoes, 'Sko')}
        ${faces('hw', HEADWEAR, d, 'På hodet', v => ({ hw: v }))}
        ${d.hw !== 'ingen' ? sw('hwc', CLOTH, d.hwc, 'Farge på ' + HEADWEAR[d.hw].toLowerCase()) : ''}
        <div class="field"><div class="lbl">Ellers</div><div class="chips"><button class="chip ${d.glasses ? 'on' : ''}" data-t="glasses" aria-pressed="${d.glasses}">Briller</button>${hijab ? '' : `<button class="chip ${d.beard ? 'on' : ''}" data-t="beard" aria-pressed="${d.beard}">Skjegg</button>`}</div></div>
        <button class="btn primary block mt2" data-x="save">${first ? 'Dette er meg' : 'Bruk denne'}</button>`;
    };
    const mountSide = () => { const h = sh.el.querySelector('#avSide'); if (h) Fig.mount(h, DATA.WALK, { label: 'Avataren din går', offset: performance.now() - t0 }); };
    const sh = UI.sheet({
      title: first ? 'Lag avataren din' : 'Avataren din', cls: 'av-sheet', body: draw(),
      onClose: () => { Av.draft = null; Av.bump(); if (!saved && o.onCancel) o.onCancel(); App.render(); if (o.onDone) o.onDone(saved); },
    });
    if (o.z) sh.wrap.style.zIndex = o.z;
    mountSide();
    sh.el.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b || !sh.el.contains(b) || b.classList.contains('sheet-x')) return;
      if (b.dataset.x === 'save') {
        saved = true; Store.S.avatar = Object.assign({}, d); Store.save(); UI.haptic(10);
        UI.toast(first ? 'Avataren din er klar. Den blir med deg overalt.' : 'Avataren er oppdatert.', { icon: 'check' });
        sh.close(); return;
      }
      if (b.dataset.k) d[b.dataset.k] = b.dataset.v;
      else if (b.dataset.t) d[b.dataset.t] = !d[b.dataset.t];
      else return;
      if (d.hw === 'hijab') d.beard = false;
      Av.bump(); UI.haptic(5);
      sh.set(draw()); mountSide();
    });
  };

  window.Avatar = Av;
})();
