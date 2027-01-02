{
  const SITE = typeof HOME !== 'undefined', NET = typeof CLOUD === 'undefined' ? null : CLOUD, S = SIM, $ = i => document.getElementById(i), cv = $('c'), KEY = 'mainitpa3d:v2', LINK = typeof HOME === 'undefined' ? 'https://claude.ai/artifact/VVZpUk5LoXJpsy2pP8v2rS' : HOME;
  const COLD = 75 * 60, HOT = 45 * 60, still = matchMedia('(prefers-reduced-motion:reduce)').matches, Q = v => Math.round(v * 50);
  const sec = t => (t / 60).toFixed(2), fmt = sec, gap = d => Math.abs(d / 60).toFixed(2), sign = d => (d > 0 ? '+' : d < 0 ? '-' : '±') + gap(d);
  const today = () => Math.floor((Date.now() + 288e5) / 864e5) - Date.UTC(2027, 0, 1) / 864e5; // a new course at midnight in the Philippines
  const week = () => Math.floor((today() + 4) / 7) + 1; // contest weeks run Monday to Sunday in the Philippines
  const daySeed = d => DAYS[((d % DAYS.length) + DAYS.length) % DAYS.length][0];

  // ---- saved on this device
  let save = { runs: 0, best: null, mute: false, gfx: 'auto', tier: null, bests: {}, friends: {}, learn: {}, wear: { shirt: 0, tray: 0 }, name: '', days: [], gold: false, seen: [], parols: {}, streak: { n: 0, last: -9, top: 0 }, endless: { far: 0, most: 0, total: 0, runs: 0, code: null }, bank: null, owned: [], up: {}, buzz: true, voice: true, week: { n: 0, far: 0, code: null }, prize: 0, drill: false, went: [], quest: { day: null, n: [0, 0, 0], paid: [] } };
  const SAVE0 = JSON.parse(JSON.stringify(save));
  try { const v = JSON.parse(localStorage.getItem(KEY)); if (v && typeof v === 'object') save = { ...save, ...v }; } catch {}
  if (save.best && !save.bests.c0) save.bests.c0 = save.best; delete save.best; // the first version kept one best time
  save.pid = save.pid || 'p' + Math.random().toString(36).slice(2, 12);
  if (save.bank === null) save.bank = save.endless.total; // pandesal collected before there was a shop
  const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch {} };
  if (matchMedia('(pointer:coarse)').matches) document.body.classList.add('touch');

  // ---- the course and who is on it
  let mode = 'menu', back = 'menu', seed = 0, key = 'c0', rivals = [], shared = [], rival = null, s, prev, rec = [], keysRec = [], ghosts = [], going = false, T = 0, shake = 0, deltaUntil = 0, endAt = 0, acc = 0, last = 0, stride = 0, near = {}, lastRun = null;
  const keys = {}, touch = {}, runs = new Map();
  const runOf = code => { // replay a shared run on the loaded course; null if it does not really finish
    const k = key + code; if (!runs.has(k)) { const d = CODE.decode(code); runs.set(k, d && d.course === seed ? (r => r && { ...r, name: d.name || 'A friend', code: d.code })(CODE.replay(d.inputs, null, d.open)) : null); } return runs.get(k); };
  const best = () => { const b = save.bests[key]; if (!b) return null; if (b.tr) return b; const r = b.code && runOf(b.code); return r ? { ...b, splits: r.splits, tr: r.tr } : null; };
  const others = () => { const seen = new Set(), l = []; for (const r of [...rivals, ...shared, ...(save.friends[key] || []).map(c => runOf(c)).filter(Boolean).map(r => ({ ...r, id: 'friend' }))]) { const k = r.name + r.t; if (!seen.has(k)) { seen.add(k); l.push(r); } } return l; };
  const nextRival = () => { const b = best(), l = others().sort((x, y) => y.t - x.t); return b ? l.find(r => r.t < b.t) : rivals[0] || l[0]; };
  const target = () => rival || best() || nextRival();
  // each place has its own new course since places got their own challenge. 4006 is place 1006 as it was before, opened only by an old challenge
  const isPlace = n => !!LEVELS.PLACES[n], isNewer = n => !!GIMIK.L[n], isOld = n => n > 4000 && isNewer(n - 3000), keyOf = n => isNewer(n) ? 'd9' + n : 'c' + (n ? n - 1000 : 0), endless = () => seed === -1, isDay = () => seed > 0 && !isPlace(seed) && !isOld(seed), rivalsOf = n => n ? MORE[n] : RIVALS;
  const TITLE = { 0: 'Fiesta course', 1001: 'Palengke', 1002: 'Rice terraces', 1003: 'Night fiesta', 1004: 'Dalampasigan', 1005: 'Jeepney terminal' };
  const BLURB = { 0: 'Still hot! Run the morning pandesal across the barangay to Lola before it cools.', 1001: 'Market day! Dodge the fruit carts and mind the wet floor.', 1002: 'Keep to the dry paths, because mud is slow. Jump over the carabaos.', 1003: 'The plaza is lit up. Wait for the fountains of sparks to die down, then run.', 1004: 'Beach day! Jump the waves and the crabs, and keep off the soft sand.', 1005: 'Rush hour! Use the jeepney roofs, dodge the tricycles and mind the oil.' };
  for (const [n, q] of Object.entries(TOURS.L)) { TITLE[n] = q.name; BLURB[n] = q.blurb; }
  const HOWTO = {}; for (const [n, q] of Object.entries(GIMIK.L)) { HOWTO[n] = q.how + '.'; TITLE[+n + 3000] = TITLE[n]; BLURB[+n + 3000] = 'The first course of this place, from an old challenge.'; }
  // ---- Endless goes through every real place. The ones you have not been to come first, in a new order each run; the first run starts at home
  const WORLD = [[0, 'day', 'Barangay'], [1001, 'palengke', 'Palengke'], [1002, 'terrace', 'Palayan'], [1003, 'night', 'Gabi ng pista'], [1004, 'beach', 'Dalampasigan'], [1005, 'terminal', 'Sakayan'], ...Object.entries(TOURS.L).map(([n, q]) => [+n, q.id, q.name])].map(([n, id, name]) => ({ n, id, name }));
  const mix = l => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; }, been = () => WORLD.filter(p => save.went.includes(p.n)).length;
  const plan = () => save.went.length ? [...mix(WORLD.filter(p => !save.went.includes(p.n))), ...mix(WORLD.filter(p => save.went.includes(p.n)))] : [WORLD[0], ...mix(WORLD.slice(1))];
  const tune = id => { const d = SIGHTS.D[id], l = PLACES.LOOKS[id]; return !d ? id : l.sea ? 'beach' : l.stars ? 'night' : d.road === 'cobble' ? 'palengke' : 'terrace'; };
  const arrive = p => { const how = LANES.at(p.n).how || '', first = !save.went.includes(p.n); if (first) { save.went.push(p.n); store(); } toast(how || (first ? `Place ${been()} of ${WORLD.length}` : 'Jump, slide and change lanes'), how ? 4.2 : 2.2, first && how ? `${p.name}! Place ${been()} of ${WORLD.length}` : p.name); if (first) AUDIO.play('check'); if (first && been() === WORLD.length) { save.bank += 500; store(); later = `You have been to all ${WORLD.length} places! +500 pandesal`; AUDIO.play('unlock'); } };
  // ---- medals: on a course with rivals they are the times of Bunso, Boyet and Jen; on a daily course they come from the pacer
  const PRIZE = { bunso: 'bronze', boyet: 'silver', jen: 'gold' };
  const MEDAL = ['', 'Bronze', 'Silver', 'Gold'];
  const medalTimes = (n, pacer) => { if (n && !isPlace(n)) return pacer ? [Math.floor(pacer * 1.6), Math.floor(pacer * 1.3), pacer] : null; const by = id => rivalsOf(n).find(q => q.id === id).t; return [by('bunso'), by('boyet'), by('jen')]; };
  const medal = (t, m) => !t || !m ? 0 : t <= m[2] ? 3 : t <= m[1] ? 2 : t <= m[0] ? 1 : 0, medalOf = n => { const b = save.bests[keyOf(n)], o = isNewer(n) && save.bests['c' + (n - 1000)]; return Math.max(b ? medal(b.t, medalTimes(n)) : 0, o ? medal(o.t, GIMIK.OLD[n]) : 0); }; // a medal from the first course of a place still counts
  // ---- three hidden parols in each new place open the gate there for good
  const found = () => save.parols[key] || [], opened = () => isPlace(seed) && found().filter(Boolean).length === 3;
  const streak = () => save.streak.last >= today() - 1 ? save.streak.n : 0;
  let toastUntil = 0, drilling = false, dr = null, pic = 0, snap = null, doneAt = 0, legNow = 0, acts = 0, held0 = 0;
  function course(n) { // -1 is endless mode, 0 is the fiesta course, 1001 and up the other places, anything else a daily seed
    seed = n; const d = n && DAYS.find(q => q[0] === n); if (n && !d && !isPlace(n) && !isOld(n) && n !== -1) { seed = 0; n = 0; } key = n === -1 ? 'e' : isPlace(n) ? keyOf(n) : n ? (n === daySeed(today()) ? 'd' + today() : 's' + n) : 'c0';
    if (isOld(n) && TOURS.L[n - 3000]) [HOW.across, HOW.burst] = TOURS.L[n - 3000].tips.map(keys => ({ keys }));
    S.load(n === -1 ? LEVELS.endless((x, y, z) => s && s.W ? ENDLESS.ground(s, x, y, z) : 0) : LEVELS.of(n)); if (n === -1) s = ENDLESS.start(1); ART.load(); shared = []; rival = null;
    rivals = (n === -1 ? [] : isPlace(n) ? MORE[n] : isOld(n) ? [] : n ? [{ id: 'tomas', name: 'Kapitan', pace: DAYPACE, code: d[2] }] : RIVALS).map(r => { const q = CODE.decode(r.code), o = q && CODE.replay(q.inputs, r.pace); return o && { id: r.id, name: r.name, ...o }; }).filter(Boolean).sort((a, b) => b.t - a.t);
    { const w = S.G && S.G.rule, a = $('act'); a.querySelector('span').textContent = w && w.swim ? 'Swim' : 'Jump'; a.querySelector('.c').innerHTML = w && w.swim ? 'tap to<br>go up' : w && w.glide ? 'hold<br>to float' : 'tap twice<br>to dash'; }
    AUDIO.place(S.level.theme); listen(); reset(); menu(); if (mode === 'menu') ART.show(T > 1 ? 'tour' : 'start', { again: 1 });
  }
  function reset() {
    won = 0; pic = 0; snap = null;
    if (endless()) { legNow = 0; { const l = drilling ? [WORLD[0]] : plan(); CHASE.travel(l); ART.look(l[0].id); AUDIO.place(tune(l[0].id)); } s = ENDLESS.start((Math.random() * 4294967296) >>> 0, { ...save.up }, drilling, CHASE.route().map(p => p.n)); dr = drilling ? { i: 0, wait: 60, got: 0 } : null; if (dr) { s.chase = 0; s.near = 300; } $('hint').classList.remove('on'); toastUntil = 0; acts = 0; held0 = -1; } else { s = S.fresh(); s.open = opened(); }
    prev = { x: s.x, y: s.y, z: s.z }; rec = [Q(s.x), Q(s.y), Q(s.z)]; keysRec = []; going = false; deltaUntil = 0; acc = 0; stride = 0; near = {}; RESCUE.clear();
    ghosts = []; if (endless()) { ART.ghosts(ghosts); return; } const r = nextRival(), b = best(); if (rival) ghosts.push(rival); if (r && r !== rival) ghosts.push(r); if (b) ghosts.push({ id: 'best', name: 'Your best', ...b }); ART.ghosts(ghosts);
  }
  const PANELS = ['menu', 'places', 'more', 'result', 'pause', 'board', 'friend', 'closet', 'settings', 'help', 'quests', 'card', 'move', 'cast', 'faces', 'kid', 'tale', 'story'], ROOT = ['menu', 'result', 'pause', 'play'];
  let trail = ['menu'], castAt = null; // the way back from a screen opened from another one
  const goBack = () => { trail.pop(); show(trail[trail.length - 1] || back); };
  function show(m) {
    if (mode === 'story' && m !== 'story') STORY.close();
    if (m === 'menu' && drilling) { drilling = false; if (s.t) reset(); } document.body.classList.toggle('drill', drilling);
    document.body.classList.remove('party');
    if (ROOT.includes(m)) { trail = [m]; if (m !== 'play') back = m; } else { const i = trail.indexOf(m); if (i > -1) trail.length = i + 1; else trail.push(m); }
    if (/^(cast|closet)$/.test(mode) && m !== mode) ART.dress(save.wear); if (m === 'menu') ART.show('start', { again: 1 }); if (m === 'cast') { ART.show('cast', { again: 1, yaw: 0 }); pickCast(castAt === null ? save.wear.cast || 0 : castAt); castAt = null; } if (m === 'closet' && back === 'menu') ART.show('cast', { yaw: 0 }); if (m === 'pause') say('hinga', `Pahinga muna, ${CAST.of(save.wear.cast).nick}. Your clock is stopped.`); if (m === 'closet' && mode === 'cast') { kind = 'shirt'; sel = ''; } mode = m; for (const id of PANELS) $(id).hidden = id !== m; const run = m === 'play' || m === 'pause'; $('hud').hidden = !run; $('pad').hidden = m !== 'play'; $('hint').classList.remove('on'); ART.stage.k === 'cast' && !/^(cast|closet|faces)$/.test(m) && ART.show('start', { again: 1 });
    if (document.activeElement) document.activeElement.blur(); if (m === 'menu') { if (s.t) reset(); menu(); warmUp(); } if (m === 'board') { bp = -1; board(); } if (m === 'closet') closet(); if (m === 'places') { turnTo(now() || 'cMain'); places(); } if (m === 'faces') { fp = Math.floor(ci / faceN()); faces(); } if (m === 'more') menu(); if (m === 'quests') missions(); if (m === 'card') card(); if (m === 'move') moving(); if (m === 'friend') friend(); AUDIO.band(m !== 'pause', m === 'play' ? 0 : -1); if (m !== 'play') AUDIO.bed(0, 0); coins(); fit(true);
  }
  const practice = () => { AUDIO.start(); if (!endless()) course(-1); drilling = true; lift(); reset(); ART.warm(); show('play'); };
  $('bDrill').onclick = practice; $('bSkip').onclick = () => { save.drill = true; store(); play(); };
  function play() { if (endless() && !save.drill && !save.endless.runs) { practice(); return; } drilling = false; AUDIO.start(); lift(); reset(); ART.warm(); show('play'); if (seed === 0 && save.runs % 4 === 0) AUDIO.play('rooster'); }
  // ---- choosing a runner: a live turntable
  let ci = 0; const owns = i => !CAST.list[i].price || save.owned.includes('cast' + i);
  const runs1 = () => CAST.list.length, coins = () => { for (const e of document.querySelectorAll('[data-coins]')) e.textContent = n0(save.bank); };
  function pickCast(i) {
    const n = runs1(); ci = ((i % n) + n) % n; const c = CAST.list[ci], on = (save.wear.cast || 0) === ci, short = c.price - save.bank; ART.dress({ ...save.wear, cast: ci }); ART.stage.t = 0; say('cname', c.name); say('crole', c.role); castSays(c);
    say('bCast', on ? 'Play' : owns(ci) ? `Select ${c.name}` : short > 0 ? `Need ${n0(short)} more pandesal` : `Buy for ${n0(c.price)} pandesal`); $('bCast').disabled = !on && !owns(ci) && short > 0;
    say('cpurse', `${ci + 1} of ${n}. ${on ? 'This is your runner.' : owns(ci) ? 'Yours to use.' : `Costs ${n0(c.price)} pandesal.`}`); coins();
  }
  // the runner says the slang out loud; the words on the screen are the same
  const warmUp = () => { if (!save.voice || save.mute) return; const id = CAST.of(save.wear.cast).id; TALK.load(id, 'run'); TALK.load(id === 'lola' ? 'ambo' : 'lola', 'fin'); }; // fetch this character's spoken lines before the run
  const voice = (t, cut, who, kind) => { if (save.voice) AUDIO.say(who || CAST.of(save.wear.cast).id, t, cut, kind); return t; };
  const castSays = c => { let q; const l = SLANG.clean(c.hello); do q = l[Math.floor(Math.random() * l.length)]; while (q === castSays.last && l.length > 1); castSays.last = q; say('cquote', `“${q}”`); voice(q, 1, c.id, 'hi'); };
  $('castL').onclick = () => { pickCast(ci - 1); AUDIO.play('lane'); }; $('castR').onclick = () => { pickCast(ci + 1); AUDIO.play('lane'); };
  $('bCast').onclick = () => {
    const c = CAST.list[ci]; if ((save.wear.cast || 0) === ci) { play(); return; }
    if (!owns(ci)) { if (save.bank < c.price) return; save.bank -= c.price; save.owned.push('cast' + ci); AUDIO.play('buy'); buzz(30); } else AUDIO.play('check');
    save.wear.cast = ci; SLANG.as(ci); store(); pickCast(ci); ART.stage.hop = 1; };
  $('bRandom').onclick = () => { const l = CAST.list.map((q, i) => i).filter(i => owns(i) && i !== ci); if (!l.length) return; const i = l[Math.floor(Math.random() * l.length)]; save.wear.cast = i; SLANG.as(i); store(); pickCast(i); ART.stage.hop = 1; AUDIO.play('check'); };
  // every runner at once, a page at a time
  let fp = 0; const faceN = () => document.body.classList.contains('flat') ? 12 : innerHeight < 620 ? 8 : 12;
  const art = (kind, i) => { const W = kind === 'face' ? 8 : 6, H = kind === 'face' ? 4 : 4; return `background-image:url(img/${kind}.webp);background-size:${W * 100}% ${H * 100}%;background-position:${(i % W) / (W - 1) * 100}% ${Math.floor(i / W) / (H - 1) * 100}%`; };
  const svg = (d, k = '') => `<svg viewBox="0 0 24 24" aria-hidden="true"${k}>${d}</svg>`, BUN = svg('<ellipse cx="12" cy="13" rx="10" ry="7.5" fill="#d98f43"/><ellipse cx="12" cy="11.500" rx="9" ry="6" fill="#f4bd6d"/>'), LOCK = svg('<path fill-rule="evenodd" d="M6 10V8a6 6 0 0 1 12 0v2h2v12H4V10zm3 0h6V8a3 3 0 0 0-6 0z"/>'), CHECK = svg('<path d="M4 12l6 6L20 6" fill="none" stroke="currentColor" stroke-width="4"/>');
  // one thing to pick: a picture, its name and whether it is yours. state is on, have, sale or shut
  const tile = (el, id, name, look, state, tag, chosen, tap) => { const b = document.createElement('button'), im = document.createElement('span'), t = document.createElement('b'), g = document.createElement('span'), w = document.createElement('span'); b.id = id; b.className = 'pic tile ' + state; im.className = 'im'; if (look[0] === '<') im.innerHTML = look; else im.style.cssText = look; t.textContent = name; g.className = 'tag ' + state; g.innerHTML = { on: CHECK, have: CHECK, sale: BUN, shut: LOCK }[state]; w.textContent = tag; g.append(w); b.append(im, t, g); b.setAttribute('aria-pressed', !!chosen); b.onclick = () => { tap(); const q = $(id); if (q) q.focus({ preventScroll: true }); }; el.append(b); };
  const pager = (id, at, pages, go) => { const p = $(id), [a, t, b] = p.children; p.hidden = pages < 2; t.textContent = `${at + 1} of ${pages}`; a.disabled = at < 1; b.disabled = at > pages - 2; a.onclick = () => { go(at - 1); AUDIO.play('lane'); }; b.onclick = () => { go(at + 1); AUDIO.play('lane'); }; };
  function faces() { const n = faceN(), pages = Math.ceil(runs1() / n), el = $('facelist'); fp = Math.min(fp, pages - 1); el.style.setProperty('--n', document.body.classList.contains('flat') ? 6 : 4); el.textContent = '';
    CAST.list.slice(fp * n, fp * n + n).forEach((c, k) => { const i = fp * n + k, on = (save.wear.cast || 0) === i; tile(el, 'face' + i, c.name, art('face', i), on ? 'on' : owns(i) ? 'have' : 'sale', on ? 'In use' : owns(i) ? 'Yours' : n0(c.price), on, () => { castAt = i; show('cast'); }); }); pager('fpage', fp, pages, p => { fp = p; faces(); }); }
  // swiping the picture: on the menu it changes the place, here it turns the runner
  const swipe = (id, move, end) => { let p = null; $(id).addEventListener('pointerdown', e => { if (e.target === $(id)) p = { x: e.clientX, x0: e.clientX, id: e.pointerId }; }); addEventListener('pointermove', e => { if (p && e.pointerId === p.id) { move(e.clientX - p.x); p.x = e.clientX; } }); for (const k of ['pointerup', 'pointercancel']) addEventListener(k, e => { if (p && e.pointerId === p.id) { const d = e.clientX - p.x0; p = null; if (k === 'pointerup' || Math.abs(d) > 40) end(d); } }); };
  swipe('cast', d => { ART.stage.yaw += d * .012; }, d => { if (Math.abs(d) < 8) { ART.stage.hop = 1; castSays(CAST.list[ci]); AUDIO.play('jump'); } });
  // ---- choosing a place: arrows on the menu, or pictures with a Select button
  const SPOT = { cMain: 0, cEndless: -1, cMarket: 1001, cBeach: 1004, cTerrace: 1002, cTerminal: 1005, cNight: 1003 }, NAMES = { cMain: 'Fiesta', cEndless: 'Endless', cDay: 'Today', cMarket: 'Palengke', cBeach: 'Beach', cTerrace: 'Terraces', cTerminal: 'Terminal', cNight: 'Night' };
  const TOWN = ['cMain', 'cEndless', 'cDay', 'cMarket', 'cBeach', 'cTerrace', 'cTerminal', 'cNight'], GROUP = { b: TOWN, l: [], v: [], m: [] }, LAND = { b: 'Barangay', l: 'Luzon', v: 'Visayas', m: 'Mindanao' }; for (const [n, q] of Object.entries(TOURS.L)) { const id = 'c' + n; SPOT[id] = +n; NAMES[id] = q.short; GROUP[q.region][q.id === 'mindoro' ? 'unshift' : 'push'](id); } const STRIP = Object.values(GROUP).flat(), landOf = id => Object.keys(GROUP).find(g => GROUP[g].includes(id)) || 'b';
  const spot = id => id === 'cDay' ? daySeed(today()) : SPOT[id], now = () => endless() ? 'cEndless' : isDay() ? 'cDay' : STRIP.find(q => SPOT[q] === (isOld(seed) ? seed - 3000 : seed)), go = id => { AUDIO.start(); const n = spot(id); if (seed !== n || rival) course(n); else ART.show('tour', { again: 1 }); };
  let pick = 'cMain', land = 'b', lp = 0;
  const turnTo = id => { pick = id; land = landOf(id); lp = Math.floor(GROUP[land].indexOf(id) / 8); };
  function places() { const el = $('strip'), all = GROUP[land], pages = Math.ceil(all.length / 8); el.textContent = ''; for (const b of $('lands').children) b.setAttribute('aria-pressed', b.dataset.k === land);
    for (const id of all.slice(lp * 8, lp * 8 + 8)) { const b = document.createElement('button'), t = document.createElement('b'), g = SPOT[id], m = id === 'cEndless' || id === 'cDay' ? 0 : medalOf(g); b.className = 'pic'; b.id = id; b.style.backgroundImage = `url(img/${id}.webp)`; t.textContent = NAMES[id]; if (m) t.dataset.medal = m; b.append(t); b.setAttribute('aria-label', (TITLE[g] || NAMES[id]) + (m ? `, ${MEDAL[m].toLowerCase()} medal` : '')); b.setAttribute('aria-pressed', id === pick); b.onclick = () => { pick = id; AUDIO.play('lane'); places(); $(id).focus({ preventScroll: true }); }; el.append(b); }
    pager('lpage', lp, pages, p => { lp = p; places(); }); const n = spot(pick), b = save.bests[pick === 'cDay' ? 'd' + today() : keyOf(n)], m = b && pick !== 'cDay' ? medal(b.t, medalTimes(n)) : 0;
    say('plinfo', pick === 'cEndless' ? `Run through all ${WORLD.length} places with the dogs behind you. ${save.endless.far ? `Your farthest is ${n0(save.endless.far)} m.` : 'How far can you run?'}` : pick === 'cDay' ? `A new course for everyone, every day.${b ? ` Your best is ${fmt(b.t)}.` : ''}` : (HOWTO[n] || BLURB[n]) + (b ? ` Your best is ${fmt(b.t)}${m ? `, a ${MEDAL[m].toLowerCase()} medal` : ''}.` : save.bests['c' + (n - 1000)] && isNewer(n) ? ' New course! Your old medal is kept.' : '')); say('bPick', `Select ${NAMES[pick]}`); }
  $('bPick').onclick = () => { go(pick); AUDIO.play('check'); show('menu'); ART.show('tour', { again: 1 }); };
  const place = d => { const n = STRIP.length; go(STRIP[(STRIP.indexOf(now()) + d + n) % n]); AUDIO.play('lane'); };
  $('placeL').onclick = () => place(-1); $('placeR').onclick = () => place(1);
  swipe('menu', () => {}, d => { if (Math.abs(d) > 45) place(d < 0 ? 1 : -1); });
  const say = (id, t) => { $(id).textContent = t; };
  function row(ul, name, time, me) { const li = document.createElement('li'), a = document.createElement('span'), b = document.createElement('span'); a.textContent = name; b.textContent = time; li.append(a, b); if (me) li.className = 'me'; ul.append(li); }
  function menu() {
    const ul = $('rivals'); ul.textContent = ''; say('bWho', CAST.of(save.wear.cast).name); say('bQuest', `Missions ${doneToday()}/3`); coins(); { const i = now(); say('plname', key[0] === 's' ? "Friend's course" : NAMES[i]); say('plkind', i && landOf(i) !== 'b' ? `${LAND[landOf(i)]}. Race to Lola` : `${STRIP.indexOf(i) + 1} of ${STRIP.length}. ${endless() ? 'No finish line' : isDay() ? 'New course every day' : 'Race to Lola'}`); } document.body.classList.toggle('endless', endless()); say('dn', endless() ? 'Slide' : 'Back');
    if (endless()) { const e = save.endless; row(ul, 'Your farthest', e.far ? n0(e.far) + ' m' : 'No run yet'); if (NET && leader) row(ul, `This week: ${leader.me ? 'you lead!' : leader.name + ' leads'}`, n0(-leader.t) + ' m', leader.me); else row(ul, 'Most pandesal in a run', e.most); say('blurb', SLANG.say('endless')); return; }
    const b = best(), r = rival || nextRival(); if (r) row(ul, rival ? `${rival.name} challenged you` : !isDay() && PRIZE[r.id] ? `Beat ${r.name} for ${PRIZE[r.id]}` : b ? `Next to beat: ${r.name}` : `First to beat: ${r.name}`, fmt(r.t), !!rival); row(ul, 'Your best', b ? fmt(b.t) : 'No run yet');
    const mt = medalTimes(seed, rivals[0] && rivals[0].t), got = medal(b && b.t, mt); if (mt && isDay()) row(ul, got === 3 ? 'Medal' : got ? `${MEDAL[got]} medal. Next: ${MEDAL[got + 1]}` : 'Bronze medal', got === 3 ? 'Gold' : fmt(mt[got]));
    if (isPlace(seed)) row(ul, 'Hidden parols', opened() ? TOURS.L[seed] ? 'All 3 found' : 'Shortcut open' : `${found().filter(Boolean).length} of 3`); if (isDay() && key[0] === 'd') row(ul, 'Daily streak', streak() === 1 ? '1 day' : `${streak()} days`);
    say('blurb', isDay() ? (key[0] === 's' ? 'An earlier daily course, from your challenge.' : 'The same new course for everyone, until midnight in the Philippines.') : HOWTO[seed] ? HOWTO[seed] : b && r ? SLANG.tease(r, 'wait') : BLURB[seed]);
  }
  let bp = -1; // the page of the board; -1 is the one with the player on it
  function fill(ul, max, paged) { // fastest first, always keeping the player in sight
    ul.textContent = ''; const b = endless() ? mineFar().far && { t: -mineFar().far } : best(), fmt = t => t < 0 ? n0(-t) + ' m' : sec(t), l = (endless() ? shared : others()).map(r => ({ n: r.name, t: r.t })); if (b) l.push({ n: save.name ? `${save.name} (you)` : 'You', t: b.t, me: 1 }); l.sort((x, y) => x.t - y.t); l.forEach((r, i) => { r.n = `${i + 1}. ${r.n}`; });
    const i = l.findIndex(r => r.me); if (paged) { const pages = Math.max(1, Math.ceil(l.length / max)), at = Math.min(pages - 1, bp < 0 ? Math.max(0, Math.floor(i / max)) : bp); ul.style.minHeight = pages > 1 ? max * 1.9 + 'em' : ''; l.slice(at * max, at * max + max).forEach(r => row(ul, r.n, fmt(r.t), r.me)); pager('bpage', at, pages, p => { bp = p; board(); }); return; } const from = i < max ? 0 : i - max + 1; l.slice(from, from + max).forEach(r => row(ul, r.n, fmt(r.t), r.me));
  }

  // ---- things to unlock
  const beat = id => { const b = save.bests.c0, r = RIVALS.find(q => q.id === id); return !!b && b.t < r.t; };
  const SHIRTS = [['Own clothes', 'Yours from the start', () => true], ['Basketball jersey', 'Beat Kuya Boyet', () => beat('boyet')], ['Barong', "Finish a daily course", () => save.days.length > 0], ['Salakot', 'Beat Ate Jen', () => beat('jen')], ['Red cap', 'Beat Mang Tomas', () => beat('tomas')], ['Fiesta king', 'Beat Tita Baby', () => beat('tita')], ['Night dancer', 'Win a medal on all 4 courses', () => [0, 1001, 1002, 1003].every(n => medalOf(n) > 0)], ['Kampeon', 'Win gold on all 4 courses', () => [0, 1001, 1002, 1003].every(n => medalOf(n) === 3)], ['Takbuhan shirt', 'Run 1,000 m in Endless', () => save.endless.far >= 1000], ...EXTRAS.SHIRTS.map(([n, c], i) => [n, c, () => save.owned.includes('shirt' + (i + 9))])];
  const TRAYS = [['Bilao', 'Yours from the start', () => true], ['Teal tray', 'Finish 3 runs', () => save.runs >= 3], ['Fiesta tray', 'Finish 3 different daily courses', () => save.days.length >= 3], ['Golden tray', 'Win gold on a daily course', () => !!save.gold], ['Parol tray', 'Find all 9 parols', () => ['c1', 'c2', 'c3'].every(k => [k, 'd9100' + k[1]].some(q => (save.parols[q] || []).filter(Boolean).length === 3))], ['Streak tray', 'Keep a 5-day streak', () => save.streak.top >= 5], ['Basket tray', 'Collect 500 pandesal in Endless', () => save.endless.total >= 500], ...EXTRAS.TRAYS.map(([n, c], i) => [n, c, () => save.owned.includes('tray' + (i + 7))])];
  const all = [...SHIRTS.map((q, i) => ['shirt', i, ...q]), ...TRAYS.map((q, i) => ['tray', i, ...q])], fresh = () => all.filter(q => q[1] && typeof q[3] === 'string' && q[4]() && !save.seen.includes(q[0] + q[1]));
  const n0 = v => v.toLocaleString('en-US'), buzz = p => { if (save.buzz) try { navigator.vibrate && navigator.vibrate(p); } catch {} };
  // the shop: pick a picture to see it on your runner and what it does, then one button buys or wears it
  const UP = { magnet: ['Pulls pandesal to you when you pick it up in Endless.', svg('<ellipse cx="12" cy="13" rx="11" ry="7" fill="#a9713a"/><ellipse cx="12" cy="12" rx="9.5" ry="5.500" fill="#d6a066"/><path d="M4 12h16M6 9.500h12M6 14.500h12M9 7v10M15 7v10M12 6.500v11" stroke="#a9713a" fill="none"/>')], taho: ['Lets you smash through everything when you pick it up in Endless.', svg('<path d="M6 7h12l-1.500 15h-9z" fill="#fff"/><path d="M6.600 13h10.800l-.9 9h-9z" fill="#f3e2b8"/><path d="M6.300 10h11.400l-.3 3H6.600z" fill="#a8551c"/><circle cx="9" cy="9" r="1.500" fill="#3a1420"/><circle cx="12.500" cy="8.300" r="1.500" fill="#3a1420"/><circle cx="15.500" cy="9" r="1.500" fill="#3a1420"/><path d="M13 7l3-6" stroke="#d9342b" stroke-width="1.800"/>')], dash: ['Your dash comes back sooner in Endless.', svg('<path d="M14 1L4 14h6l-2 9 11-14h-7z" fill="#d9342b" stroke="#3a1420" stroke-width="1.500"/>')] };
  let kind = 'up', sel = '', sp = 0; const perPage = () => document.body.classList.contains('flat') || innerHeight < 620 ? 3 : 6;
  const goods = () => kind === 'up' ? EXTRAS.BOOSTS.map(([k, n, how]) => { const l = save.up[k] || 0, c = EXTRAS.PRICE[l]; return { id: 'up-' + k, n, look: UP[k][1], level: l, state: c ? 'sale' : 'have', cost: c, tag: c ? n0(c) : 'Max', text: `${UP[k][0]} Now: ${how(l).toLowerCase()}.${c ? ` Next: ${how(l + 1).toLowerCase()}.` : ''}`, buy: () => { save.up[k] = l + 1; } }; })
    : all.filter(q => q[0] === kind).map(([, i, n, how, ok]) => { const open = ok(), id = kind + i, on = save.wear[kind] === i, sale = typeof how === 'number', wear = () => { save.wear[kind] = i; }; return { id, i, n, look: art(kind, i), state: on ? 'on' : open ? 'have' : sale ? 'sale' : 'shut', cost: how, tag: on ? kind === 'tray' ? 'In use' : 'Wearing' : open ? 'Yours' : sale ? n0(how) : 'Locked', text: on ? (kind === 'tray' ? 'You are using this tray now.' : 'You are wearing this now.') : open ? 'You own this. It is only for looks.' : sale ? 'A new look for your runner. It does not change your speed.' : `To unlock it: ${how[0].toLowerCase() + how.slice(1)}.`, wear, buy: () => { save.owned.push(id); wear(); } }; });
  function closet(at) {
    const l = goods(), n = perPage(), pages = Math.ceil(l.length / n); if (!l.some(q => q.id === sel)) sel = (l.find(q => q.state === 'on') || l[0]).id; sp = at === undefined ? Math.floor(l.findIndex(q => q.id === sel) / n) : at; coins();
    for (const b of $('stabs').children) b.setAttribute('aria-pressed', b.dataset.k === kind); const el = $('goods'); el.textContent = '';
    l.slice(sp * n, sp * n + n).forEach(q => tile(el, q.id, q.n, q.look, q.state, q.tag, q.id === sel, () => { sel = q.id; AUDIO.play('lane'); closet(sp); })); pager('spage', sp, pages, p => closet(p));
    const q = l.find(q => q.id === sel), short = q.state === 'sale' ? q.cost - save.bank : 0; say('dname', q.level === undefined ? q.n : `${q.n}, level ${q.level} of 5`); say('dtext', q.text + (short > 0 ? ' Finish runs to earn pandesal.' : '')); const pp = $('dpips'); pp.hidden = q.level === undefined; pp.innerHTML = '<i></i>'.repeat(5); [...pp.children].forEach((e, i) => { e.className = i < q.level ? 'on' : ''; });
    const b = $('bBuy'); b.disabled = q.state === 'on' || q.state === 'shut' || short > 0 || !q.cost && q.level !== undefined; say('bBuy', q.level !== undefined && !q.cost ? 'Fully upgraded' : q.state === 'on' ? kind === 'tray' ? 'In use' : 'Wearing' : q.state === 'have' ? kind === 'tray' ? 'Use this' : 'Wear this' : q.state === 'shut' ? 'Locked' : short > 0 ? `Need ${n0(short)} more pandesal` : `${q.level === undefined ? 'Buy' : 'Upgrade'} for ${n0(q.cost)} pandesal`);
    b.onclick = () => { if (q.state === 'sale') { if (save.bank < q.cost) return; save.bank -= q.cost; q.buy(); AUDIO.play('buy'); buzz(30); } else if (q.wear) { q.wear(); AUDIO.play('check'); } store(); ART.stage.hop = 1; closet(sp); };
    ART.dress(q.i === undefined ? save.wear : { ...save.wear, [kind]: q.i });
  }
  for (const b of $('stabs').children) b.onclick = () => { kind = b.dataset.k; sel = ''; AUDIO.play('lane'); closet(); };
  const tabs = (id, panes, then) => { const t = [...$(id).children], go = i => { t.forEach((b, k) => b.setAttribute('aria-pressed', k === i)); panes.forEach((p, k) => { $(p).hidden = k !== i; }); if (then) then(i); }; t.forEach((b, i) => { b.onclick = () => go(i); }); return go; };
  const ftab = tabs('ftabs', ['fsend', 'fget'], () => say('fnote', '')), mtab = tabs('mtabs', ['mcopy', 'mload'], () => say('mvnote', ''));

  // ---- three missions a day, the same for everyone, new at midnight in the Philippines
  const quest = () => { const d = today(); if (save.quest.day !== d) save.quest = { day: d, n: [0, 0, 0], paid: [] }; return EXTRAS.missions(d); };
  const doneToday = () => { quest(); return save.quest.paid.filter(i => i < 3).length; };
  let won = 0; // mission pandesal from this run
  function bump(what, n = 1) {
    quest().forEach(([k, goal, pay, , one], i) => {
      const q = save.quest, v = q.n; if (k !== what || q.paid.includes(i)) return; v[i] = Math.min(goal, one ? Math.max(v[i], n) : v[i] + n); if (v[i] < goal) return;
      q.paid.push(i); let sum = pay; if (doneToday() === 3) { q.paid.push(3); sum += EXTRAS.BONUS; } save.bank += sum; won += sum; store(); if (mode === 'play') toast(SLANG.say('mission', sum), 2.2); AUDIO.play('unlock');
    });
  }
  function missions() {
    const ul = $('mlist'), l = quest(), q = save.quest; ul.textContent = '';
    l.forEach(([, goal, pay, words], i) => { const li = document.createElement('li'), a = document.createElement('span'), b = document.createElement('b'), p = document.createElement('i'), ok = q.paid.includes(i); a.textContent = words; b.textContent = ok ? `+${pay}, done!` : goal > 1 ? `${n0(Math.floor(q.n[i]))} of ${n0(goal)}` : `+${pay}`; p.style.width = (ok ? 100 : q.n[i] / goal * 100) + '%'; li.append(a, b, p); if (ok) li.className = 'me'; ul.append(li); });
    const h = Math.ceil((864e5 - (288e5 + Date.now()) % 864e5) / 36e5), when = `New missions in ${h} ${h === 1 ? 'hour' : 'hours'}.`; say('mnote', q.paid.includes(3) ? 'Kumpleto, lodi! ' + when : `Finish all 3 for ${EXTRAS.BONUS} extra pandesal. ${when}`);
  }

  // ---- shared leaderboard. On a public link everyone signed in can read it; only the owner and invited editors can save to it.
  let db = null, stop = null, canSave = null, reach = 'wait';
  const col = k => db.collection('boards/' + k + '/runs');
  function listen() {
    if (NET) { netListen(); return; } if (stop) { stop(); stop = null; } if (!db || key[0] === 's' || endless()) return; const k = key; reach = 'wait'; const timer = setTimeout(() => { if (reach === 'wait') { reach = 'slow'; note(); } }, 10000);
    stop = col(k).orderBy('t').limit(25).onSnapshot(q => { if (k !== key) return; if (!q.metadata.fromCache) { clearTimeout(timer); reach = 'ok'; } shared = q.docs.map(d => { const v = d.data(), r = v && typeof v.code === 'string' && v.code.length < 20000 ? runOf(v.code) : null; return r && d.id !== save.pid && { ...r, id: 'friend' }; }).filter(Boolean); if (mode === 'menu') menu(); if (mode === 'board') board(); if (mode === 'play' && !going) reset(); }, () => { clearTimeout(timer); reach = 'gone'; note(); });
  }
  // on the game's own site the boards are open to everyone, and each run is checked here before it is shown
  const clean = n => { const t = Array.from(String(n).replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2066-\u2069]/g, '').trim()).slice(0, 14).join(''), k = t.toLowerCase().replace(/[^a-z]/g, ''); return !t || /fuck|shit|cunt|nigg|fagg|rape|bitch|puta|tangina|gago|ulol|bobo|kantot|titi|puke|burat|pokpok|hindot/.test(k) ? 'Player' : t; };
  const far = new Map(), runFar = code => { if (!far.has(code)) { const r = ENDLESS.replay(code); far.set(code, r ? r.far : 0); } return far.get(code); };
  let span = 'week', champ = null; const weekKey = () => 'w' + week(), bk = () => !endless() ? key : span === 'week' ? weekKey() : 'e';
  const weekly = () => { const w = week(); if (save.week.n !== w) save.week = { n: w, far: 0, code: null }; return save.week; }, mineFar = () => span === 'week' ? weekly() : save.endless;
  const rest = async () => { if (mode === 'play') await new Promise(r => { const t = setInterval(() => { if (mode !== 'play') { clearInterval(t); r(); } }, 400); }); await new Promise(r => setTimeout(r)); }; // checking runs never slows a run down
  async function checked(k, rows) { const out = []; for (const v of rows) { await rest(); const me = v.id === NET.uid(), name = clean(v.name); if (/^[ew]/.test(k)) { const f = runFar(v.code); if (f && f === -v.t) out.push({ id: 'friend', name, t: -f, me }); } else if (k === key) { const r = me ? { t: v.t } : runOf(v.code); if (r && r.t === v.t) out.push({ ...r, name, id: 'friend', me }); } } return out; }
  async function netListen() {
    const k = bk(); if (k[0] === 's') return; reach = 'wait'; shared = []; let rows; try { rows = await NET.top(k); } catch { if (k === bk()) { reach = 'gone'; if (mode === 'board') note(); } return; }
    const l = await checked(k, rows); if (k !== bk()) return; if (l.some(q => q.me)) canSave = true; shared = l.filter(q => !q.me); leader = k[0] === 'w' ? l[0] : leader; reach = 'ok'; if (mode === 'menu') menu(); if (mode === 'board') board(); if (k[0] === 'w') lastWeek();
  }
  let leader = null;
  async function lastWeek() { // who won, and the prize for the first three
    const w = week() - 1; if (w < 1 || (champ && champ.w === w)) return; let l; try { l = await checked('w' + w, await NET.top('w' + w, 8)); } catch { return; } champ = { w, name: l[0] && (l[0].me ? 'You' : l[0].name), far: l[0] && -l[0].t };
    const at = l.findIndex(q => q.me); if (at > -1 && at < 3 && save.prize !== w) { const p = [300, 200, 100][at]; save.prize = w; save.bank += p; store(); champ.won = `You finished number ${at + 1} last week: +${p} pandesal!`; AUDIO.play('unlock'); } if (mode === 'menu') menu(); if (mode === 'board') board();
  }
  const tried = {}; // opening a board also sends a best run that has not been sent yet
  async function netPost(k = bk()) {
    if (k[0] === 's' || !save.name) return; const e = k === 'e' ? save.endless : k[0] === 'w' ? weekly() : null, b = save.bests[k], code = e ? e.code : mine(), t = e ? -e.far : b && b.t; if (!code) return; const tag = [t, save.name].join(); if ((save.sent = save.sent || {})[k] === tag) { if (k === bk()) canSave = true; return; } if (tried.now === k + tag) return; tried.now = k + tag;
    let ok; try { await NET.send(k, save.name, t, code); for (const q of Object.keys(save.sent)) if (/^[dw]/.test(q) && !/^d9\d{4}$/.test(q) && q !== k && Object.keys(save.sent).length > 12) delete save.sent[q]; save.sent[k] = tag; store(); ok = true; } catch (x) { ok = x && x.status === 403 ? false : null; } tried.now = ''; if (k !== bk()) return; canSave = ok;
    if (mode === 'board') board();
  }
  async function submit(id, code, name) { // true if saved
    if (!db || !code || key[0] === 's') return false; const r = runOf(code); if (!r) return false;
    try { const ref = col(key).doc(id), old = await ref.get(), v = old.exists && old.data(), o = v && typeof v.code === 'string' ? runOf(v.code) : null; if (!o || r.t < o.t || o.name !== name) await ref.set({ name, t: r.t, code }); canSave = true; return true; } catch (e) { if (e && e.code === 'invalid_argument') canSave = false; return false; }
  }
  const mine = () => { const b = save.bests[key]; if (!b || !b.code) return null; const d = CODE.decode(b.code); return d ? CODE.encode(d.inputs, seed, save.name, d.open) : null; };
  const post = async () => { if (NET) { if (endless()) { await netPost(weekKey()); return netPost('e'); } return netPost(); } const c = mine(); if (save.name && c) { await submit(save.pid, c, save.name); note(); } };
  function note() {
    const e = endless(), b = e ? mineFar().far ? mineFar() : null : save.bests[key]; if (NET) { say('bnote', key[0] === 's' ? 'This is an earlier course, so its board is closed.' : reach === 'wait' ? 'Getting the board...' : reach === 'gone' ? 'The board can\'t be reached right now. Check your connection. These are the runs on this device.' : b && !b.code ? 'Your best is from before the open board. Beat it to add it.' : !save.name ? 'Add your name to join the board.' : canSave === false ? e && span === 'week' ? 'The weekly contest did not take this run. It stays saved on this device.' : 'The board did not accept this run. It stays saved on this device.' : canSave && b ? 'You are on the board, lodi!' : 'Your best run joins the board by itself.'); return; }
    say('bnote', !db ? SITE ? 'The open board is coming soon. These are the times on this device.' : 'Sign in to Claude to see shared times. These are the times on this device.' : key[0] === 's' ? 'This is an earlier course, so its shared board is closed.' : reach === 'slow' || reach === 'gone' ? "The shared leaderboard can't be reached right now. These are the times on this device." : canSave === false ? "Your time is saved on this device. Only the game's owner can add times to the shared board: use Race a friend to send them your run." : b && !b.code ? 'Your best is from an older version. Beat it to share it.' : !save.name ? 'Add your name to put your time on the board.' : canSave ? 'Your time is on the shared board.' : 'Shared times appear here as they are added.'); }
  for (const q of ['week', 'all']) $('sp-' + q).onclick = () => { span = q; canSave = null; netListen(); board(); };
  function board() { $('spans').hidden = !(NET && endless()); for (const q of ['week', 'all']) $('sp-' + q).setAttribute('aria-pressed', span === q); const ch = NET && endless() && span === 'week' && champ; $('champ').hidden = !(ch && ch.name); if (ch && ch.name) say('champ', ch.won || `Last week's champion: ${ch.name}, ${n0(ch.far)} m`);
    if (NET && mode === 'board' && reach !== 'wait') { const w = reach; if (w === 'gone') netListen(); } if (NET && save.name && Date.now() - (tried[bk()] || 0) > 20000) { tried[bk()] = Date.now(); netPost(); } say('btitle', endless() ? span === 'week' ? `Endless contest, week ${week()}. New board every Monday.` : 'Endless, farthest run of all time' : isDay() || isOld(seed) ? (key[0] === 's' ? "Friend's course" : "Today's course") : TITLE[seed]); if (document.activeElement !== $('pname')) $('pname').value = save.name; fill($('blist'), document.body.classList.contains('flat') || innerHeight < 620 ? 4 : innerHeight < 800 ? 5 : 8, true); note(); }
  $('pname').addEventListener('change', () => { const v = $('pname').value.trim(); save.name = NET && v ? clean(v) : Array.from(v).slice(0, 14).join(''); store(); if (mode === 'board') board(); post(); });

  // ---- moving saved progress to another phone or to the game's new address
  const packed = () => 'mainitpa1:' + btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify({ ...save, pid: undefined, sent: undefined, tier: null, bests: Object.fromEntries(Object.entries(save.bests).map(([k, b]) => [k, b.code ? { t: b.t, code: b.code } : null]).filter(q => q[1])) })))) + ':end';
  function unpack(text) {
    const m = /mainitpa1:([A-Za-z0-9+/=]+):end/.exec(String(text).replace(/\s/g, '')); if (!m) return null; try {
      const v = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(m[1]), c => c.charCodeAt(0)))), out = {}; if (!v || typeof v !== 'object') return null; for (const k of Object.keys(SAVE0)) { const a = SAVE0[k], b = v[k]; if (b === undefined) continue; if (a === null || (typeof a === typeof b && b !== null && Array.isArray(a) === Array.isArray(b))) out[k] = b; } return out.endless && Number.isFinite(out.endless.far) && Number.isFinite(out.bank) && out.wear && out.bests ? out : null;
    } catch { return null; }
  }
  let sure = false;
  function moving() { const t = packed(); $('mout').value = t; $('min').value = ''; sure = false; mtab(0); say('mvnote', ''); say('bMout', 'Copy my progress'); say('bMin', 'Load this progress'); }
  $('bMout').onclick = () => { const m = $('mout'), done = () => say('bMout', 'Copied'), hand = () => { m.focus(); m.select(); say('bMout', 'Press copy on the selected text'); }; try { navigator.clipboard.writeText(m.value).then(done, hand); } catch { hand(); } };
  $('bMin').onclick = () => { const v = unpack($('min').value); if (!v) { sure = false; say('mvnote', "That isn't a full progress text. Copy all of it and paste it again."); return; } if (!sure) { sure = true; say('bMin', 'Tap again to replace'); say('mvnote', `It holds ${n0(v.bank)} pandesal and ${n0(v.endless.far)} m in Endless. Loading it replaces the progress on this device.`); return; } save = { ...SAVE0, ...v, pid: save.pid, kid: save.kid, sent: {} }; store(); location.reload(); };

  // ---- challenges
  const share = () => { const r = lastRun && lastRun.key === key ? lastRun : null, b = save.bests[key]; let c = r, d = r && CODE.decode(r.code); if (b && b.code && (!r || b.t < r.t)) { c = b; d = CODE.decode(b.code); } return d ? { t: c.t, code: CODE.encode(d.inputs, d.course, save.name, d.open) } : null; };
  function friend() { ftab($('ftabs').children[1].getAttribute('aria-pressed') === 'true' ? 1 : 0); const q = share(); $('send').hidden = !q; $('nosend').hidden = !!q; if (q) { say('sendt', `Your run: ${fmt(q.t)}`); $('msg').value = `I ran Mainit Pa! 3D in ${fmt(q.t)} seconds. Can you beat my ghost?\n${LINK}#${q.code}\nIf my ghost doesn't show up, copy this whole message and paste it into "Race a friend" in the game.`; } say('fnote', ''); say('bCopy', 'Copy the challenge'); }
  $('bCopy').onclick = () => { const m = $('msg'), done = () => say('bCopy', 'Copied. Now send it'), hand = () => { m.focus(); m.select(); say('bCopy', 'Press copy on the selected text'); }; try { navigator.clipboard.writeText(m.value).then(done, hand); } catch { hand(); } };
  function challenge(text, add) {
    const d = CODE.decode(text); if (!d) { say('fnote', "That doesn't contain a full challenge. Copy the whole message your friend sent."); return false; } if (d.course && !isPlace(d.course) && !isOld(d.course) && !DAYS.some(q => q[0] === d.course)) { say('fnote', 'That challenge is for a course this version no longer has.'); return false; }
    if (d.course !== seed) course(d.course); const r = runOf(d.code); if (!r) { say('fnote', "That run doesn't reach the finish, so it can't be raced."); return false; }
    rival = { ...r, id: 'friend' }; const l = save.friends[key] = (save.friends[key] || []).filter(c => { const o = runOf(c); return o && o.name !== r.name; }).concat(d.code).slice(-12); for (const k of Object.keys(save.friends)) if (k !== key && !/^(c|d9\d{4}$)/.test(k) && Object.keys(save.friends).length > 10) delete save.friends[k]; save.friends[key] = l; store(); $('fcode').value = ''; reset();
    if (add) { say('fnote', 'Adding...'); submit('f-' + Array.from(r.name).map(c => c.codePointAt(0).toString(36)).join('-'), d.code, r.name).then(ok => say('fnote', ok ? `${r.name}'s ${fmt(r.t)} is on the shared board.` : `${r.name}'s ${fmt(r.t)} is on your own board. Only the game's owner can add to the shared one.`)); } return true;
  }
  $('bRace').onclick = () => { if (challenge($('fcode').value)) { ftab(0); show('menu'); } }; $('bAdd').onclick = () => challenge($('fcode').value, true);
  const fromLink = () => { if (/^#mp[12]-/.test(location.hash) && challenge(location.hash)) show('menu'); };
  // kids mode: asked once, kept on this device only; until it is answered the rude lines stay out
  const kids = () => { SLANG.kids(save.kid !== false); say('bKids', save.kid === false ? 'Turn kids mode on' : 'Turn kids mode off'); }, answer = k => { save.kid = k; store(); kids(); };
  const ctl = () => { const on = onTouch() || matchMedia('(pointer:coarse)').matches; document.body.classList.toggle('stick', !arrows()); $('bCtl').hidden = $('bLand').hidden = !on; say('bCtl', 'Controls: ' + (arrows() ? 'arrows' : 'joystick')); say('bLand', 'Landing help: ' + (save.land === false ? 'off' : 'on')); say('mob', arrows() ? 'You run by yourself. Hold an arrow to steer. Tap the button to jump, and tap again to dash: a dash always goes straight. Pull your left thumb down to run back. Jump at a wall and hold the arrow toward it to run along it, then tap to jump off.' : 'One joystick does it all. Touch it to run and slide it to steer. Slide up to jump, tap twice to dash, and pull back to run back. Steer into a wall to run along it, then slide up to jump off.'); };
  $('bCtl').onclick = () => { letGo(); save.ctl = arrows() ? 'stick' : 'arrows'; save.learn = {}; store(); ctl(); fit(true); }; $('bLand').onclick = () => { save.land = save.land === false; store(); ctl(); };
  $('bKids').onclick = () => answer(save.kid === false); $('bKidYes').onclick = () => { answer(true); hello(); }; $('bKidNo').onclick = () => { answer(false); hello(); };
  // the opening story: once for everyone, and again from Settings
  let isNew = false; const hello = () => { if (rival || save.story) show('menu'); else tale(true); };
  function tale(first) {
    isNew = first; save.story = 1; store(); AUDIO.start(); TALK.load('story', 'all'); if (mode === 'tale' || mode === 'kid') trail = ['menu']; if (mode !== 'story') show('story'); say('sGo', first ? 'Practice run' : 'Back'); say('sMenu', first ? 'Go to the menu' : 'Watch again');
    STORY.open(ART.troupe(), { still, sound: k => AUDIO.play(k), tune: l => AUDIO.band(true, l), busy: () => TALK.busy(), speak: (text, as) => !!(save.voice && AUDIO.say('story', text, true, 'all', as)) });
  }
  const shut = () => { TALK.hush(); isNew ? show('menu') : goBack(); }; $('sGo').onclick = () => isNew ? practice() : shut(); $('sMenu').onclick = () => isNew ? shut() : tale(false); $('sSkip').onclick = shut;
  $('story').onclick = e => { if (!e.target.closest('button')) STORY.next(); }; $('bTale').onclick = () => tale(false); $('bTaleGo').onclick = () => tale(!save.runs); $('bTaleNo').onclick = () => { save.story = 1; store(); show('menu'); };

  let lastCard = null, talk = '';
  function finishEndless() { say('bAgain', 'Isa pa! (Play again)');
    const e = save.endless, far = Math.floor(s.run), old = e.far; e.runs++; save.runs++; e.total += s.got; save.bank += s.got; bump('bread', s.got); bump('run', far); bump('total', far); e.most = Math.max(e.most, s.got); const wk = weekly(), top = far > wk.far, text = s.t < ENDLESS.LONG ? ENDLESS.encode(s.W.seed, s.up, keysRec, s.W.route, s.z) : '', code = text.length < 19000 && text || null; if (top) { wk.far = far; wk.code = code; } if (far > old) { e.far = far; e.code = code; } lastRun = null;
    const dogs = s.why === 'dogs'; say('verdict', voice(SLANG.say(far > old && old ? 'record' : dogs ? 'dogs' : 'crash'), 1)); $('verdict').dataset.medal = ''; say('rtime', far + ' m'); say('rline', (talk = SLANG.say(dogs ? 'dogsLine' : 'crashLine')) + (far > old ? (old ? ` That beats your old best by ${far - old} m.` : ' That is the distance to beat.') : ` Your best is ${old} m.`));
    const got = fresh(); for (const q of got) save.seen.push(q[0] + q[1]); store(); $('got').hidden = !got.length; if (got.length) { say('got', `Unlocked: ${got.map(q => q[2]).join(', ')}. Find it in the Shop.`); AUDIO.play('unlock'); }
    $('tease').hidden = true; const ul = $('rboard'); ul.textContent = ''; row(ul, 'Pandesal this run', s.got, true); row(ul, 'Places visited', `${been()} of ${WORLD.length}`); row(ul, 'Most pandesal in a run', e.most); if (won) row(ul, 'From missions', '+' + won); row(ul, 'Pandesal to spend', n0(save.bank)); lastCard = { big: far + ' m', title: $('verdict').textContent, line: talk, where: 'Endless', say: `${far} m` }; show('result'); if (far > old || top) post();
  }
  function finish() {
    const old = best(), was = rival || nextRival(), pb = !old || s.t < old.t, code = keysRec.length <= CODE.MAX ? CODE.encode(keysRec, seed, save.name, s.open) : null; save.runs++; lastRun = code && { key, t: s.t, code };
    if (pb) { save.bests[key] = { t: s.t, code, ...(code ? {} : { splits: s.splits, tr: rec }) }; const old = Object.keys(save.bests).filter(k => !/^(c|d9\d{4}$)/.test(k) && k !== key); while (old.length > 20) delete save.bests[old.shift()]; }
    const mt = medalTimes(seed, rivals[0] && rivals[0].t), got3 = medal(s.t, mt), had = medal(old && old.t, mt); let prize = got3 === 3 ? got3 > had ? 'Ang init pa!' : 'Gold medal!' : got3 ? `${MEDAL[got3]} medal. ${MEDAL[got3 + 1]} is ${fmt(mt[got3])}.` : mt ? `Bronze is ${fmt(mt[0])}.` : ''; if (got3 > had) AUDIO.play('unlock');
    if (isDay()) { if (!save.days.includes(seed)) save.days.push(seed); if (got3 === 3) save.gold = true; const d = key[0] === 'd' ? +key.slice(1) : null, k = save.streak; if (d !== null && d > k.last) { k.n = k.last === d - 1 ? k.n + 1 : 1; k.last = d; k.top = Math.max(k.top, k.n); prize += k.n > 1 ? ` ${k.n}-day streak!` : ' Come back tomorrow to start a streak.'; } }
    $('verdict').dataset.medal = got3 || '';
    say('verdict', voice(SLANG.say(got3 > had ? ['', 'bronze', 'silver', 'gold'][got3] : s.t < HOT ? 'hot' : s.t < COLD ? 'warm' : 'cold'), 1)); const heat = prize || (s.t < HOT ? 'Still hot.' : s.t < COLD ? 'Lukewarm, but Lola ate it.' : 'Gone cold. Lola is reheating it.'), now = nextRival(); let line;
    if (was && s.t < was.t) line = now ? `You beat ${was.name}! Next up: ${now.name}, ${gap(s.t - now.t)} ahead.` : `You beat ${was.name}. Nobody is faster!`; else if (pb && old) line = `New best by ${gap(old.t - s.t)}.` + (was ? ` ${was.name} is ${gap(s.t - was.t)} ahead.` : ''); else if (old && !rival) line = `${gap(s.t - old.t)} off your best.`; else line = was ? `${was.name} was ${gap(s.t - was.t)} faster.` : '';
    const got = fresh(); for (const q of got) save.seen.push(q[0] + q[1]); store(); $('got').hidden = !got.length; if (got.length) { say('got', `Unlocked: ${got.map(q => q[2]).join(', ')}. Find it in the Shop.`); AUDIO.play('unlock'); }
    say('rtime', fmt(s.t)); say('rline', heat + ' ' + line); $('tease').hidden = !was; if (was) say('tease', talk = SLANG.tease(was, s.t < was.t ? 'lose' : 'win')); const pay = 15 + 40 * Math.max(0, got3 - had); save.bank += pay; bump('finish'); if (isDay() && key[0] === 'd') bump('today'); if (isPlace(seed) || isOld(seed)) bump('place'); if (s.t < HOT) bump('parcel'); store(); fill($('rboard'), 3); row($('rboard'), 'Pandesal earned', '+' + (pay + won));
    const where = isDay() ? 'Daily course' : TITLE[seed]; lastCard = { big: fmt(s.t), title: $('verdict').textContent, line: was ? talk : heat, where, say: `${fmt(s.t)} seconds (${where})` }; show('result'); if (pb) post();
  }
  { const t = () => say('bVoice', save.voice ? 'Turn voices off' : 'Turn voices on'); $('bVoice').onclick = () => { save.voice = !save.voice; store(); t(); if (save.voice) castSays(CAST.of(save.wear.cast)); }; t(); }
  function mute() { save.mute = !save.mute; AUDIO.mute(save.mute); store(); say('bMute', save.mute ? 'Turn sound on' : 'Turn sound off'); }

  // ---- input
  const MAP = { ArrowUp: S.F, KeyW: S.F, ArrowDown: S.B, KeyS: S.B, ArrowLeft: S.L, KeyA: S.L, ArrowRight: S.RT, KeyD: S.RT, Space: S.J, KeyZ: S.J, ShiftLeft: S.D, ShiftRight: S.D, KeyX: S.D, KeyK: S.D };
  const typing = () => /^(INPUT|TEXTAREA)$/.test((document.activeElement || {}).tagName);
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || typing()) return;
    if (e.code === 'KeyM' && !e.repeat) return mute();
    if (mode === 'play') {
      if (MAP[e.code]) { keys[e.code] = true; e.preventDefault(); device = 'keys'; }
      if (e.code === 'KeyR' && !e.repeat) reset();
      if ((e.code === 'Escape' || e.code === 'KeyP') && !e.repeat) show('pause');
    } else if (!e.repeat) {
      const onButton = document.activeElement && document.activeElement.tagName === 'BUTTON';
      if (mode === 'story') { if (e.code === 'Escape') { e.preventDefault(); $('sSkip').click(); } else if (!onButton && /^(Space|Enter|ArrowRight)$/.test(e.code)) { e.preventDefault(); STORY.next(); } }
      else if (e.code === 'Escape') { e.preventDefault(); if (mode === 'pause') show('play'); else goBack(); }
      else if (back === mode && (e.code === 'KeyR' || ((e.code === 'Enter' || e.code === 'Space') && !onButton))) { e.preventDefault(); if (mode === 'pause' && e.code !== 'KeyR') show('play'); else play(); }
    }
  });
  addEventListener('keyup', e => { keys[e.code] = false; });
  const isTouch = on => { if (document.body.classList.contains('touch') !== on) { document.body.classList.toggle('touch', on); ctl(); } }; let device = 'keys';
  addEventListener('keydown', e => MAP[e.code] && !typing() && isTouch(false)); addEventListener('pointerdown', e => { if (e.pointerType === 'touch' || e.pointerType === 'pen') { isTouch(true); swipes(); } }, true);
  // Touch: one joystick does everything and never moves. Slide to steer, back to run back, up to jump, tap twice to dash.
  // A thumb that lands anywhere else on the screen works the same way.
  const stick = { id: null, x: 0, y: 0 }, base = $('stick'), knob = $('knob'), fingers = new Map(), up = { n: 0, gap: 0 }, dash = { n: 0, gap: 0 };
  let tap = null; // the last quick touch, in case a second one makes it a double tap
  let glow = 0; const flash = () => { clearTimeout(glow); base.classList.add('hit'); glow = setTimeout(() => base.classList.remove('hit'), 200); };
  const press = (q, n) => { q.gap = q.n ? 1 : 0; q.n = n; }; // let go for one tick first, so the game sees a new press
  const held = (q, bit) => q.gap ? (q.gap--, 0) : q.n ? (q.n--, bit) : 0;
  const drop = () => { stick.id = null; touch.stick = 0; knob.style.transform = ''; base.classList.remove('on'); };
  const letGo = () => { drop(); fingers.clear(); tap = null; up.n = up.gap = dash.n = dash.gap = 0; way(0); act.at = -9e9; act.soon = act.dash = act.wait = 0; $('act').classList.remove('on', 'dash'); };
  // The arrows: the left half of the screen steers, the right half is the button. Left thumb: hold an arrow, slide across to change, pull down to run back.
  // Right thumb: a tap jumps at once, a second tap dashes. In the air there is nothing to jump from, so one more tap is enough.
  const arrows = () => save.ctl !== 'stick', onTouch = () => document.body.classList.contains('touch');
  const act = { last: -9e9, at: -9e9, soon: 0, dash: 0, wait: 0 }; let lit = 0;
  const shine = (id, c, ms) => { const q = $(id).classList; q.add(c); if (ms) { clearTimeout(lit); lit = setTimeout(() => q.remove(c), ms); } };
  function way(v) { if (v === touch.stick) return; const was = touch.stick || 0; touch.stick = v; $('aL').classList.toggle('on', !!(v & S.L)); $('aR').classList.toggle('on', !!(v & S.RT)); const hit = v & ~was; if (endless() && mode === 'play') acts |= (hit & S.L ? ENDLESS.ACT.left : 0) | (hit & S.RT ? ENDLESS.ACT.right : 0); }
  const middle = () => { const a = $('aL').getBoundingClientRect(), b = $('aR').getBoundingClientRect(); return (a.right + b.left) / 2; };
  function thumb(e, x, y, t) {
    if (x < innerWidth / 2) { for (const [k, f] of fingers) if (f.side < 0) fingers.delete(k); const c = middle(); fingers.set(e.pointerId, { side: -1, c, y }); way(x < c ? S.L : S.RT); return; }
    const two = t - act.at < 330; act.at = two ? -9e9 : t; fingers.set(e.pointerId, { side: 1, x, y, t }); shine('act', two ? 'dash' : 'on', 160);
    if (endless()) { const M = s.M || {}; if (M.swim || M.climb || M.kite || s.cling || s.cab) { acts |= ENDLESS.ACT.jump | (two && !s.dcd && t - act.last < 230 ? ENDLESS.ACT.dash : 0); act.last = t; act.wait = 0; return; } /* there every tap counts as a jump, and only a quick double tap dashes too */ act.last = t; if (two) { act.wait = 0; acts |= ENDLESS.ACT.dash; } else act.wait = 4; return; } // endless: three ticks to see if the thumb is swiping down to slide
    const w = S.G && s.z > S.G.rule.a && s.z < S.G.rule.b ? S.G.rule : null; if (w && w.air && !(two && s.ad && t - act.last < 230)) { act.last = t; press(up, 4); return; } act.last = t; // under water every tap is a stroke up, and only a quick double tap dashes
    if (two) { act.dash = 14; act.soon = 0; return; } if (w && w.glide && !s.gr && !s.coy) return; // holding the button floats
    const wall = s.wall || s.wc; if (s.gr || s.coy || wall || s.dead) { press(up, 26); return; }
    if (aim && aim.ok && aim.n <= 15) act.soon = 18; else if (s.ad) { act.dash = 14; act.at = -9e9; shine('act', 'dash', 160); } else press(up, 26);
  }
  function slip(e, x, y) { const f = fingers.get(e.pointerId); if (!f) return;
    if (f.side > 0) { if (endless() && !f.down && y - f.y > 16 && y - f.y > Math.abs(x - f.x)) { f.down = 1; act.wait = 0; act.at = -9e9; acts |= ENDLESS.ACT.slide; } return; }
    if (!endless() && (f.back ? y - f.y > 22 : y - f.y > 34)) { f.back = 1; way(S.B); return; } if (f.back) { f.back = 0; f.y = Math.min(f.y, y); } const v = touch.stick; way(v & S.L ? x > f.c + 9 ? S.RT : S.L : v & S.RT ? x < f.c - 9 ? S.L : S.RT : x < f.c ? S.L : S.RT); }
  function leave(e) { const f = fingers.get(e.pointerId); if (!f) return; fingers.delete(e.pointerId); if (f.side < 0 && ![...fingers.values()].some(q => q.side < 0)) way(0); }
  // Where this jump will come down if nothing changes: shown on the ground, and used to help the landing. Plays the next second ahead on a copy.
  let aim = null, nudge = 0, nudgeAt = 0;
  function fore(bits) { const q = Object.assign({}, s), taho = s.taho; const hold = S.G && S.G.rule.glide && bits & S.J ? 99 : up.n; for (let n = 1; n < 95; n++) { S.step(q, n <= hold ? bits | S.J : bits); if (q.dead) return { ok: 0, n, x: q.x, y: q.y, z: q.z }; if (q.gr || q.done || q.taho !== taho || (q.wall && q.wt && n > 2) || (q.ev && q.ev.includes('bounce'))) return { ok: 1, n, x: q.x, y: q.y, z: q.z }; } return { ok: 1, n: 95, x: q.x, y: q.y, z: q.z, far: 1 }; }
  function guide(v) { // v: what the thumbs say. Changes it only when this jump would end in the water and a small correction would not
    if (s.gr || s.dead || s.done || s.rl || (S.G && S.G.rule.swim && s.z > S.G.rule.a && s.z < S.G.rule.b)) { aim = null; nudge = 0; return v; } const own = S.G && S.G.rule.glide ? v & ~S.D : v & ~(S.J | S.D); if (s.t % 2 && aim && own === aim.own) return nudge ? (v & (S.J | S.D)) | nudge - 1 : v;
    const p = fore(own); aim = p; p.own = own; nudge = 0; if (p.ok || s.dsh || save.land === false) return v;
    const fwd = own & S.B ? S.B : S.F, side = own & (S.L | S.RT), l = [fwd], late = !s.ad || s.vy < -5; if (late && !(side & S.L)) l.push(fwd | S.RT); if (late && !(side & S.RT)) l.push(fwd | S.L); if (!s.ad && fwd === S.F) l.push(side, 0, side | S.B, S.B); // slow down only when the dash is already spent, so a dash over a wide gap is never spoiled
    for (const c of l) { if (c === own) continue; const q = fore(c); if (q.ok && !q.far) { nudge = c + 1; aim = { ...q, own }; return (v & (S.J | S.D)) | c; } } return v; }
  const steer = e => { const dx = e.clientX - stick.x, dy = e.clientY - stick.y, l = Math.max(1, Math.hypot(dx, dy) / (base.offsetWidth * .27)), rear = dy > 20 && dy > Math.abs(dx) * .5;
    knob.style.transform = `translate(${dx / l}px,${dy / l}px)`; touch.stick = (Math.abs(dx) > (rear ? Math.max(13, dy * .5) : 13) ? dx < 0 ? S.L : S.RT : 0) | (rear ? S.B : 0); };
  { const z = $('zone');
    z.addEventListener('pointerdown', e => { e.preventDefault(); try { z.setPointerCapture(e.pointerId); } catch {} if (mode === 'play' && !endless()) going = true;
      const x = e.clientX, y = e.clientY, t = e.timeStamp; if (arrows()) { thumb(e, x, y, t); return; }
      if (stick.id === null) { const r = base.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, near = Math.hypot(x - cx, y - cy) < r.width * .75; // elsewhere, steering starts from where the thumb lands
        Object.assign(stick, { id: e.pointerId, x: near ? cx : x, y: near ? cy : y }); base.classList.add('on'); if (!(tap && t - tap.t < 320)) steer(e); }
      const two = tap && t - tap.t < 320 && Math.hypot(x - tap.x, y - tap.y) < 70; tap = null; if (two) { press(dash, 4); acts |= ENDLESS.ACT.dash; flash(); }
      fingers.set(e.pointerId, { x, y, t, two, far: 0, top: null, trail: [{ x, y, t }], x0: x, y0: y, rx: x, ry: y, rt: t, ax: 0, ay: 0 }); });
    z.addEventListener('pointermove', e => { if (arrows()) { slip(e, e.clientX, e.clientY); return; } if (e.pointerId === stick.id) steer(e); const f = fingers.get(e.pointerId); if (!f) return;
      const x = e.clientX, y = e.clientY, t = e.timeStamp; f.far = Math.max(f.far, Math.hypot(x - f.x, y - f.y)); f.trail.push({ x, y, t }); while (t - f.trail[0].t > 180 && f.trail.length > 2) f.trail.shift();
      if (endless()) { if (Math.hypot(x - f.rx, y - f.ry) > 8) { if (t - f.rt > 200) { f.x0 = f.rx; f.y0 = f.ry; f.ax = f.ay = 0; } f.rx = x; f.ry = y; f.rt = t; } // where the thumb rests is the new middle
        const A = ENDLESS.ACT, go = (k, d, other, neg, pos) => { const m = Math.abs(d); if (m < 12) f[k] = 0; else if (m > other && m > (f[k] ? 92 : 24) && f[k] < 2) { f[k]++; acts |= d < 0 ? neg : pos; flash(); } }, dx = x - f.x0, dy = y - f.y0; go('ax', dx, Math.abs(dy), A.left, A.right); go('ay', dy, Math.abs(dx), A.jump, A.slide); return; } // one push is one move; coming straight back does nothing
      if (f.top !== null) { f.top = Math.min(f.top, y); if (y > f.top + 10) { f.top = null; up.n = 0; f.trail = [{ x, y, t }]; } return; } // sliding back down ends the jump early and readies the next one
      if (f.trail.some(p => (e.pointerId !== stick.id || p.y < stick.y + 14) && p.y - y > 24 && p.y - y > Math.abs(x - p.x) * .8 && t - p.t <= 180)) { f.top = y; press(up, 26); flash(); } });
    for (const n of ['pointerup', 'pointercancel']) z.addEventListener(n, e => { if (arrows()) { leave(e); return; } const f = fingers.get(e.pointerId); fingers.delete(e.pointerId); if (e.pointerId === stick.id) drop();
      if (f && n === 'pointerup' && !f.two && f.far < 20 && e.timeStamp - f.t < 220) tap = { x: f.x, y: f.y, t: e.timeStamp }; }); }
  function lift() { for (const k in keys) keys[k] = false; letGo(); }
  const away = () => { lift(); if (mode === 'play' && going && !s.done) show('pause'); };
  addEventListener('blur', away); addEventListener('pagehide', away); addEventListener('game-lost', away); document.addEventListener('visibilitychange', () => { if (document.hidden) { away(); AUDIO.band(false, 0); } else if (mode !== 'pause') AUDIO.band(true, mode === 'play' ? 0 : -1); });
  // ---- fitting any screen: sizes come from the window, then shrink until the whole sign is on the screen
  let fs = 17, fitOn = ''; const root = document.documentElement, clamp = (a, v, b) => Math.max(a, Math.min(b, v));
  function shapeUp() { const W = innerWidth, H = innerHeight, tall = W <= H, flat = !tall && H < 560, c = document.body.classList; c.toggle('tallp', tall); c.toggle('flat', flat); const st = root.style; st.setProperty('--vh', H + 'px'); st.setProperty('--ar', Math.round(clamp(62, Math.min(W * (tall ? .205 : .15), H * .25), 124)) + 'px');
    st.setProperty('--hf', clamp(13, Math.min(W, H) / (flat ? 24 : tall ? 25 : 42), 34) + 'px'); st.setProperty('--joy', Math.round(clamp(120, Math.min(W * (tall ? .38 : .3), H * .36), 210)) + 'px'); return clamp(13, tall ? Math.min(W / 22, H / 42) : flat ? Math.min(W / 42, H / 22) : Math.min(W / 46, H / 37), 46); }
  function fit(again) { const p = $(mode); if (!p || !p.classList.contains('panel') || p.hidden) return; const g = p.firstElementChild; if (again || fitOn !== mode) { fs = shapeUp(); fitOn = mode; } root.style.setProperty('--f', fs + 'px');
    const over = () => { const c = getComputedStyle(p); return g.offsetHeight > innerHeight - parseFloat(c.paddingTop) - parseFloat(c.paddingBottom) + .5 || g.scrollWidth > g.clientWidth + 1; }; while (fs > 9 && over()) { fs -= .5; root.style.setProperty('--f', fs + 'px'); }
    const q = g.getBoundingClientRect(), tall = innerWidth <= innerHeight; Object.assign(ART.stage, tall ? { ox: 0, oy: (innerHeight - q.top) / 2, room: q.top / innerHeight } : { ox: q.right / 2, oy: 0, room: 1, side: 1 - q.right / innerWidth }); }
  { const eye = new MutationObserver(() => fit()); for (const id of PANELS) eye.observe($(id), { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['hidden'] }); }
  let sized = 0; addEventListener('resize', () => { cancelAnimationFrame(sized); sized = requestAnimationFrame(() => { shapeUp(); if (mode === 'closet') closet(); if (mode === 'faces') faces(); if (mode === 'board') board(); fit(true); }); }); if (document.fonts) document.fonts.ready.then(() => fit(true)); shapeUp();
  { let wide = innerWidth > innerHeight; addEventListener('resize', () => { const w = innerWidth > innerHeight; if (w !== wide) { wide = w; if (document.body.classList.contains('touch')) away(); } }); } // turning the phone pauses the run
  for (const n of ['contextmenu', 'gesturestart', 'dblclick']) addEventListener(n, e => { if (!/^(INPUT|TEXTAREA)$/.test(e.target.tagName)) e.preventDefault(); });
  // game controllers: left stick or d-pad, A to jump, any of B/X/shoulders to dash, Start to pause
  let padWas = 0, padBits = 0;
  function gamepad() {
    let g; try { g = [...navigator.getGamepads()].find(p => p && p.connected); } catch { return; } if (!g) { padBits = 0; return; }
    const b = i => !!(g.buttons[i] && g.buttons[i].pressed), x = g.axes[0] || 0, y = g.axes[1] || 0; padBits = (y < -.35 || b(12) ? S.F : 0) | (y > .5 || b(13) ? S.B : 0) | (x < -.35 || b(14) ? S.L : 0) | (x > .35 || b(15) ? S.RT : 0) | (b(0) ? S.J : 0) | (b(1) || b(2) || b(4) || b(5) || b(7) ? S.D : 0);
    const now = (b(0) ? 1 : 0) | (b(9) ? 2 : 0) | (b(3) ? 4 : 0), hit = now & ~padWas; padWas = now; if (padBits) { isTouch(false); device = 'pad'; }
    if (mode === 'play') { if (hit & 2) show('pause'); else if (hit & 4) reset(); } else if (hit & 3) { if (mode === 'pause') show('play'); else if (mode === 'story') STORY.next(); else if (mode === back) play(); else goBack(); padBits = 0; }
  }
  const read = () => { let v = padBits; for (const k in keys) if (keys[k]) v |= MAP[k] || 0; for (const k in touch) v |= touch[k]; if (!onTouch()) { aim = null; return RESCUE.keys(s, v | held(up, S.J) | held(dash, S.D), ''); }
    if (act.soon) { act.soon--; if (s.gr) { act.soon = 0; press(up, 26); } } if (act.dash) { act.dash--; if (!s.dcd && !s.dsh && (s.gr || s.ad)) { act.dash = 0; press(dash, 4); } }
    v |= held(up, S.J) | held(dash, S.D); if (S.G && S.G.rule.glide && !s.gr && !up.gap && [...fingers.values()].some(f => f.side > 0 || f.top)) v |= S.J; if (going) { v |= v & S.B ? 0 : S.F; v = RESCUE.keys(s, v, 'self'); if (RESCUE.busy) { aim = null; return v; } } if (v & S.D) return v & S.J | S.D | S.F; /* a dash always goes straight ahead, whatever the thumb is doing */ return going ? guide(v) : v; };
  $('bPlay').onclick = $('bAgain').onclick = $('bRestart2').onclick = play; $('bRetry').onclick = () => { reset(); show('play'); }; $('bPause').onclick = () => show('pause'); $('bResume').onclick = () => { AUDIO.start(); show('play'); }; $('bMute').onclick = mute;
  for (const b of document.querySelectorAll('[data-go]')) b.onclick = () => { AUDIO.start(); b.dataset.go === 'back' ? goBack() : show(b.dataset.go); };
  for (const b of $('lands').children) b.onclick = () => { land = b.dataset.k; lp = 0; AUDIO.play('lane'); places(); };
  // ---- graphics level and full screen
  const GFX = ['auto', 'high', 'medium', 'low'], small = matchMedia('(pointer:coarse)').matches;
  const guess = () => typeof save.tier === 'number' ? save.tier : !small ? 3 : (navigator.deviceMemory || 8) <= 3 || (navigator.hardwareConcurrency || 8) <= 3 ? 1 : 2;
  function gfx() { if (!GFX.includes(save.gfx)) save.gfx = 'auto'; ART.quality(save.gfx === 'auto' ? guess() : { high: 3, medium: 2, low: 1 }[save.gfx], save.gfx === 'auto'); say('bGfx', 'Graphics: ' + save.gfx + (save.gfx === 'auto' ? ` (${['lowest', 'low', 'medium', 'high'][ART.tier()]})` : '')); }
  ART.onTier(t => { save.tier = t; store(); say('bGfx', `Graphics: auto (${['lowest', 'low', 'medium', 'high'][t]})`); });
  $('bGfx').onclick = () => { save.gfx = GFX[(GFX.indexOf(save.gfx) + 1) % 4]; save.tier = null; store(); gfx(); };
  { const el = document.documentElement, can = document.fullscreenEnabled || document.webkitFullscreenEnabled, full = () => document.fullscreenElement || document.webkitFullscreenElement, name = () => { $('bFull').hidden = !can; say('bFull', full() ? 'Leave full screen' : 'Full screen'); };
    $('bFull').onclick = () => { try { const p = full() ? (document.exitFullscreen || document.webkitExitFullscreen).call(document) : (el.requestFullscreen || el.webkitRequestFullscreen).call(el); if (p && p.catch) p.catch(() => {}); } catch {} }; for (const n of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(n, name); name(); }

  // ---- lessons: each shows where it is needed until the player has done it twice
  const HOW = { run: { keys: 'Hold W or Up to run', touch: 'Touch the joystick to run, and slide it to steer', pad: 'Push the stick forward to run' }, jump: { keys: 'Space to jump', touch: 'Slide up to jump', pad: 'A to jump' }, dash: { keys: 'Shift or X to dash', touch: 'Tap twice to dash', pad: 'B or X to dash' },
    airdash: { keys: 'Big gap: jump, then dash in the air', touch: 'Big gap: slide up, then tap twice in the air' }, taho: { keys: 'Grab taho in the air and your dash comes back' }, spring: { keys: 'Land on the blue trapal to bounce up' }, wall: { keys: 'Jump at the wall and hold toward it to run along it. Then jump again', touch: 'Jump at the wall and steer into it to run along it. Then slide up again' }, slide: { keys: 'Slide down and jump at the end to keep the speed' } };
  Object.assign(HOW, { cart: { keys: 'Fruit carts roll across. Jump over them or time your run' }, wet: { keys: 'Wet floor! You slide, so turn early' }, mud: { keys: 'Mud slows you down. Stay on the dry path' }, kalabaw: { keys: 'Carabao crossing. Jump over it' }, crab: { keys: 'Crabs run side to side. Jump over them' }, sand: { keys: 'Soft sand slows you down. Stay on the firm part' }, alon: { keys: 'A wave is coming! Jump over it, or wait for it to pull back' }, trike: { keys: 'Tricycles cross the lane. Time it or jump' }, lusis: { keys: 'Small sparks mean a big burst is coming. Wait, then go' }, gate: { keys: 'Find 3 hidden parols to open this gate. For now, go over the top' } });
  const ARROWS = { run: 'You run by yourself. Hold an arrow to steer', jump: 'Tap the button to jump', dash: 'Tap the button twice to dash', airdash: 'Big gap: jump, then tap again in the air to dash', wall: 'Jump at the wall and hold the arrow toward it to run along it. Then tap to jump', slide: 'Slide down and tap at the end to keep the speed', 'e-jump': 'Tap the button to jump', 'e-slide': 'Swipe down on the button to slide', 'e-lane': 'Tap an arrow to change lanes', lane: 'Tap an arrow to change lanes', over: 'Tap the button to jump over', under: 'Swipe down on the button to slide under', smash: 'Tap the button twice to dash through' };
  const byTouch = (k, old) => arrows() && ARROWS[k] || old;
  let later = ''; const toast = (t, d = 2.6, head = '') => { const h = $('hint'); h.textContent = t; if (head) { const b = document.createElement('b'); b.textContent = head; h.prepend(b); } h.classList.add('on'); toastUntil = T + d; };
  const ETIPS = [['e-jump', 34, 'Jump over it', 'Slide up to jump', 'Space or Up to jump'], ['e-slide', 0, 'Slide under it', 'Slide down to go under', 'Down or S to slide under'], ['e-lane', 0, 'Change lanes', 'Slide left or right to change lanes', 'Left or Right to change lanes']];
  const learned = k => { if ((save.learn[k] || 0) < 9) { save.learn[k] = (save.learn[k] || 0) + 1; if (save.learn[k] < 3) store(); } };
  const swipes = () => { if (save.swipe !== 4) { save.swipe = 4; save.learn = {}; store(); } }; // the touch moves changed, so teach them again once
  // a place's own three tips are kept with the place, so each new place explains itself
  const own = k => k.startsWith('tip') ? seed + k : k, tipOf = k => k.startsWith('tip') ? { keys: S.level.tips[+k.slice(3)] } : HOW[k];
  function lesson() { if (T < toastUntil && mode === 'play') return; if (later && mode === 'play') { toast(later, 4); later = ''; return; }
    if (dr && endless()) { $('hint').classList.remove('on'); return; }
    if (endless()) { const o = mode === 'play' && !s.dead && s.W.obs.find(q => q.z > s.z && q.z - s.z < 30 && /low|bar|jeep/.test(q.k)), k = o && { low: 0, bar: 1, jeep: 2 }[o.k], q = o && ETIPS[k], el = $('hint'); if (q && s.z < 130 && (save.learn[q[0]] || 0) < 2) { el.textContent = document.body.classList.contains('touch') ? byTouch(q[0], q[3]) : device === 'pad' ? q[2] : q[4]; el.classList.add('on'); } else el.classList.remove('on'); return; }
     const h = S.level.hints.find(q => !(q[2] === 'gate' && s.open) && s.z >= q[0] && s.z < q[1] && (save.learn[own(q[2])] || 0) < 2), el = $('hint'); if (h && mode === 'play' && !s.dead && !s.done) { const w = tipOf(h[2]); el.textContent = document.body.classList.contains('touch') ? byTouch(h[2], w.touch || w.keys) : w[device] || w.keys; el.classList.add('on'); } else el.classList.remove('on'); }

  // ---- one tick
  const floor = () => { if (s.ride >= 0) return 'jeep'; for (const o of S.solids) if (s.z >= o.z0 && s.z <= o.z1 && s.x > o.x0 && s.x < o.x1 && Math.abs(S.topAt(o, s.z) - s.y) < .1) return /plank|ramp|crate|stall/.test(o.k) ? 'plank' : /road/.test(o.k) ? 'road' : /jeep|slide|shed/.test(o.k) ? 'jeep' : 'house'; return 'road'; };
  const quiet = () => T > toastUntil && s.z > 130;
  // the practice run: one thing at a time, tried again until it works, and no dogs until the end
  const DRILL = [['lane', 'Slide left or right to change lanes', 'Left or Right to change lanes', 'Left or right to change lanes'], ['over', 'Slide up to jump over', 'Space or Up to jump over', 'A to jump over'], ['under', 'Slide down to go under', 'Down or S to slide under', 'Down to slide under'], ['smash', 'Tap twice to dash and smash through', 'Shift or X to dash and smash through', 'B or X to dash and smash through'], ['dodge', 'Jeepney! Change lanes', 'Jeepney! Change lanes', 'Jeepney! Change lanes']];
  function coach() {
    const d = dr, W = s.W, q = DRILL[d.i], el = $('hint'); let ok = false; for (const v of s.ev || []) { const e = v.e || v; if (e === 'oops') d.bad = 1; if (e === 'dash') d.shot = 1; if (q && e === q[0] && (e !== 'smash' || s.dsh)) ok = true; }
    if (!q) { if (--d.wait === 150) { s.chase = 1; s.near = 0; AUDIO.play('bark'); toast(SLANG.say('drilldogs'), 2.6); } if (d.wait <= 0) finishDrill(); return; }
    if (d.wait > 0) { d.wait--; return; }
    if (!d.on) { d.on = 1; d.bad = d.shot = 0; d.t = s.t; const put = (k, l, z) => ENDLESS.add(W, k, l, s.z + z); d.obs = q[0] === 'over' || q[0] === 'smash' ? [-1, 0, 1].map(l => put('low', l, 26)) : q[0] === 'under' ? [-1, 0, 1].map(l => put('bar', l, 26)) : q[0] === 'dodge' ? [put('jeep', s.lane, 34)] : []; }
    el.textContent = document.body.classList.contains('touch') ? byTouch(q[0], q[1]) : device === 'pad' ? q[3] : q[2]; el.classList.add('on'); toastUntil = T + .2;
    if (q[0] === 'dodge') ok = d.obs[0].past && !d.bad; if (q[0] === 'smash' && d.shot && !d.bad && onTouch() && arrows()) ok = ok || d.obs[0].past; /* a double tap jumps first, so the dash may go over */ const missed = !ok && d.obs.length && d.obs[0].z + d.obs[0].d < s.z - 1; if (!ok && !missed) return;
    el.classList.remove('on'); d.on = 0; d.wait = 70; if (ok) { d.i++; d.got++; d.miss = 0; AUDIO.play('check'); toast(SLANG.say('drillok'), .9); } else { toast(SLANG.say('drillno'), 1); d.miss = (d.miss || 0) + 1; if (d.miss > 1) { d.miss = 0; d.i++; } } /* two tries at each move, so the practice stays short */ if (d.i === DRILL.length) d.wait = 210;
  }
  function finishDrill() {
    const first = !save.drill; save.drill = true; if (first) save.bank += 30; store(); say('verdict', voice(SLANG.say('ready'), 1)); $('verdict').dataset.medal = ''; say('rtime', dr.got + ' of 5'); say('bAgain', 'Play'); say('rline', (dr.got > 4 ? 'You know every move. ' : 'You can practice again in More. ') + 'Next time the dogs are real, so how far can you go?'); $('tease').hidden = true; $('got').hidden = !first; if (first) say('got', '+30 pandesal for finishing the practice run'); $('rboard').textContent = ''; AUDIO.play('unlock'); show('result');
  }
  // endless mode: a press is a change of lane, a jump, a slide or a dash
  // what the places with a rule of their own send: how long the phone buzzes (1 is not at all), and which sound it is
  const MARK = { kite: 15, stroke: 1, splash: 60, gust: 25, drum: 1, zap: 60, crack: 40, aim: 1, breath: 20, pick: 15, boost: 25, grab: 15, bonk: 25, wall: 12, bounce: 1, color: 1 }, SND = { kite: 'grab', stroke: 'stroke', splash: 'splash', gust: 'gust', drum: 'ball', zap: 'bonk', crack: 'smash', aim: 'beep', breath: 'breath', pick: 'pick', boost: 'boost', grab: 'grab', bonk: 'bonk', wall: 'wall', bounce: 'bounce' };
  function tickEndless() {
    let v = padBits; for (const k in keys) if (keys[k]) v |= MAP[k] || 0; if (act.wait && !--act.wait) acts |= ENDLESS.ACT.jump; const hit = held0 < 0 ? 0 : v & ~held0; held0 = v; const A = ENDLESS.ACT; let a = acts; acts = 0; if (hit & S.L) a |= A.left; if (hit & S.RT) a |= A.right; if (hit & (S.J | S.F)) a |= A.jump; if (hit & S.B) a |= A.slide; if (hit & S.D) a |= A.dash; going = true;
    if (a) keysRec.push([s.t, a]); prev = { x: s.x, y: s.y, z: s.z }; ENDLESS.step(s, a);
    if (s.gr && !s.dead && !s.sl) { stride += s.vz / 60; if (stride > 2.6) { stride = 0; AUDIO.step(s.y > 2 ? 'jeep' : 'road'); } }
    for (const q of s.ev || []) { const e = q.e || q, o = q.o;
      if (e === 'lane') { AUDIO.play('lane'); learned('e-lane'); if (quiet() && s.W.obs.some(o => { const d = ENDLESS.at(o, s) - s.z; return o.lane === s.from && /jeep|coming/.test(o.k) && d > 0 && d < 7; })) { toast(voice(SLANG.say('close')), 1.2); bump('close'); } } else if (e === 'slide') { AUDIO.play('grab'); learned('e-slide'); } else if (e === 'oops') { AUDIO.play('chair'); buzz(50); if (!still) shake = .25; } else if (MARK[e]) { if (SND[e]) AUDIO.play(SND[e]); if (MARK[e] > 1) { buzz(MARK[e]); } if (e === 'splash') ART.burst('dash', s); if (e === 'boost' || e === 'bounce') ART.burst(e === 'boost' ? 'dash' : 'bounce', s); if (e === 'crack' || e === 'zap') { if (!still) shake = .2; } if (e === 'pick') ART.burst('coin', s); if (e === 'breath') ART.burst('wall', s); } else if (e === 'event') { AUDIO.play(o.k); toast(SLANG.say(o.k), 2.4); bump('event'); } else if (e === 'under' || e === 'over' || e === 'roof') bump(e); else if (e === 'coin') { AUDIO.play('coin'); ART.burst('coin', s); } else if (e === 'trip') { AUDIO.play('chair'); AUDIO.play('bark'); if (!still) shake = .35; toast(voice(SLANG.say('trip'), 1), 1.8); buzz(70); } else if (e === 'smash') { AUDIO.play('crash'); ART.burst('smash', s, { z: s.z + 1 }); buzz(35); if (s.dsh || s.taho) bump('smash'); } else if (e === 'saved') { AUDIO.play('bounce'); ART.burst('saved', s); toast(voice(SLANG.say('saved')), 1.8); buzz([40, 40, 40]); }
      else if (e === 'gift') { AUDIO.play('taho'); ART.burst('taho', s); toast(SLANG.say(o.k)); bump('gift'); buzz(20); } else { AUDIO.play(e); ART.burst(e, s); if (e === 'jump') learned('e-jump'); if (e === 'dash') buzz(25); if (e === 'die') { AUDIO.play('bark'); buzz([120, 50, 160]); if (!still) shake = .5; endAt = T + 1.5; } } }
    if (!s.dead && !dr) { const k = Math.floor(s.z / 500), far = save.endless.far; if (far > 150 && s.z > far && !near.past) { near.past = 1; toast(voice(SLANG.say('past')), 2); AUDIO.play('unlock'); } else if (k > (near.far || 0)) { near.far = k; if (T > toastUntil) toast(SLANG.say('far', k * 500), 2); } }
    if (dr) { coach(); if (mode !== 'play') return; }
    if (s.t === 20 && !dr) AUDIO.play('bark'); if (s.t % 15 === 0) { for (const o of s.W.obs) if (o.v && !o.horn && o.t0 !== undefined && ENDLESS.at(o, s) - s.z < 60) { o.horn = 1; AUDIO.play('horn'); } AUDIO.band(true, s.now === 'brownout' ? 0 : s.now === 'parada' ? 3 : Math.min(3, Math.floor(s.z / 350))); AUDIO.bed(s.now === 'ulan' ? 2.4 : 0, Math.max(0, Math.min(1, (s.vz - 12) / 16))); }
    const k = ENDLESS.leg(s.z); if (k !== legNow) { legNow = k; const p = CHASE.route()[k % CHASE.route().length]; ART.look(p.id); AUDIO.place(tune(p.id)); near.hi = 0; } if (!dr && !near.hi && s.z > (k ? k * ENDLESS.STAGE - 12 : 1)) { near.hi = 1; arrive(CHASE.route()[k % CHASE.route().length]); }
  }
  // standing in front of something too high: say what to do about it (rescue.js also runs the phone player back there)
  function stuck() { const k = RESCUE.tip; if (!k) { near.stuck = ''; return; } if (k === near.stuck && T < toastUntil) return; if (k !== near.stuck && RESCUE.busy) buzz(25); near.stuck = k; const w = HOW[k], on = onTouch();
    toast(k === 'smash' ? on ? arrows() ? 'Tap the button twice to break through' : 'Tap twice to break through' : device === 'pad' ? 'B or X to break through' : 'Shift or X to break through' : w ? on ? byTouch(k, w.touch) : w[device] || w.keys : k, 2.4); }
  function tick() {
    if (endless()) return tickEndless();
    const inp = read(); if (!going) { if (!inp) return; going = true; }
    prev = { x: s.x, y: s.y, z: s.z }; if (keysRec.length <= CODE.MAX) keysRec.push(inp); const air = !s.gr; S.step(s, inp); stuck();
    if (s.t % 3 === 0) rec.push(Q(s.x), Q(s.y), Q(s.z)); if (s.t === 60) learned('run'); if (s.gr && s.m < -.3 && !near.slide) { near.slide = 1; learned('slide'); }
    for (const q of S.level.hints) if (/^(cart|wet|mud|kalabaw|lusis|gate|crab|sand|alon|trike|across|burst|tip\d)$/.test(q[2]) && s.z >= q[1] && !near[q[2]]) { near[q[2]] = 1; learned(own(q[2])); }
    (S.level.parols || []).forEach((p, i) => { if (s.dead || found()[i] || Math.hypot(s.x - p[0], s.y + .9 - p[1], s.z - p[2]) > 1.35) return; const l = save.parols[key] = [0, 1, 2].map(k => k === i || !!found()[k]), n = l.filter(Boolean).length, far = TOURS.L[seed]; if (n === 3 && far) save.bank += 100; store(); AUDIO.play('unlock'); ART.burst('parol', s); toast(SLANG.say(n === 3 ? far ? 'allfound' : 'parols' : 'parol', n)); });
    if (s.gr && !s.dead) { stride += Math.hypot(s.vx, s.vz) / 60; if (stride > 2.3) { stride = 0; AUDIO.step(floor()); } }
    // the rival talks when one of you goes past the other, at most once each way in a run
    const g = ghosts.find(q => q.id !== 'best'); if (g && g.tr && s.t % 15 === 0 && s.t > 240 && !s.dead && !s.done) { const z = g.tr[Math.min(Math.floor(s.t / 3) * 3 + 2, g.tr.length - 1)] / 50, d = s.z - z, lead = d > 1.5 ? 1 : d < -1.5 ? -1 : 0; if (lead) { if (near.lead && lead !== near.lead && !near['say' + lead] && !$('hint').classList.contains('on')) { near['say' + lead] = 1; toast(SLANG.tease(g, lead > 0 ? 'passed' : 'pass'), 2); } near.lead = lead; } }
    for (const e of s.ev || []) {
      AUDIO.play(e === 'die' && s.y < -.5 ? 'splash' : e); ART.burst(e, s); if (e === 'jump' || e === 'taho') learned(e); if (e === 'dash') learned(air ? 'airdash' : 'dash'); if (e === 'bounce') learned('spring'); if (e === 'wall') learned('wall');
      if (e === 'dash' || e === 'bounce') buzz(25); if (e === 'die') { buzz(90); if (!still) shake = .5; toast(voice(SLANG.say('fall'), 1), 1); }
      if (e === 'spawn') { prev = { x: s.x, y: s.y, z: s.z }; near.low = 0; } if (e === 'pick' || e === 'smash' || e === 'breath') buzz(20); if (e === 'bonk') { buzz(30); if (!still) shake = .15; } if (e === 'chase') { AUDIO.play('growl'); buzz([40, 40, 40]); }
      if (e === 'check') { AUDIO.band(true, s.cp); const g = target(), i = s.cp - 1; if (g && g.splits[i]) { const d = s.t - g.splits[i], el = $('delta'); el.textContent = sign(d); el.className = 'on' + (d > 0 ? ' bad' : ''); deltaUntil = T + 1.8; } }
      if (e === 'finish') { if (s.t % 3) rec.push(Q(s.x), Q(s.y), Q(s.z)); endAt = T + (still ? 1.6 : 3.4); doneAt = T; $('pad').hidden = true; document.body.classList.add('party'); { const q = SLANG.say(s.t < HOT ? 'lolahot' : s.t < COLD ? 'lolawarm' : 'lolacold'); toast(q, 3.4); voice(q.replace(/^.*?: /, ''), 1, CAST.of(save.wear.cast).id === 'lola' ? 'ambo' : 'lola', 'fin'); }; buzz([40, 60, 40, 60, 160]); }
    }
    if (s.t % 15 === 0) { S.hazards.forEach((h, i) => { if (h.k === 'dog' && !near['d' + i] && h.z0 - s.z < 11 && h.z0 > s.z && Math.abs(h.y0 - s.y) < 4) { near['d' + i] = 1; AUDIO.play('bark'); } }); S.movers.forEach((m, i) => { if (!near['m' + i] && m.z - s.z < 16 && m.z > s.z) { near['m' + i] = 1; if (i % 2 === 0) AUDIO.play('horn'); } }); if (S.G && S.G.rule.swim) AUDIO.bed(1.5, 0); else AUDIO.bed(S.under(s.x, 50, s.z, s.t) === 0 ? 0 : Math.max(.25, 1 - s.y / 9), Math.max(0, Math.min(1, (s.vz - 10) / 14))); }
  }
  // a picture of the last moment, for the score card: asked for in one frame, taken right after it is drawn
  const shot = () => { if (!pic) pic = 1; return pic === 2; };
  const hurry = () => { if (mode === 'play' && s.done && T - doneAt > .8) endAt = Math.min(endAt, T); }; addEventListener('pointerdown', hurry); addEventListener('keydown', hurry); // a tap skips the party at Lola's
  let cardPic = null, saver = null;
  function card() {
    const c = lastCard; cardPic = EXTRAS.card({ ...c, shot: snap, name: save.name }); $('cardpic').alt = `Score card: ${c.big}, ${c.title}`; $('cardpic').src = cardPic.toDataURL('image/jpeg', .9); $('cmsg').value = `${c.say} sa Mainit Pa! 3D. ${c.line}\nKaya mo ba 'to, boy? ${LINK}`; say('bText', 'Copy the message'); $('bSave').hidden = !saver;
    say('cnote', saver ? 'Save the picture, then send it with the message.' : 'Hold the picture to save it, or take a screenshot. Then send it with the message.');
  }
  $('bSave').onclick = () => cardPic.toBlob(b => saver.save({ filename: 'mainit-pa-score.jpg', data: b }).then(() => say('cnote', 'Saved. Now send it to your friends.'), () => say('cnote', 'It was not saved. You can hold the picture to save it, or take a screenshot.')), 'image/jpeg', .9);
  $('bText').onclick = () => { const m = $('cmsg'), done = () => say('bText', 'Copied. Now send it'), hand = () => { m.focus(); m.select(); say('bText', 'Press copy on the selected text'); }; try { navigator.clipboard.writeText(m.value).then(done, hand); } catch { hand(); } };
  if (navigator.vibrate && matchMedia('(pointer:coarse)').matches) { const t = () => say('bBuzz', save.buzz ? 'Turn vibration off' : 'Turn vibration on'); $('bBuzz').hidden = false; t(); $('bBuzz').onclick = () => { save.buzz = !save.buzz; store(); t(); buzz(60); }; }
  // what this place asks you to watch: air under water, warmth in the cold, things to collect, and how close the thing behind you is
  // in Endless: air, warmth, how near the mudflow is, mangoes, and the colour you wear
  function gaugeRoad() {
    const M = s.M || {}, el = $('gauge'), bar = M.meter || M.flow, need = !bar && s.W.obs.find(o => o.need && o.z > s.z && o.z - s.z < 90), name = M.swim ? 'Swim' : 'Jump', b = $('act').querySelector('span'); if (b.textContent !== name) b.textContent = name;
    el.hidden = !(bar || need || M.hue); $('danger').style.opacity = M.flow && !s.dead ? Math.max(0, .75 - s.lah) : 0;
    if (bar) { const a = Math.max(0, Math.min(1, M.meter ? s.met : s.lah)); el.className = a < .3 ? 'low' : ''; say('gname', M.flow ? 'Head start' : M.swim ? 'Air' : 'Warmth'); $('gbar').hidden = false; $('gbar').firstChild.style.transform = `scaleX(${a})`; if (a < .3 && mode === 'play' && !s.dead && T - warned > .6) { warned = T; AUDIO.play(M.flow ? 'rumble' : 'beep'); } }
    else if (need) { el.className = s.mg >= need.need ? 'full' : ''; $('gbar').hidden = true; say('gname', `${Math.min(s.mg, need.need)} of ${need.need} mangoes`); }
    else if (M.hue) { el.className = ''; $('gbar').hidden = true; say('gname', s.hue ? 'You are red' : 'You are blue'); }
  }
  let warned = 0; function gauge() {
    if (endless()) { gaugeRoad(); return; }
    const w = !endless() && S.G ? S.G.rule : null, el = $('gauge'), air = w && w.breath, need = w && S.G.picks.length ? S.G.doors.find(o => o.m === 'key' && o.z > s.z) : null; el.hidden = !(air || need);
    if (air) { const a = Math.max(0, s.br / w.breath); el.className = a < .3 ? 'low' : ''; say('gname', w.cold ? 'Warmth' : 'Air'); $('gbar').hidden = false; $('gbar').firstChild.style.transform = `scaleX(${a})`; if (a < .3 && mode === 'play' && !s.dead && T - warned > .6) { warned = T; AUDIO.play('beep'); } } else if (need) { el.className = s.kc >= need.p ? 'full' : ''; $('gbar').hidden = true; say('gname', `${Math.min(s.kc, need.p)} of ${need.p} ${S.level.picks || 'mangoes'}`); }
    const d = w && mode === 'play' && !s.dead ? GEAR.danger() : 0; $('danger').style.opacity = d; if (d > .55 && T - warned > .9 - d * .5) { warned = T; AUDIO.play('rumble'); } }
  function frame(now) {
    const dt = Math.min(.1, (now - last) / 1000 || 0); last = now; if (mode !== 'pause') T += dt; gamepad();
    if (mode === 'play') { if (!s.done) { acc += dt; while (acc >= 1 / 60 && !s.done) { acc -= 1 / 60; tick(); } } else { acc = 0; prev = { x: s.x, y: s.y, z: s.z }; if (T > endAt && shot()) finish(); } if (endless() && s.dead && T > endAt && shot()) finishEndless(); lesson(); }
    if (mode === 'story') { STORY.frame(dt, T); requestAnimationFrame(frame); return; }
    if (mode === 'menu' && ART.stage.k === 'start' && ART.stage.t > 7) ART.show('tour'); else if (mode === 'menu' && ART.stage.k === 'tour' && ART.stage.t > 50) ART.show('start');
    const scene = mode === 'play' || (back === 'pause' && mode !== 'menu') ? 'play' : back === 'result' ? 'result' : 'menu', frozen = back === 'pause' && mode !== 'play';
    const al = frozen ? 1 : going && !s.done ? acc * 60 : 1; shake = shake > .02 ? shake * .86 : 0;
    ART.draw({ s, prev, al, dt: frozen ? 0 : dt, T, mode: scene, going, shake, still, found: found(), spot: onTouch() && mode === 'play' ? aim : null, chase: endless(), heat: endless() ? 1 : Math.max(0, 1 - s.t / COLD) });
    if (pic === 1) { try { snap = document.createElement('canvas'); snap.width = Math.min(900, cv.width); snap.height = Math.round(snap.width * cv.height / cv.width); snap.getContext('2d').drawImage(cv, 0, 0, snap.width, snap.height); } catch { snap = null; } pic = 2; }
    if (!$('hud').hidden) { const e = endless(); say('time', dr && e ? 'Practice' : e ? Math.floor(s.run) + ' m' : fmt(s.t)); $('heat').firstChild.style.transform = `scaleX(${e ? 1 - s.dcd / s.cool : Math.max(0, 1 - s.t / COLD)})`; if (e) { say('haul', dr ? `Step ${Math.min(5, dr.i + 1)} of 5` : s.got + ' pandesal'); say('power', s.taho ? 'Taho ' + Math.ceil(s.taho / 60) : s.magnet ? 'Bilao ' + Math.ceil(s.magnet / 60) : s.payong ? 'Payong' : ''); } if (T > deltaUntil) $('delta').classList.remove('on'); gauge(); }
    requestAnimationFrame(frame);
  }
  AUDIO.mute(save.mute); say('bMute', save.mute ? 'Turn sound on' : 'Turn sound off'); ART.onHit(k => AUDIO.play(k));
  if (window.THREE && ART.init(cv)) {
    if (NET) document.body.classList.add('net'); ctl(); if (SITE) $('bAdd').hidden = true; gfx(); if (!all.find(q => q[0] === 'shirt' && q[1] === save.wear.shirt && q[4]())) save.wear.shirt = 0; if (!all.find(q => q[0] === 'tray' && q[1] === save.wear.tray && q[4]())) save.wear.tray = 0; if (!CAST.list[save.wear.cast || 0] || !owns(save.wear.cast || 0)) save.wear.cast = 0; SLANG.as(save.wear.cast || 0); ART.dress(save.wear); kids(); course(0); show('menu'); fromLink(); if (save.kid === undefined) show('kid'); else if (!save.story && !rival) show('tale'); addEventListener('hashchange', fromLink); $('bPlay').disabled = false; say('bPlay', 'Play'); requestAnimationFrame(frame);
    const cl = window.claude; if (typeof HOME !== 'undefined') saver = { save: async ({ filename, data }) => { const f = new File([data], filename, { type: data.type }); if (navigator.canShare && navigator.canShare({ files: [f] }) && matchMedia('(pointer:coarse)').matches) { try { await navigator.share({ files: [f], text: $('cmsg').value }); } catch (e) { if (e.name !== 'AbortError') throw e; } return; } const a = document.createElement('a'); a.href = URL.createObjectURL(data); a.download = filename; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); } }; if (cl && cl.use) cl.use('downloads').then(d => { saver = d; }, () => {}); if (cl && cl.use) cl.use('db').then(d => { db = d; if (db) { listen(); } if (mode === 'board') note(); }, () => {});
  } else { for (const id of PANELS) $(id).hidden = id !== 'menu'; $('bPlay').disabled = true; say('bPlay', '3D could not start'); say('blurb', 'This browser could not start 3D graphics. Try another browser, or turn on hardware acceleration in its settings.'); }
}
