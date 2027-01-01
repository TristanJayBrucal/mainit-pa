// The open leaderboard: talks to Firebase straight from the page, with no account for the player. Null when it is not set up.
// Each phone gets an anonymous id and can only write its own line. Every run is replayed before it is shown, so a made-up time never counts.
const CLOUD = (cfg => {
  if (!cfg || !cfg.apiKey || !cfg.projectId) return null;
  const E = cfg.emulator, AUTH = E ? `http://${E.auth}/identitytoolkit.googleapis.com` : 'https://identitytoolkit.googleapis.com', TOKEN = E ? `http://${E.auth}/securetoken.googleapis.com` : 'https://securetoken.googleapis.com', ROOT = `projects/${cfg.projectId}/databases/(default)/documents`, BASE = (E ? `http://${E.db}` : 'https://firestore.googleapis.com') + '/v1/' + ROOT, KEEP = 'mainitpa3d:id';
  const call = async (url, body, token) => { const c = new AbortController(), t = setTimeout(() => c.abort(), 9000); try { const r = await fetch(url, { method: 'POST', signal: c.signal, headers: { 'content-type': 'application/json', ...(token ? { authorization: 'Bearer ' + token } : {}) }, body: JSON.stringify(body) }), j = await r.json().catch(() => ({})); if (!r.ok) throw Object.assign(new Error(r.status + ''), { status: r.status, why: j }); return j; } finally { clearTimeout(t); } };
  let who = null, busy = null; try { who = JSON.parse(localStorage.getItem(KEEP)); } catch {}
  const keep = (uid, refresh, token, secs) => { who = { uid, refresh, token, until: Date.now() + (secs - 120) * 1000 }; try { localStorage.setItem(KEEP, JSON.stringify(who)); } catch {} return who; };
  async function enter() { // the id is made the first time a time is sent, not when the game opens
    if (who && who.until > Date.now()) return who;
    if (who && who.refresh) try { const r = await call(`${TOKEN}/v1/token?key=${cfg.apiKey}`, { grant_type: 'refresh_token', refresh_token: who.refresh }); return keep(r.user_id, r.refresh_token, r.id_token, +r.expires_in); } catch (e) { if (!e.status || e.status >= 500) throw e; }
    const r = await call(`${AUTH}/v1/accounts:signUp?key=${cfg.apiKey}`, { returnSecureToken: true }); return keep(r.localId, r.refreshToken, r.idToken, +r.expiresIn);
  }
  const me = () => busy || (busy = enter().finally(() => { busy = null; }));
  const seen = new Map(); // what each board held, for a minute, so opening it again costs nothing
  async function top(board, n = 25) {
    const c = seen.get(board); if (c && Date.now() - c.at < 60000) return c.rows;
    const l = await call(`${BASE}/boards/${board}:runQuery`, { structuredQuery: { from: [{ collectionId: 'runs' }], orderBy: [{ field: { fieldPath: 't' } }], limit: n } });
    const rows = l.filter(q => q.document).map(q => { const f = q.document.fields; return { id: q.document.name.split('/').pop(), name: f.name.stringValue || '', t: +f.t.integerValue, code: f.code.stringValue || '' }; }); seen.set(board, { at: Date.now(), rows }); return rows;
  }
  async function send(board, name, t, code) {
    const w = await me(); await call(`${BASE}:commit`, { writes: [{ update: { name: `${ROOT}/boards/${board}/runs/${w.uid}`, fields: { name: { stringValue: name }, t: { integerValue: String(t) }, code: { stringValue: code } } }, updateTransforms: [{ fieldPath: 'at', setToServerValue: 'REQUEST_TIME' }] }] }, w.token); seen.delete(board);
  }
  return { top, send, uid: () => who && who.uid };
})(typeof FIREBASE === 'undefined' ? null : FIREBASE);
