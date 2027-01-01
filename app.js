// Installing to the home screen, the offline copy, and the phone's back button.
{
  const $ = i => document.getElementById(i), inApp = () => ['fullscreen', 'standalone', 'minimal-ui'].some(m => matchMedia(`(display-mode:${m})`).matches) || navigator.standalone === true;
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) navigator.serviceWorker.register('sw.js').catch(() => {});
  let ask = null; const b = $('bInstall'), how = $('howInstall'); how.hidden = inApp();
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; b.hidden = false; how.hidden = true; });
  addEventListener('appinstalled', () => { ask = null; b.hidden = how.hidden = true; });
  b.onclick = async () => { if (!ask) return; const a = ask; ask = null; a.prompt(); await a.userChoice; b.hidden = true; how.hidden = inApp(); };
  if (inApp() && matchMedia('(pointer:coarse)').matches) { // a swipe from the edge means "back" on many phones: pause instead of closing the game
    const hold = () => history.pushState({ game: 1 }, ''); hold();
    addEventListener('popstate', () => { if (!$('menu').hidden) { history.back(); return; } hold(); if (!$('story').hidden) { $('sSkip').click(); return; } const p = [...document.querySelectorAll('.panel')].find(q => !q.hidden); if (!p) $('bPause').click(); else { const q = p.id === 'result' || p.id === 'pause' ? p.querySelector('[data-go=menu]') : p.querySelector('.head [data-go=back]'); if (q) q.click(); } });
  }
}
