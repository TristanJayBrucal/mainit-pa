// Runs after the game inside the Android app: the back button, and what Google Play asks of a game where players see each other's names:
// rules to accept first, hiding and reporting a player, and deleting what was sent.
{
  const $ = i => document.getElementById(i), P = window.PHONE, get = k => { try { return JSON.parse(localStorage.getItem('mainitpa3d:' + k)); } catch { return null; } }, put = (k, v) => localStorage.setItem('mainitpa3d:' + k, JSON.stringify(v));
  // ---- a sign on top of the game's own
  let sign = null, closed = null;
  const shut = () => { if (!sign) return false; sign.remove(); sign = null; const f = closed; closed = null; if (f) f(); return true; };
  function open(title, lines, buttons, onShut) {
    shut(); closed = onShut || null; sign = document.createElement('main'); sign.className = 'panel app'; sign.setAttribute('role', 'dialog'); sign.setAttribute('aria-label', title);
    const box = document.createElement('div'), h = document.createElement('h2'), col = document.createElement('div'); box.className = 'sign'; col.className = 'col'; h.textContent = title; box.append(h);
    for (const t of lines) { const p = document.createElement('p'); p.textContent = t; box.append(p); }
    buttons.forEach(([text, fn, main], i) => { const b = document.createElement('button'); b.className = main ? 'go' : 'set'; b.textContent = text; b.onclick = () => fn(b); col.append(b); if (!i) setTimeout(() => b.focus({ preventScroll: true })); }); box.append(col); sign.append(box); document.body.append(sign);
    for (let f = parseFloat(getComputedStyle(box).fontSize); f > 9 && (sign.scrollHeight > sign.clientHeight + 1 || box.offsetHeight > sign.clientHeight - 8); f -= .5) box.style.fontSize = f + 'px';
  }
  // ---- rules first: no name leaves the phone before the player agrees
  const C = CLOUD, rules = then => open('Before you join the board', ['Everyone who plays can see your name and times.', 'Use a nickname, not your real name. No rude, hateful, sexual or threatening names, and no pretending to be someone else. Names that break this are removed.'], [['I agree', () => { put('agreed', 1); shut(); if (then) then(); }, true], ['Not now', shut], ['Privacy policy', () => { location.href = APP.privacy; }]]);
  const nameBox = $('pname'), join = () => nameBox.dispatchEvent(new Event('change'));
  nameBox.addEventListener('pointerdown', e => { if (!get('agreed')) { e.preventDefault(); rules(() => nameBox.focus()); } });
  nameBox.addEventListener('focus', () => { if (!get('agreed')) { nameBox.blur(); if (!sign) rules(() => nameBox.focus()); } });
  const asked = () => { if (!$('board').hidden && nameBox.value && !get('agreed') && !sign) rules(join); }; // a name that came with moved progress
  new MutationObserver(asked).observe($('board'), { attributes: true, attributeFilter: ['hidden'] });
  // ---- who is on the board
  const ids = new Map(), hidden = () => get('hidden') || [];
  if (C) {
    const top = C.top, send = C.send;
    C.top = async (b, n) => { const h = hidden(), rows = await top(b, n); for (const r of rows) { const k = CLEAN(r.name); if (r.id === C.uid()) continue; if (!ids.has(k)) ids.set(k, new Map()); ids.get(k).set(r.id, b); } return rows.filter(r => !h.some(q => q.id === r.id)); };
    C.send = async (b, ...a) => { if (!get('agreed')) throw new Error('rules first'); const l = get('boards') || []; if (!l.includes(b)) put('boards', [...l, b]); return send(b, ...a); };
  }
  const list = $('blist'), sweep = () => { for (const li of list.children) { const n = li.firstChild && li.firstChild.textContent, k = n && [...ids.keys()].find(q => n === q || n.endsWith(' ' + q)), on = !!k && !li.classList.contains('me'), h = hidden(); li.hidden = on && [...ids.get(k).keys()].every(i => h.some(q => q.id === i)); if (on && !li.hidden) { li.setAttribute('role', 'button'); li.tabIndex = 0; li.onclick = () => player(k); li.onkeydown = e => { if (e.key === 'Enter') player(k); }; } } };
  new MutationObserver(sweep).observe(list, { childList: true });
  function player(name) {
    const at = [...ids.get(name)], hide = () => { put('hidden', [...hidden(), ...at.filter(([id]) => !hidden().some(q => q.id === id)).map(([id]) => ({ id }))].slice(-300)); sweep(); };
    open(name, ['Is this name rude, or is this run unfair? You can hide this player on your phone, and report them so we can check.'], [
      ['Hide this player', () => { hide(); shut(); }, true],
      ['Report and hide', () => { hide(); if (P && APP.contact) P.email(APP.contact, 'Mainit Pa! report: ' + name, `I am reporting this player on the leaderboard.\n\nName: ${name}\n${at.map(([id, b]) => `Board ${b}, player ${id}`).join('\n')}\n\nWhat is wrong:\n`); shut(); }],
      ['Close', shut]]);
  }
  // ---- privacy, in Settings
  const b = document.createElement('button'); b.className = 'set'; b.id = 'bPrivacy'; b.textContent = 'Privacy and safety'; $('bTale').after(b);
  b.onclick = () => open('Privacy and safety', ['Your progress stays on this phone. Only the name you choose and your best runs go to the leaderboard.'], [
    ['Read the privacy policy', () => { location.href = APP.privacy; }],
    ...(hidden().length ? [[`Show hidden players again (${hidden().length})`, () => { put('hidden', []); location.reload(); }]] : []),
    ['Delete my name and times', wipe], ['Close', shut, true]]);
  const wipe = () => open('Delete your times?', ['This removes your name and times from every leaderboard. Your pandesal, outfits and medals stay on this phone.'], [
    ['Delete them', async b => { b.disabled = true; b.textContent = 'Deleting...'; try { if (C) await C.wipe(get('boards') || []); put('boards', []); const s = get('v2') || {}; s.name = ''; s.sent = {}; put('v2', s); localStorage.removeItem('mainitpa3d:agreed'); open('Deleted', ['Your name and times are off the leaderboards.'], [['OK', () => location.reload(), true]], () => location.reload()); } catch { b.disabled = false; b.textContent = 'No connection. Try again'; } }],
    ['Keep them', shut, true]]);
  // ---- the phone's back button, and the camera cutout
  window.APPSHELL = {
    back() {
      if (shut()) return true; if (!$('menu').hidden) return false; if (!$('story').hidden) { $('sSkip').click(); return true; }
      const p = [...document.querySelectorAll('.panel')].find(q => !q.hidden); if (!p) { $('bPause').click(); return true; }
      const q = p.id === 'result' || p.id === 'pause' ? p.querySelector('[data-go=menu]') : p.id === 'tale' ? $('bTaleNo') : p.querySelector('.head [data-go=back]'); if (!q) return false; q.click(); return true;
    },
    edges(l, t, r, b) { const s = document.documentElement.style; s.setProperty('--sl', l + 'px'); s.setProperty('--st', t + 'px'); s.setProperty('--sr', r + 'px'); s.setProperty('--sb', b + 'px'); dispatchEvent(new Event('resize')); }
  };
}
