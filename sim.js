// Mainit Pa! 3D - level and physics. Pure and deterministic: 60 ticks a second, no drawing.
// Metres and seconds. x = sideways, y = up (the runner's feet), z = distance along the course.
const SIM = (() => {
  const R = .35, H = 1.7, DT = 1 / 60, KILL = -.7;
  const F = 1, B = 2, L = 4, RT = 8, J = 16, D = 32;
  const T = { run: 11, side: 8.5, acc: 60, fric: 70, air: 42, jump: 10.6, gUp: 25, gDown: 35, cut: .45, fall: 24, dash: 27, dashT: 9, dashOut: 16.5, dashCd: 28,
    coyote: 7, buffer: 8, bounce: 17.5, kickX: 9, kickY: 9.8, wallT: 55 };
  let solids = [], movers = [], springs = [], hazards = [], tahos = [], checks = [], FINISH = 0, level = null, grid = {}, zones = [], traps = [];
  // sine by polynomial: only + and * so every browser gets exactly the same traffic, and a shared run replays the same everywhere
  const sin = a => { a /= 2 * Math.PI; a = (a - Math.floor(a)) * 4; let g = 1; if (a >= 2) { a -= 2; g = -1; } if (a > 1) a = 2 - a; const x = a * 1.5707963267948966, q = x * x; return g * x * (1 - q / 6 * (1 - q / 20 * (1 - q / 42 * (1 - q / 72 * (1 - q / 110))))); };
  const mz = (m, t) => m.z + m.amp * sin(t * 2 * Math.PI / m.per + m.ph);
  const C = 20, none = { s: [], h: [], p: [] };
  function load(v) { // v comes from levels.js
    level = v; grid = {};
    solids = v.solids.map(([k, x0, x1, z0, z1, top, bot, end]) => ({ k, x0, x1, z0, z1, top, bot, end, m: end === undefined ? 0 : (end - top) / (z1 - z0) })); // m: slope
    movers = v.movers.map(([x, z, amp, per, ph]) => ({ x, z, amp, per, ph, w: 2.8, len: 7.4, top: 2.6 }));
    springs = v.springs.map(([x0, x1, z0, z1, top]) => ({ x0, x1, z0, z1, top }));
    hazards = v.hazards.map(([k, x0, x1, z0, z1, y0, y1]) => ({ k, x0, x1, z0, z1, y0, y1 }));
    tahos = v.tahos.map(([x, y, z]) => ({ x, y, z })); checks = v.checks.map(([x, y, z]) => ({ x, y, z })); FINISH = v.finish;
    zones = (v.zones || []).map(([k, x0, x1, z0, z1, y]) => ({ k, x0, x1, z0, z1, y })); // wet floors and mud
    traps = (v.traps || []).map(([k, x, z, ax, az, per, ph, w, d, y0, y1, on]) => ({ k, x, z, ax, az, per, ph, w, d, y0, y1, on })); // things that move or go off on a beat
    const put = (type, o) => { for (let i = Math.floor((o.z0 - 3) / C); i <= Math.floor((o.z1 + 3) / C); i++) (grid[i] = grid[i] || { s: [], h: [], p: [] })[type].push(o); };
    solids.forEach(o => put('s', o)); hazards.forEach(o => put('h', o)); springs.forEach(o => put('p', o));
  }
  const swing = (m, t) => sin(t * 2 * Math.PI / m.per + m.ph), live = (m, t) => m.on === undefined || swing(m, t) > m.on;
  const topAt = (o, z) => o.m ? o.top + o.m * Math.max(0, Math.min(o.z1 - o.z0, z - o.z0)) : o.top;
  const cell = z => grid[Math.floor(z / C)] || none;

  const fresh = () => ({ t: 0, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, gr: true, coy: 0, buf: 0, dsh: 0, dx: 0, dz: 1, dcd: 0, ad: true, wall: 0, wt: 0, lw: 0, wc: 0, lock: 0,
    jh: false, dh: false, cut: false, ride: -1, m: 0, cp: 0, dead: 0, done: false, deaths: 0, taho: tahos.map(() => 0), splits: [], ev: null, mul: 1, open: false });
  const toward = (v, to, by) => v < to ? Math.min(to, v + by) : Math.max(to, v - by);

  function step(s, inp) {
    s.ev = null; const ev = e => { (s.ev = s.ev || []).push(e); }; s.t++;
    if (s.dead) {
      if (--s.dead === 0) { const c = checks[s.cp]; Object.assign(s, { x: c.x, y: c.y, z: c.z, vx: 0, vy: 0, vz: 0, gr: true, ad: true, dsh: 0, dcd: 0, buf: 0, ride: -1, m: 0, wall: 0, wc: 0, lw: 0, lock: 0, jh: !!(inp & J), dh: !!(inp & D), taho: tahos.map(() => 0) }); ev('spawn'); }
      return s;
    }
    const b = cell(s.z), fz = (inp & F ? 1 : 0) - (inp & B ? 1 : 0), fx = (inp & RT ? 1 : 0) - (inp & L ? 1 : 0), j = !!(inp & J), d = !!(inp & D), zn = s.gr && zones.length ? zones.find(q => s.x > q.x0 && s.x < q.x1 && s.z > q.z0 && s.z < q.z1 && Math.abs(s.y - q.y) < .2) : undefined, mud = zn && zn.k === 'mud', wet = zn && zn.k === 'wet' ? .28 : 1, run = T.run * s.mul * (mud ? .5 : 1);
    if (j && !s.jh) s.buf = T.buffer; else if (s.buf) s.buf--;
    if (s.dcd) s.dcd--; if (s.lock) s.lock--;
    if (d && !s.dh && !s.dsh && !s.dcd && (s.gr || s.ad)) { if (!s.gr) s.ad = false; const n = fx && fz ? .7071067811865476 : 1; s.dx = fx * n; s.dz = fx || fz ? fz * n : 1; s.dsh = T.dashT; s.dcd = T.dashCd; ev('dash'); }
    s.jh = j; s.dh = d;
    if (s.gr) { s.coy = T.coyote; s.ad = true; s.lw = 0; } else if (s.coy) s.coy--;
    if (s.dsh) { s.dsh--; const v = (s.dsh ? T.dash : T.dashOut) * s.mul; s.vx = s.dx * v * .8; s.vz = s.dz * v; s.vy = 0; }
    else {
      const a = (s.gr ? T.acc : T.air) * DT * wet, grip = T.fric * wet;
      if (s.gr && s.m < 0 && fz >= 0) s.vz = toward(s.vz, run - s.m * 24, 30 * DT); // downhill builds speed that carries into the next jump
      else if (s.gr && s.m > 0 && fz > 0) s.vz = toward(s.vz, run * (1 - s.m * .25), a);
      else if (fz > 0 && s.vz > run) s.vz = toward(s.vz, run, (mud ? 60 : s.gr ? 13 : 5) * DT); else s.vz = toward(s.vz, fz * run, fz ? a : (s.gr ? grip : 16) * DT);
      if (!s.lock) s.vx = toward(s.vx, fx * T.side * s.mul, fx ? a * 1.3 : (s.gr ? grip : 40) * DT);
      const onWall = s.wall && s.wt && fx === s.wall && Math.abs(s.vz) > 5;
      if (onWall) { s.wt--; s.vy = s.vy > 0 ? s.vy - T.gUp * DT : Math.max(-1.6, s.vy - 5 * DT); }
      else s.vy = Math.max(-T.fall, s.vy - (s.vy > 0 ? T.gUp : T.gDown) * (j && Math.abs(s.vy) < 2 && !s.gr ? .55 : 1) * DT); // hang a little at the top
      if (s.cut && !j && s.vy > 0) { s.vy *= T.cut; s.cut = false; }
    }
    if (s.wall && !s.gr) s.wc = 7 * s.wall; else if (s.wc) s.wc -= Math.sign(s.wc);
    if (s.buf && s.coy) {
      const m = s.ride >= 0 && movers[s.ride]; if (m) s.vz += (mz(m, s.t) - mz(m, s.t - 1)) / DT;
      s.vy = T.jump + Math.max(0, s.m * s.vz) * .5; s.buf = s.coy = 0; s.gr = false; s.cut = true; s.ride = -1; if (s.dsh) { s.dsh = 0; s.vx = s.dx * T.dashOut * .6 * s.mul; s.vz = s.dz * T.dashOut * s.mul; } ev('jump');
    } else if (s.buf && s.wc && !s.gr) { const w = Math.sign(s.wc); s.vx = -w * T.kickX; s.vy = T.kickY; s.vz = Math.max(s.vz, run); s.lw = w; s.buf = s.wc = s.dsh = s.wall = 0; s.lock = 14; s.cut = true; ev('wall'); }

    // sideways, then forward
    const inX = o => s.x + R > o.x0 && s.x - R < o.x1, inZ = o => s.z + R > o.z0 && s.z - R < o.z1, inY = o => s.y < topAt(o, s.z) - .001 && s.y + H > o.bot;
    const stepUp = o => { const q = topAt(o, s.z); if (s.vy <= 0 && q - s.y <= .4) { s.y = q; return true; } };
    if (s.ride >= 0) s.z += mz(movers[s.ride], s.t) - mz(movers[s.ride], s.t - 1);
    const was = s.wall; s.wall = 0; s.x += s.vx * DT;
    for (const o of b.s) if (inZ(o) && inY(o) && s.x + R > o.x0 - .03 && s.x - R < o.x1 + .03 && !(s.open && o.k === 'gate')) {
      const inside = inX(o); if (inside && stepUp(o)) continue;
      const w = s.x < (o.x0 + o.x1) / 2 ? 1 : -1; if (inside) { s.x = w > 0 ? o.x0 - R : o.x1 + R; s.vx = 0; }
      if (!s.gr && w !== s.lw && topAt(o, s.z) - s.y > .8) { s.wall = w; if (!was) { s.wt = T.wallT; if (fx === w && Math.abs(s.vz) > 5) ev('grab'); } }
    }
    s.z += s.vz * DT;
    for (const o of b.s) if (inX(o) && inZ(o) && inY(o) && !(s.open && o.k === 'gate')) {
      if (stepUp(o)) continue;
      const q = topAt(o, s.z); if (s.vz > 0 && q - s.y <= 1.15 && !s.gr && s.vy < 3) { s.y = q; s.vy = 0; s.vz = Math.min(s.vz, 5); s.dsh = 0; ev('land'); continue; } // haul up over a near miss
      s.z = s.z < (o.z0 + o.z1) / 2 ? o.z0 - R : o.z1 + R; s.vz = 0; s.dsh = 0;
    }
    // vertical
    const foot = s.y, wasGr = s.gr, vy0 = s.vy, m0 = s.m; s.y += s.vy * DT; s.gr = false; s.ride = -1; s.m = 0;
    for (const o of b.s) if (inX(o) && inZ(o) && !(s.open && o.k === 'gate')) {
      const q = topAt(o, s.z), stick = o.m && wasGr && s.vy <= 0 && !s.dsh && foot - q < .45; // feet stay on a slope going down
      if ((s.y > q && !stick) || s.y + H <= o.bot) continue;
      if (foot >= q - .001 && s.vy <= 0) { s.y = q; s.gr = true; s.vy = 0; if (o.m) s.m = o.m; } else if (s.vy > 0 && foot + H <= o.bot + .001) { s.y = o.bot - H; s.vy = 0; }
    }
    if (s.vy <= 0 && !s.gr) {
      for (let i = 0; i < movers.length; i++) { const m = movers[i], Z = mz(m, s.t); if (Math.abs(s.x - m.x) < m.w / 2 + R && Math.abs(s.z - Z) < m.len / 2 + R && foot >= m.top - .1 && s.y <= m.top) { s.y = m.top; s.vy = 0; s.gr = true; s.ride = i; } }
      for (const o of b.p) if (inX(o) && inZ(o) && foot >= o.top - .4 && s.y <= o.top) { s.y = o.top; s.vy = T.bounce; s.ad = true; s.cut = false; s.dsh = s.coy = s.lw = 0; ev('bounce'); }
    }
    if (!s.gr && wasGr && m0 > 0 && s.vy <= 0 && !s.dsh) s.vy = m0 * s.vz * .8; // run off the end of a ramp and it throws you
    if (s.gr) { s.cut = false; if (!wasGr && vy0 < -5) ev('land'); }
    for (let i = 0; i < tahos.length; i++) { const o = tahos[i]; if (s.taho[i] <= s.t && Math.abs(s.x - o.x) < 1.6 && Math.abs(s.z - o.z) < 1.1 && Math.abs(s.y + .8 - o.y) < 1.8) { s.taho = s.taho.slice(); s.taho[i] = s.t + 150; s.ad = true; s.dcd = 0; ev('taho'); } }
    let die = s.y < KILL;
    for (const o of b.h) if (s.x + .22 > o.x0 && s.x - .22 < o.x1 && s.z + .22 > o.z0 && s.z - .22 < o.z1 && s.y < o.y1 - .08 && s.y + H > o.y0) die = true;
    for (const m of traps) { const g = swing(m, s.t); if (m.on !== undefined && g <= m.on) continue; const X = m.x + m.ax * g, Z = m.z + m.az * g; if (Math.abs(s.x - X) < m.w / 2 + .22 && Math.abs(s.z - Z) < m.d / 2 + .22 && s.y < m.y1 - .08 && s.y + H > m.y0) die = true; }
    if (die) { s.dead = 26; s.deaths++; s.dsh = 0; ev('die'); return s; }
    for (let i = s.cp + 1; i < checks.length; i++) if (s.z >= checks[i].z && s.z < checks[i].z + 14 && s.y >= checks[i].y - 2) { s.cp = i; s.splits = s.splits.slice(); s.splits[i - 1] = s.t; ev('check'); }
    if (s.z >= FINISH) { s.done = true; s.splits = s.splits.slice(); s.splits[checks.length - 1] = s.t; ev('finish'); }
    return s;
  }
  // rivals jog where there is room and sprint for the jumps: that is their handicap
  function pace(s, jog, full, a) { // returns the keys they really press
    let to = full; for (const o of cell(s.z).s) if ((o.k === 'road' || o.k === 'house') && s.y >= o.top - .1 && s.y < o.top + 4 && s.x > o.x0 && s.x < o.x1 && s.z >= o.z0 && s.z < o.z1 - 9 && s.z < FINISH - 12) to = jog;
    s.mul += (to - s.mul) * .12; return to === jog && jog < .8 ? a & ~D : a;
  }
  // height of whatever is under a point, for the landing marker
  function under(x, y, z, t) { if (level.under) return level.under(x, y, z); let h = -99; for (const o of cell(z).s) if (x > o.x0 - .2 && x < o.x1 + .2 && z > o.z0 - .2 && z < o.z1 + .2 && topAt(o, z) <= y + .1) h = Math.max(h, topAt(o, z)); for (const o of cell(z).p) if (x > o.x0 && x < o.x1 && z > o.z0 && z < o.z1 && o.top <= y + .1) h = Math.max(h, o.top); for (const m of movers) if (Math.abs(x - m.x) < m.w / 2 + .2 && Math.abs(z - mz(m, t)) < m.len / 2 + .2 && m.top <= y + .1) h = Math.max(h, m.top); return h; }
  return { R, H, KILL, F, B, L, RT, J, D, T, load, mz, fresh, step, pace, under, topAt, swing, live,
    get solids() { return solids; }, get movers() { return movers; }, get springs() { return springs; }, get hazards() { return hazards; }, get tahos() { return tahos; }, get zones() { return zones; }, get traps() { return traps; }, get checks() { return checks; }, get FINISH() { return FINISH; }, get level() { return level; } };
})();
if (typeof module !== 'undefined') module.exports = SIM;
