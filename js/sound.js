/* VASANA: sound follows the mind. The more you want, the busier it gets. */
(function (root) {
  'use strict';
  const V = root.V = root.V || {};
  const S = V.sound = { on: false };
  let ctx, out, drone, timer, noise = .6, floor = 110;
  const SCALE = [1, 9 / 8, 5 / 4, 3 / 2, 5 / 3, 2, 9 / 4, 5 / 2, 3];

  function pluck() {
    if (!S.on) return;
    const n = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter();
    o.type = noise > .55 ? 'sawtooth' : 'triangle';
    o.frequency.value = floor * 2 * SCALE[Math.floor(Math.random() * SCALE.length)] * (Math.random() < noise * .35 ? 1.03 : 1);
    f.type = 'lowpass'; f.frequency.setValueAtTime(1900, n); f.frequency.exponentialRampToValueAtTime(260, n + 1.1);
    g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(.045 + .05 * noise, n + .012); g.gain.exponentialRampToValueAtTime(.0004, n + 2.2);
    o.connect(f); f.connect(g); g.connect(out); o.start(n); o.stop(n + 2.4);
  }
  function tick() { if (!S.on) return; if (noise > .03) pluck(); timer = setTimeout(tick, (noise > .03 ? 260 + (1 - noise) * 3600 * (.5 + Math.random()) : 900)); }

  S.start = function () {
    try {
      if (!ctx) {
        ctx = new (root.AudioContext || root.webkitAudioContext)(); out = ctx.createGain(); out.gain.value = 0; out.connect(ctx.destination);
        drone = ctx.createGain(); drone.gain.value = .05; const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 420; drone.connect(out); f.connect(drone);
        [1, 1.5, 2.003, .5].forEach(m => { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = floor * m; o.connect(f); o.start(); });
      }
      ctx.resume(); S.on = true; out.gain.linearRampToValueAtTime(.8, ctx.currentTime + 1.5); clearTimeout(timer); tick();
    } catch (e) { S.on = false; }
    return S.on;
  };
  S.stop = function () { S.on = false; clearTimeout(timer); if (ctx) { out.gain.cancelScheduledValues(ctx.currentTime); out.gain.setTargetAtTime(0, ctx.currentTime, .15); } };
  S.mind = function (n) { noise = Math.max(0, Math.min(1, n)); if (ctx) drone.gain.setTargetAtTime(noise < .03 ? .012 : .03 + .05 * noise, ctx.currentTime, 1.2); };
})(typeof globalThis !== 'undefined' ? globalThis : this);
