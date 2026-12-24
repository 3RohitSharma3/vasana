/* VASANA: the painted village. One life is one day: dawn at birth, dusk in old age.
   Coordinates: x runs 0..1000 across; f runs 0 (horizon) to 1 (nearest). */
(function (root) {
  'use strict';
  const V = root.V = root.V || {};
  const W = V.world = {};
  const TAU = Math.PI * 2, still = root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let cv, c, w = 0, h = 0, dpr = 1, k = 1, hz = 0, view = { mode: 'day', t: 0.8, marks: [], people: [], options: [], lights: [] };
  let t = 0.8, amb = [1, 1, 1], cam = { x: 0, y: 0, z: 1 }, camSet = false, ap = 1, apTo = 1, clock = 0, picks = [], onPick = null, dark = 0, dt = 0;

  const HOUSE = [
    { x: 815, f: .36, w: 74, h: 44, s: 1, wall: '#e9c58b', roof: '#a8452b', door: '#1c6e6a' }, { x: 455, f: .15, w: 62, h: 34, s: 0, wall: '#d99a5b', roof: '#c9a24a', door: '#7a2b4d' },
    { x: 372, f: .23, w: 66, h: 38, s: 0, wall: '#f3e3c4', roof: '#a8452b', door: '#2f4b8c' }, { x: 655, f: .09, w: 86, h: 46, s: 1, wall: '#f5ead2', roof: '#8c2f22', door: '#c8321f' },
    { x: 890, f: .07, w: 62, h: 36, s: 0, wall: '#e0b07a', roof: '#c9a24a', door: '#3f6b2c' }, { x: 925, f: .58, w: 76, h: 46, s: 1, wall: '#f0cf8f', roof: '#a8452b', door: '#c8860f' },
    { x: 322, f: .54, w: 66, h: 38, s: 0, wall: '#e6a77a', roof: '#c9a24a', door: '#a2255c' }, { x: 570, f: .20, w: 60, h: 36, s: 0, wall: '#f3e3c4', roof: '#c9a24a', door: '#5b3f8c' },
    { x: 285, f: .10, w: 58, h: 40, s: 0, wall: '#cfa06a', roof: '#8c2f22', door: '#7d3218', mill: 1 }, { x: 62, f: .42, w: 62, h: 36, s: 0, wall: '#dcb887', roof: '#c9a24a', door: '#1c6e6a' }
  ];
  const PLACE = { market: [735, .66], river: [285, .70], council: [396, .42], banyan: [575, .50], fields: [560, .90], lane: [690, .40] };
  W.placeName = { market: 'the market', river: 'the river', council: 'the council fire', banyan: 'the banyan', fields: 'the fields', lane: 'the lane', home: 'home' };
  const CLOTH = ['#c8321f', '#e8a317', '#1d6f6a', '#a2255c', '#2f4b8c', '#e06a2b', '#5c7a29', '#6a3f8c', '#f0d6a8', '#b8492a'];
  const SKIN = ['#8a5230', '#6f3f24', '#a56a3e', '#7b4728'];

  // sky top, sky bottom, light tint, at each hour of a life
  const HOURS = [
    [0, '#ef9a86', '#fbdcae', [1.0, .90, .84]], [.11, '#f0b48d', '#fdeab8', [1.0, .94, .87]], [.19, '#a5d3d0', '#fbeab0', [1.0, .97, .91]], [.27, '#6fc0d2', '#f9e6a8', [1.0, .99, .94]], [.5, '#3fa7bf', '#c5e8d6', [1, 1, 1]],
    [.72, '#e8622f', '#fbbf45', [1.0, .84, .68]], [.88, '#5b2352', '#d3473f', [.74, .52, .60]], [1, '#150f2b', '#3a1d4a', [.34, .28, .48]]
  ];
  const rgb = x => [1, 3, 5].map(i => parseInt(x.slice(i, i + 2), 16));
  const mix = (a, b, q) => a.map((v, i) => v + (b[i] - v) * q);
  const css = (a, o) => `rgba(${a.map(v => Math.round(Math.max(0, Math.min(255, v)))).join()},${o === undefined ? 1 : o})`;
  const cache = {};
  const col = (x, m, o) => { const a = cache[x] || (cache[x] = rgb(x)); return css(a.map((v, i) => v * amb[i] * (m || 1)), o); };
  const hour = q => { let i = 0; while (i < HOURS.length - 2 && HOURS[i + 1][0] < q) i++; const a = HOURS[i], b = HOURS[i + 1], u = Math.max(0, Math.min(1, (q - a[0]) / (b[0] - a[0]))); return { top: mix(rgb(a[1]), rgb(b[1]), u), low: mix(rgb(a[2]), rgb(b[2]), u), amb: mix(a[3], b[3], u) }; };

  const P = (x, f) => ({ x: x / 1000 * w, y: hz + f * (h - hz), s: k * (.62 + .62 * f) });
  const seat = p => (p === 'home' ? [HOUSE[view.home || 0].x + 26, HOUSE[view.home || 0].f + .055] : PLACE[p] || PLACE.lane);
  const noise = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };

  function poly(pts, fill) { c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); c.fillStyle = fill; c.fill(); }
  function blob(x, y, rx, ry, fill, rot) { c.beginPath(); c.ellipse(x, y, rx, ry, rot || 0, 0, TAU); c.fillStyle = fill; c.fill(); }

  // ---------- the land ----------
  function sky(H) {
    const g = c.createLinearGradient(0, 0, 0, hz * 1.1);
    const top = view.mode === 'observer' ? [255, 255, 255] : mix(H.top, [6, 5, 12], dark), low = view.mode === 'observer' ? [255, 246, 226] : mix(H.low, [14, 10, 26], dark);
    g.addColorStop(0, css(top)); g.addColorStop(1, css(low)); c.fillStyle = g; c.fillRect(-w, -h, w * 3, h + hz + 4);
    if (dark < .6) {
      const q = Math.min(1, t / .94), sx = w * (.08 + .84 * q), sy = hz * (1.02 - Math.sin(Math.PI * Math.min(1, q)) * .86), R = 25 * k;
      if (t < .95) { blob(sx, sy, R * 1.7, R * 1.7, css([255, 240, 190], .18)); blob(sx, sy, R, R, css(mix([255, 246, 214], [255, 120, 50], Math.max(0, (t - .55) * 2.4)))); }
      // curled clouds, the way the hill painters drew them
      c.lineWidth = 1.6 * k; c.lineCap = 'round';
      for (let i = 0; i < 4; i++) {
        const x = ((i * 290 + 90 + clock * 2) % 1160 - 80) / 1000 * w, y = hz * (.16 + .13 * (i % 3)), r = (13 + 5 * (i % 2)) * k;
        c.fillStyle = css(mix(low, [255, 255, 255], .5), .75);
        c.beginPath(); c.arc(x, y, r, Math.PI, 0); c.arc(x + r * 1.7, y, r * .8, Math.PI, 0); c.arc(x - r * 1.5, y, r * .7, Math.PI, 0); c.closePath(); c.fill();
        c.strokeStyle = css(mix(top, [255, 255, 255], .2), .8); c.beginPath(); c.arc(x, y, r * .55, Math.PI * .9, Math.PI * 2.4); c.stroke();
      }
    }
    if (t > .84 || dark > .3) for (let i = 0; i < 46; i++) { const a = Math.max(dark, (t - .84) * 6) * (.35 + .5 * noise(i + 3)); blob(noise(i) * w, noise(i + 50) * hz * .8, 1.1, 1.1, css([255, 244, 220], Math.min(.9, a))); }
  }

  function hills() {
    const ridge = (base, amp, seed, color, m) => {
      c.beginPath(); c.moveTo(-w * .1, hz + 6);
      for (let i = 0; i <= 8; i++) { const x = (i / 8 * 1.2 - .1) * w, y = hz - (base + amp * noise(i + seed)) * k; const px = ((i - .5) / 8 * 1.2 - .1) * w; i ? c.quadraticCurveTo(px, y - amp * .3 * k, x, y) : c.lineTo(x, y); }
      c.lineTo(w * 1.1, hz + 6); c.closePath(); c.fillStyle = col(color, m); c.fill();
    };
    ridge(52, 46, 11, '#8fb7b0', 1.02); ridge(24, 40, 27, '#5f9a86', 1); ridge(4, 24, 44, '#467a4f', 1);
    for (let i = 0; i < 7; i++) palm(P(noise(i + 71) * 1000, 0).x, hz - 1, (9 + 6 * noise(i)) * k * 1.7);
  }
  function palm(x, y, s) {
    c.strokeStyle = col('#4a3524'); c.lineWidth = s * .09; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + s * .1, y - s * .6, x + s * .05, y - s * 1.1); c.stroke();
    c.strokeStyle = col('#2f5f34'); c.lineWidth = s * .1; for (let i = 0; i < 6; i++) { const a = -Math.PI * (.02 + .19 * i); c.beginPath(); c.moveTo(x + s * .05, y - s * 1.1); c.quadraticCurveTo(x + Math.cos(a) * s * .4, y - s * 1.1 + Math.sin(a) * s * .5, x + Math.cos(a) * s * .62, y - s * 1.0 + Math.sin(a) * s * .18); c.stroke(); }
  }

  const riverX = f => 205 + 30 * Math.sin(f * 4) - 50 * f, riverW = f => 9 + 40 * f + 78 * f * f;
  function ground(H) {
    const g = c.createLinearGradient(0, hz, 0, h); g.addColorStop(0, col('#c9b25c')); g.addColorStop(.5, col('#d9a94e')); g.addColorStop(1, col('#c98a3d'));
    c.fillStyle = g; c.fillRect(-w, hz, w * 3, h * 2);
    blob(P(300, .3).x, P(0, .16).y, w * .42, h * .06, col('#a9ad54', 1, .6)); blob(P(880, .3).x, P(0, .30).y, w * .3, h * .05, col('#b7a94f', 1, .55));
    // the lane
    const path = [[1010, .30], [840, .47], [690, .45], [560, .33], [600, .13], [640, .0]], path2 = [[690, .45], [735, .72], [640, .84], [420, .74], [300, .74]];
    c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = col('#efd39a');
    [[path, 15], [path2, 19]].forEach(([q, W0]) => { c.lineWidth = W0 * k; c.beginPath(); q.forEach((p, i) => { const a = P(p[0], p[1]); if (!i) c.moveTo(a.x, a.y); else { const b = P(q[i - 1][0], q[i - 1][1]); c.quadraticCurveTo((a.x + b.x) / 2 + 9 * k, (a.y + b.y) / 2 - 6 * k, a.x, a.y); } }); c.stroke(); });
    // the river
    const L = [], R = []; for (let i = 0; i <= 20; i++) { const f = i / 20 * 1.02, y = P(0, f).y; L.push([(riverX(f) - riverW(f)) / 1000 * w, y]); R.unshift([(riverX(f) + riverW(f)) / 1000 * w, y]); }
    poly(L.map(p => [p[0] - 5 * k, p[1]]).concat(R.map(p => [p[0] + 5 * k, p[1]])), col('#a97a3a'));
    poly(L.concat(R), css(mix(rgb('#1f7f93').map((v, i) => v * amb[i]), H.low, .22 * (1 - dark))));
    c.strokeStyle = css(mix(H.low, [255, 255, 255], .5), .5 * (1 - dark)); c.lineWidth = 1.3 * k;
    for (let i = 0; i < 16; i++) { const f = (noise(i) + (still ? 0 : clock * .012)) % 1, y = P(0, f).y, x = (riverX(f) + (noise(i + 9) - .5) * riverW(f) * 1.3) / 1000 * w, l = (5 + 14 * f) * k; c.beginPath(); c.moveTo(x - l, y); c.quadraticCurveTo(x, y - 2 * k, x + l, y); c.stroke(); }
    // the fields: curved furrows
    for (let i = 0; i < 9; i++) {
      const y0 = P(0, .80 + i * .028).y, x0 = P(330 - i * 6, 0).x, x1 = P(900 + i * 14, 0).x;
      c.strokeStyle = col(i % 2 ? '#5f8f3a' : '#87a83f'); c.lineWidth = (h - hz) * .0235; c.lineCap = 'butt'; c.beginPath(); c.moveTo(x0, y0 + 8 * k); c.quadraticCurveTo((x0 + x1) / 2, y0 - 10 * k, x1, y0 + 6 * k); c.stroke();
    }
    c.lineCap = 'round'; c.strokeStyle = col('#e2c14d'); c.lineWidth = 1.5 * k;
    for (let i = 0; i < 90; i++) { const f = .80 + noise(i) * .2, x = P(360 + noise(i + 7) * 520, 0).x, y = P(0, f).y, s = (5 + 5 * f) * k, b = still ? 0 : Math.sin(clock * .9 + x * .02) * 1.6 * k; c.beginPath(); c.moveTo(x, y); c.lineTo(x + b, y - s); c.stroke(); }
  }

  // ---------- things that stand ----------
  function house(i, lit) {
    const H = HOUSE[i], p = P(H.x, H.f), s = p.s, W0 = H.w * s, up = H.h * s, x = p.x - W0 / 2, y = p.y, deep = W0 * .24;
    blob(p.x + W0 * .16, y + 2 * s, W0 * .72, 6 * s, 'rgba(40,14,30,.20)');
    const body = (yy, hh, inset) => {
      poly([[x + inset, yy], [x + inset, yy - hh], [x + W0 - inset, yy - hh], [x + W0 - inset, yy]], col(H.wall));
      poly([[x + W0 - inset - deep, yy], [x + W0 - inset - deep, yy - hh], [x + W0 - inset, yy - hh], [x + W0 - inset, yy]], col(H.wall, .78));
      c.fillStyle = col('#a8452b', .95); c.fillRect(x + inset, yy - 5 * s, W0 - 2 * inset, 5 * s);
    };
    const roof = (yy, inset, rh) => {
      c.beginPath(); c.moveTo(x + inset - 7 * s, yy + 3 * s); c.quadraticCurveTo(x + W0 * .2, yy - rh * .8, x + W0 * .34, yy - rh); c.lineTo(x + W0 * .68, yy - rh); c.quadraticCurveTo(x + W0 * .82, yy - rh * .8, x + W0 - inset + 7 * s, yy + 3 * s); c.closePath(); c.fillStyle = col(H.roof); c.fill();
      c.beginPath(); c.moveTo(x + W0 * .62, yy - rh); c.lineTo(x + W0 * .68, yy - rh); c.quadraticCurveTo(x + W0 * .82, yy - rh * .8, x + W0 - inset + 7 * s, yy + 3 * s); c.lineTo(x + W0 * .72, yy + 3 * s); c.closePath(); c.fillStyle = col(H.roof, .78); c.fill();
      c.strokeStyle = col(H.roof, 1.18); c.lineWidth = 1 * s; for (let j = 1; j < 5; j++) { c.beginPath(); c.moveTo(x + W0 * (.34 + j * .06), yy - rh); c.lineTo(x + W0 * (.02 + j * .16), yy + 2 * s); c.stroke(); }
    };
    body(y, up, 0);
    const glow = lit || (t > .8 && view.mode === 'day' ? '#ffcf6b' : null), win = glow ? css(rgb(glow)) : col('#4a2a2a');
    const arch = (ax, ay, aw, ah, fill) => { c.beginPath(); c.moveTo(ax, ay); c.lineTo(ax, ay - ah * .6); c.quadraticCurveTo(ax + aw / 2, ay - ah * 1.25, ax + aw, ay - ah * .6); c.lineTo(ax + aw, ay); c.closePath(); c.fillStyle = fill; c.fill(); };
    arch(x + W0 * .16 - 2 * s, y, 15 * s, 25 * s, col('#fff3d6')); arch(x + W0 * .16, y, 11 * s, 22 * s, lit ? win : col(H.door));
    arch(x + W0 * .50, y - 11 * s, 8 * s, 11 * s, win);
    if (H.s) { body(y - up, up * .62, W0 * .10); arch(x + W0 * .24, y - up - 6 * s, 8 * s, 12 * s, win); arch(x + W0 * .48, y - up - 6 * s, 8 * s, 12 * s, win); roof(y - up * 1.62, W0 * .10, 15 * s); } else roof(y - up, 0, 21 * s);
    if (H.mill) { const wx = x - 8 * s, wy = y - 10 * s; c.strokeStyle = col('#5b3a20'); c.lineWidth = 2 * s; c.beginPath(); c.arc(wx, wy, 14 * s, 0, TAU); c.stroke(); for (let j = 0; j < 6; j++) { const a = j * TAU / 6 + (still ? 0 : clock * .3); c.beginPath(); c.moveTo(wx, wy); c.lineTo(wx + Math.cos(a) * 14 * s, wy + Math.sin(a) * 14 * s); c.stroke(); } }
    if (lit) { const r = (view.lit[i].bright || .5); for (let j = 3; j > 0; j--) blob(p.x, y - up * .6, (34 + 26 * j * r) * s * (1 + (still ? 0 : .05 * Math.sin(clock * 1.7 + i))), (30 + 22 * j * r) * s, css(rgb(lit), .10 * r)); }
  }

  function banyan() {
    const p = P(575, .47), s = p.s * 1.28, x = p.x, y = p.y;
    blob(x + 12 * s, y + 2 * s, 92 * s, 11 * s, 'rgba(40,14,30,.22)');
    c.fillStyle = col('#6e4a33'); c.beginPath(); c.moveTo(x - 24 * s, y + 3 * s); c.quadraticCurveTo(x - 9 * s, y - 22 * s, x - 15 * s, y - 62 * s); c.lineTo(x + 15 * s, y - 62 * s); c.quadraticCurveTo(x + 9 * s, y - 20 * s, x + 26 * s, y + 3 * s); c.closePath(); c.fill();
    c.fillStyle = col('#4d3125'); c.beginPath(); c.moveTo(x + 4 * s, y + 2 * s); c.quadraticCurveTo(x + 3 * s, y - 24 * s, x + 6 * s, y - 60 * s); c.lineTo(x + 15 * s, y - 62 * s); c.quadraticCurveTo(x + 9 * s, y - 20 * s, x + 26 * s, y + 3 * s); c.closePath(); c.fill();
    c.strokeStyle = col('#7d5940'); [-66, -50, -38, 36, 47, 62, 74].forEach((o, i) => { c.lineWidth = (2 + (i % 3)) * s; c.beginPath(); c.moveTo(x + o * s, y - 52 * s); c.quadraticCurveTo(x + (o + 3) * s, y - 26 * s, x + o * s * .97, y - (i % 2 ? 0 : 12) * s); c.stroke(); });
    const leaf = [[-70, -62, 32], [-36, -82, 38], [6, -92, 42], [44, -82, 38], [76, -62, 32], [-10, -64, 40], [32, -60, 34], [-48, -58, 32]];
    leaf.forEach(l => blob(x + l[0] * s, y + l[1] * s, l[2] * s * 1.08, l[2] * s * .72, col('#23502f')));
    leaf.forEach(l => blob(x + (l[0] - 6) * s, y + (l[1] - 7) * s, l[2] * s * .82, l[2] * s * .5, col('#3a7540')));
    for (let i = 0; i < 46; i++) { const l = leaf[i % 8], a = noise(i) * TAU, r = Math.sqrt(noise(i + 30)); blob(x + (l[0] - 5 + Math.cos(a) * l[2] * .8 * r) * s, y + (l[1] - 9 + Math.sin(a) * l[2] * .44 * r) * s, 4.4 * s, 2.3 * s, col(i % 3 ? '#5c9a4a' : '#8abb52'), a); }
  }

  function market() {
    [[700, .60, '#c8321f', '#f7e2b4'], [768, .63, '#1d6f6a', '#f7e2b4']].forEach(([x0, f, a, b]) => {
      const p = P(x0, f), s = p.s, x = p.x, y = p.y; blob(x + 3 * s, y, 33 * s, 5 * s, 'rgba(40,14,30,.2)');
      c.fillStyle = col('#5b3a20'); [-26, 24].forEach(o => c.fillRect(x + o * s, y - 34 * s, 2.4 * s, 34 * s));
      c.fillStyle = col('#8a5a32'); c.fillRect(x - 25 * s, y - 13 * s, 50 * s, 9 * s);
      ['#e8a317', '#5c8f2a', '#c8321f', '#f0d6a8', '#a2255c'].forEach((q, i) => blob(x + (-19 + i * 9.6) * s, y - 14.5 * s, 4.6 * s, 3.4 * s, col(q)));
      for (let i = 0; i < 6; i++) poly([[x + (-31 + i * 10.3) * s, y - 30 * s], [x + (-24 + i * 8) * s, y - 44 * s], [x + (-16 + i * 8) * s, y - 44 * s], [x + (-20.7 + i * 10.3) * s, y - 30 * s]], col(i % 2 ? b : a));
      c.fillStyle = col(a, .8); for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(x + (-25.8 + i * 10.3) * s, y - 30 * s, 5.1 * s, 0, Math.PI); c.fill(); }
    });
  }
  function council() {
    const p = P(396, .385), s = p.s; blob(p.x, p.y, 40 * s, 11 * s, col('#b98a4c')); blob(p.x, p.y - 4 * s, 40 * s, 11 * s, col('#e6c48c'));
    for (let i = 0; i < 5; i++) blob(p.x + (-6 + i * 3) * s, p.y - 5 * s, 3 * s, 1.4 * s, col('#4a2a1c'), i);
    if (t > .62 || view.mode === 'observer') { const q = still ? 1 : 1 + .12 * Math.sin(clock * 7); blob(p.x, p.y - 12 * s, 26 * s, 20 * s, css([255, 150, 50], .14)); c.fillStyle = '#ff9d2e'; c.beginPath(); c.moveTo(p.x - 5 * s, p.y - 6 * s); c.quadraticCurveTo(p.x - 6 * s, p.y - 14 * s, p.x, p.y - 21 * s * q); c.quadraticCurveTo(p.x + 6 * s, p.y - 14 * s, p.x + 5 * s, p.y - 6 * s); c.fill(); }
  }
  function boat() { const p = P(riverX(.66) + 10, .66), s = p.s, b = still ? 0 : Math.sin(clock) * 1.2; c.fillStyle = col('#7d3218'); c.beginPath(); c.moveTo(p.x - 27 * s, p.y - 7 * s + b); c.quadraticCurveTo(p.x, p.y + 11 * s + b, p.x + 27 * s, p.y - 7 * s + b); c.quadraticCurveTo(p.x, p.y + 1 * s + b, p.x - 27 * s, p.y - 7 * s + b); c.fill(); c.strokeStyle = col('#e8a317'); c.lineWidth = 1.6 * s; c.beginPath(); c.moveTo(p.x - 25 * s, p.y - 6 * s + b); c.quadraticCurveTo(p.x, p.y + 4 * s + b, p.x + 25 * s, p.y - 6 * s + b); c.stroke(); }

  const MARKS = {
    wall: { f: .80, d() { for (let i = 0; i < 26; i++) { const f = .40 + i * .021, p = P(322 + 12 * Math.sin(i * .4), f), s = p.s; poly([[p.x - 7 * s, p.y], [p.x - 7 * s, p.y - 25 * s], [p.x + 7 * s, p.y - 25 * s], [p.x + 7 * s, p.y]], col(i % 2 ? '#c4b8a6' : '#b3a692')); c.fillStyle = col('#8d8272'); c.fillRect(p.x + 2 * s, p.y - 25 * s, 5 * s, 25 * s); } } },
    house: { f: .27, d(m) { const p = P(742, .27), s = p.s * 1.08, x = p.x, y = p.y, old = Math.min(1, m.old / 60); blob(x + 9 * s, y + 2 * s, 66 * s, 8 * s, 'rgba(40,14,30,.22)'); [[46, 38], [40, 32], [31, 27]].reduce((yy, [hw, hh], i) => { const q = 1 - old * .24; poly([[x - hw * s, yy], [x - hw * s, yy - hh * s], [x + hw * s, yy - hh * s], [x + hw * s, yy]], col('#fff6e2', q)); poly([[x + hw * .45 * s, yy], [x + hw * .45 * s, yy - hh * s], [x + hw * s, yy - hh * s], [x + hw * s, yy]], col('#e0c79c', q)); for (let j = 0; j < 4 - i; j++) { const wx = x + (-hw + 8 + j * 19) * s; c.fillStyle = t > .8 && old < .5 ? '#ffcf6b' : col('#6a2436'); c.beginPath(); c.moveTo(wx, yy - 5 * s); c.lineTo(wx, yy - 17 * s); c.quadraticCurveTo(wx + 5 * s, yy - 25 * s, wx + 10 * s, yy - 17 * s); c.lineTo(wx + 10 * s, yy - 5 * s); c.fill(); } c.fillStyle = col('#a2255c', q); c.fillRect(x - (hw + 4) * s, yy - (hh + 3) * s, (hw * 2 + 8) * s, 4 * s); return yy - hh * s; }, y); if (old < .55) { c.fillStyle = col('#c8860f'); c.beginPath(); c.arc(x, y - 100 * s, 14 * s, Math.PI, 0); c.fill(); c.fillRect(x - 1 * s, y - 121 * s, 2 * s, 9 * s); } else poly([[x - 31 * s, y - 97 * s], [x - 14 * s, y - 84 * s], [x + 3 * s, y - 99 * s], [x + 18 * s, y - 82 * s], [x + 31 * s, y - 97 * s], [x + 31 * s, y - 104 * s], [x - 31 * s, y - 104 * s]], col('#d9b98a', .7)); } },
    stone: { f: .75, d() { const p = P(362, .75), s = p.s; blob(p.x + 3 * s, p.y, 14 * s, 4 * s, 'rgba(40,14,30,.22)'); c.fillStyle = col('#b9b2a6'); c.beginPath(); c.moveTo(p.x - 10 * s, p.y); c.lineTo(p.x - 10 * s, p.y - 24 * s); c.quadraticCurveTo(p.x, p.y - 38 * s, p.x + 10 * s, p.y - 24 * s); c.lineTo(p.x + 10 * s, p.y); c.fill(); c.fillStyle = col('#8f8778'); c.fillRect(p.x + 5 * s, p.y - 24 * s, 5 * s, 24 * s); c.strokeStyle = col('#6a2436'); c.lineWidth = 1.5 * s; [-22, -17, -12].forEach(o => { c.beginPath(); c.moveTo(p.x - 6 * s, p.y + o * s); c.lineTo(p.x + 3 * s, p.y + o * s); c.stroke(); }); } },
    granary: { f: .76, d() { const p = P(850, .76), s = p.s; blob(p.x + 4 * s, p.y, 27 * s, 6 * s, 'rgba(40,14,30,.22)'); c.fillStyle = col('#b98048'); c.fillRect(p.x - 20 * s, p.y - 36 * s, 40 * s, 36 * s); c.fillStyle = col('#93602f'); c.fillRect(p.x + 6 * s, p.y - 36 * s, 14 * s, 36 * s); poly([[p.x - 28 * s, p.y - 34 * s], [p.x, p.y - 62 * s], [p.x + 28 * s, p.y - 34 * s]], col('#8c6a2c')); poly([[p.x + 4 * s, p.y - 34 * s], [p.x, p.y - 62 * s], [p.x + 28 * s, p.y - 34 * s]], col('#6e5122')); c.fillStyle = col('#4a2a1c'); c.fillRect(p.x - 13 * s, p.y - 23 * s, 14 * s, 23 * s); blob(p.x - 6 * s, p.y - 12 * s, 3 * s, 3.4 * s, col('#e8c33a')); } },
    tree: { f: .52, d(m) { const p = P(672, .52), g = Math.min(1, .12 + m.old / 55), s = p.s * g * 1.12; blob(p.x + 5 * s, p.y, 46 * s, 8 * s, 'rgba(40,14,30,.22)'); c.fillStyle = col('#6e4a33'); c.beginPath(); c.moveTo(p.x - 9 * s, p.y); c.quadraticCurveTo(p.x - 3 * s, p.y - 26 * s, p.x - 5 * s, p.y - 56 * s); c.lineTo(p.x + 6 * s, p.y - 56 * s); c.quadraticCurveTo(p.x + 3 * s, p.y - 26 * s, p.x + 10 * s, p.y); c.fill(); [[-24, -62, 26], [22, -62, 27], [0, -82, 31], [-2, -58, 28]].forEach(l => blob(p.x + l[0] * s, p.y + l[1] * s, l[2] * s, l[2] * .82 * s, col('#2f6b37'))); [[-28, -68, 17], [16, -70, 18], [-4, -92, 20]].forEach(l => blob(p.x + l[0] * s, p.y + l[1] * s, l[2] * s, l[2] * .68 * s, col('#5b9d45'))); if (g > .5) for (let i = 0; i < 14; i++) blob(p.x + (noise(i) - .5) * 80 * s, p.y - (48 + noise(i + 5) * 58) * s, 3 * s, 3 * s, col('#f08a2c')); } }
  };

  // ---------- people ----------
  function flower(x, y, r, hue, n, o) {          // the light above each head: same soul, same flower, every life
    const L = view.mode === 'observer' ? 46 : 62;
    for (let i = 0; i < n; i++) { const a = i * TAU / n - Math.PI / 2; blob(x + Math.cos(a) * r * .62, y + Math.sin(a) * r * .62, r * .56, r * .30, `hsla(${hue},82%,${L}%,${o})`, a); }
    blob(x, y, r * .30, r * .30, `hsla(${hue},95%,90%,${o})`);
  }
  function person(q, x, y, s, face) {
    const a = q.age, big = a < 16 ? .46 + a * .032 : 1, z = s * big, old = a > 60, f = q.sex === 'f', a1 = CLOTH[(q.id * 3 + q.body) % 10], a2 = CLOTH[(q.id * 7 + q.body * 3 + 4) % 10], skin = col(SKIN[q.id % 4]);
    c.save(); c.translate(x, y); c.scale(z * (face || 1), z); if (old) c.transform(1, 0, -.10, 1, 0, 0);
    blob(3, 0, 10, 2.6, 'rgba(40,14,30,.25)');
    c.fillStyle = skin; c.fillRect(-4, -4, 3, 4); c.fillRect(1.6, -4, 3, 4);
    if (f) {
      c.beginPath(); c.moveTo(-4.6, -23); c.quadraticCurveTo(-7, -10, -10, -2); c.quadraticCurveTo(0, 1.6, 10, -2); c.quadraticCurveTo(7, -10, 4.6, -23); c.fillStyle = col(a1); c.fill();
      c.beginPath(); c.moveTo(2, -23); c.quadraticCurveTo(4, -10, 4, -.8); c.lineTo(10, -2); c.quadraticCurveTo(7, -10, 4.6, -23); c.fillStyle = col(a1, .8); c.fill();
      c.strokeStyle = col('#f3c64a'); c.lineWidth = 1.3; c.beginPath(); c.moveTo(-9.6, -3.4); c.quadraticCurveTo(0, .2, 9.6, -3.4); c.stroke();
    } else {
      poly([[-6, -14], [-7.6, -3], [-.6, -3], [0, -10], [.8, -3], [7.6, -3], [6, -14]], col('#f7ecd4'));
      c.beginPath(); c.moveTo(-6, -27); c.quadraticCurveTo(-8, -18, -7.4, -11); c.lineTo(7.4, -11); c.quadraticCurveTo(8, -18, 6, -27); c.closePath(); c.fillStyle = col(a1); c.fill();
      c.fillStyle = col(a1, .8); c.beginPath(); c.moveTo(2.6, -27); c.lineTo(3.4, -11); c.lineTo(7.4, -11); c.quadraticCurveTo(8, -18, 6, -27); c.fill(); c.fillStyle = col(a2); c.fillRect(-7.4, -15, 14.8, 2.2);
    }
    c.strokeStyle = skin; c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(5.2, -24); c.quadraticCurveTo(10, -20, 9.4, -15); c.moveTo(-5.2, -24); c.quadraticCurveTo(-8.4, -19, -7.4, -14); c.stroke();
    if (f) { c.beginPath(); c.moveTo(-5.4, -27); c.quadraticCurveTo(0, -30, 5.4, -27); c.lineTo(4.6, -20); c.lineTo(-4.6, -20); c.closePath(); c.fillStyle = col(a2); c.fill(); }
    c.fillStyle = skin; c.fillRect(-1.6, -30, 3.2, 4); blob(0, -34, 5.2, 5.9, skin);
    c.fillStyle = col(old ? '#e9e4da' : '#20130f');
    if (f) { c.beginPath(); c.moveTo(4.4, -36.6); c.quadraticCurveTo(2, -41.6, -3.4, -39.8); c.quadraticCurveTo(-8.6, -36, -6, -28.6); c.quadraticCurveTo(-4, -32, -2.6, -36.8); c.closePath(); c.fill(); if (a > 15) { c.fillStyle = col(a1, 1.05); c.beginPath(); c.moveTo(1.4, -40.8); c.quadraticCurveTo(-8.4, -42.4, -8.8, -32); c.quadraticCurveTo(-9.4, -25, -7, -20); c.lineTo(-3.8, -22); c.quadraticCurveTo(-6.4, -30, -2.8, -36.6); c.closePath(); c.fill(); } }
    else if (a > 17) { blob(-.4, -38.6, 6.8, 4, col(a2)); blob(-1.4, -40.2, 5, 2.8, col(a2, 1.15)); if (old) { c.fillStyle = col('#e9e4da'); c.beginPath(); c.arc(1.2, -31, 3.9, .1, Math.PI * .86); c.fill(); } }
    else { c.beginPath(); c.arc(-.6, -35.4, 5.4, Math.PI * .86, Math.PI * 1.98); c.fill(); }
    blob(2.7, -34.4, 1.3, .8, col('#fff6e6')); blob(3, -34.4, .65, .75, '#1a0d0a');
    if (f && a > 15) blob(4.2, -36.2, .7, .7, col('#c8321f'));
    if (old) { c.strokeStyle = col('#5b3a20'); c.lineWidth = 1.5; c.beginPath(); c.moveTo(10.4, -18); c.lineTo(11.6, 0); c.stroke(); }
    c.restore();
    const bob = still ? 0 : Math.sin(clock * 2 + q.id) * 1.2 * s;
    flower(x, y - (49 * z) + bob, (q.me ? 7.4 : 5.4) * s * Math.max(.72, big), q.hue, q.petals, view.mode === 'between' ? .25 : .95);
    if (q.me) { c.strokeStyle = `hsla(${q.hue},90%,88%,.95)`; c.lineWidth = 1.2 * s; c.beginPath(); c.arc(x, y - 49 * z + bob, 10 * s * Math.max(.72, big), 0, TAU); c.stroke(); }
  }

  function crowd() {
    const out = [], held = {};
    (view.options || []).forEach(o => { if (o.npc !== null && o.npc !== undefined) held[o.npc] = o.place; });
    for (const q of view.people) {
      let x, f, face = 1;
      if (view.focus && q.id === view.focus.npc) { const p = seat(view.focus.place); x = p[0] + 17; f = p[1]; face = -1; }
      else if (view.focus && q.me) { const p = seat(view.focus.place); x = p[0] - (view.focus.npc === null || view.focus.npc === undefined ? 4 : 15); f = p[1] + .004; }
      else if (held[q.id]) { const p = seat(held[q.id]); x = p[0] + 8; f = p[1]; }
      else {
        const H = HOUSE[q.house], n = q.id * 17 + q.house, spot = noise(n) < .45 || q.me ? [H.x, H.f + .05] : Object.values(PLACE)[Math.floor(noise(n + 3) * 6)];
        const d = still ? 0 : clock * (.05 + .05 * noise(n)) + n; x = spot[0] + (noise(n + 1) - .5) * 96 + Math.sin(d) * 26; f = Math.min(.97, Math.max(.04, spot[1] + (noise(n + 2) - .35) * .10)); face = Math.cos(d) > 0 ? 1 : -1;
        if (Math.abs(x - riverX(f)) < riverW(f) + 16) x = riverX(f) + riverW(f) + 34;
        if (view.focus) { const p = seat(view.focus.place), dx = x - p[0], far = 92; if (Math.abs(dx) < far && Math.abs(f - p[1]) < .16) x = p[0] + (dx < 0 ? -1 : 1) * (far + Math.abs(dx) * .5); }
        x = Math.min(980, Math.max(24, x));
      }
      out.push({ f, d() { const p = P(x, f); q.at = p; person(q, p.x, p.y, p.s, face); } });
    }
    return out;
  }

  // ---------- a frame ----------
  function frame() {
    const to = view.focus ? (() => { const s = seat(view.focus.place), p = P(s[0], s[1]); return { x: p.x, y: p.y - 34 * p.s, z: view.mode === 'day' ? 2.15 : 1.5 }; })() : { x: w / 2, y: h / 2, z: 1 };
    const ease = q => (still ? 1 : 1 - Math.exp(-q * dt)), e = camSet ? ease(1.9) : 1; camSet = true;
    cam.z += (to.z - cam.z) * e; cam.x += (to.x - cam.x) * e; cam.y += (to.y - cam.y) * e;
    t += (view.t - t) * ease(1.1); ap += (apTo - ap) * ease(1.2); dark += ((view.mode === 'between' ? 1 : 0) - dark) * ease(1.7);
    const H = hour(t); amb = view.mode === 'observer' ? [1.06, 1.04, 1.0] : mix(H.amb, [.085, .07, .15], dark);
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, w, h); c.save();
    const cx = Math.max(w / 2 / cam.z, Math.min(w - w / 2 / cam.z, cam.x)), cy = Math.max(h / 2 / cam.z, Math.min(h - h / 2 / cam.z, cam.y));
    c.translate(w / 2, h / 2); c.scale(cam.z, cam.z); c.translate(-cx, -cy);
    sky(H); hills(); ground(H);
    const things = HOUSE.map((q, i) => ({ f: q.f, d: () => house(i, view.lit && view.lit[i] ? view.lit[i].color : null) }));
    things.push({ f: .47, d: banyan }, { f: .61, d: market }, { f: .385, d: council }, { f: .665, d: boat });
    view.marks.forEach(m => MARKS[m.k] && things.push({ f: MARKS[m.k].f, d: () => MARKS[m.k].d(m) }));
    things.concat(crowd()).sort((a, b) => a.f - b.f).forEach(x => x.d());
    if (view.links) links();
    picks = [];
    if (view.mode === 'between') motes();
    (view.options || []).forEach((o, i) => { const s = seat(o.place), p = P(s[0], s[1]); pin(p.x, p.y - 74 * p.s, i, o.color); });
    (view.lights || []).forEach((l, i) => { const q = HOUSE[l.house], p = P(q.x + (l.shift || 0), q.f); pin(p.x, p.y - (q.s ? 112 : 84) * p.s, i, l.color); });
    c.restore();
    if (ap < .985) { const r = Math.hypot(w, h) * .56 * Math.max(0, ap); c.beginPath(); c.rect(0, 0, w, h); c.arc(w / 2, h / 2, r, 0, TAU, true); c.fillStyle = '#08060e'; c.fill(); }
  }
  function pin(x, y, i, color) {
    const r = 13 * Math.max(.9, k), b = still ? 0 : Math.sin(clock * 2.4 + i) * 2.4; y += b;
    c.beginPath(); c.moveTo(x - r * .5, y + r * .8); c.lineTo(x, y + r * 1.7); c.lineTo(x + r * .5, y + r * .8); c.fillStyle = color; c.fill(); blob(x, y, r, r, color); blob(x, y, r * .74, r * .74, '#fffaf0');
    c.fillStyle = '#1c1018'; c.font = `700 ${Math.round(r * 1.05)}px Mukta, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(i + 1), x, y + 1);
    picks.push({ x: (x - w / 2) , y: (y - h / 2), r: r * 1.9, i });
  }
  function motes() {
    const best = view.lights && view.lights[0] ? P(HOUSE[view.lights[0].house].x, HOUSE[view.lights[0].house].f) : null;
    for (let i = 0; i < 40; i++) { const u = (noise(i) + (still ? 0 : clock * .025 * (1 + noise(i + 2)))) % 1; let x = noise(i + 11) * w, y = noise(i + 23) * h; if (best) { x += (best.x - x) * u * u; y += (best.y - 20 * k - y) * u * u; } blob(x, y, 1.5 * k, 1.5 * k, css([255, 236, 210], .5 * Math.sin(u * Math.PI))); }
    const me = view.soul; if (me) flower(w * .5 + (still ? 0 : Math.sin(clock * .5) * 18), h * .62 + (still ? 0 : Math.cos(clock * .7) * 9), 15 * k, me.hue, me.petals, .95);
  }
  function links() {
    c.lineWidth = 1.3; const at = {}; view.people.forEach(q => { if (q.at) at[q.id] = q; });
    view.links.forEach(l => { const a = at[l.a], b = at[l.b]; if (!a || !b) return; c.strokeStyle = l.color; c.globalAlpha = .5; c.beginPath(); c.moveTo(a.at.x, a.at.y - 46 * a.at.s); c.quadraticCurveTo((a.at.x + b.at.x) / 2, Math.min(a.at.y, b.at.y) - 110 * k, b.at.x, b.at.y - 46 * b.at.s); c.stroke(); c.globalAlpha = 1; });
  }

  function size() {
    const r = cv.getBoundingClientRect(); w = Math.max(10, r.width); h = Math.max(10, r.height); dpr = Math.min(2, root.devicePixelRatio || 1);
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    hz = h * (h > w * 1.05 ? .33 : .36); k = Math.max(.5, Math.min(1.5, Math.min(w / 860, (h - hz) / 400))); camSet = false;
  }
  let last = 0;
  function loop(now) { requestAnimationFrame(loop); if (now - last < 32 || document.hidden) return; dt = Math.min(.25, (now - last) / 1000); clock += Math.min(.1, dt); last = now; frame(); dt = 0; }

  W.init = function (el, pick) {
    cv = el; c = cv.getContext('2d'); onPick = pick; size();
    const ro = new ResizeObserver(() => { size(); frame(); }); ro.observe(cv);
    const hit = e => { if (cam.z > 1.05) return null; const r = cv.getBoundingClientRect(), x = e.clientX - r.left - w / 2, y = e.clientY - r.top - h / 2; return picks.find(p => Math.hypot(p.x - x, p.y - y) < p.r) || null; };
    cv.addEventListener('click', e => { const p = hit(e); if (p) return onPick('pin', p.i); if (view.mode === 'observer') { const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; const q = view.people.filter(q => q.at).map(q => ({ q, d: Math.hypot(q.at.x - x, q.at.y - 25 * q.at.s - y) })).sort((a, b) => a.d - b.d)[0]; if (q && q.d < 34) onPick('soul', q.q.id); } });
    cv.addEventListener('mousemove', e => { cv.style.cursor = hit(e) || view.mode === 'observer' ? 'pointer' : 'default'; });
    requestAnimationFrame(loop);
  };
  W.set = v => { const at = {}; view.people.forEach(q => { at[q.id] = q.at; }); view = Object.assign({ marks: [], people: [], options: [], lights: [], focus: null, lit: null, links: null, t: view.t, mode: 'day' }, v); view.people.forEach(q => { q.at = at[q.id]; }); };
  W.aperture = (from, to) => { if (from !== null) ap = from; apTo = to; };
  W.draw = () => frame();

  W.mark = function (hue, petals, size, dark) {      // the same flower, for the page
    let p = ''; for (let i = 0; i < petals; i++) p += `<ellipse cx="0" cy="-6.2" rx="3" ry="5.6" transform="rotate(${i * 360 / petals})" fill="hsl(${hue} 80% ${dark ? 42 : 60}%)"/>`;
    return `<svg class="mark" viewBox="-13 -13 26 26" width="${size}" height="${size}" aria-hidden="true">${p}<circle r="2.9" fill="hsl(${hue} 95% 92%)"/></svg>`;
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
