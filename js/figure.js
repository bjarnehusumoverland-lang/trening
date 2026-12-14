/* Driv – animerte øvelsesfigurer.
   En figur er et lite skjelett (sett fra siden, ansiktet mot høyre) som tegnes med tykke,
   avrundede streker. Hver øvelse beskriver 2–4 stillinger; figuren glir mellom dem.
   Vinkler: 0 = rett ned, 90 = fram (høyre), 180 = rett opp, -90 = bakover (venstre). */
(function () {
  const L = { torso: 28, neck: 4.5, head: 5.8, ua: 15, fa: 14, th: 20, sh: 20, foot: 6.5 };
  const R = Math.PI / 180;
  const dir = a => [Math.sin(a * R), Math.cos(a * R)];
  const add = (p, v, s = 1) => [p[0] + v[0] * s, p[1] + v[1] * s];
  const angOf = v => Math.atan2(v[0], v[1]) / R;
  const NS = 'http://www.w3.org/2000/svg';

  function ik(root, target, l1, l2, bend) {
    const dx = target[0] - root[0], dy = target[1] - root[1];
    let d = Math.hypot(dx, dy) || 0.001;
    const u = [dx / d, dy / d];
    if (d >= l1 + l2 - 0.01) {
      return [add(root, u, l1), add(root, u, l1 + l2)];
    }
    d = Math.max(d, Math.abs(l1 - l2) + 0.05);
    const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
    const h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
    const perp = [u[1], -u[0]];
    const mid = [root[0] + u[0] * a + perp[0] * h * bend, root[1] + u[1] * a + perp[1] * h * bend];
    return [mid, add(root, u, d)];
  }

  function limb(root, spec, l1, l2) {
    if (!spec) return [root, root];
    const tgt = spec.p;
    if (tgt) return ik(root, tgt, l1, l2, spec.b == null ? 1 : spec.b);
    const m = add(root, dir(spec.u), l1);
    return [m, add(m, dir(spec.l), l2)];
  }

  function shift(spec, dx, dy = 0) {
    if (!spec) return spec;
    if (spec.p) return Object.assign({}, spec, { p: [spec.p[0] + dx, spec.p[1] + dy] });
    return spec;
  }

  // Løser en stilling til punkter.
  function solve(p) {
    if (p.front) return solveFront(p);
    const hip = p.h;
    const sh = add(hip, dir(p.t), L.torso);
    const hd = p.t + (p.nk || 0);
    const neck = add(sh, dir(hd), L.neck);
    const head = add(neck, dir(hd), L.head);
    const a1 = limb(sh, p.a1, L.ua, L.fa);
    const a2 = limb(sh, p.a2 || shift(p.a1, -2.2, -0.6), L.ua, L.fa);
    const l1 = limb(hip, p.l1, L.th, L.sh);
    const l2spec = p.l2 || shift(p.l1, -3.2);
    const l2 = limb(hip, l2spec, L.th, L.sh);
    const foot = (leg, spec) => {
      const sa = angOf([leg[1][0] - leg[0][0], leg[1][1] - leg[0][1]]);
      const fa = spec && spec.ft != null ? spec.ft : sa + 90;
      return add(leg[1], dir(fa), L.foot);
    };
    return { hip, sh, neck, head, a1, a2, l1, l2, f1: foot(l1, p.l1), f2: foot(l2, l2spec), t: p.t, hd };
  }

  // Forfra: symmetriske armer/bein. a1/l1 beskriver høyre side (sett fra oss), speiles til venstre.
  function solveFront(p) {
    const c = p.h; const sw = 8.5, hw = 4.6;
    const shC = add(c, [0, -1], L.torso);
    const neck = add(shC, [0, -1], L.neck); const head = add(neck, [0, -1], L.head);
    const shR = [shC[0] + sw, shC[1] + 2], shL = [shC[0] - sw, shC[1] + 2];
    const hR = [c[0] + hw, c[1]], hL = [c[0] - hw, c[1]];
    const mir = s => s.p ? { p: [2 * c[0] - s.p[0], s.p[1]], b: -(s.b == null ? 1 : s.b) } : { u: -s.u, l: -s.l };
    const aR = limb(shR, p.a1, L.ua, L.fa), aL = limb(shL, mir(p.a1), L.ua, L.fa);
    const lR = limb(hR, p.l1, L.th, L.sh), lL = limb(hL, mir(p.l1), L.th, L.sh);
    return { front: true, hip: c, shC, shR, shL, hR, hL, neck, head, aR, aL, lR, lL,
      fR: add(lR[1], [1, 0], 3.5), fL: add(lL[1], [-1, 0], 3.5) };
  }

  function lerp(a, b, t) {
    if (typeof a === 'number') return a + (b - a) * t;
    if (Array.isArray(a)) return a.map((v, i) => lerp(v, b[i], t));
    if (a && typeof a === 'object') {
      const o = {};
      for (const k in a) o[k] = (b && k in b && typeof a[k] !== 'boolean' && k !== 'b') ? lerp(a[k], b[k], t) : a[k];
      return o;
    }
    return a;
  }

  const smooth = x => x * x * (3 - 2 * x);

  // Gir stilling ved tid u (0..1 over hele syklusen).
  function poseAt(fig, u) {
    const ps = fig.poses;
    if (ps.length === 1) return ps[0];
    const seq = [];
    if (fig.loop) { for (let i = 0; i < ps.length; i++) seq.push(i); seq.push(0); }
    else { for (let i = 0; i < ps.length; i++) seq.push(i); for (let i = ps.length - 2; i >= 0; i--) seq.push(i); }
    const segs = seq.length - 1;
    const x = (((u % 1) + 1) % 1) * segs; const k = Math.max(0, Math.min(segs - 1, Math.floor(x))); let s = Math.min(1, Math.max(0, x - k));
    if (!fig.loop) s = smooth(Math.min(1, Math.max(0, (s - 0.12) / 0.76)));
    return lerp(ps[seq[k]], ps[seq[k + 1]], s);
  }

  // ---------- tegning ----------
  function el(name, attrs, parent) {
    const e = document.createElementNS(NS, name);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  const P = pts => 'M' + pts.map(p => p[0].toFixed(2) + ' ' + p[1].toFixed(2)).join(' L');

  function bounds(fig) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    const inc = (p, r = 0) => { x0 = Math.min(x0, p[0] - r); y0 = Math.min(y0, p[1] - r); x1 = Math.max(x1, p[0] + r); y1 = Math.max(y1, p[1] + r); };
    for (let i = 0; i <= 16; i++) {
      const s = solve(poseAt(fig, i / 16));
      if (s.front) { [s.head].forEach(p => inc(p, 7)); [...s.aR, ...s.aL, ...s.lR, ...s.lL, s.fR, s.fL].forEach(p => inc(p, 4)); }
      else { inc(s.head, 7); [...s.a1, ...s.a2, ...s.l1, ...s.l2, s.f1, s.f2, s.hip, s.sh].forEach(p => inc(p, 4)); }
    }
    (fig.props || []).forEach(pr => {
      if (pr.k === 'bench') { inc([pr.x1, pr.y]); inc([pr.x2, 92]); }
      if (pr.k === 'incline') pr.pts.forEach(p => inc(p));
      if (pr.k === 'pullbar') { inc([pr.x1, pr.y - 3]); inc([pr.x2, pr.y]); }
      if (pr.k === 'dipbar') { inc([pr.x1, pr.y - 3]); inc([pr.x2, 92]); }
      if (pr.k === 'seat') { inc([pr.x, pr.y]); inc([pr.x + pr.w, pr.y + pr.h]); }
      if (pr.k === 'machine' || (pr.k === 'incline' && pr.legs)) { const n = (pr.d || pr.legs).match(/-?\d+(\.\d+)?/g).map(Number); for (let i = 0; i + 1 < n.length; i += 2) inc([n[i], n[i + 1]]); }
      if (pr.k === 'box') { inc([pr.x1, pr.y]); inc([pr.x2, 92]); }
    });
    inc([x0, 92]); inc([x1, 95]);
    const pad = 6;
    let w = Math.max(x1 - x0 + pad * 2, 100), h = Math.max(y1 - y0 + pad * 2, 70);
    // hold et behagelig sideforhold
    const ratio = 1.25; let cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    if (w / h < ratio) w = h * ratio; else h = w / ratio;
    return [cx - w / 2, cy - h / 2, w, h];
  }

  function drawStatic(g, fig) {
    (fig.props || []).forEach(pr => {
      const c = 'fig-prop';
      if (pr.k === 'bench') {
        el('rect', { x: pr.x1, y: pr.y, width: pr.x2 - pr.x1, height: 4.5, rx: 2, class: c }, g);
        el('path', { d: `M${pr.x1 + 6} ${pr.y + 4} L${pr.x1 + 4} 92 M${pr.x2 - 6} ${pr.y + 4} L${pr.x2 - 4} 92`, class: 'fig-prop-line' }, g);
      } else if (pr.k === 'incline') {
        el('path', { d: P(pr.pts) + ' Z', class: c, 'stroke-linejoin': 'round' }, g);
        if (pr.legs) el('path', { d: pr.legs, class: 'fig-prop-line' }, g);
      } else if (pr.k === 'box') {
        el('rect', { x: pr.x1, y: pr.y, width: pr.x2 - pr.x1, height: 92 - pr.y, rx: 2.5, class: c }, g);
      } else if (pr.k === 'pullbar') {
        el('path', { d: `M${pr.x1} ${pr.y} L${pr.x2} ${pr.y}`, class: 'fig-bar' }, g);
      } else if (pr.k === 'dipbar') {
        el('path', { d: `M${pr.x1} ${pr.y} L${pr.x2} ${pr.y} M${pr.x2 - 3} ${pr.y} L${pr.x2 - 3} 92`, class: 'fig-bar' }, g);
      } else if (pr.k === 'mat') {
        el('rect', { x: pr.x1, y: 90.4, width: pr.x2 - pr.x1, height: 2.2, rx: 1.1, class: 'fig-mat' }, g);
      } else if (pr.k === 'machine') {
        el('path', { d: pr.d, class: 'fig-prop-line' }, g);
      } else if (pr.k === 'seat') {
        el('rect', { x: pr.x, y: pr.y, width: pr.w, height: pr.h, rx: 2, class: c }, g);
      } else if (pr.k === 'tread') {
        el('path', { d: `M${pr.x1} 90 L${pr.x2} 90 L${pr.x2 + 6} 80 L${pr.x2 + 6} 52`, class: 'fig-prop-line' }, g);
        el('rect', { x: pr.x1, y: 89, width: pr.x2 - pr.x1, height: 3.5, rx: 1.7, class: c }, g);
      }
    });
  }

  // Lagene tegnes bakfra og fram: bortre arm og bein, kropp, hode, nære bein og arm, utstyr.
  function makeLayer(svg, ghost) {
    const g = el('g', { class: ghost ? 'fig-ghost' : 'fig-live' }, svg);
    const p = cls => el('path', { class: cls }, g);
    const o = {
      g,
      farArm: p('fig-limb'), farSleeve: p('fig-cloth'),
      farLeg: p('fig-limb'), farPants: p('fig-cloth'), farShoe: p('fig-shoe'),
      cable: p('fig-cable'),
      torso: p('fig-torso'), waist: p('fig-waist'),
      neck: p('fig-neck'),
      head: el('circle', { r: L.head, class: 'fig-head' }, g),
      hd: el('g', { class: 'fig-hd' }, g),
      leg: p('fig-limb'), pants: p('fig-cloth'), shoe: p('fig-shoe'),
      arm: p('fig-limb'), sleeve: p('fig-cloth'),
      eq: el('g', { class: 'fig-eq' }, g),
    };
    o.pool = Array.from({ length: 7 }, () => el('path', {}, o.hd));
    return o;
  }

  // Fargene fra avataren. Settes bare på nytt når avataren eller retningen endrer seg.
  function paint(layer, front) {
    const A = window.Avatar; if (!A) return;
    if (layer.ver === A.ver && layer.front === front) return;
    layer.ver = A.ver; layer.front = front;
    const c = A.pal();
    const far = front ? { skin: c.skin, top: c.top, bot: c.bot, shoe: c.shoe } : { skin: c.skinS, top: c.topS, bot: c.botS, shoe: c.shoeS };
    const st = (e, col) => { e.style.stroke = col; };
    st(layer.arm, c.skin); st(layer.sleeve, c.top); st(layer.leg, c.skin); st(layer.pants, c.bot); st(layer.shoe, c.shoe);
    st(layer.farArm, far.skin); st(layer.farSleeve, far.top); st(layer.farLeg, far.skin); st(layer.farPants, far.bot); st(layer.farShoe, far.shoe);
    st(layer.torso, c.top); st(layer.waist, c.bot); st(layer.neck, c.skin);
    layer.torso.style.fill = front ? c.top : 'none'; layer.waist.style.fill = front ? c.bot : 'none';
    layer.torso.setAttribute('class', front ? 'fig-torso-front' : 'fig-torso');
    layer.waist.setAttribute('class', front ? 'fig-torso-front' : 'fig-waist');
    layer.head.style.fill = c.skin;
    [layer.farArm, layer.farLeg].forEach(e => e.classList.toggle('far', !front));
  }

  const at = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  // Ermet og buksebeinet som stykker av armen og beinet.
  function sleeve(ch, root, limb) {
    if (ch.topStyle === 'singlet') return '';
    if (ch.topStyle === 'lang') return P([root, limb[0], at(limb[0], limb[1], .82)]);
    return P([root, at(root, limb[0], .55)]);
  }
  function pants(ch, root, limb) {
    if (ch.botStyle === 'tights') return P([root, limb[0], at(limb[0], limb[1], .9)]);
    return P([root, at(root, limb[0], .72)]);
  }

  function drawHead(layer, s, ch) {
    const A = window.Avatar;
    const items = A ? A.headItems(ch, A.pal(ch), A.frame(s.head, L.head, s.hd, s.front), L.head, s.front) : [];
    layer.pool.forEach((e, i) => {
      const it = items[i];
      if (!it) { if (e.getAttribute('d')) e.setAttribute('d', ''); return; }
      e.setAttribute('d', it.d);
      e.setAttribute('fill', it.fill || 'none');
      if (it.stroke) { e.setAttribute('stroke', it.stroke); e.setAttribute('stroke-width', it.sw.toFixed(2)); e.setAttribute('stroke-linecap', 'round'); } else e.removeAttribute('stroke');
      if (it.rule) e.setAttribute('fill-rule', it.rule); else e.removeAttribute('fill-rule');
    });
  }

  function drawEquip(layer, fig, s) {
    const eq = layer.eq; while (eq.firstChild) eq.removeChild(eq.firstChild);
    const props = fig.props || [];
    const hand1 = s.front ? s.aR[1] : s.a1[1];
    const hand2 = s.front ? s.aL[1] : s.a2[1];
    props.forEach(pr => {
      if (pr.k === 'bar') {
        const p = hand1; el('circle', { cx: p[0], cy: p[1], r: pr.r || 8.5, class: 'fig-plate' }, eq);
        el('circle', { cx: p[0], cy: p[1], r: 2, class: 'fig-hub' }, eq);
      } else if (pr.k === 'db') {
        if (s.front) {
          [hand1, hand2].forEach(p => { el('rect', { x: p[0] - 2.2, y: p[1] - 6, width: 4.4, height: 12, rx: 1.6, class: 'fig-db' }, eq); });
        } else {
          el('circle', { cx: hand2[0], cy: hand2[1], r: 4.3, class: 'fig-db-far' }, eq);
          el('circle', { cx: hand1[0], cy: hand1[1], r: 4.6, class: 'fig-db' }, eq);
        }
      } else if (pr.k === 'db1') {
        el('circle', { cx: hand1[0], cy: hand1[1], r: 4.6, class: 'fig-db' }, eq);
      } else if (pr.k === 'dbv') {
        const p = [(hand1[0] + hand2[0]) / 2 + 1.5, (hand1[1] + hand2[1]) / 2];
        el('rect', { x: p[0] - 2.5, y: p[1] - 8, width: 5, height: 16, rx: 2, class: 'fig-db' }, eq);
      } else if (pr.k === 'hipdb') {
        el('circle', { cx: s.hip[0] + 1, cy: s.hip[1] - 5, r: 4.8, class: 'fig-db' }, eq);
      } else if (pr.k === 'roller') {
        const a = s.l1[1]; el('circle', { cx: a[0] + (pr.dx || 0), cy: a[1] + (pr.dy || 0), r: 3.6, class: 'fig-plate' }, eq);
      } else if (pr.k === 'sled') {
        const a = s.l1[1], k = s.l1[0]; const L0 = Math.hypot(a[0] - k[0], a[1] - k[1]) || 1; const v = [(a[0] - k[0]) / L0, (a[1] - k[1]) / L0]; const q = [-v[1], v[0]];
        el('path', { d: `M${a[0] + v[0] * 3 - q[0] * 10} ${a[1] + v[1] * 3 - q[1] * 10} L${a[0] + v[0] * 3 + q[0] * 10} ${a[1] + v[1] * 3 + q[1] * 10}`, class: 'fig-sled' }, eq);
      } else if (pr.k === 'wbar') {
        el('path', { d: `M${hand2[0] - 5} ${hand2[1]} L${hand1[0] + 5} ${hand1[1]}`, class: 'fig-bar' }, eq);
      } else if (pr.k === 'handle') {
        const p = hand1; el('rect', { x: p[0] - 1.6, y: p[1] - 4, width: 3.2, height: 8, rx: 1.4, class: 'fig-db' }, eq);
      }
    });
    const cab = props.find(pr => pr.k === 'cable');
    const cf = s.front ? [(hand1[0] + hand2[0]) / 2, (hand1[1] + hand2[1]) / 2] : hand1;
    layer.cable.setAttribute('d', cab ? `M${cf[0]} ${cf[1]} L${cab.to[0]} ${cab.to[1]}` : '');
  }

  function render(layer, fig, pose) {
    const s = solve(pose);
    const ch = window.Avatar ? Avatar.get() : { topStyle: 'tskjorte', botStyle: 'shorts' };
    paint(layer, !!s.front);
    if (s.front) {
      layer.farArm.setAttribute('d', P([s.shL, s.aL[0], s.aL[1]])); layer.farSleeve.setAttribute('d', sleeve(ch, s.shL, s.aL));
      layer.farLeg.setAttribute('d', P([s.hL, s.lL[0], s.lL[1]])); layer.farPants.setAttribute('d', pants(ch, s.hL, s.lL)); layer.farShoe.setAttribute('d', P([at(s.fL, s.lL[1], 1.15), s.fL]));
      layer.torso.setAttribute('d', `M${s.hR[0]} ${s.hR[1]} L${s.hL[0]} ${s.hL[1]} L${s.shL[0]} ${s.shL[1]} L${s.shR[0]} ${s.shR[1]} Z`);
      const wl = at(s.hL, s.shL, .2), wr = at(s.hR, s.shR, .2);
      layer.waist.setAttribute('d', `M${s.hR[0]} ${s.hR[1]} L${s.hL[0]} ${s.hL[1]} L${wl[0]} ${wl[1]} L${wr[0]} ${wr[1]} Z`);
      layer.neck.setAttribute('d', P([s.shC, s.neck]));
      layer.leg.setAttribute('d', P([s.hR, s.lR[0], s.lR[1]])); layer.pants.setAttribute('d', pants(ch, s.hR, s.lR)); layer.shoe.setAttribute('d', P([at(s.fR, s.lR[1], 1.15), s.fR]));
      layer.arm.setAttribute('d', P([s.shR, s.aR[0], s.aR[1]])); layer.sleeve.setAttribute('d', sleeve(ch, s.shR, s.aR));
    } else {
      layer.farArm.setAttribute('d', P([s.sh, s.a2[0], s.a2[1]])); layer.farSleeve.setAttribute('d', sleeve(ch, s.sh, s.a2));
      layer.farLeg.setAttribute('d', P([s.hip, s.l2[0], s.l2[1]])); layer.farPants.setAttribute('d', pants(ch, s.hip, s.l2)); layer.farShoe.setAttribute('d', P([at(s.f2, s.l2[1], 1.2), s.f2]));
      layer.torso.setAttribute('d', P([s.hip, s.sh]));
      layer.waist.setAttribute('d', P([s.hip, at(s.hip, s.sh, .2)]));
      layer.neck.setAttribute('d', P([s.sh, s.neck]));
      layer.leg.setAttribute('d', P([s.hip, s.l1[0], s.l1[1]])); layer.pants.setAttribute('d', pants(ch, s.hip, s.l1)); layer.shoe.setAttribute('d', P([at(s.f1, s.l1[1], 1.2), s.f1]));
      layer.arm.setAttribute('d', P([s.sh, s.a1[0], s.a1[1]])); layer.sleeve.setAttribute('d', sleeve(ch, s.sh, s.a1));
    }
    layer.head.setAttribute('cx', s.head[0]); layer.head.setAttribute('cy', s.head[1]);
    drawHead(layer, s, ch);
    drawEquip(layer, fig, s);
  }

  const live = new Set();
  let raf = 0;
  function reducedMotion() {
    return document.documentElement.dataset.rolig === '1' || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  function tick(ts) {
    raf = 0;
    live.forEach(inst => {
      if (!inst.svg.isConnected) { live.delete(inst); return; }
      if (inst.paused) return;
      const u = (Math.max(0, ts - inst.t0) / inst.dur) % 1;
      try { render(inst.layer, inst.fig, poseAt(inst.fig, u)); } catch (e) { live.delete(inst); }
    });
    if (live.size) raf = requestAnimationFrame(tick);
  }

  // Monterer en figur i et element. opts: {still:true} for stillbilde.
  function mount(host, fig, opts = {}) {
    if (!fig || !host) return;
    host.innerHTML = '';
    const svg = el('svg', { class: 'fig', role: 'img' });
    svg.setAttribute('aria-label', opts.label || 'Illustrasjon av øvelsen');
    const vb = fig._vb || (fig._vb = bounds(fig));
    svg.setAttribute('viewBox', vb.map(n => n.toFixed(1)).join(' '));
    el('ellipse', { cx: fig.shadowX || 60, cy: 92.5, rx: 26, ry: 2.4, class: 'fig-shadow' }, svg);
    el('path', { d: `M${vb[0] - 5} 92.6 L${vb[0] + vb[2] + 5} 92.6`, class: 'fig-ground' }, svg);
    const pg = el('g', {}, svg); drawStatic(pg, fig);
    const still = opts.still || reducedMotion();
    if (still && fig.poses.length > 1 && !fig.loop) {
      const ghost = makeLayer(svg, true); render(ghost, fig, fig.poses[0]);
    }
    const layer = makeLayer(svg, false);
    host.appendChild(svg);
    if (still) { render(layer, fig, fig.poses[fig.poses.length > 1 ? 1 : 0]); return; }
    const inst = { svg, layer, fig, dur: fig.dur || 2600, t0: performance.now() - (opts.offset || 0) };
    render(layer, fig, poseAt(fig, 0));
    live.add(inst);
    if (!raf) raf = requestAnimationFrame(tick);
    return inst;
  }

  window.Fig = { mount, solve, poseAt, L };
})();
