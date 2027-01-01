// A whole run as a short text: the keys held and for how long. Replaying it through sim.js gives the exact run back,
// so a shared time cannot be made up, and a friend's ghost needs no server.
const CODE = (() => {
  const A = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ', N = 31, MAX = 60 * 240;
  const pack = i => ((i & 1 ? 1 : 0) - (i & 2 ? 1 : 0) + 1) + 3 * ((i & 8 ? 1 : 0) - (i & 4 ? 1 : 0) + 1) + (i & 16 ? 9 : 0) + (i & 32 ? 18 : 0);
  const unpack = v => [2, 0, 1][v % 3] | [4, 0, 8][Math.floor(v / 3) % 3] | (Math.floor(v / 9) % 2 ? 16 : 0) | (v >= 18 ? 32 : 0);
  const sum = s => { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 33 + s.charCodeAt(i)) % 3844; return A[Math.floor(h / 62)] + A[h % 62]; };
  // mp1 codes of a place were run on its first course, which is kept as 3000 more (4006 is the old 1006). mp2 codes are runs on its own new course
  const fresh = n => typeof GIMIK !== 'undefined' && !!GIMIK.L[n];
  function encode(inputs, course, name, open) { // course: 0 for the fiesta course, 1001 and up for the other places, else the day's number; 1000 more when the shortcut was open
    const v = fresh(course) ? 'mp2-' : 'mp1-'; if (course > 4000 && fresh(course - 3000)) course -= 3000; if (open) course += 1000;
    let o = v + course.toString(36) + '-' + (Array.from(name || '').slice(0, 14).map(c => c.codePointAt(0).toString(36)).join('-') || '0') + '--';
    for (let i = 0; i < inputs.length;) { const v = pack(inputs[i]); let n = 1; while (i + n < inputs.length && pack(inputs[i + n]) === v) n++; i += n; o += A[v]; for (; n >= N; n = Math.floor(n / N)) o += A[N + n % N]; o += A[n]; }
    return o + '-' + sum(o);
  }
  function decode(text) {
    const m = /mp[12]-([0-9a-z]{1,5})-([0-9a-z-]{1,90}?)--([0-9A-Za-z]+)-([0-9A-Za-z]{2})/.exec(String(text).slice(0, 20000)); if (!m || sum(m[0].slice(0, -3)) !== m[4]) return null;
    let name = ''; try { name = m[2] === '0' ? '' : m[2].split('-').map(c => String.fromCodePoint(parseInt(c, 36))).join(''); } catch { return null; }
    const inputs = [], s = m[3]; for (let i = 0; i < s.length;) { const v = A.indexOf(s[i++]); if (v > 35) return null; let n = 0, k = 1, d; do { d = A.indexOf(s[i++]); if (d < 0) return null; n += (d % N) * k; k *= N; } while (d >= N); if (n < 1 || inputs.length + n > MAX) return null; for (const u = unpack(v); n > 0; n--) inputs.push(u); }
    const n = parseInt(m[1], 36), at = n > 2000 ? n - 1000 : n; if (m[0][2] === '2' && !fresh(at)) return null; return { course: m[0][2] === '1' && fresh(at) ? at + 3000 : at, open: n > 2000, name: name.replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e]/g, '').slice(0, 14), inputs, code: m[0] };
  }
  // the loaded level must be the run's own course
  function replay(inputs, pace, open) {
    const s = SIM.fresh(); s.open = !!open; const q = v => Math.round(v * 50), tr = [q(s.x), q(s.y), q(s.z)]; if (pace) s.mul = pace[0];
    for (const a of inputs) { SIM.step(s, pace ? SIM.pace(s, pace[0], pace[1], a) : a); if (s.t % 3 === 0) tr.push(q(s.x), q(s.y), q(s.z)); if (s.done) break; }
    return s.done ? { open: s.open, t: s.t, splits: s.splits, tr } : null;
  }
  return { encode, decode, replay, MAX };
})();
if (typeof module !== 'undefined') module.exports = CODE;
