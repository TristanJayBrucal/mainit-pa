// What stands on the endless road in each of the 55 places, one rule each. n seconds of road = n * v metres.
(() => {
  const P = LANES.PLACE, FULL = 9.8, L = LANES.LANE, swim = { swim: 1, g: .3, stroke: 5.8, fall: 5.4 }, add = (n, how, move, rows, o) => { P[n] = { how, move, rows, ...o }; };
  const wall = (T, k, dz, o) => T.put(k, 'hit', 0, dz, { w: FULL, ...o }), tall = (T, l, dz, o) => T.put('tall', 'hit', l, dz, { y1: 3, d: 1.6, br: 1, ...o }), three = (T, k, g, dz, o) => { const gid = T.id(), ph = T.rnd(); return [-1, 0, 1].map(l => T.put(k, g, l, dz, { gid, ph, w: 3.05, ...o })); };
  // a winding way: everything but the way is shut, step by step. A little room before each turn
  const weave = (T, c, step, shut, both = 1) => { const way = T.way(T.ln[0], c), v = T.v; way.forEach((l, i) => { for (const q of [-1, 0, 1]) if (q !== l && (both || T.rnd() < .5 + T.hard * .5)) shut(q, i * step * v); T.coins(l, i * step * v - 2, 4); }); return ((c - 1) * step + .25) * v; };
  const dry = (T, way, step, lap, total, make) => { for (const q of [-1, 0, 1]) { let from = null; const cuts = []; way.forEach((l, i) => { if (l === q) cuts.push([(i * step - (i ? lap : .1)) * T.v, ((i + 1) * step + (i === way.length - 1 ? .2 : 0)) * T.v]); }); let at = 0; for (const [a, b] of cuts) { if (a > at + .5) make(q, at, a - at); at = Math.max(at, b); } if (total > at + .5) make(q, at, total - at); } };

  // ---- the barangay
  add(1001, 'Wet floor! You slide over slowly, so turn early', { side: 8.5 }, [
    T => { T.put('cart', 'hit', 0, 0, { sway: 3.3, per: 200, ph: T.rnd(), y1: 1.2, w: 2.2, d: 1.5, br: 1 }); T.coins(T.ln[0], 2, 4); return 2; },
    T => weave(T, 2, 1.15, (q, z) => tall(T, q, z)), T => { const ph = T.rnd(); for (const i of [0, 1]) T.put('cart', 'hit', 0, i * T.v * .8, { sway: 3.3, per: 190, ph: ph + i * .5, y1: 1.2, w: 2.2, d: 1.5, br: 1 }); return T.v * .8; }, T => weave(T, 3, 1.1, (q, z) => tall(T, q, z), 0)]);
  add(1002, 'Mud holds you back. Keep to the dry lane', { stuck: 30 }, [
    T => { const way = T.way(T.ln[0], 2), n = 2.1 * T.v; dry(T, way, 1, .3, n, (q, z, d) => T.put('mud', 'mud', q, z, { w: L, d, y1: 0 })); T.trail(way, 2, T.v); return n; },
    T => { const way = T.way(T.ln[0], 3 + Math.round(T.hard)), n = (way.length * .9 + .1) * T.v; dry(T, way, .9, .3, n, (q, z, d) => T.put('mud', 'mud', q, z, { w: L, d, y1: 0 })); T.trail(way, 2, T.v * .9); T.put('kalabaw', 'hit', way[1], T.v * 1.25, { y1: 1.15, d: 1.2, w: 2.4 }); return n; }]);
  add(1003, 'Step on a kwitis rocket to fly over the wall', {}, [
    T => { for (const l of T.ln.slice(0, 2)) T.put('rocket', 'pad', l, 0, { vy: 15, d: 1.8, w: 2.6 }); wall(T, 'stack', T.v * .45, { y1: 3, d: .9, br: 1 }); return T.v * .9; },
    T => { T.put('rocket', 'pad', T.ln[0], 0, { vy: 15, d: 1.8, w: 2.6 }); wall(T, 'stack', T.v * .45, { y1: 3, d: .9, br: 1 }); T.coins(T.ln[0], 2, 7, 1.2, 2.6); return T.v * .9; },
    T => { const a = T.ln[0], b = T.near(a); T.put('rocket', 'pad', a, 0, { vy: 15, d: 1.8, w: 2.6 }); wall(T, 'stack', T.v * .45, { y1: 3, d: .9, br: 1 }); T.put('rocket', 'pad', b, T.v * 1.75, { vy: 15, d: 1.8, w: 2.6 }); wall(T, 'stack', T.v * 2.2, { y1: 3, d: .9, br: 1 }); return T.v * 2.65; }]);
  add(1004, 'The waves come in from the right. Step left, then go back', {}, [
    T => { const d = T.v * 3.4; T.put('lap', 'lap', 0, 0, { w: 11, d, per: 230, ph: T.rnd(), gid: T.id(), y1: 0 }); T.old('low', -1, T.v * 1.1); T.old('low', -1, T.v * 2.5); T.coins(1, T.v * .5, 6); T.coins(1, T.v * 2, 6); return d; },
    T => { const d = T.v * 4; T.put('lap', 'lap', 0, 0, { w: 11, d, per: 210, ph: T.rnd(), gid: T.id(), y1: 0 }); T.old('bar', -1, T.v * .9); T.old('low', -1, T.v * 2); T.old('low', 0, T.v * 2); T.old('low', -1, T.v * 3.1); T.coins(1, T.v, 9); return d; },
    T => { for (const i of [0, 1]) T.put('crab', 'hit', 0, i * T.v * .9, { sway: 3.2, per: 220, ph: T.rnd(), y1: .95, w: 1.9, d: 1, br: 1 }); return T.v * .9; }]);
  add(1005, 'The jeepneys fill the road. Run along the roofs', {}, [T => roofs(T, 2), T => roofs(T, 3)], { mix: .35 });
  function roofs(T, c) { const open = T.ln[2], gap = T.v * .34; let z = 5.5; for (const l of T.ln) if (l !== open) T.old('ramp', l, 0); for (let i = 0; i < c; i++) { const k = T.v > 18 ? 2 : 1 + Math.round(T.rnd()); for (const l of [-1, 0, 1]) for (let j = 0; j < k; j++) T.old('jeep', l, z + j * 8.6, { soft: 1 }); if (i) T.put('sack', 'hit', T.pick([-1, 0, 1]), z + k * 4.3, { y0: 2.6, y1: 3.6, d: 1, br: 1 }); T.coins(T.ln[i % 2], z + 1, k * 4, 3.5); z += k * 8.6 - .6 + gap; } return z - gap; }

  // ---- Luzon
  add(1009, 'Hot rocks roll down at you. Change lanes, or jump the small ones', {}, [
    T => { T.put('boulder', 'hit', T.ln[0], 40, { v: 8 + T.hard * 4, y1: 2.6, d: 2.4 }); T.coins(T.ln[1], 0, 5); return 6; },
    T => { const v = 8 + T.hard * 4; T.put('boulder', 'hit', T.ln[0], 40, { v, y1: 2.6, d: 2.4 }); T.put('boulder', 'hit', T.ln[1], 44, { v, y1: 2.6, d: 2.4 }); T.put('stone', 'hit', T.ln[2], 42, { v, y1: 1, d: 1.2, br: 1 }); return 10; },
    T => { const v = 9 + T.hard * 3; [0, 1, 2].forEach(i => { const l = i < 2 ? T.ln[i] : T.ln[0]; T.put('boulder', 'hit', l, 38 + i * (T.v * .7 + v * .7), { v, y1: 2.6, d: 2.4 }); T.put('stone', 'hit', T.ln[2], 38 + i * (T.v * .7 + v * .7), { v, y1: 1, d: 1.2, br: 1 }); }); return T.v * 1.6; }]);
  add(1010, 'The wooden scooter has no brakes. Turn early', { speed: 1.2 }, [
    T => { T.put('hill', 'hill', 0, 0, { shape: 'up', h: 2.6, d: 11, w: 11, k: 'step' }); T.coins(T.ln[0], 11, 6, 2.9); tall(T, T.ln[1], 11 + T.v * 1.05); tall(T, T.ln[2], 11 + T.v * 1.05); return 11 + T.v * 1.05; },
    T => { T.pit(0, T.v * .4); T.coins(T.ln[0], 0, 4, 1, 1.4); return T.v * .4; }, T => weave(T, 3, .95, (q, z) => tall(T, q, z), 0),
    T => { T.pit(0, T.v * .36); tall(T, T.ln[0], T.v * 1.15); T.old('low', T.ln[1], T.v * 1.15); return T.v * 1.15; }]);
  add(1011, 'Only one gate is open. Run through it', {}, [T => gates(T, 1), T => gates(T, 2)], { mix: .3 });
  function gates(T, c) { for (let i = 0; i < c; i++) three(T, 'gate', 'hit', i * T.v * 1.5, { cyc: 'open', per: 46 - Math.round(T.hard * 10), hold: T.v * (1.05 - T.hard * .2), y1: 4.6, d: .9 }); return (c - 1) * T.v * 1.5; }
  add(1012, 'Dash through the clay jars. Your dash comes back fast', { cool: 48 }, [
    T => { jars(T, 0); return 1; }, T => { jars(T, 0); T.any(T.v * 1.25); return T.v * 1.25; }, T => { jars(T, 0); jars(T, T.v * 1.5); return T.v * 1.5; }], { mix: .3 });
  const jars = (T, dz) => { for (const l of [-1, 0, 1]) T.put('jars', 'hit', l, dz, { w: 3.08, y1: 3.4, d: .9, br: 1, pay: 2 }); };
  add(1014, 'Step on the vent that is steaming', {}, [
    T => lava(T, .8), T => { const a = lava(T, .84); T.old('low', T.ln[0], a + T.v * .9); T.old('low', T.ln[1], a + T.v * .9); return a + T.v * .9; }], { mix: .35 });
  function lava(T, s) { three(T, 'vent', 'pad', 0, { cyc: 'only', per: 50, hold: T.v * (1.05 - T.hard * .15), vy: 15.5, d: 2.4, w: 2.7 }); T.pit(3.2, T.v * s); return 3.2 + T.v * s; }
  add(1016, 'You ride a tamaraw! Smash the crates, duck the branches', { speed: 1.1, ram: 1 }, [
    T => { T.all('low', 0); for (const l of T.ln) T.coins(l, 2, 4); wall(T, 'branch', T.v * 1, { y0: 1.15, y1: 3, d: .7, br: 1 }); return T.v; },
    T => { T.pit(0, T.v * .42); T.all('low', T.v * .95); return T.v * .95; }, T => weave(T, 2, 1.05, (q, z) => tall(T, q, z)),
    T => { wall(T, 'branch', 0, { y0: 1.15, y1: 3, d: .7, br: 1 }); T.pit(T.v * .95, T.v * .4); return T.v * 1.35; }], { mix: 0 });
  add(1017, 'The wind pushes you over. Push back', {}, [T => gust(T, 3), T => gust(T, 4)]);
  function gust(T, c) { const dir = T.pick([-1, 1]), per = 62 - Math.round(T.hard * 8), d = T.v * (c * .95 + .3); T.put('gust', 'gust', 0, 0, { w: 11, d, per, dir, y1: 0 }); for (let i = 0; i < c; i++) { tall(T, dir, T.v * (.7 + i * .95)); if (i && T.rnd() < .35 + T.hard * .4) T.old('low', 0, T.v * (.7 + i * .95)); } T.coins(-dir, T.v * .7, 4); return d; }
  add(1018, 'The air is thin up here. Jumps go far', { g: .46, jump: .95 }, [
    T => { T.pit(0, T.v * 1.15); T.coins(T.ln[0], 2, 7, 1.4, 3); return T.v * 1.15; }, T => cloud(T), T => { for (const l of T.ln.slice(0, 2)) T.put('bird', 'hit', l, 0, { y0: 2, y1: 4.6, d: 1.2 }); T.old('low', T.ln[2], 0); T.old('low', T.ln[0], 0); return 2; }, T => cloud(T)], { mix: .15 });
  function cloud(T) { const l = T.ln[0]; T.pit(0, T.v * 2.35); T.put('cloud', 'top', l, T.v * .98, { w: 3.4, d: T.v * .42, y1: .4 }); T.coins(l, T.v * 1.02, 3, 1.5); return T.v * 2.35; }
  add(1019, 'The cave roof is low. Keep sliding', {}, [T => roof(T, 1), T => roof(T, 1.5), T => { const a = roof(T, 1.9); tall(T, T.ln[0], a * .5); return a; }], { mix: .3 });
  function roof(T, s) { wall(T, 'roof', 0, { y0: 1.15, y1: 4, d: T.v * s, stay: 1 }); T.coins(T.ln[1], 2, Math.floor(T.v * s / 2), .5); return T.v * s; }
  const cup = (T, k, l, dz, y) => T.put(k, 'pick', l, dz, { y0: y, y1: y, d: .1 });
  add(1020, 'It is cold! Grab hot taho to stay warm', { meter: 430 }, [
    T => { T.old('low', T.ln[0], 0); cup(T, 'cup', T.ln[0], .6, 2.6); tall(T, T.ln[1], 0); return 2; }, T => { cup(T, 'cup', T.ln[0], 0, 1); tall(T, T.ln[0], T.v * .8); T.old('low', T.ln[1], T.v * .8); return T.v * .8; },
    T => { T.old('bar', T.ln[0], 0); cup(T, 'cup', T.ln[0], 2.4, .9); T.old('jeep', T.ln[1], 0); return 8; }, T => { T.any(0); cup(T, 'cup', T.pick([-1, 0, 1]), T.v * .6, 1); return T.v * .6; }], { mix: .3 });
  add(1021, 'Hop from island to island', {}, [T => isles(T, 2, 'isle'), T => isles(T, 3, 'isle')], { mix: .25 });
  function isles(T, c, k, o) { const way = T.way(T.ln[0], c), a = .42, d = .5 - T.hard * .06; T.pit(0, T.v * (c * (a + d) + a)); way.forEach((l, i) => { const z = T.v * (a + i * (a + d)); T.put(k, 'top', l, z, { w: 3, d: T.v * d, y1: .3, ...o }); T.coins(l, z + 1, 3, 1.2); }); return T.v * (c * (a + d) + a); }
  add(1022, 'Mudflow behind you! Step on the flags to get away', { flow: 600, stuck: 0 }, [
    T => { T.put('flag', 'boost', T.ln[0], 0, { t: 42, d: 2, y1: 0 }); T.old('low', T.ln[1], 0); tall(T, T.ln[2], 0); return 2; }, T => { const d = T.v * 1.1; for (const l of T.ln.slice(1)) T.put('mud', 'mud', l, 0, { w: L, d, y1: 0, k: 'ash' }); T.put('flag', 'boost', T.ln[1], d + T.v * .5, { t: 42, d: 2, y1: 0 }); return d + T.v * .5; },
    T => { T.any(0); T.put('flag', 'boost', T.ln[0], T.v * .8, { t: 42, d: 2, y1: 0 }); return T.v * .8; }], { mix: .2 });
  add(1023, 'It is dark in the cave. Watch your lamp', { speed: .9, dark: 1 }, [T => cave(T, 1), T => cave(T, 2), T => { T.put('bat', 'hit', 0, 0, { sway: 3.3, per: 190, ph: T.rnd(), y0: 1.1, y1: 2.6, w: 2.4, d: 1, br: 1 }); return 1; }], { mix: 0 });
  function cave(T, c) { for (let i = 0; i < c; i++) { const ln = i ? [T.ln[2], T.ln[0], T.ln[1]] : T.ln, z = i * T.v * 1.25; T.put('pillar', 'hit', ln[0], z, { y1: 5, d: 1.4 }); if (T.rnd() < .45 + T.hard * .55) T.put(T.rnd() < .5 ? 'stalac' : 'pillar', 'hit', ln[1], z, { y0: 1.15, y1: 5, d: 1.2 }).k === 'pillar' && (T.W.obs[T.W.obs.length - 1].y0 = 0); else T.old('low', ln[1], z); if (T.rnd() < T.hard * .5) T.old('low', ln[2], z); } return (c - 1) * T.v * 1.25; }
  const air = (T, l, dz, y) => cup(T, 'air', l, dz, y);
  add(1024, 'Tap jump to swim up. Grab the bubbles to breathe', { ...swim, speed: .85, meter: 560 }, [
    T => { wall(T, 'reef', 0, { y1: T.f(1.6, 2.6), d: 1.6 }); air(T, T.ln[0], T.v * .7, 2); return T.v * 1.1; }, T => { const a = T.f(1, 2.4); wall(T, 'reef', 0, { y1: a, d: 1.6 }); wall(T, 'beam', 0, { y0: a + 3.6, y1: 9.5, d: 1.6 }); air(T, T.ln[0], T.v * .7, a + 1.6); return T.v * 1.2; },
    T => { wall(T, 'beam', 0, { y0: T.f(2.4, 3.2), y1: 9.5, d: T.v * .5 }); air(T, T.ln[0], T.v * 1.1, 1.2); return T.v * 1.4; }], { mix: 0 });
  add(1025, 'Hit a flag to ride fast enough for the gap', { side: 14 }, [
    T => dune(T, 2), T => dune(T, 1), T => weave(T, 3, 1, (q, z) => tall(T, q, z), 0)], { mix: .15 });
  function dune(T, c) { for (const l of T.ln.slice(0, c)) T.put('flag', 'boost', l, 0, { t: 62, d: 2.4, y1: 0 }); T.pit(T.v * .62, T.v * .88); T.coins(T.ln[0], T.v * .64, 6, 1.2, 1.3); return T.v * 1.5; }
  add(1026, 'Mind the windmill blades. Go when they pass', {}, [T => mill(T, 1), T => mill(T, 2), T => { const a = mill(T, 1); T.old('low', T.ln[0], a + 1); T.old('low', T.ln[1], a + 1); return a + 2; }], { mix: .3 });
  function mill(T, c) { for (let i = 0; i < c; i++) { const ph = T.rnd(), per = (T.rnd() < .5 ? -1 : 1) * (320 - Math.round(T.hard * 60)); for (const l of [-1, 0, 1]) T.put('blade', 'hit', l, i * T.v * 1.1, { hub: 7, per, ph, y1: 5, d: .5, w: 2.4 }); } return (c - 1) * T.v * 1.1; }
  add(1027, 'Run through the fountain with the color of the balloon', {}, [T => arch(T, 1), T => arch(T, 2)], { mix: .25 });
  function arch(T, c) { for (let i = 0; i < c; i++) { const l = [0, 1, 2]; for (let k = 2; k; k--) { const j = Math.floor(T.rnd() * (k + 1)); [l[k], l[j]] = [l[j], l[k]]; } const want = Math.floor(T.rnd() * 3); [-1, 0, 1].forEach((q, j) => T.put('arch', 'hit', q, i * T.v * 1.5, { hue: l[j], want, y1: 4.5, w: 3.05, d: .8 })); } return (c - 1) * T.v * 1.5; }
  add(1028, 'A dragon dances across the road. Jump over its body', {}, [T => worm(T, 1.9), T => worm(T, 2.6)], { mix: .3 });
  function worm(T, s) { T.put('worm', 'worm', 0, 0, { w: 11, d: T.v * s, ph: T.rnd() * 6.28, y1: 1.1, wl: T.v * .62 }); T.coins(T.ln[0], 2, 6, 2); return T.v * s; }
  add(1029, 'The river carries you to the edge. Turn back to stop in the middle', { carry: 1, speed: 1.04 }, [
    T => weave(T, 1, 1, (q, z) => tall(T, q, z)), T => weave(T, 2, 1.35, (q, z) => tall(T, q, z)), T => { T.old('low', -1, 0); T.old('low', 1, 0); tall(T, 0, 0); return 2; }, T => weave(T, 3, 1.25, (q, z) => tall(T, q, z), 0)], { mix: .2 });
  add(1030, 'The obstacle course! Balance on the beams, mind the swinging log', {}, [
    T => beams(T), T => { const a = T.pick(['low', 'bar']), b = a === 'low' ? 'bar' : 'low'; T.all(a, 0); T.all(b, T.v * .95); T.all(a, T.v * 1.9); return T.v * 1.9; }, T => beams(T)], { mix: .1 });
  function beams(T) { const e = T.pick([-1, 1]), d = T.v * 2; T.pit(0, d); for (const l of [0, e]) T.put('beam2', 'top', l, -.6, { w: 1.9, d: d + 1.2, y1: .05 }); T.put('pend', 'hit', 0, T.v * 1.1, { sway: 3.3, per: 210, ph: T.rnd(), y0: .2, y1: 3, w: 1.6, d: 1.4 }); T.coins(0, 2, 5); return d; }
  add(1006, 'Jump, then tap jump again to open your kite', { kite: 1 }, [
    T => { T.pit(0, T.v * .98); T.coins(T.ln[0], T.v * .3, 5, 2, .6); return T.v; }, T => { T.pit(0, T.v * 1.02); T.put('bird', 'hit', T.ln[0], T.v * .55, { y0: .6, y1: 3.4, d: 1, k: 'kitebird' }); return T.v * 1.02; },
    T => { T.pit(0, T.v * 1.05); for (const l of T.ln.slice(0, 2)) T.put('bird', 'hit', l, T.v * .6, { y0: .6, y1: 3.4, d: 1, k: 'kitebird' }); T.coins(T.ln[2], T.v * .45, 4, 2); return T.v * 1.05; }], { mix: .25 });

  // ---- Palawan and the islands
  add(1007, 'Land on the boat. Look which lane it goes to', {}, [
    T => boats(T, 1), T => boats(T, 2)], { mix: .25 });
  function boats(T, c) { const a = .42, d = .52, n = T.v * (c * (a + d) + a); T.pit(0, n); for (let i = 0; i < c; i++) { const z = T.v * (a + i * (a + d)); T.put('boat', 'top', 0, z, { cyc: 'boat', gid: T.id(), per: 78, ph: T.rnd(), hold: z + T.v * (.75 - T.hard * .15), w: 2.9, d: T.v * d, y1: .4 }); } return n; }
  add(1008, 'Jump from the top of a hill to reach the next', {}, [
    T => hills(T, .55), T => hills(T, .68), T => { T.put('hill', 'hill', 0, 0, { shape: 'full', h: 2.4, d: 20, w: 11 }); tall(T, T.ln[0], 21); tall(T, T.ln[1], 21); T.coins(T.ln[2], 4, 8, 2.6); return 22; }], { mix: .2 });
  function hills(T, s) { T.put('hill', 'hill', 0, 0, { shape: 'up', h: 3, d: 13, w: 11 }); T.pit(13, T.v * s); T.put('hill', 'hill', 0, 13 + T.v * s, { shape: 'down', h: 3, d: 13, w: 11 }); T.coins(T.ln[0], 13, 5, 4, 1.4); return 26 + T.v * s; }
  add(1013, 'Ride over the smooth part of each wave', { side: 15 }, [T => waves(T, 1), T => waves(T, 2), T => waves(T, 3)], { mix: .1 });
  function waves(T, c) { const v = 5, far = 30; for (let i = 0; i < c; i++) { const z = far + i * (T.v * 1.15 + v * 1.15), ln = [[0, 1], [1, 2], [0, 2]][i % 3].map(j => T.ln[j]); T.put('wave', 'hill', 0, z, { shape: 'full', h: 2.1, d: 15, w: 11, v, trig: 100 }); for (const l of ln.slice(0, i || T.hard > .2 ? 2 : 1)) T.put('foam', 'hit', l, z + 5, { v, trig: 105, y1: 4.6, d: 4, w: 2.9 }); } return far * .3 + (c - 1) * T.v * 1.3 + 12; }
  add(1015, 'You leap down the falls! Steer to the pool', {}, [T => leap(T, 1), T => leap(T, 2)], { mix: .25 });
  function leap(T, c) { let z = 0, l = T.ln[0]; for (let i = 0; i < c; i++) { T.put('brink', 'pad', 0, z, { w: 10.4, d: 1.8, vy: 18.5 }); for (const q of [-1, 0, 1]) if (q !== l) T.put('rocks', 'hit', q, z + T.v * .98, { y1: 2.4, d: T.v * .42, w: 2.9 }); T.coins(l, z + 3, 8, 2, 5); T.put('pool', 'deco', l, z + T.v * .98, { d: T.v * .5, y1: 0 }); z += T.v * 2.2; l = T.pick([-1, 0, 1]); } return z - T.v * .8; }
  add(1031, 'Swim over or under the whale sharks', { ...swim, speed: .95 }, [
    T => { const lo = T.rnd() < .5; T.put('shark', 'hit', T.ln[0], 0, { v: -3, trig: 40, y0: lo ? 0 : 2.9, y1: lo ? 2.5 : 5.6, d: 9, w: 2.8 }); T.put('shark', 'hit', T.ln[1], 3, { v: -3, trig: 43, y0: lo ? 2.9 : 0, y1: lo ? 5.6 : 2.5, d: 9, w: 2.8 }); T.coins(T.ln[2], 0, 5, 3); return 12; },
    T => { const lo = T.rnd() < .5; for (const l of T.ln) T.put('shark', 'hit', l, l * 3, { v: -3, trig: 40 + l * 3, y0: lo ? 0 : 2.9, y1: lo ? 2.5 : 5.6, d: 9, w: 2.9 }); T.coins(T.ln[0], 2, 5, lo ? 4.2 : 1.2); return 14; },
    T => { wall(T, 'reef', 0, { y1: 2.2, d: 1.6 }); T.put('shark', 'hit', T.ln[0], T.v * .9, { v: -3, trig: 40 + T.v * .9, y0: 2.6, y1: 5.2, d: 9, w: 2.8 }); return T.v * 1.3; }], { mix: 0 });
  add(1032, 'Swim through the hole in the coral', { ...swim, speed: .85 }, [
    T => hole(T, 0, 2), T => { const a = hole(T, 0, 1); hole(T, T.v * 1.9, 1); return T.v * 1.9 + a; }, T => hole(T, 0, 1)], { mix: 0 });
  function hole(T, dz, c) { const open = T.pick([-1, 0, 1]), a = T.pick([0, 1.4, 2.5]); for (const l of [-1, 0, 1]) if (l === open || (c > 1 && l === (open ? 0 : 1))) { if (a) T.put('reef', 'hit', l, dz, { y1: a, d: 1.4, w: 3.05 }); T.put('beam', 'hit', l, dz, { y0: a + 4, y1: 9.5, d: 1.4, w: 3.05, k: 'reeftop' }); } else T.put('reef', 'hit', l, dz, { y1: 9.5, d: 1.4, w: 3.05 }); T.coins(open, dz - 4, 5, a + 1.2); return T.v * .5; }
  add(1034, 'Stay on the sandbar. It bends from side to side', {}, [
    T => bar(T, 2), T => bar(T, 3), T => bar(T, 4)], { mix: .25 });
  function bar(T, c) { const way = T.way(T.ln[0], c), s = .95 - T.hard * .1, n = T.v * (s * c + .1); dry(T, way, s, .34, n, (q, z, d) => T.pit(z, d, q)); T.trail(way, 2, T.v * s); return n; }
  add(1035, 'The gap in the sardines moves. Swim to it', { ...swim, speed: .9 }, [
    T => shoal(T, 0), T => { shoal(T, 0); shoal(T, T.v * 2); return T.v * 2.4; }], { mix: 0 });
  function shoal(T, dz) { const a = T.pick([0, 1.2, 2.2]); if (a) wall(T, 'fishlow', dz, { y1: a, d: 1.4 }); wall(T, 'fishtop', dz, { y0: a + 4, y1: 9.5, d: 1.4 }); three(T, 'sardine', 'hit', dz, { cyc: 'open', per: 58, hold: T.v * 1.25, y0: a, y1: a + 4, d: 1.4 }); return T.v * .4; }

  // ---- Visayas
  add(1033, 'The dancers step forward and back. Time your jump', {}, [
    T => dance(T, 1), T => dance(T, 2), T => dance(T, 3)], { mix: .2 });
  function dance(T, c) { for (let i = 0; i < c; i++) { const hi = i && T.rnd() < .25 + T.hard * .15; wall(T, hi ? 'banner' : 'dancers', 3 + i * T.v * 1.3, { y0: hi ? 1.25 : 0, y1: hi ? 3 : 1.05, back: 2 + T.hard, per: 170, ph: T.rnd(), d: 1, br: 1 }); } return 4 + (c - 1) * T.v * 1.3; }
  add(1036, 'You never stop bouncing. Slide to come down', { hop: 10.8 }, [
    T => { T.old('low', T.ln[0], 0); T.old('low', T.ln[1], 0); return 2; }, T => { T.old('bar', T.ln[0], 0); T.old('bar', T.ln[1], 0); tall(T, T.ln[2], 0); return 2; }, T => { T.old('bar', T.ln[0], 0); T.old('low', T.ln[1], 0); tall(T, T.ln[2], 0); return 2; }, T => { T.pit(0, T.v * .35, T.ln[0]); T.pit(0, T.v * .35, T.ln[1]); return T.v * .4; }], { mix: 0 });
  add(1037, 'Follow the turtle. Sea urchins hide in the sand', {}, [T => turtle(T, 3), T => turtle(T, 5)], { mix: .25 });
  function turtle(T, c) { const way = T.way(T.ln[0], c), s = .92 - T.hard * .1; way.forEach((l, i) => { for (const q of [-1, 0, 1]) if (q !== l) T.put('urchin', 'hit', q, T.v * (i * s + .4), { y1: 2.4, d: T.v * .3, hide: 1 }); }); T.put('turtle', 'deco', 0, 0, { w: 11, d: T.v * (c * s + .2), path: way, s: s * T.v, y1: 0 }); return T.v * (c * s + .1); }
  add(1038, 'In the purple mist, left is right', {}, [T => mist(T, 2), T => mist(T, 3)], { mix: .3 });
  function mist(T, c) { const d = T.v * (.9 + c * 1.3); T.put('mist', 'mist', 0, 0, { w: 11, d, y1: 0 }); const way = T.way(T.ln[0], c); way.forEach((l, i) => { for (const q of [-1, 0, 1]) if (q !== l && (i || T.rnd() < .7)) tall(T, q, T.v * (1 + i * 1.3)); T.coins(l, T.v * (.7 + i * 1.3), 4); }); return d; }
  add(1039, 'Be on the bright lane when the drum hits', {}, [T => drum(T, 2.9), T => drum(T, 4.2)], { mix: .25 });
  function drum(T, s) { T.put('beat', 'beat', 0, 0, { w: 11, d: T.v * s, per: 84 - Math.round(T.hard * 14), gid: T.id(), y1: 0 }); return T.v * s; }
  add(1040, 'Slide through the smiling mask', {}, [T => masks(T, 1), T => masks(T, 2)], { mix: .25 });
  function masks(T, c) { for (let i = 0; i < c; i++) { const gid = T.id(), ph = T.rnd(), o = { gid, ph, per: 44, hold: T.v * (1.35 - T.hard * .2), w: 3.05, d: .8 }; for (const l of [-1, 0, 1]) { T.put('mask', 'hit', l, i * T.v * 1.6, { ...o, cyc: 'open', y1: 4.6 }); T.put('mouth', 'hit', l, i * T.v * 1.6, { ...o, cyc: 'only', y0: 1.15, y1: 4.6 }); } } return (c - 1) * T.v * 1.6; }
  add(1041, 'Catch 3 mangoes to open the gate', {}, [T => mango(T, 5), T => mango(T, 5)], { mix: .1 });
  function mango(T, c) { const way = T.way(T.ln[0], c), s = .72; way.forEach((l, i) => { const up = i % 2; if (up) T.old('low', l, T.v * i * s); cup(T, 'mango', l, T.v * i * s + .6, up ? 2.5 : 1); if (T.rnd() < T.hard * .6 && way[i + 1] !== undefined) tall(T, l === T.ln[2] ? T.ln[1] : T.ln[2], T.v * i * s); }); wall(T, 'mgate', T.v * (c * s + .35), { y1: 4, d: .8, need: 3, br: 1 }); return T.v * (c * s + .35); }
  add(1042, 'A giant wave! Climb a rock before it comes', {}, [T => surge(T, 1), T => surge(T, 2)], { mix: .3 });
  function surge(T, c) { const d = Math.max(20, T.v * 1.5), v = 9; for (const l of T.ln.slice(0, c > 1 && T.hard > .4 ? 1 : 2)) { T.old('ramp', l, 0); T.old('jeep', l, 5.5, { d, skin: 'rock' }); } T.coins(T.ln[0], 7, 6, 3.5); T.put('surge', 'hit', 0, 5.5 + d / 2 + 105 * v / (T.v + v), { w: 12, v, y1: 2.35, d: 1.6 }); return d + 8; }
  add(1043, 'The bridge is closed. Hop along the trucks', {}, [T => isles(T, 2, 'truck', { y1: 1.1, back: 2, per: 190, ph: T.rnd() }), T => isles(T, 3, 'truck', { y1: 1.1, back: 2, per: 190, ph: T.rnd() })], { mix: .25 });
  add(1044, 'The old pillars fall. Run to the other side', {}, [T => topple(T, 1), T => topple(T, 2), T => topple(T, 3)], { mix: .25 });
  function topple(T, c) { for (let i = 0; i < c; i++) { const e = T.pick([-1, 1]); T.put('topple', 'hit', 0, i * T.v * 1.25, { x: e * L / 2, dir: e, w: 5.9, y1: 1.5, d: 1.5, hold: T.v * 1.25 }); if (T.rnd() < T.hard * .7) T.old('low', -e, i * T.v * 1.25); } return (c - 1) * T.v * 1.25; }
  add(1054, 'Bounce from jellyfish to jellyfish', { g: .62 }, [T => jelly(T, 1), T => jelly(T, 2), T => jelly(T, 3)], { mix: .2 });
  function jelly(T, c) { const way = T.way(T.ln[0], c), a = .62, b = 1.14; const n = T.v * (a + (c - 1) * b + 1); T.pit(0, n); way.forEach((l, i) => { T.put('jelly', 'jelly', l, T.v * (a + i * b - .08), { w: 3.2, d: T.v * .46, vy: 11, y1: .3 }); T.coins(l, T.v * (a + i * b), 2, 1.4); }); return n; }

  // ---- Mindanao
  add(1045, 'The crust cracks under you. Keep changing lanes', { crust: 1 }, [T => crust(T, 2.6), T => crust(T, 3.6)], { mix: .25 });
  function crust(T, s) { T.put('crust', 'crust', 0, 0, { w: 11, d: T.v * s, per: 54 - Math.round(T.hard * 10), y1: 0 }); if (T.hard > .15) tall(T, T.pick([-1, 1]), T.v * s * .55); return T.v * s; }
  add(1046, 'Boulders bounce at you. Run under them or jump', {}, [
    T => bound(T, 2), T => bound(T, 3)], { mix: .25 });
  function bound(T, c) { const v = 7 + T.hard * 2; T.ln.slice(0, c).forEach((l, i) => T.put('bounder', 'hit', l, 36 + i * 3, { v, hop: 4.2, per: 58, ph: T.rnd(), y1: 1.9, d: 1.9, w: 2.1 })); return 12; }
  add(1047, 'Fish leap across the river. Slide under them', {}, [T => fish(T, 2), T => fish(T, 3)], { mix: .3 });
  function fish(T, c) { for (let i = 0; i < c; i++) for (const k of [0, .5]) T.put('fish', 'hit', 0, i * T.v * .8, { arc: i % 2 ? 1 : -1, per: 130, ph: T.rnd() * .2 + k + i * .3, rise: i % 3 === 1 ? 1.7 : 2.6, d: 1, w: 1.7 }); return (c - 1) * T.v * .8; }
  add(1048, 'Tap jump again and again to climb the falls', { climb: 1 }, [T => climb(T)], { mix: .4 });
  function climb(T) { const a = T.v * 1.3, b = T.v * .7; T.put('falls', 'falls', 0, 0, { w: 11, d: a + 2, y1: 0 }); T.old('jeep', 0, a, { w: 10.4, h: 5.2, d: b, soft: 1, skin: 'cliff' }); T.put('hill', 'hill', 0, a + b, { shape: 'down', h: 5.2, d: 18, w: 11, k: 'cascade' }); T.coins(T.ln[0], a + 1, 4, 6.1); return a + b + 18; }
  add(1049, 'Jump at the green wall to run along it', { g: .8 }, [T => green(T, 1), T => green(T, 2)], { mix: .25 });
  function green(T, c) { const e = T.pick([-1, 1]), n = T.v * (c > 1 ? 2.3 : 1.35); T.pit(0, n); T.put('cling', 'cling', e, -2, { d: (c > 1 ? T.v * 1.3 : n) + 2, y1: 5 }); T.coins(e, T.v * .3, 5, 2.4); if (c > 1) { T.put('cling', 'cling', -e, T.v * .95, { d: T.v * 1.35, y1: 5 }); T.coins(-e, T.v * 1.5, 4, 2.4); } return n; }
  add(1050, 'Jump to grab a cable. Change cables at the red knots', {}, [T => zip(T, 0), T => zip(T, 1)], { mix: .25 });
  function zip(T, c) { const n = T.v * (c ? 2.6 : 1.9), e = T.pick([-1, 1]), a = c && T.rnd() < .5 ? [0, e] : [e, 0]; T.pit(0, n); for (const l of a) T.put('cable', 'cable', l, -2.5, { d: n + 4, y0: 3.3, y1: 3.3 }); if (c) T.put('knot', 'hit', a[0], T.v * 1.5, { y0: .3, y1: 4.2, d: .9, w: 1.8 }); T.coins(a[1], T.v * .8, 5, 2.1); return n; }
  add(1051, 'Durians fall where you run. Keep changing lanes', {}, [T => durian(T, 3.2), T => durian(T, 4.4)], { mix: .25 });
  function durian(T, s) { T.put('drop', 'drop', 0, 0, { w: 11, d: T.v * s, per: 92 - Math.round(T.hard * 14), warn: 56, y1: 0 }); T.old('low', T.ln[0], T.v * s * .5); T.old('low', T.ln[1], T.v * s * .85); return T.v * s; }
  add(1052, 'Every jump changes your color. Match the sail', { hue: 1 }, [T => sails(T, 1), T => sails(T, 2), T => sails(T, 3)], { mix: 0 });
  function sails(T, c) { for (let i = 0; i < c; i++) wall(T, 'sail', i * T.v * 1.15, { y1: 4.6, d: .5, hue: Math.floor(T.rnd() * 2) }); return (c - 1) * T.v * 1.15; }
  add(1053, 'The rows are a maze. Find the open one early', {}, [T => maze(T, 1), T => maze(T, 2)], { mix: .2 });
  function maze(T, c) { let z = 0; const way = T.way(T.ln[0], c); for (const l of way) { const d = T.v * 1.5; for (const e of [-1, 1]) T.put('fence', 'fence', 0, z, { x: e * L / 2, w: .5, d, y1: 1.1 }); for (const q of [-1, 0, 1]) if (q !== l) T.put('hedge', 'hit', q, z + d - 2, { y1: 3, d: 1.8, w: 2.6, br: 1 }); T.coins(l, z + d - 6, 5); z += d + T.v * .75; } return z - T.v * .75; }
  add(1055, 'The wire jumps up and down. Jump it or slide under', {}, [T => wires(T, 1), T => wires(T, 2)], { mix: .25 });
  function wires(T, c) { for (let i = 0; i < c; i++) wall(T, 'wire', i * T.v * 1.25, { cyc: 'flip', gid: T.id(), up: 1.2, per: 34, ph: T.rnd(), hold: T.v * (1.2 - T.hard * .2), y0: .05, y1: .88, d: .4 }); return (c - 1) * T.v * 1.25; }
})();
