// The characters' spoken lines: recorded ahead with a Google Filipino voice, one pack per character in say/.
// hi = hellos in the character chooser, run = everything said while playing, fin = what Lola (or Lolo) says at the door.
// A pack that is missing or late is covered by the cartoon voice in voice.js, so the game never waits for sound.
const TALK = (() => {
  const packs = {}; let now = null, turn = 0;
  const key = (who, kind) => 'say/' + who + '-' + kind + '.bin';
  function load(who, kind) {
    const k = key(who, kind), p = packs[k]; if (p && !(p.failed && Date.now() - p.failed > 20000)) return p;
    const q = packs[k] = fetch(k).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => { const n = new DataView(b).getUint32(0, true); return q.ready = { list: JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), b, at: 4 + n }; }).catch(() => { q.failed = Date.now(); return null; });
    return q;
  }
  const busy = () => VOICE.busy() || !!now && now.ac.currentTime < now.end;
  const hush = () => { turn++; VOICE.hush(); if (now) { const { src, g, ac } = now, t = ac.currentTime; if (g) { g.gain.setTargetAtTime(0, t, .02); try { src.stop(t + .12); } catch (e) { } } now = null; } };
  function speak(ac, dest, who, kind, text, as) { // as: whose cartoon voice covers for a shared pack
    const me = ++turn, t = text.replace(/[“”]/g, ''); now = { ac, end: ac.currentTime + .7 };
    const mine = () => me === turn, cartoon = () => { if (!mine()) return; turn++; now = null; VOICE.speak(ac, dest, as || who, text); }, late = setTimeout(cartoon, 700);
    load(who, kind).then(p => { const q = p && p.list[t]; if (!q) throw 0; return ac.decodeAudioData(p.b.slice(p.at + q[0], p.at + q[0] + q[1])); }).then(a => {
      clearTimeout(late); if (!mine()) return; const src = ac.createBufferSource(), g = ac.createGain(); src.buffer = a; g.gain.value = 1.2; src.connect(g).connect(dest); src.start(); now = { ac, src, g, end: ac.currentTime + a.duration };
    }).catch(() => { clearTimeout(late); cartoon(); });
  }
  return { load, speak, busy, hush };
})();
