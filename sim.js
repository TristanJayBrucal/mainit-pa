// Mainit Pa! 3D - level and physics. Pure and deterministic: 60 ticks a second, no drawing.
// Metres and seconds. x = sideways, y = up (the runner's feet), z = distance along the course.
const SIM = (() => {
  const R = .35, H = 1.7, DT = 1 / 60, KILL = -.7;
  const F = 1, B = 2, L = 4, RT = 8, J = 16, D = 32;
  const T = { run: 11, side: 8.5, acc: 60, fric: 70, air: 42, jump: 10.6, gUp: 25, gDown: 35, cut: .45, fall: 24, dash: 27, dashT: 9, dashOut: 16.5, dashCd: 28,
    coyote: 7, buffer: 8, bounce: 17.5, kickX: 9, kickY: 9.8, wallT: 55 };
  let solids = [], movers = [], springs = [], hazards = [], tahos = [], checks = [], FINISH = 0, level = null, grid = {}, zones = [], traps = [], G = null, pgrid = {};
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
    G = v.g ? gear(v.g) : null;
    solids.forEach(o => put('s', o)); hazards.forEach(o => put('h', o)); springs.forEach(o => put('p', o));
  }
  // ---- what makes each place play in its own way. A level without `g` never touches any of this, so older runs replay exactly.
  const LISTS = ['plats', 'rolls', 'fields', 'chase', 'tides', 'sweeps', 'rails', 'bubs', 'doors', 'picks', 'mists', 'drops', 'topples', 'pends', 'blades', 'boosts', 'pads'];
  function gear(g) { const q = { rule: g.rule || {} }; for (const k of LISTS) q[k] = g[k] || []; pgrid = {}; q.plats.forEach((o, i) => { o.i = i; const a = o.m === 'march' ? o.step * 2 : Math.abs(o.az || 0); for (let k = Math.floor((o.z - o.d / 2 - a - 3) / C); k <= Math.floor((o.z + o.d / 2 + a + 3) / C); k++) (pgrid[k] = pgrid[k] || []).push(o); }); return q; }
  const ease = a => a <= 0 ? 0 : a >= 1 ? 1 : a * a * (3 - 2 * a), frac = a => a - Math.floor(a), beat = (o, t) => sin(t * 2 * Math.PI / o.per + (o.ph || 0));
  const MARCH = [0, 1, 2]; // the festival step: two forward, one back
  const marched = (o, t) => { if (o.flow) return o.step * frac(t / o.per + (o.ph || 0)); const b = frac(t / o.per) * 3, k = Math.floor(b), f = ease((b - k) * 1.6); return o.step * (k === 0 ? f : k === 1 ? 1 + f : 2 - f); };
  // where a platform is at tick t, and whether it can carry you. s: the run, because some of them wait for your feet
  function spot(o, s, t, p = {}) { let a = 0; p.x = o.x; p.y = o.y; p.z = o.z; p.on = true; const n = s.pt ? s.pt[o.i] : undefined;
    if (o.m === 'march') p.z += marched(o, t);
    else if (o.m === 'go') { a = n === undefined ? 0 : ease((t - n) / o.per); p.x += (o.ax || 0) * a; p.y += (o.ay || 0) * a; p.z += (o.az || 0) * a; }
    else if (o.per && o.m !== 'beat') { a = beat(o, t); p.x += (o.ax || 0) * a; p.y += (o.ay || 0) * a; p.z += (o.az || 0) * a; }
    if (o.m === 'beat') p.on = beat(o, t) > o.p; else if (o.m === 'ab') p.on = ((s.tog || 0) & 1) === o.p; else if (o.m === 'crack') p.on = n === undefined || t - n <= o.p; else if (o.m === 'sink' && n !== undefined) { const d = Math.max(0, t - n - 12) * o.p / 60; p.y -= d; p.on = d < 2.4; }
    return p; }
  const lineAt = (o, z) => (z - o.z0) / (o.z1 - o.z0), rollAt = (o, t, p = {}) => { const a = frac(t / o.per + o.ph); p.a = a; p.x = o.x0 + (o.x1 - o.x0) * a; p.z = o.z0 + (o.z1 - o.z0) * a; p.y = o.y0 + (o.y1 - o.y0) * a + (o.hop ? o.hop * Math.abs(sin(Math.PI * o.n * a)) : 0); return p; };
  const pendAt = (o, t, p = {}) => { const th = o.amp * beat(o, t); p.th = th; p.x = o.x + o.len * sin(th); p.y = o.y - o.len * sin(th + Math.PI / 2); return p; };
  const tideAt = (o, t) => o.lo + (o.hi - o.lo) * (.5 + .5 * beat(o, t)), sweepAt = (o, t) => o.z1 - o.v * ((t / 60 + o.ph) % o.per), chaseAt = (o, s, t) => s.cz - o.lead + o.v * Math.max(0, t - s.ct) / 60;
  const shut = (o, i, s, t) => o.m === 'smash' ? !(s.gone && s.gone[i]) : o.m === 'key' ? (s.kc || 0) < o.p : o.m === 'ab' ? ((s.tog || 0) & 1) === o.p : o.m === 'turn' ? Math.floor(t / o.per + o.ph) % o.n !== o.p : o.per ? beat(o, t) > o.p : true;
  const pt = {}, pu = {}; // scratch
  function gearFresh(s) { const r = G.rule; return Object.assign(s, { tog: 0, aj: 0, br: r.breath || 0, rl: 0, rc: 0, pt: {}, gone: {}, kg: {}, tp: {}, kc: 0, ct: 0, cz: 0, hx: 0, hz: 0, pl: -1, bt: -1 }); }
  const inRule = s => { const r = G.rule; return s.z > r.a && s.z < r.b; };
  const swing = (m, t) => sin(t * 2 * Math.PI / m.per + m.ph), live = (m, t) => m.on === undefined || swing(m, t) > m.on;
  const topAt = (o, z) => o.m ? o.top + o.m * Math.max(0, Math.min(o.z1 - o.z0, z - o.z0)) : o.top;
  const cell = z => grid[Math.floor(z / C)] || none;

  const fresh = () => G ? gearFresh(bare()) : bare(), bare = () => ({ t: 0, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, gr: true, coy: 0, buf: 0, dsh: 0, dx: 0, dz: 1, dcd: 0, ad: true, wall: 0, wt: 0, lw: 0, wc: 0, lock: 0,
    jh: false, dh: false, cut: false, ride: -1, m: 0, cp: 0, dead: 0, done: false, deaths: 0, taho: tahos.map(() => 0), splits: [], ev: null, mul: 1, open: false });
  const toward = (v, to, by) => v < to ? Math.min(to, v + by) : Math.max(to, v - by);

  function step(s, inp) {
    s.ev = null; const ev = e => { (s.ev = s.ev || []).push(e); }; s.t++;
    if (s.dead) {
      if (--s.dead === 0) { const c = checks[s.cp]; Object.assign(s, { x: c.x, y: c.y, z: c.z, vx: 0, vy: 0, vz: 0, gr: true, ad: true, dsh: 0, dcd: 0, buf: 0, ride: -1, m: 0, wall: 0, wc: 0, lw: 0, lock: 0, jh: !!(inp & J), dh: !!(inp & D), taho: tahos.map(() => 0) }); if (G) Object.assign(s, { aj: 0, br: G.rule.breath || 0, rl: 0, rc: 0, pt: {}, gone: {}, tp: {}, ct: 0, pl: -1, bt: -1 }); ev('spawn'); }
      return s;
    }
    const R0 = G && inRule(s) ? G.rule : null; if (G && G.mists.length) for (const o of G.mists) if (s.z > o.z0 && s.z < o.z1 && s.x > o.x0 && s.x < o.x1) { const l = inp & L, q = inp & RT; inp = inp & ~(L | RT) | (l ? RT : 0) | (q ? L : 0); break; }
    const b = cell(s.z), fz = (inp & F ? 1 : 0) - (inp & B ? 1 : 0), fx = (inp & RT ? 1 : 0) - (inp & L ? 1 : 0), j = !!(inp & J), d = !!(inp & D), zn = s.gr && zones.length ? zones.find(q => s.x > q.x0 && s.x < q.x1 && s.z > q.z0 && s.z < q.z1 && Math.abs(s.y - q.y) < .2) : undefined, mud = zn && zn.k === 'mud', wet = (zn && zn.k === 'wet' ? .28 : 1) * (R0 && R0.ice && s.gr ? R0.ice : 1), run = T.run * s.mul * (mud ? .5 : 1) * (R0 && R0.run || 1);
    if (j && !s.jh) s.buf = T.buffer; else if (s.buf) s.buf--;
    if (s.dcd) s.dcd--; if (s.lock) s.lock--;
    if (d && !s.dh && !s.dsh && !s.dcd && (s.gr || s.ad)) { if (!s.gr) s.ad = false; const n = fx && fz ? .7071067811865476 : 1; s.dx = fx * n; s.dz = fx || fz ? fz * n : 1; s.dsh = T.dashT; s.dcd = T.dashCd; ev('dash'); }
    s.jh = j; s.dh = d; if (G && s.rl) return rideRail(s, ev);
    if (s.gr) { s.coy = T.coyote; s.ad = true; s.lw = 0; } else if (s.coy) s.coy--;
    if (s.dsh) { s.dsh--; const v = (s.dsh ? T.dash : T.dashOut) * s.mul; s.vx = s.dx * v * .8; s.vz = s.dz * v; s.vy = 0; }
    else {
      const a = (s.gr ? T.acc : T.air) * DT * wet, grip = T.fric * wet;
      if (s.gr && s.m < 0 && fz >= 0) s.vz = toward(s.vz, run - s.m * 24, 30 * DT); // downhill builds speed that carries into the next jump
      else if (s.gr && s.m > 0 && fz > 0) s.vz = toward(s.vz, run * (1 - s.m * .25), R0 && R0.coast && s.vz > run ? 6 * DT : a);
      else if (fz > 0 && s.vz > run) s.vz = toward(s.vz, run, (mud ? 60 : s.gr ? 13 : 5) * DT); else if (R0 && R0.auto) s.vz = toward(s.vz, fz < 0 ? run * .6 : run, a); else s.vz = toward(s.vz, fz * run, fz ? a : (s.gr ? grip : 16) * DT);
      if (!s.lock) s.vx = toward(s.vx, fx * T.side * s.mul, fx ? a * 1.3 : (s.gr ? grip : 40) * DT);
      const onWall = s.wall && s.wt && fx === s.wall && Math.abs(s.vz) > 5;
      if (onWall) { s.wt--; s.vy = s.vy > 0 ? s.vy - T.gUp * DT : Math.max(-1.6, s.vy - 5 * DT); }
      else s.vy = Math.max(-T.fall, s.vy - (s.vy > 0 ? T.gUp : T.gDown) * (j && Math.abs(s.vy) < 2 && !s.gr ? .55 : 1) * (R0 && R0.g || 1) * DT); // hang a little at the top
      if (R0 && R0.top && s.y > R0.top) s.vy = Math.min(s.vy, 0); if (R0 && !s.gr) { if (R0.fall) s.vy = Math.max(s.vy, -R0.fall); if (R0.glide && j && s.vy < -R0.glide) { s.vy = -R0.glide; s.float = 1; } else s.float = 0; }
      if (s.cut && !j && s.vy > 0) { s.vy *= T.cut; s.cut = false; }
    }
    if (s.wall && !s.gr) s.wc = 7 * s.wall; else if (s.wc) s.wc -= Math.sign(s.wc);
    if (s.buf && s.coy) {
      const m = s.ride >= 0 && movers[s.ride]; if (m) s.vz += (mz(m, s.t) - mz(m, s.t - 1)) / DT;
      s.vy = T.jump + Math.max(0, s.m * s.vz) * .5; s.buf = s.coy = 0; s.gr = false; s.cut = true; s.ride = -1; if (s.dsh) { s.dsh = 0; s.vx = s.dx * T.dashOut * .6 * s.mul; s.vz = s.dz * T.dashOut * s.mul; } if (G && s.pl >= 0) { const o = G.plats[s.pl]; spot(o, s, s.t - 1, pt); spot(o, s, s.t, pu); s.vy += Math.max(0, Math.min(6, (pu.y - pt.y) / DT)); s.pl = -1; } if (R0) { if (R0.jump) s.vy *= R0.jump; if (R0.tog) s.tog ^= 1; } ev('jump');
    } else if (s.buf && s.wc && !s.gr) { const w = Math.sign(s.wc); s.vx = -w * T.kickX; s.vy = T.kickY; s.vz = Math.max(s.vz, run); s.lw = w; s.buf = s.wc = s.dsh = s.wall = 0; s.lock = 14; s.cut = true; ev('wall'); }
    else if (R0 && R0.air && s.buf && !s.gr && !s.coy && s.aj < R0.air) { s.vy = R0.stroke || T.jump * .9; s.aj++; s.buf = 0; s.dsh = 0; s.cut = !R0.swim; if (R0.tog) s.tog ^= 1; ev('stroke'); }

    // sideways, then forward
    const inX = o => s.x + R > o.x0 && s.x - R < o.x1, inZ = o => s.z + R > o.z0 && s.z - R < o.z1, inY = o => s.y < topAt(o, s.z) - .001 && s.y + H > o.bot;
    const stepUp = o => { const q = topAt(o, s.z); if (s.vy <= 0 && q - s.y <= .4) { s.y = q; return true; } if (G && o.m > 0 && q - s.y <= .5) { s.y = q; s.vy = 0; return true; } }; // a hill that rises faster than a jump catches your feet
    if (s.ride >= 0) s.z += mz(movers[s.ride], s.t) - mz(movers[s.ride], s.t - 1);
    let wx = 0, wz = 0, keep = 0; if (G) { if (s.bt >= 0) { const o = G.plats[s.bt], n = s.pt[o.i]; if (s.t - n > o.per) s.bt = -1; else { spot(o, s, s.t - 1, pt); spot(o, s, s.t, pu); s.x += pu.x - pt.x; if (s.gr) s.y += pu.y - pt.y; s.z += pu.z - pt.z; keep = 1; } } else if (s.pl >= 0) { const o = G.plats[s.pl]; spot(o, s, s.t - 1, pt); const on = pt.on; spot(o, s, s.t, pu); if (on) { let dz = pu.z - pt.z; if (o.m === 'march' && dz < -o.step * .6) dz += o.step; s.x += pu.x - pt.x; s.y += pu.y - pt.y; s.z += dz; if (o.belt) wz += o.belt; } }
      for (const o of G.fields) if (s.z > o.z0 && s.z < o.z1 && s.x > o.x0 && s.x < o.x1 && s.y > o.y0 && s.y < o.y1 && (!o.per || beat(o, s.t) > o.on)) { wx += o.fx || 0; wz += o.fz || 0; if (o.fy) { s.vy = toward(s.vy, o.fy, 70 * DT); s.ad = true; s.aj = 0; s.cut = false; } } }
    const was = s.wall; s.wall = 0; s.x += (s.vx + wx) * DT; if (R0 && R0.side && Math.abs(s.x) > R0.side) { s.x = Math.sign(s.x) * R0.side; s.vx = 0; }
    for (const o of b.s) if (inZ(o) && inY(o) && s.x + R > o.x0 - .03 && s.x - R < o.x1 + .03 && !(s.open && o.k === 'gate')) {
      const inside = inX(o); if (inside && stepUp(o)) continue;
      const w = s.x < (o.x0 + o.x1) / 2 ? 1 : -1; if (inside) { s.x = w > 0 ? o.x0 - R : o.x1 + R; s.vx = 0; }
      if (!s.gr && w !== s.lw && topAt(o, s.z) - s.y > .8 && !(R0 && R0.nowall)) { s.wall = w; if (!was) { s.wt = T.wallT; if (fx === w && Math.abs(s.vz) > 5) ev('grab'); } }
    }
    s.z += (s.vz + wz) * DT;
    for (const o of b.s) if (inX(o) && inZ(o) && inY(o) && !(s.open && o.k === 'gate')) {
      if (stepUp(o)) continue;
      const q = topAt(o, s.z); if (s.vz > 0 && q - s.y <= 1.15 && !s.gr && s.vy < 3) { s.y = q; s.vy = 0; s.vz = Math.min(s.vz, 5); s.dsh = 0; ev('land'); continue; } // haul up over a near miss
      s.z = s.z < (o.z0 + o.z1) / 2 ? o.z0 - R : o.z1 + R; s.vz = 0; s.dsh = 0;
    }
    if (keep) { const o = G.plats[s.bt]; spot(o, s, s.t, pu); const e = o.d / 2 - R; if (s.z > pu.z + e) { s.z = pu.z + e; s.vz = Math.min(s.vz, 0); } if (s.z < pu.z - e) { s.z = pu.z - e; s.vz = Math.max(s.vz, 0); } const u = o.w / 2 - R; if (s.x > pu.x + u) { s.x = pu.x + u; s.vx = 0; } if (s.x < pu.x - u) { s.x = pu.x - u; s.vx = 0; } }
    if (G && G.doors.length) G.doors.forEach((o, i) => { if (Math.abs(s.z - o.z) > 1.4 || s.x + R <= o.x0 || s.x - R >= o.x1 || s.y >= o.y1 || s.y + H <= o.y0 || s.z + R < o.z || s.z - R > o.z + .5 || !shut(o, i, s, s.t)) return;
      if (o.m === 'smash' && s.dsh) { s.gone = { ...s.gone, [i]: 1 }; s.dcd = 0; s.ad = true; s.dsh = 15; ev('smash'); return; } s.z = s.z < o.z + .25 ? o.z - R - .01 : o.z + .5 + R + .01; s.vz = Math.min(s.vz, 0); s.dsh = 0; if (!s.bonk || s.t - s.bonk > 30) { s.bonk = s.t; ev('bonk'); } });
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
    if (G) { s.pl = -1; if (s.vy <= 0 && !s.gr) { for (const o of pgrid[Math.floor(s.z / C)] || []) { spot(o, s, s.t, pt); if (!pt.on || Math.abs(s.x - pt.x) >= o.w / 2 + R * .8 || Math.abs(s.z - pt.z) >= o.d / 2 + R * .8 || foot < pt.y - .45 || s.y > pt.y + (o.stick && wasGr ? .5 : 0)) continue;
        if (s.pt[o.i] === undefined && /go|crack|sink/.test(o.m)) s.pt = { ...s.pt, [o.i]: s.t }; s.y = pt.y; if (o.m === 'jelly' || o.hop) { s.vy = o.hop || o.p; s.ad = true; s.cut = false; s.dsh = s.coy = s.lw = s.aj = 0; ev('bounce'); } else { s.vy = 0; s.gr = true; s.pl = o.i; if (o.bow && s.t - s.pt[o.i] < o.per) s.bt = o.i; } break; } }
      if (!s.gr && s.vy <= 2) for (const o of G.pads) if (Math.abs(s.x - o.x) < o.w / 2 + .2 && Math.abs(s.z - o.z) < o.d / 2 + .2 && s.y <= o.y + .5 && foot >= o.y - .5 && (!o.per || beat(o, s.t) > o.on)) launch(s, o, ev); if (s.gr) for (const o of G.pads) if (Math.abs(s.x - o.x) < o.w / 2 && Math.abs(s.z - o.z) < o.d / 2 && Math.abs(s.y - o.y) < .5 && (!o.per || beat(o, s.t) > o.on)) launch(s, o, ev);
      if (s.gr) { s.aj = 0; if (R0 && R0.hop) { s.vy = R0.hop; s.gr = false; s.ad = true; s.cut = false; s.dsh = s.coy = 0; ev('bounce'); } for (const o of G.boosts) if (s.z > o.z0 && s.z < o.z1 && s.x > o.x0 && s.x < o.x1 && Math.abs(s.y - (o.y || 0)) < .6) { if (s.vz < o.v - 1) ev('boost'); s.vz = Math.max(s.vz, o.v); } } }
    if (!s.gr && wasGr && m0 > 0 && s.vy <= 0 && !s.dsh) s.vy = m0 * s.vz * .8; // run off the end of a ramp and it throws you
    if (s.gr) { s.cut = false; if (!wasGr && vy0 < -5) ev('land'); }
    for (let i = 0; i < tahos.length; i++) { const o = tahos[i]; if (s.taho[i] <= s.t && Math.abs(s.x - o.x) < 1.6 && Math.abs(s.z - o.z) < 1.1 && Math.abs(s.y + .8 - o.y) < 1.8) { s.taho = s.taho.slice(); s.taho[i] = s.t + 150; s.ad = true; s.dcd = 0; ev('taho'); } }
    let die = s.y < KILL;
    for (const o of b.h) if (s.x + .22 > o.x0 && s.x - .22 < o.x1 && s.z + .22 > o.z0 && s.z - .22 < o.z1 && s.y < o.y1 - .08 && s.y + H > o.y0) die = true;
    for (const m of traps) { const g = swing(m, s.t); if (m.on !== undefined && g <= m.on) continue; const X = m.x + m.ax * g, Z = m.z + m.az * g; if (Math.abs(s.x - X) < m.w / 2 + .22 && Math.abs(s.z - Z) < m.d / 2 + .22 && s.y < m.y1 - .08 && s.y + H > m.y0) die = true; }
    if (G && !die) die = gearEnd(s, ev);
    if (die) { s.dead = 26; s.deaths++; s.dsh = 0; ev('die'); return s; }
    for (let i = s.cp + 1; i < checks.length; i++) if (s.z >= checks[i].z && s.z < checks[i].z + 14 && s.y >= checks[i].y - 2) { s.cp = i; s.splits = s.splits.slice(); s.splits[i - 1] = s.t; ev('check'); }
    if (s.z >= FINISH) { s.done = true; s.splits = s.splits.slice(); s.splits[checks.length - 1] = s.t; ev('finish'); }
    return s;
  }
  function launch(s, o, ev) { s.vy = o.vy; if (o.vz) s.vz = Math.max(s.vz, o.vz); s.gr = false; s.ad = true; s.cut = false; s.dsh = s.coy = s.buf = s.aj = 0; s.pl = -1; ev('bounce'); }
  function rideRail(s, ev) { // hanging from a cable: it carries you, a jump lets go
    const o = G.rails[s.rl - 1]; s.vz = o.v; s.z += o.v * DT; const a = lineAt(o, s.z); s.x = toward(s.x, o.x0 + (o.x1 - o.x0) * a, 6 * DT); s.y = o.y0 + (o.y1 - o.y0) * a - 2; s.vy = 0; s.vx = 0; s.gr = false; s.ad = true; s.aj = 0;
    if (s.buf || a >= 1) { s.vy = s.buf ? T.jump * .95 : 2; if (s.buf) ev('jump'); s.cut = !!s.buf; s.buf = 0; s.rl = 0; s.rc = 14; } if (gearEnd(s, ev)) { s.dead = 26; s.deaths++; s.rl = 0; ev('die'); return s; } return marks(s, ev); }
  const hitBox = (s, x, z, y0, y1, w, d) => Math.abs(s.x - x) < w / 2 + .2 && Math.abs(s.z - z) < d / 2 + .2 && s.y < y1 - .08 && s.y + H > y0;
  function gearEnd(s, ev) { // everything a place can do to end your run there; true when it does
    const t = s.t, r = G.rule; if (s.rc) s.rc--;
    if (!s.gr && !s.rl && !s.rc && s.vy <= 2.5) for (let i = 0; i < G.rails.length; i++) { const o = G.rails[i]; if (s.z < o.z0 || s.z > o.z1 - 1) continue; const a = lineAt(o, s.z); if (Math.abs(s.x - o.x0 - (o.x1 - o.x0) * a) < 1 && Math.abs(s.y + 2 - o.y0 - (o.y1 - o.y0) * a) < .6) { s.rl = i + 1; s.dsh = 0; ev('grab'); break; } }
    for (let i = 0; i < G.picks.length; i++) { const o = G.picks[i]; if (!s.kg[i] && Math.abs(s.z - o.z) < 1.1 && Math.abs(s.x - o.x) < 1.2 && Math.abs(s.y + .9 - o.y) < 1.5) { s.kg = { ...s.kg, [i]: 1 }; s.kc++; ev('pick'); } }
    if (r.breath) { if (s.z > r.a && s.z < r.b) { s.br--; for (const o of G.bubs) if (s.br < r.breath - 20 && Math.abs(s.z - o.z) < 1.6 && Math.abs(s.x - o.x) < 2.2 && Math.abs(s.y + .9 - o.y) < 2.2) { s.br = r.breath; ev('breath'); } if (s.br <= 0) return true; } else s.br = r.breath; }
    for (const o of G.rolls) { if (Math.abs(s.z - (o.z0 + o.z1) / 2) > Math.abs(o.z1 - o.z0) / 2 + 4) continue; rollAt(o, t, pu); if (hitBox(s, pu.x, pu.z, pu.y, pu.y + o.h, o.w, o.d)) return true; }
    for (const o of G.pends) { if (Math.abs(s.z - o.z) > o.r + .4) continue; pendAt(o, t, pu); if (Math.abs(s.x - pu.x) < o.r + .2 && s.y < pu.y + o.r - .1 && s.y + H > pu.y - o.r + .1) return true; }
    for (const o of G.blades) { if (Math.abs(s.z - o.z) > .7) continue; for (let k = 0; k < o.n; k++) { const th = (t / o.per + k / o.n + o.ph) * 2 * Math.PI, cx = sin(th), cy = sin(th + Math.PI / 2), dx = s.x - o.x, dy = s.y + .9 - o.y, l = dx * cx + dy * cy; if (l > .5 && l < o.len + .5 && Math.abs(dx * cy - dy * cx) < .75) return true; } }
    for (const o of G.sweeps) { if (s.z < o.z0 || s.z > o.z1) continue; const f = sweepAt(o, t); if (f > o.z0 && Math.abs(s.z - f) < .8 && s.y < o.h && !o.safe.some(q => s.x > q[0] && s.x < q[1] && s.z > q[2] && s.z < q[3])) return true; }
    for (const o of G.tides) { if (s.z < o.z0 || s.z > o.z1) continue; const l = tideAt(o, t); if (o.k === 'lap' ? (s.x - l) * o.side > .5 && s.y < .5 : s.y < l - .45) return true; }
    { let any = 0; for (const o of G.chase) if (s.z > o.z0 && s.z < o.z1) { any = 1; if (!s.ct) { s.ct = t; s.cz = s.z; ev('chase'); } else if (s.z < chaseAt(o, s, t)) return true; } if (!any) s.ct = 0; }
    for (const o of G.drops) { if (s.z < o.z0 || s.z > o.z1) continue; const u = (t + (o.ph || 0)) % o.per; if (u === 0) { s.hx = s.x; s.hz = s.z + s.vz * o.warn / 60; } else if (u >= o.warn && u < o.warn + 8 && s.hz && Math.abs(s.x - s.hx) < o.r && Math.abs(s.z - s.hz) < o.r && s.y < o.y + 2.2) return true; }
    for (let i = 0; i < G.topples.length; i++) { const o = G.topples[i], n = s.tp[i]; if (n === undefined) { if (s.z > o.z - o.trig && s.z < o.z + 2) s.tp = { ...s.tp, [i]: t }; continue; } const u = t - n - o.wait; if (u >= 8 && u < 20 && Math.abs(s.z - o.z) < o.w / 2 + .2 && s.x > Math.min(o.x, o.x + o.dir * o.len) - .2 && s.x < Math.max(o.x, o.x + o.dir * o.len) + .2 && s.y < (o.y || 0) + 1.2) return true; }
    return false; }
  function marks(s, ev) { for (let i = s.cp + 1; i < checks.length; i++) if (s.z >= checks[i].z && s.z < checks[i].z + 14 && s.y >= checks[i].y - 2) { s.cp = i; s.splits = s.splits.slice(); s.splits[i - 1] = s.t; ev('check'); } return s; }
  // rivals jog where there is room and sprint for the jumps: that is their handicap
  function pace(s, jog, full, a) { // returns the keys they really press
    let to = full; for (const o of cell(s.z).s) if ((o.k === 'road' || o.k === 'house') && s.y >= o.top - .1 && s.y < o.top + (G ? .2 : 4) && s.x > o.x0 && s.x < o.x1 && s.z >= o.z0 && s.z < o.z1 - 9 && s.z < FINISH - 12) to = jog; if (G) { to = to === jog && !s.ct && !(G.rule.auto && inRule(s)) ? jog : G.rule.auto || s.ct ? Math.max(full, .96) : Math.max(full, .9); } // where the place moves or hunts, everyone has to keep up
   
    s.mul += (to - s.mul) * .12; return to === jog && jog < .8 ? a & ~D : a;
  }
  // height of whatever is under a point, for the landing marker
  function under(x, y, z, t) { if (level.under) return level.under(x, y, z); let h = -99; for (const o of cell(z).s) if (x > o.x0 - .2 && x < o.x1 + .2 && z > o.z0 - .2 && z < o.z1 + .2 && topAt(o, z) <= y + .1) h = Math.max(h, topAt(o, z)); for (const o of cell(z).p) if (x > o.x0 && x < o.x1 && z > o.z0 && z < o.z1 && o.top <= y + .1) h = Math.max(h, o.top); for (const m of movers) if (Math.abs(x - m.x) < m.w / 2 + .2 && Math.abs(z - mz(m, t)) < m.len / 2 + .2 && m.top <= y + .1) h = Math.max(h, m.top); return h; }
  function underGear(x, y, z, s) { let h = -99; for (const o of pgrid[Math.floor(z / C)] || []) { spot(o, s, s.t, pt); if (pt.on && Math.abs(x - pt.x) < o.w / 2 + .2 && Math.abs(z - pt.z) < o.d / 2 + .2 && pt.y <= y + .1) h = Math.max(h, pt.y); } return h; }
  return { spot, rollAt, pendAt, tideAt, sweepAt, chaseAt, shut, beat, lineAt, underGear, get G() { return G; }, R, H, KILL, F, B, L, RT, J, D, T, load, mz, fresh, step, pace, under, topAt, swing, live,
    get solids() { return solids; }, get movers() { return movers; }, get springs() { return springs; }, get hazards() { return hazards; }, get tahos() { return tahos; }, get zones() { return zones; }, get traps() { return traps; }, get checks() { return checks; }, get FINISH() { return FINISH; }, get level() { return level; } };
})();
if (typeof module !== 'undefined') module.exports = SIM;
