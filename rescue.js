// A way out for a runner who goes by himself and ends up in front of something too high to jump, such as the wall right after a missed trapal.
// It only presses the same keys a player could press, so a run with a rescue in it still replays exactly.
const RESCUE = (() => {
  const S = typeof SIM === 'undefined' ? require('./sim.js') : SIM, W = 75; // ticks of standing still before anything happens
  let ax = 0, az = 0, n = 0, g = 0, job = null, tip = '', said = 0;
  const clear = () => { n = 0; job = null; tip = ''; said = 0; ax = az = 1e9; };
  const high = s => { let h = 0; for (const o of S.solids) if (o.z0 - s.z > 0 && o.z0 - s.z < S.R + .12 && s.x + S.R > o.x0 && s.x - S.R < o.x1 && o.bot < s.y + S.H && !(s.open && o.k === 'gate')) h = Math.max(h, S.topAt(o, s.z) - s.y); return h; };
  // what lifts you over it: a trapal, a thing that throws you up, or rising water, the nearest one behind or beside you
  function lift(s) {
    const l = S.springs.filter(o => o.top - s.y < 1.5 && o.top - s.y > -.5).map(o => ({ k: 'trapal', x0: o.x0, x1: o.x1, z0: o.z0, z1: o.z1, hop: 1 }));
    if (S.G) { for (const o of S.G.pads) if (Math.abs(o.y - s.y) < 1) l.push({ k: 'pad', x0: o.x - o.w / 2, x1: o.x + o.w / 2, z0: o.z - o.d / 2, z1: o.z + o.d / 2 }); for (const o of S.G.fields) if (o.fy > 0 && o.y0 <= s.y && o.y1 > s.y + 1) l.push({ k: 'water', x0: o.x0, x1: o.x1, z0: o.z0, z1: o.z1 }); }
    const far = o => Math.abs((o.z0 + o.z1) / 2 - s.z) + Math.abs((o.x0 + o.x1) / 2 - s.x) * .3; return l.filter(o => o.z0 > s.z - 26 && o.z0 < s.z + 9).sort((a, b) => far(a) - far(b))[0];
  }
  const door = s => S.G && S.G.doors.find((o, i) => o.z - s.z > 0 && o.z - s.z < 1 && s.x + S.R > o.x0 && s.x - S.R < o.x1 && S.shut(o, i, s, s.t));
  // what to do about it. by: who presses the keys, 'self' when the runner goes by himself
  function plan(s, by) {
    if (S.G && [...S.G.sweeps, ...S.G.tides].some(o => s.z > o.z0 - 1 && s.z < o.z1)) { n = 0; return; } // standing still behind a rock is the right thing to do there
    const d = door(s), self = by === 'self';
    if (d) {
      if (d.m === 'smash') { tip = 'smash'; return; } if (d.m !== 'key') { n = 0; return; }
      const need = d.p - (s.kc || 0), l = S.G.picks.filter((o, i) => !s.kg[i] && o.z < s.z).sort((a, b) => b.z - a.z), ok = o => o.z > s.z - 60 && level(s, o.z - 4) && safe(s, o.z - 4, o.x), o = l.slice(0, need).reverse().find(ok); if (!l.length) return; const back = self && o;
      tip = `You need ${need} more ${l[0].k}${need > 1 ? /o$/.test(l[0].k) ? 'es' : 's' : ''}. ` + (back ? 'Going back for ' + (need > 1 ? 'them!' : 'it!') : self ? 'Pull down on the left side to run back' : 'Go back for ' + (need > 1 ? 'them' : 'it')); if (back) job = { at: s.z, x: o.x, back: o.z - 4, t: 0 }; return;
    }
    const h = high(s); if (!h) { n = 0; return; } if (h < 3) { tip = 'jump'; return; }
    const o = lift(s); if (o) { const w = o.k === 'trapal' ? 'the blue trapal' : o.k === 'water' ? 'the rising water' : 'the jump pad'; tip = 'Too high to jump. ' + (self ? `Going back to ${w}!` : `Go back and use ${w}`); if (self) job = { at: s.z, x: Math.max(o.x0 + .5, Math.min(o.x1 - .5, s.x)), back: o.z0 - 2.2, o, top: s.y + h, t: 0 }; return; }
    const way = open(s); if (way) { tip = `Blocked. Steer ${way < 0 ? 'left' : 'right'} to go around it`; return; }
    if (self && safe(s, s.z - 8.5)) { tip = 'Dead end. Going back a little!'; job = { at: s.z, x: null, back: s.z - 8.5, t: 0 }; } else tip = self ? 'Dead end. Pull down on the left side to run back' : 'Dead end. Go back a little';
  }
  // is there a way past the wall to the left or right of where you stand? the nearer one: -1, 1, or 0 for none
  function open(s) {
    const at = (x, z0, z1) => S.solids.some(o => o.x1 > x - S.R && o.x0 < x + S.R && o.z1 > z0 && o.z0 < z1 && o.bot < s.y + S.H && S.topAt(o, s.z) - s.y > 1.15); const live = [-1, 1];
    for (let d = .3; d < 13 && live.length; d += .3) for (const k of [...live]) { const x = s.x + k * d; if (Math.abs(x) > 6.66 || at(x, s.z - S.R + .02, s.z + S.R - .02) || S.under(x, s.y + .5, s.z, s.t) < s.y - 1.2) live.splice(live.indexOf(k), 1); else if (!at(x, s.z, s.z + S.R + .4)) return k; } return 0;
  }
  const pull = (s, x) => x === null ? 0 : s.x < x - .25 ? S.RT : s.x > x + .25 ? S.L : 0;
  const safe = (s, z, x = null) => { const q = Object.assign({}, s); for (let k = 0; k < 400 && q.z > z; k++) { S.step(q, S.B | pull(q, x)); if (q.dead) return false; } for (let k = 0; k < 40; k++) { S.step(q, S.F); if (q.dead) return false; } return true; }; // and a moment to react after turning round
  const level = (s, z) => { for (let q = s.z; q > z; q -= 1) if (Math.abs(S.under(s.x, s.y + .5, q, s.t) - s.y) > 1) return false; return true; };
  // the shortest press of jump that lands on the trapal from here, tried out on a copy
  function hop(s) { for (const h of [2, 4, 7, 11, 16]) { const q = Object.assign({}, s); for (let k = 0; k < 50; k++) { S.step(q, S.F | (k && k <= h ? S.J : 0)); if (q.dead) break; if (q.ev && q.ev.includes('bounce')) return h; if (q.gr && k > h + 2) break; } } return 0; }
  // v: the keys as they are. Gives back the keys to press
  function keys(s, v, by) {
    const side = v & (S.L | S.RT); if (s.dead || s.done || (s.ev && s.ev.includes('spawn'))) { clear(); return v; }
    if (job) {
      const j = job; if (++j.t > 420 || s.z > j.at + .6) { clear(); return v; } const to = side || pull(s, j.x);
      if (!j.fwd && j.o && !j.o.hop && s.ev && s.ev.includes('bounce')) j.fwd = j.up = 1;
      if (j.o && j.o.k === 'water' && !j.up && s.z > j.o.z0 + .3 && s.z < j.o.z1 - .3 && Math.abs(s.x - j.x) < 1) { j.fwd = 1; if (s.y < j.top + .2 && j.t < 300) return to; j.up = 1; }
      if (!j.fwd) { if (v & S.B) { clear(); return v; } const edge = s.gr && S.under(s.x, s.y + .5, s.z - 1.1, s.t) < s.y - 1.2; if (s.z > j.back && !edge && !(j.t > 30 && j.z === s.z)) { j.z = s.z; return v & S.J | S.B | to; } if (!j.o) { clear(); return v; } j.fwd = 1; }
      if (side) { clear(); return v; } if (j.hop) { j.hop--; return S.F | S.J | to; } if (j.o.hop && s.gr && s.z < j.o.z1) { const h = to ? 0 : hop(s); if (h) { j.hop = h - 1; if (v & S.J) return S.F; return S.F | S.J; } if (s.z < j.o.z0 - 1 && to) return to; } if (s.ev && s.ev.includes('bounce')) { j.up = 1; } return (j.up ? v : v & ~(S.J | S.D)) | S.F | to;
    }
    if (!(v & S.F) || Math.abs(s.x - ax) > .5 || Math.abs(s.z - az) > .25) { ax = s.x; az = s.z; n = 0; if (tip) { tip = ''; said = 0; } return v; }
    if (++n >= W && s.gr && (n - W) % 15 === 0) plan(s, by); return v;
  }
  return { keys, clear, get tip() { return tip; }, get busy() { return !!job; } };
})();
if (typeof module !== 'undefined') module.exports = RESCUE;
