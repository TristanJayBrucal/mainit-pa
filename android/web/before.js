// Runs before the game inside the Android app: stands in for the browser features a WebView leaves out.
{
  const P = window.PHONE, put = (k, value) => Object.defineProperty(navigator, k, { value, configurable: true });
  if (P) {
    put('clipboard', { writeText: async t => { P.copy(String(t)); } });
    put('canShare', d => !!(d && d.files && d.files.length === 1));
    put('share', async d => { const url = await new Promise((yes, no) => { const r = new FileReader(); r.onload = () => yes(r.result); r.onerror = no; r.readAsDataURL(d.files[0]); }); if (!P.share(d.text || '', url.slice(url.indexOf(',') + 1))) throw new Error('not shared'); });
  }
}
