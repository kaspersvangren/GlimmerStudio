/* Magiske Mig — appens offline-gemning. Bygges af bygspil.py; ret ikke i den byggede sw.js.
   Spillet selv hentes altid nyt, når der er net (og gemmes); uden net startes det gemte.
   Lydene gemmes, når de bruges, og resten hentes stille, når spillet har kørt lidt (ikke på mobildata).
   Hver lyd har et fingeraftryk, så en lyd, der er lavet om, hentes igen, mens de andre bliver liggende. */
const VER='__VER__',APP='mm-app-'+VER,LYDC='mm-lyd',CDN='mm-cdn',BEHOLD=[APP,LYDC,CDN];
const KERNE=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./apple-touch-icon.png','./icon-maskable.png'];
const LIBS=__LIBS__;
const LYD=__LYD__;
const lydNoegle=u=>{const n=decodeURIComponent(u.pathname.split('/').pop());return LYD[n]?new URL('lyd/'+n+'?h='+LYD[n],self.registration.scope).href:null};
self.addEventListener('install',e=>{e.waitUntil(Promise.all([
  caches.open(APP).then(c=>c.addAll(KERNE.map(f=>new Request(f,{cache:'reload'})))),
  caches.open(CDN).then(c=>Promise.all(LIBS.map(u=>c.match(u).then(h=>h||fetch(u,{mode:'cors'}).then(r=>{if(r.ok)return c.put(u,r)})).catch(()=>{}))))
 ]));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{
  for(const k of await caches.keys())if(!BEHOLD.includes(k))await caches.delete(k);
  const c=await caches.open(LYDC),gyldig=new Set(Object.keys(LYD).map(n=>new URL('lyd/'+n+'?h='+LYD[n],self.registration.scope).href));
  for(const q of await c.keys())if(!gyldig.has(q.url))await c.delete(q);
  await self.clients.claim()})())});
let henter=null;
const hentLyd=async()=>{const c=await caches.open(LYDC);for(const n of Object.keys(LYD)){const k=new URL('lyd/'+n+'?h='+LYD[n],self.registration.scope).href;if(await c.match(k))continue;try{const r=await fetch(new URL('lyd/'+n,self.registration.scope).href);if(r.ok)await c.put(k,r)}catch(_){return}}};
self.addEventListener('message',e=>{if(e.data==='hent-lyd'){if(!henter)henter=hentLyd().finally(()=>{henter=null});e.waitUntil(henter)}});
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET')return;const u=new URL(q.url);
  if(u.origin===location.origin){
    if(u.pathname.endsWith('/udgave.txt'))return;
    if(u.pathname.endsWith('/manifest.webmanifest')){e.respondWith(fetch(q,{cache:'no-store'}).catch(()=>caches.match('./manifest.webmanifest')));return}
    const k=u.pathname.includes('/lyd/')?lydNoegle(u):null;
    if(k){e.respondWith(caches.open(LYDC).then(c=>c.match(k).then(h=>h||fetch(q).then(r=>{if(r.ok)c.put(k,r.clone());return r}))));return}
    if(q.mode==='navigate'){
      /* nyeste udgave fra nettet; svarer nettet ikke inden 3 sekunder, startes den gemte med det samme */
      const net=fetch(q,{cache:'no-store'}).then(r=>{if(r.ok){const c=r.clone();caches.open(APP).then(x=>x.put('./index.html',c))}return r});
      const langsom=new Promise(ok=>setTimeout(ok,3000)).then(()=>caches.match('./index.html',{cacheName:APP})).then(h=>h||net);
      e.respondWith(Promise.race([net,langsom]).catch(()=>caches.match('./index.html',{cacheName:APP})));return}
    e.respondWith(caches.match(q).then(h=>h||fetch(q)));return}
  /* biblioteker og skrifter fra nettet: det gemte først, ellers hentes og gemmes det */
  if(/cdn\.jsdelivr\.net|fonts\.googleapis\.com|fonts\.gstatic\.com/.test(u.hostname)){
    e.respondWith(caches.open(CDN).then(c=>c.match(q).then(h=>h||fetch(q).then(r=>{if(r.ok||r.type==='opaque')c.put(q,r.clone());return r}))))}
});
