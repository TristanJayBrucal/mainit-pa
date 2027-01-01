// What pandesal buys, the three missions of the day, and the score card. No 3D in here.
const EXTRAS = (() => {
  // these follow the earned outfits in game.js, in the same order as their colours in art.js
  const SHIRTS = [['Tsuper polo', 150], ['Sorbetero', 300], ['Tinikling', 600], ['Hari ng kalsada', 1200]], TRAYS = [['Dahon ng saging', 100], ['Ube tray', 250], ['Kapiz tray', 500]];
  const BOOSTS = [['magnet', 'Bilao', l => `Pulls pandesal for ${10 + 2 * l} s`], ['taho', 'Taho', l => `Smash power for ${5 + l} s`], ['dash', 'Dash', l => `Ready again in ${8 - l} s`]], PRICE = [80, 160, 300, 500, 800]; // five levels each
  // [what is counted, goal, reward, words, true if it counts within one run]
  const POOL = [['under', 10, 50, 'Slide under 10 sampayan or banners'], ['over', 12, 50, 'Jump over 12 things on the road'], ['bread', 120, 60, 'Collect 120 pandesal in Endless'], ['run', 700, 60, 'Run 700 m in one Endless run', 1], ['total', 2000, 60, 'Run 2,000 m in Endless today'], ['gift', 3, 50, 'Pick up 3 power-ups'], ['roof', 3, 60, 'Get on 3 jeepney roofs'], ['smash', 5, 50, 'Smash 5 things with dash or taho'], ['close', 2, 50, 'Dodge a jeepney at the last moment, twice'], ['event', 2, 60, 'Reach 2 surprise events in Endless']],
    COURSE = [['today', 1, 70, "Finish today's course"], ['finish', 2, 60, 'Finish any 2 courses'], ['place', 1, 60, 'Finish Palengke, Terraces or Night'], ['parcel', 1, 70, 'Bring the pandesal to Lola still hot']];
  const missions = day => { const n = POOL.length, d = ((day % 9000) + 9000) % 9000, a = d * 3 % n, b = (a + 1 + d * 7 % (n - 1)) % n; return [POOL[a], POOL[b], COURSE[d % COURSE.length]]; };
  const BONUS = 80;
  const wrap = (c, text, w) => { const out = []; let l = ''; for (const q of text.split(' ')) { if (l && c.measureText(l + ' ' + q).width > w) { out.push(l); l = q; } else l = l ? l + ' ' + q : q; } out.push(l); return out; };
  function card({ shot, big, title, line, where, name }) { // a picture of the run to send to friends
    const k = document.createElement('canvas'); k.width = 1080; k.height = 1350; const c = k.getContext('2d'), D = '"Rammetto One","Barlow Semi Condensed",sans-serif', F = '"Barlow Semi Condensed",sans-serif'; c.fillStyle = '#d9342b'; c.fillRect(0, 0, 1080, 1350);
    c.save(); c.translate(540, 620); c.fillStyle = '#e4463a'; for (let i = 0; i < 16; i++) { c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 1100, i * .3927, i * .3927 + .196); c.fill(); } c.restore();
    for (let i = 0; i < 12; i++) { c.fillStyle = ['#ffd23f', '#0d7f86', '#fff6e0', '#2f5fae'][i % 4]; c.beginPath(); c.moveTo(i * 90, 0); c.lineTo(i * 90 + 90, 0); c.lineTo(i * 90 + 45, 62); c.fill(); }
    c.textAlign = 'center'; c.fillStyle = '#ffd23f'; c.font = '84px ' + D; c.fillText('Mainit Pa!', 540, 168);
    const X = 90, Y = 212, W = 900, H = 560; c.fillStyle = '#3a1420'; c.beginPath(); c.roundRect(X - 12, Y - 12, W + 24, H + 24, 40); c.fill(); c.save(); c.beginPath(); c.roundRect(X, Y, W, H, 30); c.clip(); c.fillStyle = '#58b9c4'; c.fillRect(X, Y, W, H);
    if (shot) { const q = Math.max(W / shot.width, H / shot.height), w = shot.width * q, h = shot.height * q; c.drawImage(shot, X + (W - w) / 2, Y + (H - h) * .55, w, h); } c.restore();
    c.fillStyle = '#ffffff'; c.font = '150px ' + D; c.fillText(big, 540, 950, 940); c.fillStyle = '#ffd23f'; let px = 64; do { c.font = px + 'px ' + D; px -= 4; } while (c.measureText(title).width > 940 && px > 34); c.fillText(title, 540, 1040);
    c.fillStyle = '#ffffff'; c.font = '700 46px ' + F; wrap(c, line, 900).slice(0, 2).forEach((q, i) => c.fillText(q, 540, 1116 + i * 56)); c.fillStyle = '#3a1420'; c.fillRect(0, 1246, 1080, 104); c.fillStyle = '#fff6e0'; c.font = '700 44px ' + F; c.fillText((name ? name + ' · ' : '') + where + ' · Kaya mo ba \'to?', 540, 1313, 1000); return k;
  }
  return { SHIRTS, TRAYS, BOOSTS, PRICE, POOL, COURSE, missions, BONUS, card };
})();
