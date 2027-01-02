# Packs the website version of the game into the Android app: python3 android/build.py, then gradle (see README.md).
import json,os,re,shutil
here=os.path.dirname(os.path.abspath(__file__)); site=os.path.dirname(here); out=f'{here}/app/src/main/assets/www'
app=json.load(open(f'{here}/app.json'))
shutil.rmtree(out,ignore_errors=True); os.makedirs(out)
SKIP={'sw.js','app.js','manifest.webmanifest','privacy.html','index.html','config.js'}
for f in os.listdir(site):
    p=f'{site}/{f}'
    if os.path.isfile(p) and f.endswith('.js') and f not in SKIP: shutil.copy(p,out)
for d in ['img','say','fonts','vendor']: shutil.copytree(f'{site}/{d}',f'{out}/{d}')
def edit(f,pairs,src=None):
    t=open(src or f'{out}/{f}').read()
    for a,b in pairs:
        assert t.count(a)==1,(f,a,t.count(a)); t=t.replace(a,b)
    open(f'{out}/{f}','w').write(t)
# links in challenges and score cards point at the website, not at the address inside the app
c=open(f'{site}/config.js').read(); c,n=re.subn(r'const HOME = .*',lambda m:f"const HOME = {json.dumps(app['site'])};",c); assert n==1
open(f'{out}/config.js','w').write(c+f'const APP = {json.dumps({k:app[k] for k in ("privacy","contact")})};\n')
edit('cloud.js',[('return { top, send, uid: () => who && who.uid };','''async function wipe(boards) { // takes this player's lines off every board, then the anonymous account itself
    if (!who) return; const w = await me(); for (let i = 0; i < boards.length; i += 100) await call(`${BASE}:commit`, { writes: boards.slice(i, i + 100).map(b => ({ delete: `${ROOT}/boards/${b}/runs/${w.uid}` })) }, w.token);
    await call(`${AUTH}/v1/accounts:delete?key=${cfg.apiKey}`, { idToken: w.token }); who = null; localStorage.removeItem(KEEP); seen.clear();
  }
  return { top, send, wipe, uid: () => who && who.uid };''')])
edit('game.js',[("const far = new Map(), runFar","window.CLEAN = clean; const far = new Map(), runFar"),
  ("say('cnote', 'Saved. Now send it to your friends.')","say('cnote', 'Pick an app to send it with.')"),
  ("saver ? 'Save the picture, then send it with the message.'","saver ? 'Send the picture with its message, or save it from there.'")])
edit('index.html',[('<link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="icons/icon-192.png"><link rel="apple-touch-icon" href="icons/icon-192.png">',
  '''<meta http-equiv="Content-Security-Policy" content="default-src 'self' data: blob:; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; connect-src 'self' data: blob: https://identitytoolkit.googleapis.com https://securetoken.googleapis.com https://firestore.googleapis.com">
<style>.panel.app{z-index:60;background:rgba(58,20,32,.55);justify-content:center}.panel.app .col{display:flex;flex-direction:column;gap:.5em}.panel.app p{margin:.5em 0}.panel.app .set,.panel.app .go{width:100%;flex:none}#blist li[role=button]{cursor:pointer}</style>'''),
  ('<script src="config.js"></script>','<script src="before.js"></script><script src="config.js"></script>'),
  ('<script src="app.js"></script>','<script src="after.js"></script>'),
  ('id="howInstall">To install the game, open your browser menu and choose "Add to Home screen" or "Install app".</p>','id="howInstall" hidden></p>'),
  ('id="bSave" hidden>Save the picture<','id="bSave" hidden>Send the picture<')],f'{site}/index.html')
for f in ['before.js','after.js']: shutil.copy(f'{here}/web/{f}',out)
if not app['contact']: print('WARNING: no contact email in app.json, so "Report" cannot send yet')
print('packed',sum(len(l) for _,_,l in os.walk(out)),'files')
