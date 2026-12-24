/* VASANA: the simulation. No DOM in here, so it can be tested in Node.
   All state lives in one plain-JSON object, G, so a game can be saved whole. */
(function (root) {
  'use strict';
  const V = root.V = root.V || {};

  const D = V.D = ['wealth', 'love', 'respect', 'power', 'safety'];
  const AGES = V.AGES = [6, 11, 17, 22, 28, 34, 40, 46, 52, 58, 64];
  const HARM = V.HARM = { wealth: 'cheat', love: 'betray', respect: 'shame', power: 'evict', safety: 'abandon' };
  const KIND = V.KIND = { wealth: 'share', love: 'stay', respect: 'honour', power: 'free', safety: 'shelter' };
  const DESIRE_OF = {};
  D.forEach(d => { DESIRE_OF[HARM[d]] = d; DESIRE_OF[KIND[d]] = d; });
  const isHarm = k => D.some(d => HARM[d] === k);

  // Tuning. Everything that decides how fast a soul binds or loosens is here.
  const T = V.T = {
    souls: 30, indulge: 9, suppressShow: -4, suppressBury: 9, aware: -9, inquire: -15,
    revenge: 10, release: -10, sit: 3, carryClarity: 0.6, maxClarity: 10,
    freeEach: 14, freeSum: 50
  };

  const HOUSES = V.HOUSES = [
    { trait: 'wealth', name: "the trader's house" }, { trait: 'love', name: "the potter's house" },
    { trait: 'respect', name: "the teacher's house" }, { trait: 'power', name: "the headman's house" },
    { trait: 'safety', name: 'the house on the rise' }, { trait: 'wealth', name: "the goldsmith's house" },
    { trait: 'love', name: 'the house by the well' }, { trait: 'respect', name: "the healer's house" },
    { trait: 'power', name: 'the mill house' }, { trait: 'safety', name: "the ferryman's house" }
  ];
  const START_COIN = { wealth: 5, power: 4, respect: 3, love: 2, safety: 2 };

  const NAMES = {
    m: 'Hari Devan Arun Mohan Kabir Ravi Gopal Suresh Bala Ishaan Naren Vikram Madhav Omkar Raghu Shankar Tarun Uday Yash Anand Bhaskar Chetan Dinesh Eshan Girish Jagan Kiran Lalit Manoj Nikhil Prakash Sagar Varun Keshav Tilak'.split(' '),
    f: 'Meera Lata Sita Gauri Anjali Kamala Radha Uma Nandini Parvati Savitri Tara Usha Vidya Yamuna Asha Bhavna Chitra Devika Esha Ganga Indu Jaya Kavita Leela Malati Nirmala Padma Rekha Shanti Sudha Vasanti Hema Pushpa Revati'.split(' ')
  };

  // ---------- small helpers ----------
  const rnd = V.rnd = G => {
    G.r = (G.r + 0x6D2B79F5) | 0;
    let t = Math.imul(G.r ^ (G.r >>> 15), 1 | G.r);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const pick = (G, a) => a[Math.floor(rnd(G) * a.length)];
  const weighted = (G, a, f) => {
    const w = a.map(x => Math.max(0.0001, f(x)));
    let r = rnd(G) * w.reduce((x, y) => x + y, 0);
    for (let i = 0; i < a.length; i++) { r -= w[i]; if (r <= 0) return a[i]; }
    return a[a.length - 1];
  };
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const age = V.age = (G, s) => G.year - s.born;
  const key = V.key = s => s.id + '.' + (s.bodies.length - 1);       // one soul in one body
  const isRef = (ref, s) => !!ref && s.alive && ref === key(s);
  const byRef = V.byRef = (G, ref) => { if (!ref) return null; const s = G.souls[+ref.split('.')[0]]; return isRef(ref, s) ? s : null; };
  const me = V.me = G => G.souls[0];
  const total = V.total = (G, d) => me(G).groove[d] + me(G).buried[d];
  const living = G => G.souls.filter(s => s.alive);
  const topDesire = V.topDesire = s => D.reduce((a, b) => (s.groove[b] + (s.buried ? s.buried[b] : 0) > s.groove[a] + (s.buried ? s.buried[a] : 0) ? b : a));

  function freshName(G, sex) {
    const taken = new Set(living(G).map(s => s.name).concat(G.past.map(p => p.name)));
    const free = NAMES[sex].filter(n => !taken.has(n));
    return pick(G, free.length ? free : NAMES[sex]);
  }

  // ---------- a new world ----------
  V.newGame = function (seed) {
    const G = { v: 1, r: seed | 0, seed: seed | 0, year: 100, souls: [], deeds: [], landmarks: [], past: [], life: null, lifeNo: 0, phase: 'first', seen: {}, roots: { wealth: 0, love: 0, respect: 0, power: 0, safety: 0 }, mood: 0, news: [] };
    for (let i = 0; i < T.souls; i++) {
      const g = {}; D.forEach(d => { g[d] = 20 + Math.round(rnd(G) * 45); });
      G.souls.push({ id: i, hue: Math.round((i * 137.5) % 360), petals: 3 + (i % 6), alive: false, bodies: [], groove: g, buried: { wealth: 0, love: 0, respect: 0, power: 0, safety: 0 }, clarity: Math.floor(rnd(G) * 5), wait: G.year - 1 });
    }
    let n = 1;
    const place = (sex, a, house, extra) => {
      const s = G.souls[n++];
      embody(G, s, Object.assign({ sex, house, born: G.year - a }, extra || {}));
      s.lifespan = Math.max(s.lifespan, a + 3 + Math.floor(rnd(G) * 12));
      return s;
    };
    for (let h = 0; h < 9; h++) {
      const a = 21 + Math.floor(h * 2.6 + rnd(G) * 3);
      const w = place('f', a, h), m = place('m', a + 1 + Math.floor(rnd(G) * 6), h);
      w.spouse = key(m); m.spouse = key(w);
      if (h % 9 !== 0 && n < 26) place(h % 2 ? 'f' : 'm', clamp(a - 19 - Math.floor(rnd(G) * 3), 1, 24), h, { mother: key(w), father: key(m) });
    }
    return G;
  };

  function embody(G, s, o) {
    s.alive = true; s.sex = o.sex; s.house = o.house; s.born = o.born;
    s.name = freshName(G, o.sex);
    s.mother = o.mother || null; s.father = o.father || null; s.spouse = null; s.lastBirth = null;
    s.lifespan = 48 + Math.floor(rnd(G) * 34);
    s.bodies.push({ name: s.name, sex: s.sex, born: s.born, died: null, house: s.house });
  }

  function release(G, s) {            // the physical body is lost; the rest travels on
    s.alive = false; s.bodies[s.bodies.length - 1].died = G.year; s.wait = G.year;
  }

  const balancedSex = G => {
    const young = living(G).filter(s => age(G, s) < 42);
    const f = young.filter(s => s.sex === 'f').length, m = young.length - f;
    return f < m ? 'f' : m < f ? 'm' : (rnd(G) < 0.5 ? 'f' : 'm');
  };

  const mothers = (G, gap) => living(G).filter(s => s.sex === 'f' && s.id !== 0 && age(G, s) >= 19 && age(G, s) <= 43 && (!gap || s.lastBirth === null || G.year - s.lastBirth >= gap));

  function bear(G, soul, mother) {
    const father = byRef(G, mother.spouse);
    embody(G, soul, { sex: balancedSex(G), house: mother.house, born: G.year, mother: key(mother), father: father ? key(father) : null });
    mother.lastBirth = G.year;
    return soul;
  }

  // how strongly two souls are tied by what they have done to each other
  const tie = (G, a, b) => G.deeds.reduce((n, d) => n + (d.status === 'open' && ((d.by === a && d.to === b) || (d.by === b && d.to === a)) ? d.w : 0), 0);

  const related = (G, a, b) => {
    const ka = key(a), kb = key(b);
    return a.mother === kb || a.father === kb || b.mother === ka || b.father === ka ||
      (a.mother && a.mother === b.mother) || (a.father && a.father === b.father);
  };

  // ---------- time passes for everyone ----------
  const NPC_DID = {
    cheat: "cheated {n}", betray: "broke a promise to {n}", shame: "shamed {n} in public", evict: "took {n}'s ground", abandon: "left {n} outside",
    share: "gave {n} more than was owed", stay: "stayed up nights with {n}", honour: "spoke up for {n}", free: "let {n} go free of a debt", shelter: "took {n} in"
  };

  const passYears = V.passYears = function (G, years) {
    const out = [];
    for (let y = 0; y < years; y++) {
      G.year++;
      const L = G.life, mySpouse = L && me(G).alive ? L.spouse : null;
      for (const s of living(G)) {
        if (s.id !== 0 && age(G, s) >= s.lifespan) { out.push({ t: 'death', id: s.id, name: s.name, key: key(s), rel: L && me(G).alive ? relation(G, s, true) : null }); release(G, s); }
      }
      for (const s of G.souls.filter(s => !s.alive && s.id !== 0 && G.year - s.wait >= 2)) {
        if (rnd(G) > 0.4) continue;
        const ms = mothers(G, 2).filter(m => key(m) !== mySpouse);
        if (!ms.length) continue;
        const m = weighted(G, ms, m => 1 + tie(G, s.id, m.id) + s.groove[HOUSES[m.house].trait] / 30 + (me(G).alive && m.house === me(G).house ? 0.6 * tie(G, s.id, 0) : 0));
        const before = s.bodies.length ? s.bodies[s.bodies.length - 1].name : null;
        bear(G, s, m);
        out.push({ t: 'birth', id: s.id, name: s.name, sex: s.sex, mother: m.name, house: s.house, before });
      }
      for (const s of living(G)) {
        if (s.id === 0 || s.sex !== 'm' || age(G, s) < 21 || byRef(G, s.spouse) || rnd(G) > 0.3) continue;
        const c = living(G).filter(o => o.id !== 0 && o.sex === 'f' && age(G, o) >= 19 && !byRef(G, o.spouse) && Math.abs(age(G, o) - age(G, s)) < 14 && !related(G, s, o));
        if (!c.length) continue;
        const w = pick(G, c); w.spouse = key(s); s.spouse = key(w); w.house = s.house = emptiest(G);
      }
      spread(G);
      if (rnd(G) < 0.55) npcDeed(G, out);
    }
    return out;
  };

  const emptiest = G => {                // a new couple settles where there is room
    const n = HOUSES.map((h, i) => living(G).filter(s => s.house === i).length + (me(G).alive && me(G).house === i ? 3 : 0) + rnd(G));
    return n.indexOf(Math.min(...n));
  };

  function spread(G) {                   // a crowded house sends someone out to live elsewhere
    const p = me(G), L = G.life;
    for (let h = 0; h < HOUSES.length; h++) {
      const c = living(G).filter(s => s.house === h);
      if (c.length < 6) continue;
      const free = c.filter(s => s.id !== 0 && age(G, s) >= 20 && !(p.alive && (p.mother === key(s) || p.father === key(s) || (L && L.spouse === key(s)))));
      if (!free.length) continue;
      const s = pick(G, free), o = byRef(G, s.spouse), to = emptiest(G);
      s.house = to; if (o && o.id !== 0) o.house = to;
      living(G).forEach(k => { if (k.id !== 0 && age(G, k) < 15 && (k.mother === key(s) || k.father === key(s))) k.house = to; });
    }
  }

  function npcDeed(G, out) {
    const adults = living(G).filter(s => s.id !== 0 && age(G, s) >= 15);
    if (adults.length < 2) return;
    const a = pick(G, adults), others = adults.filter(o => o !== a);
    const b = weighted(G, others, o => 1 + 3 * tie(G, a.id, o.id)), d = topDesire(a);
    const harm = rnd(G) < clamp(0.3 + a.groove[d] / 200 - a.clarity / 18 + G.mood, 0.05, 0.92);
    a.groove[d] = clamp(a.groove[d] + (harm ? 4 : -5), 12, 95);
    a.clarity = clamp(a.clarity + (harm ? -0.3 : 0.5), 0, 9);
    const kind = harm ? HARM[d] : KIND[d];
    addDeed(G, { by: a.id, to: b.id, kind, did: NPC_DID[kind].replace('{n}', b.name), life: 0, w: 1 });
    const extra = G.deeds.filter(x => x.life === 0);
    if (extra.length > 70) G.deeds.splice(G.deeds.indexOf(extra[0]), 1);
    out.push({ t: 'deed', id: a.id, to: b.id, name: a.name, kind, harm, text: a.name + ' ' + NPC_DID[kind].replace('{n}', b.name) + '.' });
  }

  function addDeed(G, d) {
    const a = G.souls[d.by], b = G.souls[d.to];
    const x = Object.assign({ id: (G.deedNo = (G.deedNo || 0) + 1), year: G.year, byName: a.name, toName: b.name, byKey: key(a), toKey: key(b), status: 'open', returns: [], met: 0 }, d);
    G.deeds.push(x);
    return x;
  }

  // ---------- who is this to me? ----------
  const relation = V.relation = function (G, s, familyOnly) {
    const L = G.life, k = key(s), p = me(G);
    if (L) {
      if (p.mother === k) return 'your mother';
      if (p.father === k) return 'your father';
      if (L.spouse === k) return s.sex === 'f' ? 'your wife' : 'your husband';
      if (L.children.includes(k)) return s.sex === 'f' ? 'your daughter' : 'your son';
      if (p.mother && s.mother === p.mother) return s.sex === 'f' ? 'your sister' : 'your brother';
    }
    if (familyOnly) return null;
    const a = age(G, s);
    return a < 13 ? 'a child of ' + HOUSES[s.house].name : a > 62 ? 'old, of ' + HOUSES[s.house].name : 'of ' + HOUSES[s.house].name;
  };

  const ORD = ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth'];
  const lifeName = V.lifeName = (G, n) => n === G.lifeNo ? 'In this life' : n === G.lifeNo - 1 ? 'Last life' : 'In your ' + (ORD[n] || n + 'th') + ' life';

  const pastRel = V.pastRel = function (G, id) {
    for (let i = G.past.length - 1; i >= 0; i--) if (G.past[i].rel[id]) return Object.assign({ life: G.past[i].life }, G.past[i].rel[id]);
    return null;
  };

  // The line the player gets and the character does not.
  const knows = V.knows = function (G, id, only) {
    const s = G.souls[id];
    const mine = G.deeds.filter(d => d.life && d.life < G.lifeNo && ((d.by === 0 && d.to === id) || (d.to === 0 && d.by === id)));
    const open = mine.filter(d => d.status === 'open');
    const d = only || open.filter(x => isHarm(x.kind)).sort((a, b) => b.w - a.w || b.life - a.life)[0] || open[open.length - 1] || mine[mine.length - 1];
    const r = pastRel(G, id);
    if (d) {
      const name = d.by === 0 ? d.toName : d.byName, k = d.by === 0 ? d.toKey : d.byKey;
      const same = s.alive && key(s) === k;
      const rel = r && r.life === d.life ? ', your ' + r.rel : '';
      const who = d.life === G.lifeNo ? '' : same ? `You know this light, and this face. It is still ${name}${rel}, grown old. ` : `You know this light. ${lifeName(G, d.life)} this was ${name}${rel}. `;
      if (d.status !== 'open') return who + 'What was between you is finished.';
      return who + (d.by === 0 ? `You ${d.did}.` : `${name} ${d.did}.`);
    }
    if (r) return (s.alive && key(s) === r.key ? `You know this light, and this face. ${lifeName(G, r.life)} this was your ${r.rel}, and still is ${r.name}.` : `You know this light. ${lifeName(G, r.life)} this was ${r.name}, your ${r.rel}.`);
    return '';
  };

  // ---------- filling text ----------
  const fill = V.fill = function (G, text, npc, more) {
    if (!text) return text;
    const f = npc && npc.sex === 'f', L = G.life, sp = L && byRef(G, L.spouse), p = G.past[G.past.length - 1];
    const map = Object.assign({
      n: npc ? npc.name : 'someone', he: f ? 'she' : 'he', him: f ? 'her' : 'him', his: f ? 'her' : 'his', himself: f ? 'herself' : 'himself',
      He: f ? 'She' : 'He', His: f ? 'Her' : 'His', man: f ? 'woman' : 'man', boy: f ? 'girl' : 'boy', son: f ? 'daughter' : 'son',
      s: sp ? sp.name : 'the one you married', me: me(G).name || 'you', past: p ? p.name : 'someone',
      phe: p && p.sex === 'f' ? 'she' : 'he', phis: p && p.sex === 'f' ? 'her' : 'his', phim: p && p.sex === 'f' ? 'her' : 'him', parent: p && p.sex === 'f' ? 'mother' : 'father'
    }, more || {});
    return text.replace(/\{(\w+)\}/g, (m, k) => (k in map ? map[k] : m));
  };

  // ---------- choosing what happens next ----------
  V.wantFirst = function (G, d) {
    D.forEach(x => { me(G).groove[x] = x === d ? 58 : 28 + Math.round(rnd(G) * 14); });
    me(G).clarity = 2; G.firstWant = d;
    openBetween(G, null);
  };

  const canCourt = G => {
    const p = me(G), a = age(G, p);
    if (a < 19 || byRef(G, G.life.spouse)) return [];
    return living(G).filter(o => o.id !== 0 && o.sex !== p.sex && age(G, o) >= 19 && Math.abs(age(G, o) - a) < 13 && !byRef(G, o.spouse) && o.house !== p.house && !related(G, p, o));
  };

  function cast(G, who, taken) {
    const p = me(G), a = age(G, p), L = G.life;
    let c = living(G).filter(o => o.id !== 0);
    if (who === 'court') c = canCourt(G);
    else if (who === 'spouse') c = c.filter(o => key(o) === L.spouse);
    else if (who === 'child') c = c.filter(o => age(G, o) >= 4 && age(G, o) <= 15 && Math.abs(age(G, o) - a) <= 5);
    else if (who === 'family') c = c.filter(o => relation(G, o, true) && age(G, o) > 5);
    else if (who === 'poor') c = c.filter(o => age(G, o) >= 18 && o.house !== p.house && ['love', 'safety', 'respect'].includes(HOUSES[o.house].trait));
    else c = c.filter(o => age(G, o) >= 18 && key(o) !== L.spouse && o.house !== p.house);
    if (taken) c = c.filter(o => !taken.includes(o.id));
    if (!c.length) return null;
    return weighted(G, c, o => (L.used.includes('npc' + o.id) ? 0.3 : 1) + 2 * tie(G, 0, o.id) + (pastRel(G, o.id) ? 2 : 0));
  }

  function encounterFor(G, d, taken) {
    const L = G.life, a = L.age, S = V.story;
    const list = S.encounters.filter(e => e.d === d && a >= e.ages[0] && a <= e.ages[1] && !L.used.includes(e.k) && !(e.mark && G.landmarks.some(m => m.k === e.mark)) && !(e.who === 'court' && L.spouse) && !(e.needSpouse && !byRef(G, L.spouse)));
    if (!list.length) return null;
    const order = list.map(e => ({ e, w: (e.who === 'court' ? 6 : e.mark ? 5 : 1) / (1 + 2 * (G.seen[e.k] || 0)) }));
    while (order.length) {
      const o = weighted(G, order, x => x.w), npc = cast(G, o.e.who, taken);
      if (npc) return { e: o.e.k, npc: npc.id, d, place: o.e.pl, call: fill(G, o.e.call, npc) };
      order.splice(order.indexOf(o), 1);
    }
    return null;
  }

  function hub(G) {
    const L = G.life, opts = [], taken = [];
    const ds = D.slice().sort((a, b) => total(G, b) - total(G, a));
    const want = [ds[0]];
    const rest = ds.slice(1);
    while (rest.length) { const d = weighted(G, rest, x => 5 + total(G, x)); want.push(d); rest.splice(rest.indexOf(d), 1); }
    if (canCourt(G).length && (L.idx === 3 || L.idx === 4) && !L.spouse) { want.splice(want.indexOf('love'), 1); want.unshift('love'); }
    const need = L.age >= 11 ? 2 : 3;
    for (const d of want) {
      if (opts.length >= need) break;
      const o = encounterFor(G, d, taken);
      if (o) { opts.push(o); taken.push(o.npc); }
    }
    if (L.age >= 11 || !opts.length) opts.push({ e: 'sit', npc: null, d: null, place: 'banyan', call: V.story.sitCall[L.idx % V.story.sitCall.length] });
    return opts;
  }

  // open threads whose other end is alive, grown, and not yet met in this life
  function threads(G) {
    const L = G.life;
    return G.deeds.filter(d => d.life && d.status === 'open' && d.met !== G.lifeNo && (d.by === 0 || d.to === 0)
      && (d.life < G.lifeNo || (G.year - d.year >= 18 && isHarm(d.kind) && d.by === 0)))
      .map(d => ({ d, o: G.souls[d.by === 0 ? d.to : d.by] }))
      .filter(x => x.o.alive && age(G, x.o) >= 16 && age(G, x.o) <= 86 && L.age >= 17);
  }

  V.next = function (G) {
    const L = G.life, p = me(G);
    L.idx++;
    if (L.idx >= AGES.length) return startDying(G);
    G.news = tellNews(G, passYears(G, AGES[L.idx] - L.age));
    L.age = AGES[L.idx];
    const S = V.story, i = L.idx;

    if (L.free) return setScene(G, S.build(G, 'drift', null, { i: L.drift = (L.drift || 0) + 1 }));
    if (i >= 2 && canBeFree(G) && !L.asked) { L.asked = true; return setScene(G, S.build(G, 'root', null)); }

    if (G.lifeNo > 1 && i <= 1) {
      const last = G.past[G.past.length - 1];
      const sp = byRef(G, last.spouse), kid = last.children.map(k => byRef(G, k)).find(k => k && age(G, k) >= 16);
      if (i === 0 && sp && sp.id !== 0 && age(G, sp) >= 30) return setScene(G, S.build(G, 'widow', sp));
      if (kid && !L.used.includes('mychild')) return setScene(G, S.build(G, 'mychild', kid));
      if (!L.used.includes('tale')) return setScene(G, S.build(G, 'tale', null));
    }
    const spouse = byRef(G, L.spouse);
    if (spouse && !L.children.length && i >= 4 && i <= 6 && age(G, p.sex === 'f' ? p : spouse) <= 45) {
      const wait = G.souls.filter(s => !s.alive);
      if (wait.length) {
        const c = wait.reduce((a, b) => (tie(G, 0, b.id) + (pastRel(G, b.id) ? 1 : 0) + (knownNow(G, b.id) ? 0.5 : 0) > tie(G, 0, a.id) + (pastRel(G, a.id) ? 1 : 0) + (knownNow(G, a.id) ? 0.5 : 0) ? b : a));
        const wasRel = L.kin[c.id];
        const m = p.sex === 'f' ? p : spouse;
        bear(G, c, m); c.house = p.house; c.father = p.sex === 'f' ? key(spouse) : key(p); c.mother = key(m);
        L.children.push(key(c));
        return setScene(G, S.build(G, 'child', c, { was: wasRel }));
      }
    }
    if (i === 9 && L.mask) return setScene(G, S.build(G, 'mask', null));

    const slots = G.lifeNo > 1 ? [2, 4, 6, 8, 10] : [8];
    if (slots.includes(i)) {
      const marks = G.landmarks.filter(m => m.life < G.lifeNo && L.metMarks.indexOf(m.k) < 0);
      const ts = threads(G);
      const all = marks.map(m => ({ w: 3.4, m })).concat(ts.map(t => ({ w: (t.d.w + (isHarm(t.d.kind) ? 1.2 : 0.4)) * (L.back.includes(t.o.id) ? 0.35 : 1), t })));
      if (all.length) {
        const c = weighted(G, all, x => x.w * x.w);
        if (c.m) { L.metMarks.push(c.m.k); return setScene(G, S.build(G, 'mark_' + c.m.k, null, { mark: c.m })); }
        c.t.d.met = G.lifeNo; L.back.push(c.t.o.id);
        return setScene(G, S.build(G, 'return', c.t.o, { deed: c.t.d }));
      }
    }
    if (i === 6 || (i === 8 && rnd(G) < 0.5)) {                       // someone wrongs you, for reasons of their own
      const c = living(G).filter(o => o.id !== 0 && age(G, o) >= 20 && !relation(G, o, true));
      if (c.length) return setScene(G, S.build(G, 'wrong', weighted(G, c, o => o.groove[topDesire(o)] / 20 + tie(G, 0, o.id))));
    }
    G.phase = 'hub'; G.options = hub(G); G.scene = null;
    return G;
  };

  const knownNow = (G, id) => G.life.used.includes('npc' + id) || G.life.kin[id];

  V.go = function (G, i) {
    const o = G.options[i];
    G.options = null;
    return setScene(G, V.story.build(G, o.e, o.npc === null ? null : G.souls[o.npc]));
  };

  function setScene(G, sc) {
    const L = G.life;
    L.used.push(sc.k); G.seen[sc.k] = (G.seen[sc.k] || 0) + 1;
    if (sc.npc !== null) { L.used.push('npc' + sc.npc); }
    sc.choices.forEach(c => {
      let cost = c.cost || 0, why = '';
      if (c.mode === 'aware') {
        if (L.fear && L.fear.d === sc.d) { cost++; why = 'fear'; }
        if (L.mask && L.mask.d === sc.d && L.mask.grip >= 2) { cost++; why = why || 'mask'; }
      }
      c.cost = cost; c.why = why; c.can = me(G).clarity >= cost;
    });
    G.scene = sc; G.phase = 'scene'; G.outcome = null;
    return G;
  }

  // ---------- acting ----------
  V.choose = function (G, i) {
    const sc = G.scene, c = sc.choices[i], L = G.life, p = me(G);
    if (!c || !c.can) return G;
    const npc = sc.npc === null ? null : G.souls[sc.npc], notes = [];
    p.clarity = clamp(p.clarity - c.cost + (c.clarity || 0), 0, T.maxClarity);
    const move = (d, by, bury) => {
      if (!d) return;
      const was = p.groove[d];
      p.groove[d] = clamp(was + by, 0, 100);
      if (bury) p.buried[d] = clamp(p.buried[d] + bury, 0, 60);
      notes.push({ d, by: p.groove[d] - was, bury: bury || 0 });
    };
    L.modes[c.mode] = (L.modes[c.mode] || 0) + 1;
    const d = c.d || sc.d;
    if (c.mode === 'indulge') { move(d, c.by || T.indulge); feed(G, d, notes); }
    else if (c.mode === 'suppress') move(d, T.suppressShow, T.suppressBury);
    else if (c.mode === 'aware') { move(d, c.by || T.aware); if (L.fear && L.fear.d === d) { L.fear = null; notes.push({ say: 'The fear you were born with has nothing left to say.' }); } }
    else if (c.mode === 'inquire') { move(d, T.inquire); G.roots[d] = Math.min(3, G.roots[d] + 1); }
    else if (c.mode === 'revenge') move(d, T.revenge);
    else if (c.mode === 'leave') move('safety', 4);
    else if (c.mode === 'release') move(d, T.release);
    else if (c.by) move(d, c.by);

    if (c.coin) L.coin = clamp(L.coin + c.coin, 0, 10);
    if (c.standing) L.standing = clamp(L.standing + c.standing, 0, 10);
    if (c.deed && npc) addDeed(G, { by: c.deedBy === 'npc' ? npc.id : 0, to: c.deedBy === 'npc' ? 0 : npc.id, kind: c.deed, did: c.did, life: G.lifeNo, w: c.w || 2 });
    if (c.deedOn) { const o = byRef(G, L[c.deedOn]); if (o) addDeed(G, { by: 0, to: o.id, kind: c.deed2, did: c.did2, life: G.lifeNo, w: 3 }); }
    if (c.landmark) G.landmarks.push({ k: c.landmark, life: G.lifeNo, name: p.name, year: G.year, other: npc ? npc.name : '' });
    if (sc.mark) { const m = G.landmarks.find(x => x.k === sc.mark); if (m) (m.returns = m.returns || []).push({ life: G.lifeNo, me: p.name, mode: c.mode, label: c.label }); }
    if (c.unmark) { G.oldMarks = (G.oldMarks || []).concat(G.landmarks.filter(m => m.k === c.unmark)); G.landmarks = G.landmarks.filter(m => m.k !== c.unmark); }
    if (c.marry && npc) { L.spouse = key(npc); npc.spouse = key(p); npc.house = p.house; notes.push({ say: `You and ${npc.name} are married before the rains.` }); }
    if (sc.deed) {
      const t = G.deeds.find(x => x.id === sc.deed);
      if (t) { t.returns.push({ life: G.lifeNo, name: npc.name, me: p.name, how: sc.how, mode: c.mode }); if (c.close) t.status = 'released'; }
    }
    if (c.free) L.free = true;
    if (sc.mem) L.memories.push({ text: sc.mem, d: d || topDesire(p), npc: sc.npc, name: npc ? npc.name : null, w: (c.mode === 'indulge' || c.mode === 'revenge' ? 14 : c.mode === 'suppress' ? 8 : 3) });
    G.outcome = { text: c.say, notes, mode: c.mode };
    G.phase = 'outcome';
    return G;
  };

  function feed(G, d, notes) {
    const L = G.life;
    L.fed[d] = (L.fed[d] || 0) + 1;
    if (L.mask && L.mask.d === d) L.mask.grip++;
    else if (L.fed[d] >= 2 && !L.mask) { L.mask = { d, grip: 1 }; notes.push({ say: `People have begun to call you ${V.story.masks[d].name}. It fits. It is a little hard to take off.` }); }
  }

  const canBeFree = V.canBeFree = G => D.every(d => total(G, d) <= T.freeEach) && D.reduce((n, d) => n + total(G, d), 0) <= T.freeSum;

  function tellNews(G, ev) {
    const L = G.life, out = [];
    for (const e of ev) {
      if (e.t === 'death') {
        if (e.rel) { L.kin[e.id] = { rel: e.rel, name: e.name }; out.push({ w: 3, id: e.id, text: `${e.name}, ${e.rel}, died.` }); }
        else if (L.used.includes('npc' + e.id)) out.push({ w: 1, id: e.id, text: `${e.name} died.` });
      } else if (e.t === 'birth') {
        const k = L.kin[e.id];
        if (k) out.push({ w: 4, id: e.id, know: true, text: `A ${e.sex === 'f' ? 'girl' : 'boy'} called ${e.name} was born in ${HOUSES[e.house].name}. You know that light. It was ${k.name}, ${k.rel}.` });
      }
    }
    out.forEach((x, i) => { x.i = i; });
    return out.sort((a, b) => b.w - a.w).slice(0, 2).sort((a, b) => a.i - b.i);
  }

  // ---------- dying ----------
  function startDying(G) {
    const L = G.life, p = me(G);
    passYears(G, 3 + Math.floor(rnd(G) * 9)); L.age = age(G, p);
    if (L.free) { G.dying = { list: [], i: 0 }; G.phase = 'dying'; return G; }
    const seen = new Set();
    const list = L.memories.map(m => ({ m, s: m.w + total(G, m.d) * 0.45 })).sort((a, b) => b.s - a.s)
      .filter(x => !seen.has(x.m.text) && seen.add(x.m.text)).slice(0, 4).map(x => x.m);
    G.dying = { list, i: 0 }; G.phase = 'dying';
    return G;
  }
  V.turnAway = function (G) {
    if (me(G).clarity < 1) return G;
    me(G).clarity--; G.dying.i++;
    if (G.dying.i >= G.dying.list.length) return endLife(G, null);
    return G;
  };
  V.dwell = G => endLife(G, G.dying.list[G.dying.i] || null);

  function endLife(G, thought) {
    const L = G.life, p = me(G), rel = {};
    const put = (ref, r) => { if (!ref) return; const id = +ref.split('.')[0], b = G.souls[id].bodies[+ref.split('.')[1]]; if (id && b) rel[id] = { rel: r, name: b.name, key: ref }; };
    put(p.father, 'father'); put(p.mother, 'mother');
    L.children.forEach(k => put(k, G.souls[+k.split('.')[0]].bodies[+k.split('.')[1]].sex === 'f' ? 'daughter' : 'son'));
    if (L.spouse) put(L.spouse, G.souls[+L.spouse.split('.')[0]].bodies[+L.spouse.split('.')[1]].sex === 'f' ? 'wife' : 'husband');
    const rec = { life: G.lifeNo, name: p.name, sex: p.sex, born: p.born, died: G.year, house: p.house, spouse: L.spouse, children: L.children, rel, thought, modes: L.modes, mask: L.mask, fed: L.fed, free: !!L.free, coin: L.coin, surfaced: null };
    if (!L.free) {
      if (thought) p.groove[thought.d] = clamp(p.groove[thought.d] + 5, 0, 100);
      const top = D.reduce((a, b) => (p.buried[b] > p.buried[a] ? b : a));
      if (p.buried[top] >= 8) rec.surfaced = top;
      D.forEach(d => { p.groove[d] = clamp(Math.round(p.groove[d] + p.buried[d] * 0.85), 0, 100); p.buried[d] = 0; });
      p.clarity = Math.round(p.clarity * T.carryClarity);
    }
    release(G, p); G.past.push(rec); G.phase = 'ledger'; G.dying = null;
    return G;
  }

  V.afterLedger = function (G) {
    const last = G.past[G.past.length - 1];
    if (last.free) { G.phase = 'observer'; G.life = null; G.obs = { log: [], years: 0, touched: 0 }; return G; }
    return openBetween(G, last.thought);
  };

  // ---------- the between, and the womb ----------
  function openBetween(G, thought) {
    G.life = null;
    const wait = G.lifeNo ? 2 + Math.floor(rnd(G) * 5) : 0;
    if (wait) passYears(G, wait);
    let guard = 0;
    while (mothers(G, 0).length < 3 && guard++ < 40) passYears(G, 1);
    const p = me(G), ms = mothers(G, 0).slice();
    const lights = ms.map(m => {
      const trait = HOUSES[m.house].trait, f = byRef(G, m.spouse);
      let score = p.groove[trait] / 100 + rnd(G) * 0.06, why = 'desire';
      if (thought && thought.d === trait) { score += 0.5; why = 'thought'; }
      const kin = living(G).filter(s => s.house === m.house).map(s => s.id);
      if (thought && thought.npc !== null && kin.includes(thought.npc)) { score += 0.55; why = 'person'; }
      const t = tie(G, 0, m.id) + (f ? tie(G, 0, f.id) : 0) + (pastRel(G, m.id) ? 1.5 : 0) + (f && pastRel(G, f.id) ? 1 : 0);
      if (t) { score += Math.min(0.45, t * 0.1); if (why === 'desire') why = 'thread'; }
      return { m: m.id, father: f ? f.id : null, house: m.house, d: trait, score, why };
    }).sort((a, b) => b.score - a.score);
    const first = lights.filter((l, i) => lights.findIndex(x => x.house === l.house) === i);
    const chosen = first.concat(first.length < 3 ? lights.filter(l => !first.includes(l)) : []).slice(0, 4).sort((a, b) => b.score - a.score);
    chosen.forEach((l, i) => { l.cost = i === 0 ? 0 : clamp(Math.ceil((chosen[0].score - l.score) * 5), 1, 5); l.bright = l.score / chosen[0].score; });
    G.lights = chosen; G.thought = thought; G.phase = 'between';
    return G;
  }

  V.enter = function (G, i) {
    const l = G.lights[i], p = me(G);
    if (!l || p.clarity < l.cost) return G;
    p.clarity -= l.cost;
    const last = G.past[G.past.length - 1] || null, mother = G.souls[l.m];
    bear(G, p, mother); p.lifespan = 999;
    G.lifeNo++;
    G.life = { n: G.lifeNo, idx: -1, age: 0, coin: clamp(START_COIN[l.d] - 1 + Math.floor(rnd(G) * 3), 0, 10), standing: 3, spouse: null, children: [], memories: [], used: [], modes: {}, fed: {}, mask: null, fear: null, talent: null, metMarks: [], back: [], kin: {}, free: false, asked: false };
    const L = G.life;
    if (last) {
      const worst = G.deeds.filter(d => d.life === last.life && isHarm(d.kind) && (d.by === 0 || d.to === 0)).sort((a, b) => b.w - a.w || b.id - a.id)[0];
      if (worst) L.fear = { d: DESIRE_OF[worst.kind], kind: worst.kind, mine: worst.by === 0, deed: worst.id };
      const fed = D.filter(d => last.fed[d]).sort((a, b) => last.fed[b] - last.fed[a])[0];
      if (fed) L.talent = fed;
      const m = last.modes, top = Object.keys(m).filter(k => ['indulge', 'suppress', 'aware', 'inquire', 'revenge', 'leave', 'release'].includes(k)).sort((a, b) => m[b] - m[a])[0];
      L.tendency = top || null;
    }
    G.birth = { why: l.why, d: l.d, m: l.m, father: l.father, house: l.house, picked: i, weather: Math.floor(rnd(G) * V.story.weather.length), surfaced: last ? last.surfaced : null };
    G.phase = 'birth'; G.lights = null;
    return G;
  };

  // ---------- the observer ----------
  V.watch = function (G, years) {
    const ev = passYears(G, years || 1);
    G.mood *= 0.8; G.obs.years += years || 1;
    G.obs.log = ev.concat(G.obs.log).slice(0, 14);
    return ev;
  };
  V.condition = function (G, k) {
    if (k === 'rain') { G.mood = -0.18; living(G).forEach(s => { s.groove.safety = clamp(s.groove.safety - 4, 12, 95); }); }
    if (k === 'drought') { G.mood = 0.2; living(G).forEach(s => { s.groove.safety = clamp(s.groove.safety + 6, 12, 95); s.clarity = clamp(s.clarity + 0.6, 0, 9); }); }
    if (k === 'festival') { G.mood = -0.1; living(G).forEach(s => { s.groove.love = clamp(s.groove.love - 3, 12, 95); s.groove.respect = clamp(s.groove.respect + 2, 12, 95); }); }
    G.obs.touched++;
    return G;
  };
  V.need = function (G, id) {            // the last trap: needing an outcome is a desire
    const s = G.souls[id];
    D.forEach(d => { me(G).groove[d] = 10; }); me(G).groove.love = 42; me(G).clarity = 6;
    G.fell = { name: s.name, life: G.lifeNo }; G.obs = null;
    return openBetween(G, { text: s.name + ', who needed help', d: 'love', npc: id, name: s.name, w: 10 });
  };

  V.isHarm = isHarm; V.DESIRE_OF = DESIRE_OF; V.addDeed = addDeed; V.living = living; V.tie = tie;
})(typeof globalThis !== 'undefined' ? globalThis : this);
