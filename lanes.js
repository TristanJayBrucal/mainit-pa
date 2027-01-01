// The endless road has a rule of its own in every place: what stands on it, how you move there, and what helps you.
// Rules only, no drawing (chase.js draws). endless.js keeps the plain road, and replays runs from before places had rules.
const LANES = (() => {
  const E = ENDLESS, LANE = E.LANE, DT = 1 / 60, R = .35, TAU = Math.PI * 2, H0 = 1.7, FLOOR = -9, sin = x => { const q = x - TAU * Math.floor(x / TAU + .5), p = q * q; return q * (1 - p / 6 * (1 - p / 20 * (1 - p / 42 * (1 - p / 72 * (1 - p / 110 * (1 - p / 156)))))); }; // the same on every phone
  const NONE = {}, PLACE = {}, frac = x => x - Math.floor(x), cl = (v, a, b) => Math.max(a, Math.min(b, v)), hash = (a, b) => { let t = Math.imul(a + 77 ^ Math.imul(b + 13, 0x9E3779B1), 0x85EBCA6B); t ^= t >>> 13; t = Math.imul(t, 0xC2B2AE35); return (t ^ t >>> 16) >>> 0; };
  const legOf = z => Math.floor(z / E.STAGE), at = n => PLACE[n] || NONE;
  // the rule counts between the tunnels only
  const ruleAt = (W, z) => { const k = legOf(z), q = z - k * E.STAGE; return q < (k ? 8 : 0) || q > E.STAGE - E.TUNNEL - 4 ? NONE : (at(W.route[k % W.route.length]).move || NONE); };

  // ---- where a thing is right now. o.cyc: it changes every o.per ticks, and holds still once you are o.hold metres away, so there is always time to react
  const turnOf = (o, t) => Math.floor((o.tf === undefined ? t : o.tf) / o.per + o.ph);
  const openLane = (o, n) => { const h = hash(o.gid, 1); return (h % 3 + (((n * (h & 8 ? 1 : 2)) % 3) + 3) % 3) % 3 - 1; }; // one lane after another, in one direction or the other
  function where(o, s, p) {
    const t = s.t; p.x = o.x; p.y0 = o.y0 || 0; p.y1 = o.y1; p.z = E.at(o, s); p.on = true;
    if (o.cyc) { const n = turnOf(o, t); if (o.cyc === 'open') p.on = openLane(o, n) !== o.lane; else if (o.cyc === 'only') p.on = openLane(o, n) === o.lane; else { const k = Math.min(1, (t / o.per + o.ph - n) / .35); if (o.cyc === 'boat') { const a = openLane(o, n - 1), b = openLane(o, n); p.x = (a + (b - a) * k) * LANE; } else { const a = hash(o.gid, n - 1) & 1, b = hash(o.gid, n) & 1, y = (a + (b - a) * k) * o.up; p.y0 += y; p.y1 += y; p.up = b; } } }
    else if (o.sway) { p.x = o.sway * sin(TAU * (t / o.per + o.ph)); } else if (o.back) p.z += o.back * sin(TAU * (t / o.per + o.ph)); else if (o.hop) { const y = o.hop * Math.abs(sin(Math.PI * (t / o.per + o.ph))); p.y0 += y; p.y1 += y; } else if (o.arc) { const u = frac(t / o.per + o.ph); p.x = o.arc * (u * 2 - 1) * 7; p.y0 = -1 + o.rise * 4 * u * (1 - u); p.y1 = p.y0 + .9; }
    else if (o.k === 'blade') { const th = TAU * (t / o.per + o.ph); let on = false; for (let i = 0; i < 3; i++) { const a = th + i * TAU / 3, c = sin(a + Math.PI / 2); if (c < -.2 && Math.abs(o.hub * sin(a) / c * -1 - o.x) < 1.5) on = true; } p.on = on; }
    else if (o.k === 'topple') { const u = o.tf === undefined ? 0 : cl((t - o.tf) / 44, 0, 1); p.u = u; p.on = u > .8; p.x = o.x; }
    if (o.need !== undefined) p.on = s.mg < o.need; if (o.hue !== undefined) p.on = o.want === undefined ? o.hue !== s.hue : o.hue !== o.want;
    return p; }
  const wormX = (o, z, t) => LANE * 1.05 * sin((z - o.z) / o.wl + t / 46 + o.ph), lit = (o, n) => openLane(o, n), edge = (o, t) => { const u = frac(t / o.per + o.ph), n = Math.floor(t / o.per + o.ph), far = hash(o.gid, n) % 3 ? 1.5 : -1.6; const k = u < .34 ? 0 : u < .5 ? (u - .34) / .16 : u < .8 ? 1 : 1 - (u - .8) / .2; return 8 + (far - 8) * k; }; // edge: where the water reaches, from the right
  // ---- the ground under a point
  const p0 = {};
  const slope = (o, u) => { u = cl(u, 0, 1); return o.shape === 'up' ? o.h * sin(u * Math.PI / 2) : o.shape === 'down' ? o.h * sin((1 - u) * Math.PI / 2) : o.h * sin(u * Math.PI) ** 2; };
  function ground(s, x, y, z) { let h = 0, deep = false; const free = z < s.over || s.taho > 0;
    for (const o of s.W.obs) { if (o.z > z + 62 || o.z + o.d < z - 70) continue;
      if (o.g === 'pit') { if (!free && z > o.z && z < o.z + o.d && Math.abs(x - o.x) < o.w / 2) deep = true; continue; }
      if (o.g === 'hill') { const a = E.at(o, s); if (z > a && z < a + o.d) { const q = slope(o, (z - a) / o.d); if (q <= y + .7 || (o.shape === 'down' && z < a + 1.8 && y > o.h - 1.9)) h = Math.max(h, q); } continue; }
      if (o.g === 'top') { where(o, s, p0); if (z > p0.z - .25 && z < p0.z + o.d + .25 && Math.abs(x - p0.x) < o.w / 2 + .3 && p0.y1 <= y + .6) h = Math.max(h, p0.y1 || .001); continue; }
      if (o.g || o.k === 'low' || o.k === 'bar') continue; const a = E.at(o, s); if (z > a - .2 && z < a + o.d + .2 && Math.abs(x - o.x) < o.w / 2 + .2) { const q = o.k === 'ramp' ? o.h * cl((z - a) / o.d, 0, 1) : o.h; if (q <= y + .5) h = Math.max(h, q); } }
    return deep && h < .001 ? FLOOR : h; }

  const p = {};
  function step(s, a) {
    s.ev = null; const ev = (e, o) => { (s.ev = s.ev || []).push(o ? { e, o } : e); }; s.t++; if (s.dead) { s.dead++; s.vz = 0; return s; }
    const W = s.W, M = ruleAt(W, s.z), t = s.t, H = s.sl ? .85 : H0, strong = s.dsh || s.taho; while (W.z < s.z + 260) E.row(W); if (M !== s.M) { s.M = M; s.met = s.lah = 1; s.hue = 0; s.mg = 0; s.kite = s.drift = s.cab = s.mud = s.mist = s.crt = s.mt = 0; s.crl = 9; }
    const end = why => { if (s.payong) { s.payong = 0; s.safe = 90; s.near = 300; s.chase = 0; ev('saved'); return false; } s.dead = 1; s.why = why; ev('die'); return true; };
    const trip = o => { if (s.safe) return; if (s.near < 300 && s.near >= 0 && s.chase) { end('dogs'); return; } s.chase = 1; s.near = 0; s.slow = 50; s.safe = 40; ev('trip', o); };
    const move = d => { const l = cl(s.lane + d, -1, 1); if (l === s.lane) return false; for (const o of W.obs) if (o.g === 'fence' && s.z > o.z - .5 && s.z < o.z + o.d && Math.abs(o.x - (s.lane + l) / 2 * LANE) < .5) { ev('bonk'); return false; } if (s.cab) { const c = W.obs.find(o => o.g === 'cable' && o.lane === l && s.z > o.z && s.z < o.z + o.d - 2); if (!c) return false; s.cab = c; } s.from = s.lane; s.lane = l; ev('lane'); return true; };
    const steer = d => { if (s.mist) d = -d; if (M.carry) { if (s.drift === -d) { s.drift = 0; return; } move(d); s.drift = d; s.dt = 15; } else move(d); };
    if (a & 1) steer(-1); if (a & 2) steer(1); if (s.drift && !--s.dt) { if (move(s.drift)) s.dt = 15; else s.drift = 0; }
    if (a & 4) s.buf = 9; else if (s.buf) s.buf--; if (a & 8) { s.sl = M.swim ? 16 : 38; s.kite = 0; if (!s.gr && !s.cab) s.vy = Math.min(s.vy, M.swim ? -9 : -20); ev('slide'); }
    if (a & 16 && !s.dcd) { s.dsh = 32; s.dcd = M.cool || s.cool; ev('dash'); } if (s.dcd) s.dcd--; if (s.dsh) s.dsh--; for (const k of ['magnet', 'taho', 'safe', 'slow', 'sl', 'boost']) if (s[k]) s[k]--;
    const speed = E.pace(s.z) * (M.speed || 1), aim = speed * (s.slow ? .72 : 1) * (s.dsh ? 1.3 : 1) * (s.boost ? 1.45 : 1) * (s.mud ? .62 : 1); s.vz += (aim - s.vz) * .07; s.run = s.z;
    if (s.near < 300) s.near++;
    const now = E.event(W, s.z); if (now !== s.now) { s.now = now; if (now) ev('event', { k: now }); } const side = (M.side || 19) * (now === 'ulan' ? .75 : 1), to = s.lane * LANE, dx = cl(to - s.x, -side * DT, side * DT), x0 = s.x; s.x += dx; s.vx = dx / DT * .45; s.z += s.vz * DT;
    // up and down
    const cab = s.cab; if (cab) { if (s.z > cab.z + cab.d - 1 || a & 4) { s.cab = 0; s.nocab = t + 20; s.vy = a & 4 ? 10 : 4; s.gr = false; s.buf = 0; } else { s.y += (cab.y0 - 2.1 - s.y) * .3; s.vy = 0; s.gr = false; } }
    const falls = M.climb && W.obs.some(o => o.g === 'falls' && s.z > o.z && s.z < o.z + o.d), air = M.swim || falls;
    if (s.buf && s.gr) { s.vy = 11.6 * (M.jump || 1) + Math.max(0, Math.min(7, s.m * s.vz)) * .8; s.gr = false; s.buf = 0; s.sl = 0; s.hue ^= M.hue ? 1 : 0; ev('jump'); }
    else if (a & 4 && !s.gr && !s.cab && !cab) { if (air) { s.vy = M.stroke || 8.6; s.buf = 0; s.sl = 0; ev('stroke'); } else if (s.cling) { s.vy = 9; s.buf = 0; ev('wall'); } else if (M.kite && !s.kite) { s.kite = 1; s.buf = 0; s.vy = Math.max(s.vy, 1); ev('kite'); } }
    const g0 = ground(s, s.x, s.y, s.z), m = (g0 - ground(s, s.x, s.y, s.z - .5)) * 2; s.m = s.gr && Math.abs(m) < 1.5 ? m : 0;
    s.cling = 0; if (!s.gr && !s.cab) for (const o of W.obs) if (o.g === 'cling' && o.lane === s.lane && Math.abs(s.x - o.x) < .9 && s.z > o.z && s.z < o.z + o.d && s.y > -.5 && s.y < 4.5) s.cling = o.lane;
    if (!s.cab) { if (!s.gr) { s.vy -= 31 * (M.g || 1) * DT; if (M.fall && s.vy < -M.fall && !s.sl) s.vy = -M.fall; if (s.kite) s.vy = Math.max(s.vy, -2.3); if (s.cling) { s.vy = Math.max(s.vy, s.y < 1.3 ? 1.5 : 0); } } else if (g0 < s.y - .3) { s.gr = false; s.vy = 0; } else s.y = g0;
      if (!s.gr) { s.y += s.vy * DT; if (M.swim && s.y > 7.2) { s.y = 7.2; s.vy = Math.min(0, s.vy); } else if (M.climb && !falls && s.y > 9) s.vy = Math.min(s.vy, 0); if (s.vy <= 0 && s.y <= g0) { s.y = g0; s.vy = 0; s.gr = true; s.kite = 0; ev('land'); if (M.hop && !s.sl) { s.vy = s.buf ? M.hop * 1.25 : M.hop; s.buf = 0; s.gr = false; ev('bounce'); } } } else if (M.hop && !s.sl) { s.vy = M.hop; s.gr = false; } }
    if (s.y < -1.3) { let e = s.z; for (let i = 0; i < 4; i++) for (const o of W.obs) if ((o.g === 'pit') && o.z < e + 1 && o.z + o.d > e) e = o.z + o.d; s.over = e + 1.5; s.y = 0; s.vy = 9; s.gr = false; s.buf = 0; ev('splash'); if (s.payong && s.chase && s.near < 300) end('fall'); else trip({ k: 'pit' }); if (s.dead) return s; }
    if (s.gr && s.y > 2.5) { if (!s.high) { s.high = 1; ev('roof'); } } else if (s.y < 1) s.high = 0;
    if (s.near >= 300) s.chase = 0;
    // what this place counts
    if (M.meter) { s.met -= 1 / M.meter; if (s.met <= 0) { s.met = .6; trip({ k: 'cold' }); } } if (M.flow) { s.lah -= (s.slow || s.mud ? 2 : 1) / M.flow; if (s.lah <= 0) { s.lah = .5; trip({ k: 'flow' }); } }
    s.mud = s.mist = 0; let crust = 0;
    for (const o of W.obs) {
      if (o.hold && o.tf === undefined && s.z > o.z - o.hold) o.tf = o.fix ? Math.max(t, 1) : t; if (o.v && o.t0 === undefined && o.z - s.z < (o.trig || 105)) o.t0 = t; const a0 = E.at(o, s);
      if (!o.past && a0 + o.d < s.z - R) { o.past = 1; if (o.need !== undefined) s.mg = 0; if (!o.g && o.lane === s.lane && !s.gone.has(o.id)) { if (o.k === 'bar' && s.y < 1) ev('under'); else if (o.k === 'low') ev('over'); } }
      if (a0 > s.z + 6 || a0 + o.d < s.z - 6 || s.gone.has(o.id)) continue; const inZ = s.z + R > a0 && s.z - R < a0 + o.d;
      if (o.g) { if (o.g === 'pit' || o.g === 'hill' || o.g === 'top' || o.g === 'fence' || o.g === 'cling' || o.g === 'falls' || o.g === 'deco') continue; gear(s, o, a0, inZ, M, H, strong, trip, ev, move); if (s.dead) return s; if (o.g === 'crust' && inZ) crust = o; continue; }
      if (Math.abs(s.x - o.x) > o.w / 2 + .22 || !inZ) continue;
      if (o.k === 'ramp') { const q = o.h * cl((s.z - a0) / o.d, 0, 1); if (s.y < q - .7) { s.x = x0; s.lane = s.from; trip(o); } continue; }
      if (o.k === 'low') { if (s.y > o.h - .25) continue; s.gone.add(o.id); ev('smash', o); if (!strong && !M.ram) trip(o); continue; }
      if (o.k === 'bar') { if (s.y + H < o.h + .05 || s.y > 2.5) continue; s.gone.add(o.id); ev('smash', o); if (!strong) trip(o); continue; }
      if (s.y > o.h - .6) { if (s.y < o.h) { s.y = o.h; s.vy = Math.max(0, s.vy); s.gr = s.vy <= 0; } continue; }
      if (o.soft) { trip(o); s.y = o.h; s.vy = 3; s.gr = false; continue; } // a gap between roofs: you are pulled up, and the dogs gain on you
      if (s.taho) { s.gone.add(o.id); ev('smash', o); continue; }
      if (s.z - a0 > 1.1 && Math.abs(x0 - o.x) >= o.w / 2 + .1) { s.x = x0; const b = s.lane; s.lane = s.from; s.from = b; trip(o); continue; }
      if (end('crash')) return s; s.gone.add(o.id); ev('smash', o); }
    if (s.dead) return s;
    if (M.crust) { const l = crust && s.gr ? s.lane : 9; if (l === 9 || l !== s.crl) { s.crl = l; s.crt = 0; } else if (++s.crt > crust.per) { s.crt = 0; ev('crack'); trip({ k: 'crust' }); s.vy = 8; s.gr = false; } if (s.dead) return s; }
    const pull = s.magnet ? 7 : 0; for (const c of W.coins) { if (c.z > s.z + 9) break; if (c.got) continue; const d = c.z - s.z; if (pull && d < pull && d > -2) { c.x += (s.x - c.x) * .2; c.y += (s.y + .9 - c.y) * .2; } if (Math.abs(d) < .8 && Math.abs(c.x - s.x) < 1 && Math.abs(c.y - s.y - .8) < 1.25) { c.got = 1; s.got += now === 'brownout' ? 2 : 1; ev('coin'); } }
    for (const g of W.gifts) if (!g.got && Math.abs(g.z - s.z) < 1 && Math.abs(g.x - s.x) < 1.2 && Math.abs(s.y + .9 - g.y) < 2.3) { g.got = 1; if (g.k === 'payong') s.payong = 1; else s[g.k] = g.k === 'magnet' ? 600 + 120 * (s.up.magnet || 0) : 300 + 60 * (s.up.taho || 0); ev('gift', g); }
    if (t % 60 === 0) { W.obs = W.obs.filter(o => o.z + o.d > s.z - 30 || (o.v && E.at(o, s) > s.z - 30)); W.coins = W.coins.filter(c => c.z > s.z - 12).sort((q, r) => q.z - r.z); W.gifts = W.gifts.filter(c => c.z > s.z - 12); }
    return s;
  }
  // ---- what each new thing on the road does when you are at it
  function gear(s, o, a0, inZ, M, H, strong, trip, ev, move) {
    const t = s.t, near = Math.abs(s.x - o.x) < o.w / 2 + .22, done = () => s.gone.add(o.id);
    if (o.g === 'hit') { where(o, s, p); if (!p.on || Math.abs(s.x - p.x) > o.w / 2 + .18 || s.z + R < p.z || s.z - R > p.z + o.d || s.y > p.y1 - .2 || s.y + H < p.y0 + .06) return; if (s.safe && !strong) return; if (strong && (o.br || s.taho)) { done(); ev('smash', o); if (o.pay) { s.got += o.pay; ev('coin'); } return; } if (!o.stay) done(); if (o.br) ev('smash', o); trip(o); if (o.stay) s.safe = Math.max(s.safe, 40); return; }
    if (o.g === 'pad') { if (!inZ || Math.abs(s.x - o.x) > o.w / 2 + .1 || s.y > .7 || s.vy > 3) return; where(o, s, p); if (!p.on) return; s.vy = o.vy; s.gr = false; s.sl = 0; s.buf = 0; s.kite = 0; if (o.boost) s.boost = o.boost; ev('bounce', o); return; }
    if (o.g === 'jelly') { where(o, s, p); if (!inZ || Math.abs(s.x - p.x) > o.w / 2 + .35 || s.y > .8 || s.y < -1.2 || s.vy > 1) return; s.y = Math.max(s.y, .1); s.vy = o.vy; s.gr = false; s.buf = 0; ev('bounce', o); return; }
    if (o.g === 'boost') { if (!inZ || !near || s.y > 1) return; done(); s.boost = o.t; if (M.flow) s.lah = Math.min(1, s.lah + .42); ev('boost'); return; }
    if (o.g === 'mud') { if (!inZ || Math.abs(s.x - o.x) > o.w / 2 - .2 || s.y > .3) return; s.mud = 1; if (M.stuck) { if (++s.mt > M.stuck) { s.mt = 0; trip(o); } } return; }
    if (o.g === 'pick') { if (Math.abs(s.z - o.z) > 1.1 || Math.abs(s.x - o.x) > 1.35 || Math.abs(s.y + .9 - o.y0) > (M.swim ? 1.7 : 1.5)) return; done(); if (o.k === 'mango') { s.mg++; ev('pick'); } else { s.met = 1; ev('breath'); } return; }
    if (!inZ) return;
    if (o.g === 'mist') { s.mist = 1; return; }
    if (o.g === 'gust') { if (o.in === undefined) o.in = t; else if ((t - o.in) % o.per === 0) { ev('gust', o); if (s.lane !== o.dir) move(o.dir); } return; }
    if (o.g === 'lap') { if (s.y < .5 && s.x > edge(o, t) + .5) { trip(o); } return; }
    if (o.g === 'beat') { if (t % o.per === 0 && s.z > o.z + 8) { const ok = !s.gr || lit(o, Math.floor(t / o.per) - 1) === s.lane; ev(ok ? 'drum' : 'zap'); if (!ok) trip(o); } return; }
    if (o.g === 'worm') { if (s.y < 1.05 && Math.abs(s.x - wormX(o, s.z, t)) < 1.05) { if (strong) return; trip(o); } return; }
    if (o.g === 'drop') { const u = (t - (o.in === undefined ? o.in = t : o.in)) % o.per; if (u === 0) { s.dx = s.lane * LANE; s.dz = s.z + s.vz * o.warn / 60; s.d0 = t; ev('aim'); } else if (u > o.warn - 5 && u < o.warn + 6 && s.d0 && Math.abs(s.x - s.dx) < 1.3 && Math.abs(s.z - s.dz) < 2.6 && s.y < 2.6) { s.d0 = 0; ev('smash', o); if (!strong) trip(o); } return; }
    if (o.g === 'cable') { if (!s.cab && !s.gr && t > (s.nocab || 0) && s.z < o.z + o.d - 4 && Math.abs(s.x - o.x) < 1.1 && s.y + 2.1 > o.y0 - 1.3 && s.y > -.6) { s.cab = o; s.kite = 0; ev('grab'); } }
  }

  // ---- building the road. R: what a row may use. Every row leaves at least one way through, and time to see it
  function tools(W, z, v, hard, n) {
    const { rnd } = W, ln = [-1, 0, 1]; for (let i = 2; i; i--) { const j = Math.floor(rnd() * (i + 1)), q = ln[i]; ln[i] = ln[j]; ln[j] = q; }
    const T = { W, z, v, hard, n, rnd, ln, pick: l => l[Math.floor(rnd() * l.length)], f: (a, b) => a + rnd() * (b - a), id: () => W.gid = (W.gid || 0) + 1,
      put: (k, g, lane, dz, o) => E.add(W, 'low', lane, z + dz, { k, g, h: 0, y0: 0, y1: 1.1, w: 2.6, d: 1.2, ...o }), // anything new
      old: (k, lane, dz, o) => E.add(W, k, lane, z + dz, o), all: (k, dz) => { for (const l of ln) E.add(W, k, l, z + dz); }, any: dz => T.all(T.pick(['low', 'bar']), dz),
      pit: (dz, d, lane) => T.put('pit', 'pit', lane === undefined ? 0 : lane, dz, { w: lane === undefined ? 11 : LANE + .02, d, y1: 0 }),
      coins: (lane, dz, c, y = .9, hop = 0) => E.coins(W, lane, z + dz, c, y, hop), trail: (path, dz, each) => path.forEach((l, i) => T.coins(l, dz + i * each, Math.max(2, Math.floor(each / 3)))),
      near: l => Math.abs(l) ? 0 : T.pick([-1, 1]), way: (l, c) => { const o = [l]; for (let i = 1; i < c; i++) o.push(l = T.near(l)); return o; } };
    return T; }
  function row(W, z, v0, room) { // the length of the row, or 0 when it does not fit before the tunnel
    const k = legOf(z), P = at(W.route[k % W.route.length]); if (!P.rows) return -1; const n = W.leg === k ? ++W.rows : (W.leg = k, W.rows = 0), v = v0 * ((P.move || NONE).speed || 1), hard = Math.min(1, z / 2200) * (n > 2 ? 1 : .3), T = tools(W, z, v, hard, n), mix = P.mix === undefined ? .25 : P.mix;
    if (n > 1 && W.rnd() < mix) return -1; const list = P.rows, i = n < list.length ? n : Math.floor(W.rnd() * list.length), a = W.obs.length, b = W.coins.length; for (let j = 0; j < list.length; j++) { const len = list[(i + j) % list.length](T); if (len <= room) return Math.max(1, len); W.obs.length = a; W.coins.length = b; } return 0; } // a row that would reach into the tunnel is taken away again

  return { PLACE, at, ruleAt, legOf, where, wormX, edge, lit, openLane, turnOf, ground, slope, step, row, sin, get LANE() { return LANE; } };
})();
if (typeof module !== 'undefined') module.exports = LANES;
