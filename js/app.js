/* VASANA: the page. Reads G, draws the panel, and tells the painted village what to show. */
{
  const V = globalThis.V, S = V.story, W = V.world, $ = id => document.getElementById(id), D = V.D;
  const SAVE = 'vasana-save-1';
  let G = null, screen = 'title', obs = { sel: null, run: true, timer: null }, canType = 0, prac = null;

  const curl = s => s.replace(/(^|[\s(])'/g, '$1‘').replace(/'/g, '’');
  const h = (tag, at, ...kids) => {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(at || {})) {
      if (v === null || v === undefined || v === false) continue;
      if (k === 'on') e.addEventListener('click', v); else if (k === 'svg') e.innerHTML = v; else if (k === 'style') e.style.cssText = v; else e.setAttribute(k, v === true ? '' : v);
    }
    kids.flat(4).forEach(x => { if (x !== null && x !== undefined && x !== false) e.append(typeof x === 'string' ? curl(x) : x); });
    return e;
  };
  const mark = (id, size, dark) => h('span', { style: 'display:inline-flex', svg: W.mark(G.souls[id].hue, G.souls[id].petals, size, dark) });
  const lower = s => s.charAt(0).toLowerCase() + s.slice(1);
  const ORD = ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth'];
  const nth = n => ORD[n] || n + 'th';
  const color = d => (d ? S.desires[d].color : '#2f8f8a');
  const homeName = i => V.HOUSES[i].name;

  // ---------- saving ----------
  const save = () => { try { localStorage.setItem(SAVE, JSON.stringify(G)); } catch (e) { /* the game plays on without it */ } };
  const load = () => { try { const g = JSON.parse(localStorage.getItem(SAVE)); return g && g.v === 1 && g.souls && g.souls.length >= 30 ? V.upgrade(g) : null; } catch (e) { return null; } };
  const wipe = () => { try { localStorage.removeItem(SAVE); } catch (e) { /* nothing to remove */ } };

  // ---------- the painted village ----------
  function people() { return V.living(G).map(s => ({ id: s.id, house: s.house, age: V.age(G, s), sex: s.sex, hue: s.hue, petals: s.petals, body: s.bodies.length - 1, me: s.id === 0 })); }
  const shade = (s, place, age) => ({ id: s.id, house: s.house, age, sex: s.sex, hue: s.hue, petals: s.petals, body: s.bodies.length - 1, me: s.id === 0, ghost: place });
  // who can be seen after dying: by a light body, by the dead, and by the one who watches it all
  function shades() {
    const sc = G.scene, all = V.ghosts(G).map(s => shade(s, s.ghost.place, s.ghost.age));
    if (G.phase === 'observer' || G.phase === 'linger') return all;
    if (['scene', 'outcome'].includes(G.phase)) return G.phase === 'scene' && sc.kind === 'ghost' && sc.sees ? all.filter(q => q.id === sc.npc) : [];
    return G.phase === 'hub' && G.life.light >= V.T.see ? all : [];
  }
  function stage() {
    const L = G && G.life, p = G && V.me(G);
    let hour = 'late', v = { mode: 'day', t: .8 }, cap = '';
    document.body.toggleAttribute('data-title', !G);
    if (!G) { W.set(Object.assign(v, { people: ghost.people, marks: [] })); document.body.dataset.hour = 'late'; $('caption').textContent = ''; return; }
    v.marks = G.landmarks.map(m => ({ k: m.k, old: G.year - m.year })); v.people = people().concat(shades());
    if (L) { v.t = Math.min(.96, .03 + L.age / 74 * .92); v.home = p.house; hour = L.age < 15 ? 'dawn' : L.age < 30 ? 'morning' : L.age < 45 ? 'noon' : L.age < 60 ? 'late' : 'dusk'; }
    if ((G.phase === 'scene' || G.phase === 'outcome') && G.scene) { v.focus = { place: G.scene.place, npc: G.scene.npc }; cap = W.placeName[G.scene.place]; cap = cap.charAt(0).toUpperCase() + cap.slice(1); }
    if (['scene', 'outcome'].includes(G.phase) && G.scene && G.scene.kind === 'ghost') { v.t = .95; hour = 'dusk'; }
    if (G.phase === 'linger') {
      const r = G.past[G.past.length - 1], p0 = V.me(G); v.t = .93; hour = 'dark'; v.home = r.house; v.focus = { place: r.stay.place, npc: null };
      v.people.push(shade(p0, r.stay.place, r.died - r.born)); cap = '';
    }
    if (G.phase === 'hub') v.options = G.options.map(o => ({ place: o.place, npc: o.npc, color: color(o.d) }));
    if (G.phase === 'birth') { v.t = .02; hour = 'dawn'; v.focus = { place: 'home', npc: G.birth.m }; v.home = G.birth.house; v.people = v.people.filter(q => !q.me); }
    if (['first', 'between', 'ledger'].includes(G.phase)) {
      v.mode = 'between'; v.t = 1; hour = 'dark'; v.soul = { hue: G.souls[0].hue, petals: G.souls[0].petals };
      if (G.phase === 'between') {
        v.lit = {}; const n = {};
        v.lights = G.lights.map(l => { n[l.house] = (n[l.house] || 0) + 1; v.lit[l.house] = v.lit[l.house] || { color: color(l.d), bright: Math.max(.35, l.bright) }; return { house: l.house, color: color(l.d), shift: (n[l.house] - 1) * 44 }; });
      }
    }
    if (G.phase === 'dying') { v.t = .97; hour = 'dusk'; }
    if (G.phase === 'observer') {
      v.mode = 'observer'; v.t = .5; hour = 'clear';
      const seen = {}; v.links = G.deeds.filter(d => d.status === 'open' && d.by && d.to).slice(-26).filter(d => { const k = [d.by, d.to].sort().join(); return !seen[k] && (seen[k] = 1); }).map(d => ({ a: d.by, b: d.to, color: color(V.DESIRE_OF[d.kind]) }));
    }
    W.set(v); document.body.dataset.hour = hour; $('caption').textContent = cap;
    V.sound.mind(G.phase === 'observer' || (L && L.free) ? 0 : D.reduce((n, d) => n + V.total(G, d), 0) / 260);
  }
  const ghost = (() => { const g = V.newGame(7); return { people: V.living(g).map(s => ({ id: s.id, house: s.house, age: V.age(g, s), sex: s.sex, hue: s.hue, petals: s.petals, body: 0 })) }; })();

  // what a body does, and what a soul has always done
  const trait = (n, all) => (V.age(G, n) > 15 || n.ghost ? S.cap(V.trade(n)) + '. ' : '') + V.fill(G, V.habit(n), n) + (all ? ', in every life.' : '.');

  // ---------- the band at the top: it fades as the wanting does ----------
  const FLAME = 'M17 0C20 13 32 21 32 37C32 48 25 54 17 54C9 54 2 48 2 37C2 28 8 25 10 17C13 20 14 22 14 25C18 18 18 9 17 0Z';
  function head() {
    const el = $('head'), L = G && G.life, p = G && V.me(G);
    if (!L || !['hub', 'scene', 'outcome', 'dying'].includes(G.phase)) return el.replaceChildren();
    if (L.free) return el.replaceChildren(h('div', { class: 'who' }, h('div', {}, h('h2', {}, p.name), h('p', {}, L.age + ' years. Nothing is owed.'))));
    const purse = L.coin < 2 ? 'An empty purse.' : L.coin < 5 ? 'Enough to eat.' : L.coin < 8 ? 'A full purse.' : 'More than you can carry.';
    const name = L.standing < 3 ? 'Few people greet you.' : L.standing < 6 ? 'People know your name.' : 'People stand when you come in.';
    const fade = d => Math.max(0, Math.min(1, (p.groove[d] - 4) / 22)).toFixed(2);
    const old = el.querySelector('.flames');
    const flames = old || h('ul', { class: 'flames', 'aria-label': 'What you want, and how much' }, D.map(d => h('li', { 'data-d': d }, h('span', { svg: `<svg viewBox="0 0 34 54" aria-hidden="true"><path d="${FLAME}" fill="${color(d)}" stroke="#fff3e6" stroke-width="1.2" stroke-opacity=".55" vector-effect="non-scaling-stroke"/></svg>` }), S.desires[d].name)));
    el.replaceChildren(
      h('div', { class: 'who' }, mark(0, 40), h('div', {}, h('h2', {}, `${p.name}, ${L.age}`), h('p', {}, `Your ${nth(G.lifeNo)} life, in ${homeName(p.house)}` + (L.mask ? `. They call you ${S.masks[L.mask.d].name}` : '') + '.'))),
      flames,
      h('div', { class: 'state' }, h('span', { style: 'opacity:' + fade('wealth') }, purse), h('span', { style: 'opacity:' + fade('respect') }, name),
        h('span', { 'aria-label': `Clarity ${p.clarity} of 10` }, 'Clarity', h('span', { class: 'drops' }, Array.from({ length: Math.max(5, p.clarity) }, (_, i) => h('i', { class: i < p.clarity ? 'on' : null })))),
        h('span', { title: `Lightness ${L.light} of 10` }, { heavy: 'A heavy body.', steady: 'A steady body.', light: 'A light body.' }[V.bodyWord(L)])));
    requestAnimationFrame(() => D.forEach(d => { const li = flames.querySelector(`[data-d=${d}]`); li.style.opacity = fade(d); li.setAttribute('title', `${S.desires[d].name}: ${p.groove[d]} of 100`); li.querySelector('path').style.transform = `scale(${(.45 + p.groove[d] / 180).toFixed(3)},${(.22 + p.groove[d] / 128).toFixed(3)})`; }));
  }

  // ---------- screens ----------
  const acts = list => h('ol', { class: 'acts' }, list.map((a, i) => h('li', {}, h('button', { type: 'button', 'data-n': i + 1, disabled: a.off, on: a.go }, h('i', { style: a.color ? `background:${a.color};color:#fff` : null }, String(i + 1)), h('span', {}, a.label, a.note ? h('small', {}, a.note) : null)))));
  const go = (label, fn, cls) => h('button', { type: 'button', class: cls || 'big', on: fn }, label);
  const para = (t, c) => (t ? h('p', { class: c || null }, t) : null);
  const step = fn => () => { if (Date.now() < canType) return; fn(); render(); };

  const SCREENS = {
    title() {
      const old = load();
      return [h('h1', { class: 'title' }, 'Vasana'), para('वासना', 'deva'),
        para('You are one soul among forty-eight, in three villages where a river meets a road. People here have come from everywhere. You will want things. You will do things to get them. Then you will die, and be born again next door to what you did.', 'lede'),
        para('Your character forgets every life. You won’t.'),
        h('div', { class: 'row' }, old ? go(`Continue your ${nth(Math.max(1, old.lifeNo))} life`, () => { G = old; screen = 'game'; render(); }) : null, go('Begin with sound', () => begin(true)), go('Begin in silence', () => begin(false))),
        h('p', { class: 'small', style: 'margin-top:20px' }, 'A life takes about ten minutes. A first prototype: three villages, forty-eight souls, five desires. Its ghosts and ancestors were suggested by a talk of Michio Kushi’s.')];
    },

    first() {
      return [h('h3', {}, 'Before anything, the dark'),
        para('You have no hands, no name, no age. You don’t know how long you’ve been here. There is only a kind of leaning, toward something, and it’s all you are.', 'lede'), para('What do you want?'),
        acts(D.map(d => ({ label: S.cap(S.desires[d].name), color: color(d), go: step(() => { V.wantFirst(G, d); W.aperture(null, 1); }) })))];
    },

    between() {
      const p = V.me(G), first = !G.lifeNo, th = G.thought, c = p.clarity;
      const scent = { wealth: 'It smells of silver and warm bread.', love: 'Someone in there is humming.', respect: 'People lower their voices near it.', power: 'Everything around it leans a little.', safety: 'It has very thick walls.' };
      const fell = G.fell; if (fell) delete G.fell;
      return [h('h3', {}, fell ? 'You needed it to go well' : 'The between'),
        fell ? para(`That was a desire. It was a kind one. The moment you reached for ${fell.name}, there was a hand to reach with, and someone it belonged to. The white goes out like a lamp.`, 'lede') : para(first ? 'Far below there are three villages, all dark, except where a child is on the way. Those houses are lit by whatever in them you are leaning toward.' : 'No body now. No name: it came off with the rest. The villages are dark except where a child is on the way, and those houses shine with whatever in them you still want.', 'lede'),
        !first && !fell ? para(th ? `You are still holding ${th.text}.` : 'You are holding nothing. It’s a strange feeling, like the top stair that isn’t there.') : null,
        para('The brightest pulls hardest. Turning toward another one takes clarity.'),
        acts(G.lights.map((l, i) => {
          const m = G.souls[l.m], f = l.father !== null ? G.souls[l.father] : null, k = !first ? V.knows(G, l.m) : '', can = c >= l.cost;
          const see = c >= 2 || first ? `${m.name}${f ? ' and ' + f.name : ''}, in ${homeName(l.house)}. ` : 'You can’t make out who is inside. ';
          return { label: i === 0 ? 'The brightest light' : i === 1 ? 'A light beside it' : i === 2 ? 'A fainter light' : 'A light at the edge', color: color(l.d), off: !can,
            note: scent[l.d] + ' ' + see + (c >= 4 && k ? k + ' ' : '') + (l.cost ? (can ? `Takes ${l.cost} clarity.` : `You reach for it and are pulled back. It would take ${l.cost} clarity.`) : ''), go: step(() => { V.enter(G, i); W.aperture(.02, 1); }) };
        }))];
    },

    birth() {
      const b = G.birth, p = V.me(G), m = G.souls[b.m], f = b.father !== null ? G.souls[b.father] : null, L = G.life, last = G.past[G.past.length - 1], th = last && last.thought;
      const why = !last ? `You leaned toward it in the dark: ${S.desires[G.firstWant].name}. This house was shining with ${b.d === G.firstWant ? 'exactly that' : 'the wish ' + S.desires[b.d].name}.`
        : b.why === 'thought' && th ? `You died holding ${th.text}. Of all the lights in the dark, this was the one that looked like it.`
        : b.why === 'person' && G.thought ? `You were holding ${G.thought.text}. ${G.thought.npc && G.souls[G.thought.npc].alive ? 'That light lives in this house now. Its name is ' + G.souls[G.thought.npc].name + '.' : 'It led here.'}`
        : b.why === 'thread' ? 'You have business with this house, and it isn’t finished.' : `You have wanted ${S.desires[b.d].name} for so long that this house was the brightest thing in the dark.`;
      const carried = [];
      if (last) {
        if (L.tendency) carried.push(S.tendencies[L.tendency]);
        if (L.talent) carried.push(S.talents[L.talent]);
        if (L.fear) { const d = G.deeds.find(x => x.id === L.fear.deed); carried.push(S.fears[L.fear.kind][L.fear.mine ? 'mine' : 'theirs'] + (d ? ` (${L.fear.mine ? 'You ' + d.did : d.byName + ' ' + d.did}.)` : '')); }
        const hb = V.fill(G, V.habit(p), p); carried.push(`The same as in every life: ${hb.charAt(0).toLowerCase() + hb.slice(1)}.`);
        if (b.surfaced) carried.push(`What you pushed under last time has come up first: the wish ${S.desires[b.surfaced].name}.`);
      }
      const kin = [m, f].filter(Boolean).map(s => ({ s, k: last ? V.knows(G, s.id) : '' })).filter(x => x.k);
      return [h('h3', { class: 'held' }, `You are born, and they call you ${p.name}`),
        para(`${p.sex === 'f' ? 'A daughter' : 'A son'} of ${m.name}${f ? ' and ' + f.name : ''}, in ${homeName(b.house)}. ${S.weather[b.weather]}`, 'lede'),
        para(S.forming[(G.lifeNo - 1) % S.forming.length]),
        h('h4', {}, 'Why this house'), para(why),
        L.line ? [h('h4', {}, 'Who stands behind you'), para(standing(L.line, p.name))] : null,
        kin.map(x => h('div', { class: 'knows' }, mark(x.s.id, 34), h('p', {}, x.k.replace('You know this light', `You know ${x.s.name}’s light`)))),
        carried.length ? h('h4', {}, 'What came with you') : null, carried.length ? h('ul', { class: 'plain' }, carried.map(x => h('li', {}, x))) : null,
        last ? h('p', { style: 'margin-top:14px' }, 'Some of this is yours. Some of it is only weather. ' + p.name + ' will never know which.') : null,
        h('div', { class: 'row stick' }, go('Breathe in', step(() => V.next(G))))];
    },

    hub() {
      const L = G.life;
      return [news(), h('h3', {}, L.age < 15 ? 'Where do you run to?' : 'Where do you go?'),
        acts(G.options.map((o, i) => ({ label: o.call, color: o.e === 'ghost' ? '#8b7fb8' : color(o.d), note: S.cap(W.placeName[o.place]) + (o.d ? `. It pulls at the wish ${S.desires[o.d].name}.` : o.note ? `, ${o.note}.` : '. It pulls at nothing.'), go: step(() => V.go(G, i)) })))];
    },

    scene() {
      const sc = G.scene, L = G.life, p = V.me(G), n = sc.npc !== null ? G.souls[sc.npc] : null, ov = sc.voices, c = p.clarity;
      const names = [['manas', 'Manas', 'mind'], ['ego', 'Ahamkara', 'ego'], ['chitta', 'Chitta', 'memory'], ['buddhi', 'Buddhi', 'intellect'], ['right', 'Mother’s line', 'at your right'], ['left', 'Father’s line', 'at your left']];
      const early = G.lifeNo === 1 && L.idx < 2;
      const vs = names.filter(([k]) => ov[k]).map(([k, a, b]) => { const faint = k === 'buddhi' && c < 2; return [h('dt', { class: faint ? 'faint' : null }, a, h('small', {}, ' ' + b)), h('dd', { class: faint ? 'faint' : null }, faint ? 'Too faint to hear.' : ov[k])]; });
      return [G.phase === 'scene' && G.news.length && !sc.walked && sc.kind !== 'desire' && sc.kind !== 'sit' ? news() : null,
        sc.kind === 'ghost' ? (sc.sees ? h('div', { class: 'meet' }, mark(n.id, 38), h('div', {}, h('b', {}, n.name), n.ghost ? gone(n) : '', h('span', { class: 'trait' }, trait(n)))) : null)
          : n ? h('div', { class: 'meet' }, mark(n.id, 38, !['dusk'].includes(document.body.dataset.hour)), h('div', {}, h('b', {}, n.name), S.cap(V.relation(G, n)) + (V.age(G, n) > 0 ? `, ${V.age(G, n)}` : ''), V.age(G, n) > 3 ? h('span', { class: 'trait' }, trait(n)) : null)) : null,
        para(sc.text, 'lede'), sc.air ? para(sc.air, 'air') : null, sc.knows ? knows(sc.knows, sc.npc, p.name) : null, vs.length ? h('dl', { class: 'voices' }, vs) : null,
        early && sc.choices.some(x => x.cost) ? para('Some answers need clarity, the pale drops above. Sitting still gives you more.', 'small') : null,
        acts(sc.choices.map((x, i) => ({ label: x.label, off: !x.can, note: need(x), go: x.practice ? step(() => { prac = { i, at: 0 }; }) : step(() => V.choose(G, i)) })))];
    },

    outcome() {
      const o = G.outcome, notes = o.notes.map(n => {
        if (n.say) return h('li', { style: n.c ? '--c:' + n.c : null }, n.say);
        const w = S.desires[n.d].name;
        return h('li', { style: '--c:' + color(n.d) }, n.bury ? `The wish ${w} goes quiet. It hasn’t gone.` : n.by > 0 ? `The wish ${w} deepens.` : n.by < 0 ? `The wish ${w} loosens.` : `The wish ${w} can’t go any deeper.`);
      });
      if (['sit', 'clear'].includes(o.mode)) notes.push(h('li', { style: '--c:#bdf3ff' }, 'You see a little more clearly.'));
      return [para(o.text, 'lede'), notes.length ? h('ul', { class: 'notes' }, notes) : null, h('div', { class: 'row' }, go(G.life.free ? 'It goes on' : 'Let the years pass', step(() => { V.next(G); if (G.phase === 'dying') W.aperture(null, .62); })))];
    },

    // clap, breathe, be quiet
    practice() {
      const steps = ['Clap to your left', 'Clap in front of you', 'Clap to your right', 'Clap in front of you'], a = prac.at, x = G.scene.choices[prac.i];
      const done = () => { clearTimeout(prac.timer); const i = prac.i; prac = null; V.choose(G, i); render(); };
      const to = (n, ms) => { prac.timer = setTimeout(() => { prac.at = n; render(); }, ms); };
      const skip = h('div', { class: 'row' }, go('Skip this', done, 'plainbtn'));
      if (a < 4) return [h('h3', {}, x.mode === 'peace' ? 'Clear the air between you' : 'Clear the air around you'), para(a ? 'Again. Softly, and let it ring.' : 'Shake the day off the air, the way you’d shake out a cloth.', 'lede'),
        h('div', { class: 'row' }, go(steps[a], () => { V.sound.clap(); W.clap([-1, 0, 1, 0][a]); prac.at++; render(); })), h('p', { class: 'small', style: 'margin-top:14px' }, `${a + 1} of 4`), skip];
      if (a === 4) { to(5, 4200); return [h('h3', {}, 'Breathe in'), h('div', { class: 'breath in' }), skip]; }
      if (a === 5) { V.sound.hum(6); to(6, 6600); return [h('h3', {}, 'And out, for as long as there is breath'), h('div', { class: 'breath out' }), skip]; }
      clearTimeout(prac.timer); prac.timer = setTimeout(done, 3600);
      return [h('h3', {}, x.mode === 'peace' ? 'Whoever it is, let it be all right' : 'Now nothing, for a moment'), h('div', { class: 'breath still' }), skip];
    },

    // you have died, and nobody has told you
    linger() {
      const r = G.past[G.past.length - 1], y = r.stay, p = V.me(G), found = y.turns >= y.max, n = found ? 3 : y.turns, pl = W.placeName[y.place], who = y.helper !== null ? G.souls[y.helper] : null;
      const text = S.stay[n].replace('{there}', y.place === 'home' ? 'and stand in the doorway' : 'to ' + pl).replace('{text}', y.text).replace('{Text}', S.cap(y.text));
      const list = [];
      if (who) list.push({ label: 'Go where the clapping is coming from', color: '#8b7fb8', note: `Someone called ${who.name} is sitting there with closed eyes. You know that light. Once, when it was stuck, you did this for it.`, go: step(() => { V.lingerLeave(G, 'helped'); }) });
      if (found) list.push({ label: 'Let it be all right', color: '#8b7fb8', go: step(() => V.lingerLeave(G, 'found')) });
      else list.push({ label: 'Do it once more', color: color(y.d), note: `It is the wish ${S.desires[y.d].name}. Four years go by.`, go: step(() => V.lingerAgain(G)) });
      if (!found) list.push({ label: 'Notice that nobody has answered you', off: p.clarity < 1, note: p.clarity > 0 ? 'Takes 1 clarity.' : 'You nearly do. It would take 1 clarity, and you have none.', go: step(() => V.lingerLeave(G, 'see')) });
      return [h('h3', {}, y.turns ? `${y.turns * 4} years later` : 'The next morning'), para(text, 'lede'), !y.turns ? para(`${r.name} died last night. You are the only one who doesn’t know.`) : null, acts(list)];
    },

    dying() {
      const y = G.dying, L = G.life, p = V.me(G), m = y.list[y.i];
      if (!m) return [h('h3', {}, 'The light is going'), para(L.free ? 'The body is stopping, as bodies do. Breath in. Breath out. There’s nothing to hold, and nobody holding.' : 'The body is stopping. You look for something to hold.', 'lede'), h('div', { class: 'row' }, go('Let it stop', step(() => { V.dwell(G); W.aperture(null, 0); })))];
      const can = p.clarity > 0;
      return [h('h3', {}, y.i ? 'Another one comes' : `${p.name} is dying, at ${L.age}`),
        para(y.i ? 'It went by. The next one is already here.' : 'It isn’t dramatic. The room gets smaller. Your mind goes through its pockets, and hands you:', 'lede'),
        h('p', { class: 'held' }, S.cap(m.text)), para('What you hold now is where you will go.'),
        acts([{ label: 'Hold on to it', note: `It is the wish ${S.desires[m.d].name}.`, color: color(m.d), go: step(() => { V.dwell(G); W.aperture(null, 0); }) },
          { label: 'Let it go by', off: !can, note: can ? 'Takes 1 clarity. You have ' + p.clarity + '.' : 'You can’t. You have no clarity left, and it has you.', go: step(() => { V.turnAway(G); if (G.phase !== 'dying') W.aperture(null, 0); }) }])];
    },

    ledger() {
      W.aperture(null, 1);
      const r = G.past[G.past.length - 1], mine = G.deeds.filter(d => d.life === r.life && d.status === 'open'), ul = (t, a) => (a.length ? [h('h4', {}, t), h('ul', { class: 'plain' }, a.map(x => h('li', {}, x)))] : []);
      if (r.free) return [h('h3', {}, `${r.name} has died`), para('You wait for the dark, and for the leaning. There’s no leaning.', 'lede'), para('It goes back by the road it came. First the weight, into the ground and the river. Then the breath. Then the hum that was under the breath.'), para('You look for a light to go toward. There are no lights. There’s only light.'), h('div', { class: 'row' }, go('Look', step(() => V.afterLedger(G))))];
      const back = G.deeds.concat(G.landmarks.map(m => Object.assign({ mark: 1 }, m)), (G.oldMarks || []).map(m => Object.assign({ mark: 1 }, m))).filter(d => d.life && d.life < r.life && (d.returns || []).some(x => x.life === r.life));
      return [h('h3', {}, `${r.name} has died`), para(r.thought ? `At the end you were holding ${r.thought.text}.` : 'At the end you were holding nothing.', 'lede'),
        ul('What came back to you in this life', back.map(d => threadLine(d, d.returns.find(x => x.life === r.life)))),
        ul('What you did that is still travelling', mine.filter(d => d.by === 0).map(d => `You ${d.did}.`)),
        ul('What was done to you, that you kept', mine.filter(d => d.to === 0).map(d => `${d.byName} ${d.did}.`)),
        ul('What you left standing', G.landmarks.filter(m => m.life === r.life).map(m => S.markHow[m.k] + '.')),
        r.stay ? ul('What you haven’t noticed', ['That you have died.']) : null,
        r.surfaced ? ul('What you pushed under', [`The wish ${S.desires[r.surfaced].name}. It will be first through the door.`]) : null,
        h('div', { class: 'row stick' }, go(r.stay ? 'Get up' : 'Go into the dark', step(() => V.afterLedger(G))))];
    },

    observer() {
      const o = obs.sel !== null ? G.souls[obs.sel] : null, s = o && o.alive ? o : null, g = o && o.ghost ? o : null, stuck = V.ghosts(G).length, rest = G.souls.length - 1 - V.living(G).length;
      const text = e => (e.t === 'deed' ? e.text : e.t === 'death' ? `${e.name} died.` : `${e.before ? e.before + ' was born again, as ' + e.name : e.name + ' was born'}, in ${homeName(e.house)}.`);
      return [h('h3', { class: 'held' }, 'You were never in it'),
        para(G.obs.years < 3 ? `The villages are still there. Someone is bargaining over limes. You lived there ${['', 'once', 'twice', 'three times', 'four times', 'five times', 'six times', 'seven times'][G.lifeNo] || 'many times'}, and you were the one it was all appearing to. Now you can see every thread, and what everyone wants. You always could.` : `Year ${G.year}. ${V.living(G).length} are living${rest ? `, and ${rest} between lives` : ''}${stuck ? `, ${stuck} of them still standing where they stopped` : ''}. ${S.cap(S.count[G.souls.length - 1] || String(G.souls.length - 1))} lights, and one seeing.`, 'lede'),
        para('You can change the weather. You can’t make anyone’s choice.'),
        h('div', { class: 'row', style: 'margin-top:4px' }, go('Send rain', touch('rain'), 'big quiet'), go('Send a dry year', touch('drought'), 'big quiet'), go('Send a festival', touch('festival'), 'big quiet'), go(obs.run ? 'Hold time still' : 'Let time run', () => { obs.run = !obs.run; render(true); }, 'big quiet')),
        g ? h('div', { style: 'margin-top:20px' }, h('div', { class: 'meet' }, mark(g.id, 38, true), h('div', {}, h('b', {}, g.name), gone(g))), para(`Still at ${W.placeName[g.ghost.place]}, in one moment, over and over. You can’t walk them out of it. Someone down there might.`))
          : s ? h('div', { style: 'margin-top:20px' }, h('div', { class: 'meet' }, mark(s.id, 38, true), h('div', {}, h('b', {}, s.name), `${V.age(G, s)}, in ${homeName(s.house)}. ` + (s.bodies.length > 1 ? 'Before: ' + s.bodies.slice(0, -1).slice(-4).map(b => b.name).join(', ') + '.' : 'A first body.'), V.age(G, s) > 3 ? h('span', { class: 'trait' }, trait(s, s.bodies.length > 1)) : null)),
          h('div', { class: 'minds' }, D.map(d => h('div', {}, S.desires[d].name, h('span', { style: `width:${s.groove[d]}%;background:${color(d)}` })))),
          go(`Reach in and help ${s.name}`, step(() => { clearInterval(obs.timer); obs.timer = null; obs.sel = null; V.need(G, s.id); W.aperture(.1, 1); })))
          : h('p', { class: 'small', style: 'margin-top:18px' }, 'Choose anyone in the villages to see what they want. ', go('Show me someone', () => { obs.sel = V.living(G)[Math.floor(Math.random() * V.living(G).length)].id; render(true); }, 'big quiet')),
        h('ul', { class: 'log', 'aria-label': 'What is happening' }, G.obs.log.slice(0, 7).map(e => h('li', {}, text(e))))];
    }
  };

  const gone = s => { const y = G.year - s.ghost.since; return `Died ${y < 1 ? 'this year' : y === 1 ? 'a year ago' : y + ' years ago'}, at ${s.ghost.age}.`; };
  const standing = (l, name) => {
    const side = (q, hand, whose) => (q ? `At your ${hand}, your ${whose} people, back to ${q.name}. They wanted ${hand === 'left' && l.right && l.right.d === q.d ? 'the same thing' : S.desires[q.d].name}.` : `Nobody stands at your ${hand}.`);
    return `${side(l.right, 'right shoulder', 'mother’s')} ${side(l.left, 'left', 'father’s')} ${name} will hear them, and think it’s only thinking.`;
  };
  const touch = k => () => { V.condition(G, k); V.watch(G, 1); render(true); };
  const news = () => (G.news && G.news.length ? h('p', { class: 'news' }, G.news.map(n => h('span', {}, n.text))) : null);
  const need = x => (!x.cost ? '' : x.can ? `Takes ${x.cost} clarity` + (x.why === 'fear' ? '. Something in you is afraid of this.' : x.why === 'mask' ? `. ${S.cap(S.masks[G.life.mask.d].name)} wouldn’t do this.` : '')
    : (x.why === 'fear' ? 'Your hands won’t move, and you don’t know why. ' : x.why === 'mask' ? `${S.cap(S.masks[G.life.mask.d].name)} wouldn’t do this. ` : 'You can see it, but not clearly enough to do it. ') + `Needs ${x.cost} clarity.`);
  function knows(text, npc, name) {
    const first = !G.toldKnow; if (first) G.toldKnow = G.scene.k; const tell = G.toldKnow === G.scene.k && G.lifeNo <= 2;
    return h('div', { class: 'knows' }, mark(npc === null ? 0 : npc, 34), h('p', {}, text, tell || first ? h('small', {}, `Only you can read this. ${name} can’t.`) : null));
  }

  // ---------- the loom: every thread, cause to effect ----------
  const MODE = { revenge: 'You struck back.', leave: 'You walked away, and it stayed open.', release: 'You let it end.', take: 'You took it as your due.', thank: 'You thanked them.', pass: 'You passed it on.', indulge: 'You held on to it.', suppress: 'You walked past it.', aware: 'You undid it.', rest: 'You slept.', peace: 'You wished them peace.', freed: 'You were able to go.' };
  const lifeOwner = n => { const r = G.past.find(x => x.life === n); return r ? r.name : V.me(G).name; };
  function threadLine(d, r) {
    if (d.mark) return `${S.markHow[d.k]}. ${r.me} met it again. ${MODE[r.mode] || ''}`;
    const was = d.by === 0 ? d.toName : d.byName, same = r.name === was;
    return `${d.by === 0 ? 'You ' + d.did : was + ' ' + d.did}. ${same ? r.name : was + ', born again as ' + r.name + ','} ${r.how}. ${MODE[r.mode] || ''}`;
  }
  function loom() {
    const dl = $('loom'), rows = G ? G.deeds.filter(d => d.life).map(d => ({ d, y: d.year, c: color(V.DESIRE_OF[d.kind]), text: d.by === 0 ? `You ${d.did}.` : `${d.byName} ${d.did}.` }))
      .concat(G.landmarks.concat(G.oldMarks || []).map(m => ({ d: Object.assign({ mark: 1, status: (G.oldMarks || []).includes(m) ? 'released' : 'open' }, m), y: m.year, c: color(S.marks[m.k].d), text: S.markHow[m.k] + '.' })))
      .sort((a, b) => ((b.d.returns || []).length ? 1 : 0) - ((a.d.returns || []).length ? 1 : 0) || a.y - b.y) : [];
    dl.replaceChildren(h('div', { class: 'sheet' }, h('div', { class: 'top' }, h('h3', { id: 'loomTitle' }, 'Your threads'), go('Close', () => dl.close(), 'big')),
      rows.length ? h('p', {}, 'Everything you did, or had done to you, and where it came back.') : h('p', {}, 'Nothing yet. You haven’t done anything to anyone.'),
      rows.map(({ d, c, text }) => h('div', { class: 'thread' + (d.status === 'open' ? ' open' : ''), style: '--c:' + c },
        h('p', {}, h('b', {}, `Life ${d.life}, as ${lifeOwner(d.life)}`), text),
        (d.returns || []).map(r => h('p', {}, h('b', {}, `Life ${r.life}, as ${r.me}`), d.mark ? 'You met it again, and didn’t know it was yours. ' : `${(d.by === 0 ? d.toName : d.byName) === r.name ? r.name : (d.by === 0 ? d.toName : d.byName) + ', now called ' + r.name + ','} ${r.how}. `, MODE[r.mode] || '')),
        h('em', {}, d.status === 'open' ? 'Still travelling' : 'Finished'))),
      h('div', { class: 'row' }, G ? go('Start a new soul', e => { const b = e.currentTarget; if (b.dataset.sure) { wipe(); dl.close(); G = null; screen = 'title'; clearInterval(obs.timer); obs.timer = null; W.aperture(1, 1); render(); } else { b.dataset.sure = 1; b.textContent = 'Erase this soul and its lives?'; } }, 'big quiet') : null)));
    dl.showModal();
  }

  function foot() {
    const s = go(V.sound.on ? 'Sound on' : 'Sound off', () => { V.sound.on ? V.sound.stop() : V.sound.start(); foot(); }, 'plainbtn');
    $('foot').replaceChildren(...(G ? [go('Your threads', loom, 'plainbtn'), s] : []));
  }

  function begin(sound) {
    if (sound) V.sound.start();
    G = V.newGame((Date.now() ^ Math.floor(Math.random() * 1e9)) | 0); screen = 'game'; W.aperture(0, 1); render();
  }

  // ---------- drawing ----------
  function render(keep) {
    if (prac && (!G || G.phase !== 'scene')) { clearTimeout(prac.timer); prac = null; }
    const name = G && screen === 'game' ? (prac ? 'practice' : G.phase) : 'title', st = $('story');
    stage(); head(); foot();
    const top = st.scrollTop, kids = SCREENS[name]().flat(3).filter(Boolean);
    st.replaceChildren(...kids);
    if (keep) { st.scrollTop = top; kids.forEach(k => { k.style.animation = 'none'; }); } else { st.scrollTop = 0; st.focus({ preventScroll: true }); canType = Date.now() + 180; }
    if (G && screen === 'game') save();
    if (name === 'observer' && !obs.timer) obs.timer = setInterval(() => { if (obs.run && !document.hidden && G && G.phase === 'observer' && !$('loom').open) { V.watch(G, 1); render(true); } }, 2600);
  }

  function pick(kind, i) {
    if (kind === 'soul') { obs.sel = i; return render(true); }
    const b = document.querySelector(`#story [data-n="${i + 1}"]`); if (b && !b.disabled) b.click();
  }
  addEventListener('keydown', e => {
    if ($('loom').open || e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
    if (/^[1-9]$/.test(e.key)) return pick('pin', +e.key - 1);
    if (e.key === 'Enter' && !(e.target instanceof HTMLButtonElement)) { const b = document.querySelector('#story .big'); if (b && G && !['observer'].includes(G.phase)) b.click(); }
  });

  W.init($('world'), pick);
  const start = d => { if (d && d.G) { G = d.G; screen = d.screen || 'game'; V.upgrade(G); } render(); };
  const hot = globalThis.claude && globalThis.claude.hot;
  if (hot && hot.snapshot) hot.snapshot(() => ({ G, screen }));
  if (hot && hot.ready) hot.ready(start); else start(hot && hot.data);
}
