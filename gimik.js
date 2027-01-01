// The signature challenge of every place: its own rule, its own things under your feet, its own trouble.
// Courses only, shapes and rules, no drawing (gear.js draws). sim.js knows what each thing does; bot.js proves each course can be finished.
// Older courses stay in tours.js and levels.js, so an old challenge code still runs on the course it was made on.
const GIMIK = (() => {
  const v = x => Math.round(x * 100) / 100, PI = Math.PI;
  function maker(d, seed) {
    let q = (seed * 2654435761) >>> 0; const rnd = () => { q = (q + 0x6D2B79F5) >>> 0; let t = q; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const b = { z: 0, y: 0, S: [], M: [], P: [], H: [], T: [], K: [[0, 0, 0]], O: [], I: [[-5, 6, 'run'], [9, 20, 'jump']], Z: [], X: [], E: [], B: [], rnd, a: 1e9, e: 0, roads: 0,
      g: { rule: d.rule || {}, plats: [], rolls: [], fields: [], chase: [], tides: [], sweeps: [], rails: [], bubs: [], doors: [], picks: [], mists: [], drops: [], topples: [], pends: [], blades: [], boosts: [], pads: [] },
      f: (a, c) => v(a + rnd() * (c - a)), side: () => rnd() < .5 ? 1 : -1,
      // --- ground and landings
      road(len) { const first = !b.roads++, a = first ? -14 : b.z; b.S.push(['road', -7, 7, a, v(b.z + len), 0, -3]); b.y = 0; if (!first) b.cp(b.z + 2.5, 7); b.z = v(b.z + len); return b; },
      cp(z, w = 4) { b.K.push([0, v(b.y), v(z)]); return b; },
      pad(gap, len, dy = 0, w = 4.8, cp = 1) { b.y = v(b.y + dy); b.z = v(b.z + gap); b.S.push(['house', -w, w, b.z, v(b.z + len), b.y, -3]); if (cp) b.cp(b.z + 2.2, w); b.z = v(b.z + len); return b; },
      solid(k, x0, x1, dz0, dz1, top, bot, end) { const o = [k, v(x0), v(x1), v(b.z + dz0), v(b.z + dz1), v(b.y + top), v(b.y + bot)]; if (end !== undefined) o.push(v(b.y + end)); b.S.push(o); return b; },
      go(len) { b.z = v(b.z + len); return b; }, rise(dy) { b.y = v(b.y + dy); return b; },
      // --- gear: dz from where the builder stands, y from its height
      plat(look, x, dz, w, dd, y = 0, o = {}) { b.g.plats.push({ k: look, x: v(x), z: v(b.z + dz), w, d: dd, y: v(b.y + y), ...o }); return b; },
      roll(k, x0, dz0, x1, dz1, per, ph, w, dd, h, o = {}) { const y = o.y || 0; b.g.rolls.push({ k, x0: v(x0), y0: v(b.y + y), z0: v(b.z + dz0), x1: v(x1), y1: v(b.y + (o.y1 === undefined ? y : o.y1)), z1: v(b.z + dz1), per, ph: v(ph), w, d: dd, h, hop: o.hop || 0, n: o.n || 1 }); return b; },
      field(k, x0, x1, dz0, dz1, o) { b.g.fields.push({ k, x0, x1, z0: v(b.z + dz0), z1: v(b.z + dz1), y0: -3, y1: 30, ...o }); return b; },
      trap(k, x, dz, ax, az, per, ph, w, dd, h, y = 0, on) { const t = [k, v(x), v(b.z + dz), ax, az, per, v(ph), w, dd, v(b.y + y), v(b.y + y + h)]; if (on !== undefined) t.push(on); b.X.push(t); return b; },
      door(k, x0, x1, dz, h, o = {}) { b.g.doors.push({ k, x0, x1, z: v(b.z + dz), y0: b.y, y1: v(b.y + h), ...o }); return b; },
      pick(k, x, dz, y = 1) { b.g.picks.push({ k, x: v(x), y: v(b.y + y), z: v(b.z + dz) }); return b; },
      bub(x, dz, y = 1) { b.g.bubs.push({ x: v(x), y: v(b.y + y), z: v(b.z + dz) }); return b; },
      rail(x0, dz0, y0, x1, dz1, y1, sp = 17) { b.g.rails.push({ x0, y0: v(b.y + y0), z0: v(b.z + dz0), x1, y1: v(b.y + y1), z1: v(b.z + dz1), v: sp }); return b; },
      boost(x0, x1, dz0, dz1, sp, y = 0) { b.g.boosts.push({ x0, x1, z0: v(b.z + dz0), z1: v(b.z + dz1), v: sp, y: v(b.y + y) }); return b; },
      launch(k, x, dz, w, dd, vy, o = {}) { b.g.pads.push({ k, x: v(x), z: v(b.z + dz), w, d: dd, y: v(b.y + (o.y || 0)), vy, vz: o.vz || 0, per: o.per || 0, ph: v(o.ph || 0), on: o.on || 0 }); return b; },
      coin(x, dz, y = 1.2) { b.T.push([v(x), v(b.y + y), v(b.z + dz)]); return b; },
      parol(x, dz, y = 1.1) { if (b.E.length < 3) b.E.push([v(x), v(b.y + y), v(b.z + dz)]); return b; },
      tip(n, dz0, dz1) { b.I.push([v(b.z + dz0), v(b.z + dz1), 'tip' + n]); return b; },
      on(dz = 0) { b.a = Math.min(b.a, v(b.z + dz)); return b; }, off(dz = 0) { b.e = v(b.z + dz); return b; },
      times(n, fn) { for (let i = 0; i < n; i++) fn(i, i % 2 ? 1 : -1); return b; } };
    return b;
  }
  const L = {};
  const has = n => !!L[n];
  function build(n, wall) {
    const d = L[n], look = TOURS.L[n] || d, b = maker(d, d.seed || n * 7 + 3); d.run(b); const fin = v(b.z - 21); b.g.rule = { ...(d.rule || {}), a: b.a === 1e9 ? 8 : b.a, b: b.e || fin };
    while (b.E.length < 3) { const k = b.K[Math.min(b.K.length - 1, 1 + b.E.length)]; b.E.push([v(k[0] + (b.E.length % 2 ? 3.4 : -3.4)), v(k[1] + 1.1), v(k[2] + 1)]); }
    for (const i in (api.PAROL || {})[n] || {}) b.E[i] = api.PAROL[n][i].map(v);
    return { id: look.id, theme: look.id, name: look.name, region: look.region, solids: wall(b.S), movers: b.M, springs: b.P, hazards: b.H, zones: b.Z, traps: b.X, tahos: b.T, checks: b.K, finish: fin, parols: b.E, hints: b.I, blind: b.B, props: b.O, g: b.g, tips: d.tips };
  }
  const api = { L, has, build, v };
  return api;
})();
if (typeof module !== 'undefined') module.exports = GIMIK;
