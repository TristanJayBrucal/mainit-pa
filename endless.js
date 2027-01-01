// Endless mode: three lanes, a road that never stops, and the street dogs behind you. Rules only, no drawing.
// Metres and seconds, 60 ticks a second. x = sideways, y = up, z = distance run.
const ENDLESS = (() => {
  const LANE = 3.1, DT = 1 / 60, R = .35, STAGE = 480, TUNNEL = 40; // each place lasts STAGE metres and ends in a tunnel
  const pace = z => Math.min(25, 11.5 + z * .0058); // how fast the road goes at a distance
  const KINDS = { low: { h: 1.1, d: 1.2, w: 2.6 }, bar: { h: 1.15, d: .6, w: 2.9 }, jeep: { h: 2.6, d: 8, w: 2.7 }, ramp: { h: 2.6, d: 5.5, w: 2.5 }, coming: { h: 2.6, d: 7.4, w: 2.7 } };
  const LUCK = ['ulan', 'brownout', 'parada']; // surprise events: wet road, lights out, fiesta parade. At most one in each place, never in the first
  const roll = (W, k) => { const a = Math.imul(W.seed ^ Math.imul(k, 0x9E3779B1), 0x85EBCA6B) >>> 0, turn = W.seed % 3; return k < 1 || (k > 1 && a % 100 < 22) ? '' : LUCK[(turn + (k - 1) * (W.seed & 8 ? 2 : 1)) % 3]; };
  const event = (W, z) => { if (W.drill) return ''; const k = Math.floor(z / STAGE), q = z - k * STAGE; const e = q > 90 && q < 330 ? roll(W, k) : ''; if (!e || !W.route) return e; const P = LANES.at(W.route[k % W.route.length]), M = P.move || {}; return P.rows && (e === 'parada' || M.swim || M.dark) ? '' : e; }; // no parade on a road with its own rule, and no rain under water
  function world(seed) {
    let q = seed >>> 0; const rnd = () => { q = (q + 0x6D2B79F5) >>> 0; let t = q; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    return { rnd, seed: seed >>> 0, z: 34, row: 0, id: 0, obs: [], coins: [], gifts: [], gift: 190, lane: 0 };
  }
  const add = (W, k, lane, z, more) => { const o = { id: W.id++, k, lane, x: lane * LANE, z, ...KINDS[k], look: Math.floor(W.rnd() * 6), ...more }; W.obs.push(o); return o; };
  const coins = (W, lane, z, n, y = .9, hop = 0) => { for (let i = 0; i < n; i++) { const a = n > 1 ? i / (n - 1) : .5; W.coins.push({ id: W.id++, x: lane * LANE, y: y + hop * 4 * a * (1 - a), z: z + i * 1.7 }); } };
  const tunnel = z => { const k = (z + TUNNEL) % STAGE; return z > 100 && k < TUNNEL; }, leg = z => Math.max(0, Math.floor((z + TUNNEL / 2) / STAGE)); // leg: how many tunnels are behind you
  function row(W) { // // one stretch of road. At least one lane can always be passed, and there is always time to reach it
    if (W.drill) { W.z += 400; return; } // the practice run puts its own things on the road
    const { rnd } = W, z = W.z, v = pace(z), gap = v * (.95 + .35 * Math.exp(-z / 900)) + 3, n = W.row++, pick = l => l[Math.floor(rnd() * l.length)], lanes = [-1, 0, 1]; for (let i = 2; i; i--) { const j = Math.floor(rnd() * (i + 1)), q = lanes[i]; lanes[i] = lanes[j]; lanes[j] = q; } let len = 2;
    if (Math.floor((z + TUNNEL + 14) / STAGE) > Math.floor((z - 70) / STAGE) && (z + TUNNEL + 14) % STAGE < TUNNEL + 84 && z > 100) { const a = Math.floor((z + TUNNEL + 14) / STAGE) * STAGE - TUNNEL; if (z < a + TUNNEL + 12) { for (const l of [-1, 1]) coins(W, l, a + 8, 12); W.z = a + TUNNEL + (W.route ? 14 + v * 1.1 : 14); return; } } // nothing stands in a tunnel. A place with its own rule gives a moment to read it
    if (W.route) { const l = LANES.row(W, z, v, (Math.floor(z / STAGE) + 1) * STAGE - TUNNEL - 8 - z); if (!l) { W.z = z + 9; return; } if (l > 0) { if (z > W.gift) { W.gift = z + 260 + rnd() * 160; W.gifts.push({ id: W.id++, k: pick(['payong', 'magnet', 'taho']), x: lanes[2] * LANE, y: 1.1, z: z + l + gap * .5 }); } W.z = z + l + gap; return; } } // each place builds its own road
    if (n === 0) for (const l of [-1, 0, 1]) add(W, 'low', l, z); else if (n === 1) for (const l of [-1, 0, 1]) add(W, 'bar', l, z); else if (n === 2) { add(W, 'jeep', 0, z); coins(W, pick([-1, 1]), z - 2, 7); len = 8; }
    else if (event(W, z) === 'parada' && event(W, z + 30) === 'parada') { const l = lanes[0]; for (const q of lanes) coins(W, q, z - 2, 9, q === l ? .9 : .9, q === l ? 1.5 : 0); add(W, 'low', l, z + 4.2); if (rnd() < .4) add(W, 'bar', lanes[1], z + 18); len = 12; } // the parade throws pandesal everywhere
    else { const t = rnd(), hard = Math.min(1, z / 1500);
      if (t < .2) { const k = pick(['low', 'bar']); for (const l of [-1, 0, 1]) add(W, k, l, z); if (k === 'low') coins(W, lanes[0], z - 4, 6, .9, 1.7); else coins(W, lanes[0], z - 4, 6, .55); } // the whole road
      else if (t < .45) { add(W, pick(['low', 'bar']), lanes[0], z); add(W, rnd() < .4 + hard * .4 ? 'jeep' : pick(['low', 'bar']), lanes[1], z); if (rnd() < hard) add(W, pick(['low', 'bar']), lanes[2], z); else coins(W, lanes[2], z - 3, 6); len = 8; }
      else if (t < .7) { // parked jeepneys on two lanes, sometimes with a ramp up to the roofs
        const k = 1 + Math.floor(rnd() * (1.6 + hard)), up = rnd() < .55; len = k * 8.6; for (let i = 0; i < k; i++) { add(W, 'jeep', lanes[0], z + i * 8.6); if (rnd() < .5 + hard * .4) add(W, 'jeep', lanes[1], z + i * 8.6); }
        if (up) { add(W, 'ramp', lanes[0], z - 5.5); coins(W, lanes[0], z + 1, k * 4, 3.5); } else coins(W, lanes[2], z, k * 4); if (k > 1 && rnd() < hard) add(W, pick(['low', 'bar']), lanes[2], z + len * .55); }
      else if (t < .86 && z > 420) { const o = add(W, 'coming', lanes[0], z + 46, { v: 7 + hard * 4 }); if (rnd() < .6) add(W, pick(['low', 'bar']), lanes[1], z + 6); coins(W, lanes[2], z, 8); len = 52; } // oncoming
      else { let l = lanes[0]; for (let i = 0; i < 3; i++) { coins(W, l, z + i * 9, 4); const a = l; l = Math.abs(l) ? 0 : pick([-1, 1]); add(W, pick(['low', 'bar']), a, z + i * 9 + 7.6); } len = 27; } } // follow the trail
    if (z > W.gift) { W.gift = z + 260 + rnd() * 160; W.gifts.push({ id: W.id++, k: pick(['payong', 'magnet', 'taho']), x: lanes[2] * LANE, y: 1.1, z: z + len + gap * .5 }); }
    W.z = z + len + gap;
  }
  function start(seed, up = {}, drill = false, route = null) { const W = world(seed); W.drill = drill; W.route = drill ? null : route; const s = { W, t: 0, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, lane: 0, from: 0, gr: true, sl: 0, buf: 0, dsh: 0, dcd: 0, dead: 0, done: false, slow: 0, near: 300, got: 0, payong: 0, magnet: 0, taho: 0, safe: 0, run: 0, up, cool: 480 - 60 * (up.dash || 0), now: '', high: 0, gone: new Set(), ev: null, ride: -1, wall: 0, m: 0, cp: 0, why: '' }; while (W.z < 260) row(W); return s; }
  const at = (o, s) => o.v ? o.z - o.v * Math.max(0, (s.t - (o.t0 === undefined ? s.t : o.t0)) * DT) : o.z;
  const topOf = (o, z, z0) => o.k === 'ramp' ? o.h * Math.max(0, Math.min(1, (z - z0) / o.d)) : o.h;
  function ground(s, x, y, z) { let h = 0; for (const o of s.W.obs) { if (o.k === 'low' || o.k === 'bar' || o.z > z + 60) continue; const a = at(o, s); if (z > a - .2 && z < a + o.d + .2 && Math.abs(x - o.x) < o.w / 2 + .2) { const q = topOf(o, z, a); if (q <= y + .5) h = Math.max(h, q); } } return h; }
  const ACT = { left: 1, right: 2, jump: 4, slide: 8, dash: 16 };
  function step(s, a) { // a: what was pressed this tick
    if (s.W.route) return LANES.step(s, a); // runs from before places had rules go on below, as they were
    s.ev = null; const ev = (e, o) => { (s.ev = s.ev || []).push(o ? { e, o } : e); }; s.t++; if (s.dead) { s.dead++; s.vz = 0; return s; }
    const W = s.W; while (W.z < s.z + 260) row(W);
    const move = d => { const l = Math.max(-1, Math.min(1, s.lane + d)); if (l !== s.lane) { s.from = s.lane; s.lane = l; ev('lane'); } };
    if (a & 1) move(-1); if (a & 2) move(1);
    if (a & 4) s.buf = 9; else if (s.buf) s.buf--; if (a & 8) { s.sl = 38; if (!s.gr) s.vy = Math.min(s.vy, -20); ev('slide'); }
    if (a & 16 && !s.dcd) { s.dsh = 32; s.dcd = s.cool; ev('dash'); } if (s.dcd) s.dcd--; if (s.dsh) s.dsh--; for (const k of ['payongT', 'magnet', 'taho', 'safe', 'slow', 'sl']) if (s[k]) s[k]--;
    const aim = pace(s.z) * (s.slow ? .72 : 1) * (s.dsh ? 1.3 : 1); s.vz += (aim - s.vz) * .07; s.run = s.z;
    if (s.near < 300) s.near++; // ticks since the last stumble, up to 300: below that the dogs are at your heels
    const now = event(W, s.z); if (now !== s.now) { s.now = now; if (now) ev('event', { k: now }); } const side = now === 'ulan' ? 14 : 19, to = s.lane * LANE, dx = Math.max(-side * DT, Math.min(side * DT, to - s.x)), x0 = s.x; s.x += dx; s.vx = dx / DT * .45; const z0 = s.z; s.z += s.vz * DT;
    if (s.buf && s.gr) { s.vy = 11.6; s.gr = false; s.buf = 0; s.sl = 0; ev('jump'); }
    const g0 = ground(s, s.x, s.y, s.z); if (!s.gr) s.vy -= 31 * DT; else if (g0 < s.y - .25) { s.gr = false; s.vy = 0; } else s.y = g0; if (!s.gr) { s.y += s.vy * DT; if (s.vy <= 0 && s.y <= g0) { s.y = g0; s.vy = 0; s.gr = true; ev('land'); } }
    const H = s.sl ? .85 : 1.7, strong = s.dsh || s.taho; const trip = o => { if (s.safe) return; if (W.drill) { s.safe = 30; s.slow = 20; ev('oops', o); return; } if (s.near < 300 && s.near >= 0 && s.chase) { end('dogs'); return; } s.chase = 1; s.near = 0; s.slow = 50; s.safe = 40; ev('trip', o); };
    const end = why => { if (W.drill) { s.safe = 60; ev('oops'); return false; } if (s.payong) { s.payong = 0; s.safe = 90; s.near = 300; s.chase = 0; ev('saved'); return false; } s.dead = 1; s.why = why; ev('die'); return true; };
    if (s.gr && s.y > 2.5) { if (!s.high) { s.high = 1; ev('roof'); } } else if (s.y < 1) s.high = 0;
    if (s.near >= 300) s.chase = 0;
    for (const o of W.obs) { if (o.v && o.t0 === undefined && o.z - s.z < 105) o.t0 = s.t; const a = at(o, s); if (!o.past && a + o.d < s.z - R) { o.past = 1; if (o.lane === s.lane && !s.gone.has(o.id)) { if (o.k === 'bar' && s.y < 1) ev('under'); else if (o.k === 'low') ev('over'); } } if (a > s.z + 3 || a + o.d < s.z - 3 || s.gone.has(o.id)) continue;
      if (Math.abs(s.x - o.x) > o.w / 2 + .22 || s.z + R < a || s.z - R > a + o.d) continue;
      if (o.k === 'ramp') { const q = topOf(o, s.z, a); if (s.y < q - .7) { s.x = x0; s.lane = s.from; trip(o); } continue; }
      if (o.k === 'low') { if (s.y > o.h - .25) continue; s.gone.add(o.id); ev('smash', o); if (!strong) trip(o); continue; }
      if (o.k === 'bar') { if (s.y + H < o.h + .05 || s.y > 2.5) continue; s.gone.add(o.id); ev('smash', o); if (!strong) trip(o); continue; }
      if (s.y > o.h - .6) { if (s.y < o.h) { s.y = o.h; s.vy = Math.max(0, s.vy); s.gr = s.vy <= 0; } continue; }
      if (s.taho) { s.gone.add(o.id); ev('smash', o); continue; }
      if (s.z - a > 1.1 && Math.abs(x0 - o.x) >= o.w / 2 + .1) { s.x = x0; const b = s.lane; s.lane = s.from; s.from = b; trip(o); continue; } // steered into its side: bounce back
      if (!s.safe || o.k !== 'low') { if (end('crash')) return s; s.gone.add(o.id); ev('smash', o); } }
    const pull = s.magnet ? 7 : 0; for (const c of W.coins) { if (c.z > s.z + 9) break; if (c.got) continue; const d = c.z - s.z; if (pull && d < pull && d > -2) { c.x += (s.x - c.x) * .2; c.y += (s.y + .9 - c.y) * .2; } if (Math.abs(d) < .8 && Math.abs(c.x - s.x) < 1 && Math.abs(c.y - s.y - .8) < 1.25) { c.got = 1; s.got += now === 'brownout' ? 2 : 1; ev('coin'); } }
    for (const g of W.gifts) if (!g.got && Math.abs(g.z - s.z) < 1 && Math.abs(g.x - s.x) < 1.2 && s.y < 2.4) { g.got = 1; if (g.k === 'payong') s.payong = 1; else s[g.k] = g.k === 'magnet' ? 600 + 120 * (s.up.magnet || 0) : 300 + 60 * (s.up.taho || 0); ev('gift', g); }
    if (s.t % 60 === 0) { W.obs = W.obs.filter(o => o.z + o.d > s.z - 30 || (o.v && at(o, s) > s.z - 30)); W.coins = W.coins.filter(c => c.z > s.z - 12).sort((p, q) => p.z - q.z); W.gifts = W.gifts.filter(c => c.z > s.z - 12); }
    return s;
  }
  // a whole run as a short text: the seed, the power-up levels, and each press with the ticks since the one before
  const A = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ', B = 31, LONG = 54000, sum = s => { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 33 + s.charCodeAt(i)) % 3844; return A[Math.floor(h / 62)] + A[h % 62]; };
  function encode(seed, up, acts, route, z) { let o = (route ? 'me2-' : 'me1-') + seed.toString(36) + '-' + ['magnet', 'taho', 'dash'].map(k => up[k] || 0).join('') + '-' + (route ? Array.from({ length: Math.floor(z / STAGE) + 2 }, (q, i) => route[i % route.length]).map(n => A[n ? n - 1000 : 0]).join('') + '-' : ''), at = 0; for (const [t, a] of acts) { let n = t - at; at = t; o += A[a]; for (; n >= B; n = Math.floor(n / B)) o += A[B + n % B]; o += A[n]; } return o + '-' + sum(o); }
  function decode(text) {
    const m = /^me[12]-([0-9a-z]{1,7})-([0-5]{3})-(?:([0-9A-Za-z]{2,400})-)?([0-9A-Za-z]*)-([0-9A-Za-z]{2})$/.exec(String(text).slice(0, 20000)); if (!m || (m[0][2] === '2') !== !!m[3] || sum(m[0].slice(0, -3)) !== m[5]) return null; const acts = [], s = m[4], route = m[3] ? [...m[3]].map(c => A.indexOf(c)).map(n => n ? n + 1000 : 0) : null; let at = 0; if (route && route.some(n => n && !LANES.at(n).rows)) return null;
    for (let i = 0; i < s.length;) { const a = A.indexOf(s[i++]); let n = 0, k = 1, d; do { d = i < s.length ? A.indexOf(s[i++]) : -1; if (d < 0) return null; n += d % B * k; k *= B; } while (d >= B); at += n; if (a < 1 || a > 31 || at > LONG) return null; acts.push([at, a]); }
    return { seed: parseInt(m[1], 36) >>> 0, up: { magnet: +m[2][0], taho: +m[2][1], dash: +m[2][2] }, acts, route };
  }
  function replay(code) { const d = decode(code); if (!d) return null; const s = start(d.seed, d.up, false, d.route); let i = 0; while (!s.dead && s.t < LONG) { const hit = d.acts[i] && d.acts[i][0] === s.t ? d.acts[i++][1] : 0; step(s, hit); } return s.dead ? { far: Math.floor(s.run), got: s.got } : null; }
  return { add, row, coins, encode, decode, replay, LONG, event, start, step, at, ground, pace, leg, tunnel, LANE, STAGE, TUNNEL, ACT };
})();
if (typeof module !== 'undefined') module.exports = ENDLESS;
