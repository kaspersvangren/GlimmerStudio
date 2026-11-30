# bygger spillet: kortet som skal, med rummene pakket ind som funktioner, så deres navne ikke støder sammen med kortets
import os
D=os.path.dirname(os.path.abspath(__file__))
F=os.path.join(D,'pap-testscene.html') if os.path.exists(os.path.join(D,'pap-testscene.html')) else '/root/.claude/projects/-home-claude/7e6e1ec2-3e3e-53cb-a86a-d449a4e04a32/tool-results/artifact-b36b03af-1795066527-2aa5.html'
L=open(F).read().split('\n')
helpers='\n'.join(L[76:236]).replace('antialias:false','antialias:true').replace('const rnd=rng(20261118);','let rnd=rng(20261118);')
r=lambda n:open(os.path.join(D,n)).read()
kort='\n'.join(r(n) for n in['k2detail.js','k3craft.js','k2scene.js','k3town.js','stoevle.js','k3town2.js','k3land.js'])+'\n'+r('witch.js').split('const W={};')[0]+'\n'+'\n'.join(r(n) for n in['figur.js','k3folk.js','k2live.js','spil0.js','spillog.js','lyd.js','k2main.js','k3stage.js'])
rum=lambda navn,fil:"ROOMS.%s=function(ctx){const msg=ctx.msg,msgN=ctx.msgN;\n%s\nctx.room={scenes:[scene,live],ST}};\n"%(navn,r(fil))
import glob
nye='\n'.join(r(os.path.basename(f)) for f in sorted(glob.glob(os.path.join(D,'rum-*.js'))))
js=helpers+'\n'+kort+'\n'+r('k3rum.js')+'\nconst ROOMS={};\n'+rum('garderobe','garderobe2.js')+rum('koncert','koncert.js')+nye+'\n'+r('spil.js')+'\n'+r('forside.js')
s=r('spil-shell.html').replace('</style>',r('forside.css')+'</style>',1).replace('__JS__',js)
# To udgaver af samme side. Claude-siden pakker selv indholdet ind i et dokument, så den får kun indholdet (spillet-claude.html).
# Alle andre steder (statistik-linket) skal siden selv være et helt dokument, ellers tror en telefon, at det er en 980 punkter bred computerside, og alt bliver småt.
HOVED='<!doctype html><html lang="da"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><style>:root{color-scheme:light}body{margin:0;font:14px system-ui,sans-serif}img{max-width:100%}[hidden]{display:none!important}</style></head><body>'
open(os.path.join(D,'spillet-claude.html'),'w').write(s)
# autotesten (kun testudgaven): #autotest gemmer spillerens bøger væk, før spillet læser dem, og starter frisk. Uden #autotest lægges gemte bøger tilbage, hvis der ligger nogen
AUTOSTART=('<script>(()=>{const B="mm-autotest-backup",P="magiske-mig-pap",m=location.hash.match(/^#(?:autotest|(stress))(\\d*)$/);try{'
  'if(m){if(!localStorage.getItem(B)){const o={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k.startsWith(P))o[k]=localStorage.getItem(k)}localStorage.setItem(B,JSON.stringify(o))}'
  'for(const k of Object.keys(localStorage))if(k.startsWith(P)&&k!==P+".kval")localStorage.removeItem(k);window.AUTOTEST={runder:m[2]===""?1:+m[2],stress:!!m[1]};window.SPRING_FORSIDE=1}'
  'else{const g=localStorage.getItem(B);if(g){for(const k of Object.keys(localStorage))if(k.startsWith(P)&&k!==P+".kval")localStorage.removeItem(k);const o=JSON.parse(g);for(const k in o)if(k!==P+".kval")localStorage.setItem(k,o[k]);localStorage.removeItem(B)}}}catch(e){}})()</script>')
AT='<script>'+r('autotest.js')+'</script>'
open(os.path.join(D,'spillet.html'),'w').write(HOVED+AUTOSTART+s+AT+'</body></html>')
open(os.path.join(D,'autotestside.html'),'w').write(HOVED+AUTOSTART+s+AT+'</body></html>')
open(os.path.join(D,'testspil.html'),'w').write(HOVED+'<script>window.SPRING_FORSIDE=1</script>'+s+'</body></html>')
import re
open(os.path.join(D,'udgave.txt'),'w').write(re.search(r"PAPVER='([^']+)'",r('spil0.js')).group(1))
print(len(s))
# ---- udgivelsen (app): samme spil, men uden note- og tiderknap, med lyd fra lyd/ ved siden af, og som app med offline-gemning ----
import json,hashlib
LYDM=os.environ.get('LYDMAPPE','/home/claude/glimmerstudio/lyd')
VER=re.search(r"PAPVER='([^']+)'",r('spil0.js')).group(1)
A=os.path.join(D,'app');os.makedirs(A,exist_ok=True)
lyde={}
if os.path.isdir(LYDM):
  for f in sorted(os.listdir(LYDM)):
    m=re.match(r'(.+)-(\d+)\.(mp3|wav)$',f)
    if f.endswith(('.mp3','.wav')) and (f in s or (m and ("'"+m.group(1)+"'") in s)):
      lyde[f]=hashlib.md5(open(os.path.join(LYDM,f),'rb').read()).hexdigest()[:8]
LIBS=sorted(set(re.findall(r'https://cdn\.jsdelivr\.net/npm/[^"\'\s)]+',s)))
APPHOVED=('<!doctype html><html lang="da"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">'
 '<title>Magiske Mig</title><link rel="manifest" href="manifest.webmanifest"><meta name="theme-color" content="#1C1634">'
 '<link rel="icon" href="icon-192.png"><link rel="apple-touch-icon" href="apple-touch-icon.png"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Magiske Mig">'
 '<style>:root{color-scheme:light}body{margin:0;font:14px system-ui,sans-serif;background:#1C1634}img{max-width:100%}[hidden]{display:none!important}</style>'
 '<script>window.UDGIVET=1;window.__lydmappe="lyd/";'
 'if("serviceWorker"in navigator&&(location.protocol==="https:"||location.hostname==="localhost"))addEventListener("load",()=>{navigator.serviceWorker.register("sw.js").then(()=>navigator.serviceWorker.ready).then(r=>{const c=navigator.connection;if(r.active&&!(c&&(c.saveData||c.type==="cellular")))setTimeout(()=>r.active.postMessage("hent-lyd"),20000)}).catch(()=>{})});'
 '</script></head><body>')
open(os.path.join(A,'index.html'),'w').write(APPHOVED+s+'</body></html>')
open(os.path.join(A,'udgave.txt'),'w').write(VER)
open(os.path.join(A,'manifest.webmanifest'),'w').write(json.dumps({"name":"Magiske Mig","short_name":"Magiske Mig","description":"En magisk by af pap med skole, arkade, dyrepark og koncertsal","lang":"da","start_url":"./","scope":"./","display":"fullscreen","display_override":["fullscreen","standalone"],"orientation":"landscape","background_color":"#1C1634","theme_color":"#1C1634",
 "icons":[{"src":"icon-192.png","sizes":"192x192","type":"image/png","purpose":"any"},{"src":"icon-512.png","sizes":"512x512","type":"image/png","purpose":"any"},{"src":"icon-maskable.png","sizes":"512x512","type":"image/png","purpose":"maskable"}]},ensure_ascii=False,indent=1))
open(os.path.join(A,'sw.js'),'w').write(open(os.path.join(D,'sw-skabelon.js')).read().replace('__VER__',VER).replace('__LIBS__',json.dumps(LIBS)).replace('__LYD__',json.dumps(lyde,separators=(',',':'))))
print('app:',VER,len(lyde),'lyde')
