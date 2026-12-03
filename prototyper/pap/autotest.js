/* Autotesten (Kasper 30. nov.): figuren går selv hele spillet igennem og måler, hvor tungt det er på den enhed, den kører på.
   Startes med #autotest (én runde), #autotest3 (tre runder) eller #autotest0 (bliver ved, til man trykker Stop).
   Kun i testudgaven. Spillerens bøger gemmes væk, før den starter, og lægges tilbage, når den er færdig (se også starten af siden).
   Alt sendes til spillets log som kind 'autotest'; resten af loggen (maaling, hak, fejl) får samme session. */
(()=>{
  const A=window.AUTOTEST;if(!A)return;
  const sleep=ms=>new Promise(r=>setTimeout(r,ms));
  let stop=false;
  const until=async(f,ms=60000,trin=150)=>{const t0=performance.now();for(;;){if(stop)throw new Error('stoppet');let ok=false;try{ok=f()}catch(_){}if(ok)return true;if(performance.now()-t0>ms)throw new Error('timeout');await sleep(trin)}};
  const $=s=>document.querySelector(s);
  const S=()=>window.__spil,T=()=>S().room&&S().room.ctx&&S().room.ctx.test;
  const LOGr=(d)=>{try{window.__log&&window.__log.row('autotest',d)}catch(_){}};
  /* to små faste prøver: ren regning, og at male på et lærred. Bliver begge langsomme hen ad vejen, er tabletten blevet varm og skruer ned; bliver kun lærredet langsomt, er det hukommelsen */
  const proeve=()=>{try{let t0=performance.now(),x=0;for(let i=0;i<1500000;i++)x+=Math.sqrt(i%977);const js=performance.now()-t0;t0=performance.now();const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');for(let i=0;i<300;i++){g.fillStyle='hsl('+(i*7%360)+',60%,50%)';g.beginPath();g.arc((i*37)%256,(i*91)%256,20,0,6.3);g.fill()}g.getImageData(0,0,1,1);const lr=performance.now()-t0;c.width=c.height=0;return{js:+js.toFixed(1),lr:+lr.toFixed(1)}}catch(_){return null}};
  const lydtal=()=>{try{const s=window.__lyd.status();return{udpakket:s.udpakket,sprunget:s.sprunget,hentet:s.hentet.length}}catch(_){return null}};

  /* ---- målinger: billedtider for hvert trin ---- */
  let fr=[],last=0;const raf=t=>{if(stop&&!A.koerer)return;requestAnimationFrame(raf);if(document.hidden){last=0;return}if(last)fr.push(t-last);last=t};requestAnimationFrame(raf);
  const opsummer=()=>{const f=fr;fr=[];const n=f.length;if(n<3)return{billeder:n};const s=f.slice().sort((a,b)=>a-b),sum=f.reduce((a,b)=>a+b,0),q=p=>+s[Math.min(n-1,Math.floor(p*n))].toFixed(1);
    return{sek:+(sum/1000).toFixed(1),fps:+(n*1000/sum).toFixed(1),p50:q(.5),p95:q(.95),p99:q(.99),max:q(1),hak50:f.filter(x=>x>50).length,hak100:f.filter(x=>x>100).length}};
  const gl=()=>{try{const r=window.__renderer,m=r.info.memory;return{geo:m.geometries,tex:m.textures,prog:r.info.programs.length,skarphed:+r.getPixelRatio().toFixed(2)}}catch(_){return null}};
  const heap=()=>performance.memory?+(performance.memory.usedJSHeapSize/1048576).toFixed(1):null;

  /* ---- boksen i hjørnet ---- */
  const box=document.createElement('div');box.id='autotest';box.style.cssText='position:fixed;z-index:99;left:calc(12px + env(safe-area-inset-left,0px));bottom:calc(70px + env(safe-area-inset-bottom,0px));background:rgba(20,10,16,.86);color:#f2e6cc;font:600 14px system-ui,sans-serif;padding:10px 12px;border-radius:12px;max-width:260px;box-shadow:0 4px 14px rgba(0,0,0,.5);pointer-events:auto';
  const tx=document.createElement('div');tx.textContent='Autotest klar';const kn=document.createElement('button');kn.type='button';kn.textContent='Start autotest';kn.style.cssText='margin-top:8px;font:700 15px system-ui,sans-serif;padding:8px 14px;border:0;border-radius:10px;background:#ffd86b;color:#2a1d12;width:100%';
  box.append(tx,kn);document.body.appendChild(box);
  const vis=t=>{tx.textContent=t};

  /* ---- tryk som en finger: på et punkt i rummets 3D-verden ---- */
  const tryk=(cx,cy)=>{const el=document.elementFromPoint(cx,cy)||document.querySelector('#stage canvas');const o={bubbles:true,cancelable:true,clientX:cx,clientY:cy,pointerId:1,isPrimary:true,pointerType:'touch',button:0,buttons:1};
    el.dispatchEvent(new PointerEvent('pointerdown',o));el.dispatchEvent(new MouseEvent('mousedown',o));el.dispatchEvent(new PointerEvent('pointerup',Object.assign({},o,{buttons:0})));el.dispatchEvent(new MouseEvent('mouseup',o));el.dispatchEvent(new MouseEvent('click',o))};
  const skaerm=(x,y,z)=>{const c=S().room.ctx.room.cam,v=new window.__kort.THREE.Vector3(x,y,z).project(c),r=document.querySelector('#stage canvas').getBoundingClientRect();return[r.left+(v.x+1)/2*r.width,r.top+(1-v.y)/2*r.height]};
  const klik=(x,y,z)=>{const p=skaerm(x,y,z);tryk(p[0],p[1])};
  const stryg=async(x,y,z)=>{const[a,b]=skaerm(x,y,z),el=document.elementFromPoint(a,b)||document.querySelector('#stage canvas');const o=(cx,cy,bt)=>({bubbles:true,cancelable:true,clientX:cx,clientY:cy,pointerId:2,isPrimary:true,pointerType:'touch',buttons:bt});
    el.dispatchEvent(new PointerEvent('pointerdown',o(a-50,b,1)));for(let k=0;k<14;k++){el.dispatchEvent(new PointerEvent('pointermove',o(a+(k%2?50:-50),b+(k%3)*12,1)));await sleep(45)}el.dispatchEvent(new PointerEvent('pointerup',o(a,b,0)))};
  const knap=s=>{const e=$(s);if(e&&!e.hidden){e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));e.click();return true}return false};
  const videre=()=>knap('#videre');

  /* ---- rum ---- */
  const inde=id=>{const s=S();return s.room&&s.room.id===id&&$('#door').classList.contains('gone')&&!$('#hjem').hidden};
  const ude=()=>!S().room&&$('#door').classList.contains('gone');
  let trin=null,trinT0=0,trinNr=0,runde=0,faerdige=0;const fejlTrin=[];
  const begyndTrin=navn=>{trin=navn;trinT0=performance.now();trinNr++;fr=[];vis(`Runde ${runde}${A.runder?'/'+A.runder:''} · ${navn}`)};
  const slutTrin=(ekstra={})=>{LOGr(Object.assign({trin,runde,nr:trinNr,varede:+((performance.now()-trinT0)/1000).toFixed(1)},opsummer(),{gl:gl(),heapMB:heap(),proeve:proeve(),lyd:lydtal()},(window.__billedTid&&window.__billedTid.n)||(window.__billedLager&&window.__billedLager.fraEnhed)?{billeder:Object.assign({},window.__billedTid,window.__billedLager)}:{},ekstra));try{window.__billedTid=null}catch(_){}try{window.__log.nu()}catch(_){}};
  /* gå ind et sted og mål, hvor lang tid det tager at åbne */
  const ind=async(id,fn,ms=90000)=>{const t0=performance.now();fn();await until(()=>inde(id),ms);return Math.round(performance.now()-t0)};
  const hjem=async()=>{knap('#hjem');await sleep(400)};
  const tilByen=async()=>{for(let k=0;k<10&&!ude();k++){videre();if(S().room)knap('#hjem');await sleep(900)}await until(ude,30000)};
  /* gå hen til et hus på kortet (figuren går selv); er hun ikke fremme efter et minut, går hun bare ind */
  const gaaTil=async(hus,id)=>{const t0=performance.now();const ok=window.__kort&&window.__kort.gaaTil(hus);try{await until(()=>inde(id),ok?75000:1000)}catch(_){await ind(id,()=>S().enter(hus))}return Math.round(performance.now()-t0)};

  const TRIN=[
    ['Kortet → Værelset',async()=>{const g=await gaaTil('kollegie','vaerelse');await sleep(1500);klik(-29,8,-5);await sleep(1500);for(let k=1;k<=4;k++){const b=document.querySelectorAll('#opts section.on .grid button')[k];if(b){b.click();await sleep(700)}}
      klik(21,6,8);await sleep(1200);const fn=$('#tabs button.hvem');if(fn)fn.click();await sleep(1500);return{gaa_ms:g}}],
    ['Garderoben',async()=>{const ms=await ind('garderobe',()=>klik(34,14,-3));for(const b of[...document.querySelectorAll('#tabs button')]){b.click();await sleep(900);const o=[...document.querySelectorAll('#opts button:not(.laas)')];for(const x of o.slice(0,3)){x.click();await sleep(500)}}slutTrin({ind_ms:ms,papir:window.__papirTal?window.__papirTal():null});
      /* To minutter derinde, som et barn bruger den: faner, valg, farver og kæledyret. Vokser grafikhukommelsen, eller falder farten, mens man bliver derinde?
         (Kasper 1. dec.: i 1.0 blev Garderoben langsommere og langsommere og endte på 1 billede i sekundet; den gamle test var derinde under et minut og så det ikke) */
      begyndTrin('Garderoben i to minutter');const g0=gl(),t0=performance.now();let fro=7,i30=-1,i90=-1;const tilf=n=>{fro=(fro*1103515245+12345)&0x7fffffff;return fro%n},fart=f=>{const s=f.reduce((a,b)=>a+b,0);return f.length>2?+(f.length*1000/s).toFixed(1):null};
      while(performance.now()-t0<120000&&!stop){const a=tilf(1000),b=tilf(1000),c=tilf(1000),hv=[...document.querySelectorAll('#tabs button.hvem')],fa=[...document.querySelectorAll('#tabs .kat button')].filter(x=>!x.hidden),sec=$('#opts section.on');
        if(a%6===0&&hv.length)hv[b%hv.length].click();else if(a%3===0&&fa.length)fa[b%fa.length].click();else if(sec){const fl=[...sec.querySelectorAll('.flise:not(.laas)')],sw=[...sec.querySelectorAll('.sw button')];if(a%3===1&&sw.length)sw[c%sw.length].click();else if(fl.length)fl[c%fl.length].click()}
        await sleep(1700);const e=performance.now()-t0;if(i30<0&&e>30000)i30=fr.length;if(i90<0&&e>90000)i90=fr.length}
      const g1=gl(),laenge={tex_foer:g0&&g0.tex,tex_efter:g1&&g1.tex,tex_stigning:g0&&g1?g1.tex-g0.tex:null,geo_stigning:g0&&g1?g1.geo-g0.geo:null,fps_start:i30>0?fart(fr.slice(0,i30)):null,fps_slut:i90>0?fart(fr.slice(i90)):null,papir:window.__papirTal?window.__papirTal():null};
      await hjem();await until(()=>inde('vaerelse'));await hjem();await until(ude);return laenge}],
    ['Skolen og Eliksirtimen',async()=>{const g=await gaaTil('skole','gang');await sleep(1500);const ms=await ind('eliksir',()=>klik(-33,10,-8));await sleep(4500);
      for(let k=0;k<12;k++){const t=T();if(!t)break;const s=t.step();if(!s||t.pot().i>=t.pot().steps.length)break;if(s.kind==='ing'){const j=['blad','draabe','stjerne','svamp','fjer','krystal'].indexOf(s.id);for(let q=s.got;q<s.n;q++){klik([-38.5,-28.5][j%2],[6.6,17.6,28.6][j>>1]+4.4,-4.4);await sleep(450)}await sleep(1300)}else{t.stir();t.heat();await sleep(900)}}
      try{await until(()=>$('#toast').classList.contains('vent'),30000)}catch(_){}await sleep(2500);videre();await sleep(1500);
      for(const k of['hjerter','bobler','blomster','regnbue','kilde','svaev']){try{T().fx(k)}catch(_){}await sleep(900)}
      await hjem();await until(()=>inde('gang'));await hjem();await until(ude);return{gaa_ms:g,ind_ms:ms}}],
    ['Kosteflyvning',async()=>{await ind('gang',()=>S().enter('skole'));const ms=await ind('kost',()=>S().enter('kost'));await sleep(2500);try{T().begynd();await sleep(400);T().auto(true)}catch(_){}
      try{await until(()=>{const s=T().tilstand();return s&&s.res},150000,500)}catch(_){}await sleep(3000);videre();await sleep(1200);await tilByen();return{ind_ms:ms}}],
    ['Faldskærm',async()=>{await ind('gang',()=>S().enter('skole'));const ms=await ind('fald',()=>S().enter('fald'));await sleep(2500);try{T().begynd();await sleep(400);T().auto(true)}catch(_){}
      try{await until(()=>{const s=T().tilstand();return s&&s.res},150000,500)}catch(_){}await sleep(3000);videre();await sleep(1200);await tilByen();return{ind_ms:ms}}],
    ['Boblebutikken',async()=>{const g=await gaaTil('bobler','bobler');S().stj=Math.max(S().stj||0,25);try{S().giv(0)}catch(_){}await sleep(1500);klik(16,20,3.6);try{await until(()=>T().st()==='vent',40000)}catch(_){}
      for(let k=0;k<3;k++){klik(2,26,12);await sleep(1000)}await sleep(3500);videre();await sleep(1200);await hjem();await until(ude);return{gaa_ms:g}}],
    ['Arkaden og Bank en gnom',async()=>{const g=await gaaTil('arkade','arkade');await sleep(1500);const ms=await ind('gnom',()=>klik(-34,14,-2));await sleep(1200);klik(0,40,-9);
      const t0=performance.now();while(performance.now()-t0<25000){try{T().hitAll()}catch(_){}await sleep(700)}try{await until(()=>T().state().over,40000)}catch(_){}await sleep(2000);videre();await hjem();await until(()=>inde('arkade'));return{gaa_ms:g,ind_ms:ms}}],
    ['Trylletegning',async()=>{const ms=await ind('tryl',()=>S().enter('tryl'));await sleep(1500);try{T().begynd()}catch(_){}
      /* tegn på den første ballon, der er fremme, i et minut. Så tegnes på resten, til spillet er slut */
      const t0=performance.now();while(performance.now()-t0<60000){try{const s=T().tilstand();if(s.fase==='vent')break;if(s.foes&&s.foes.length&&s.foes[0].bal&&s.foes[0].bal.length)T().tegn(s.foes[0].bal[0]);else if(s.fase==='kort')T().frem()}catch(_){}await sleep(1300)}
      try{T().bid();T().bid();T().bid()}catch(_){}try{await until(()=>T().tilstand().fase==='vent',30000)}catch(_){}await sleep(2000);videre();await sleep(800);await hjem();await until(()=>inde('arkade'));return{ind_ms:ms}}],
    ['BoblePop',async()=>{const ms=await ind('boblepop',()=>S().enter('boblepop'));await sleep(1500);
      const t0=performance.now();while(performance.now()-t0<45000){try{const G=T().G();if(G.fase==='vent'||G.fase==='tabt')break;if(G.cur)T().skyd(T().bedst()[0])}catch(_){}await sleep(1400)}
      try{for(let k=0;k<16;k++){const G=T().G();if(G.fase==='tabt'||G.fase==='vent')break;T().nyRaekke();await sleep(300)}await until(()=>T().G().fase==='vent',30000)}catch(_){}await sleep(2000);videre();await sleep(800);await hjem();await until(()=>inde('arkade'));return{ind_ms:ms}}],
    ['Gribemaskinen',async()=>{const ms=await ind('gribe',()=>S().enter('gribe'));try{S().giv(3)}catch(_){}await sleep(1500);
      for(let n=0;n<2;n++){try{const t=T();t.hold('h',true);t.saetGreb(.02);const x=t.sigtPaa();await until(()=>t.S().tx>=x-55,15000,40);t.hold('h',false);await sleep(1200);t.grib();await until(()=>t.S().vist,30000)}catch(_){}await sleep(2500);videre();try{T().nulstil()}catch(_){}await sleep(1500)}
      await hjem();await until(()=>inde('arkade'));return{ind_ms:ms}}],
    ['Præmiebutikken',async()=>{const ms=await ind('praemie',()=>S().enter('praemie'));await sleep(2000);try{T().side('mal')}catch(_){}await sleep(2500);await hjem();await until(()=>inde('arkade'));await hjem();await until(ude);return{ind_ms:ms}}],
    ['Dyreparken',async()=>{const g=await gaaTil('dyr','dyrepark');await sleep(2000);klik(0,7,1.6);await sleep(5000);videre();await sleep(1500);return{gaa_ms:g}}],
    ['Dyrekøkkenet',async()=>{const ms=await ind('dyrekoekken',()=>klik(-27,15,-4));await sleep(1500);klik(0,30,-9);try{await until(()=>T().state().on,20000)}catch(_){}
      const t0=performance.now();while(performance.now()-t0<60000){try{const t=T(),s=t.state();if(!s.on)break;const k=s.slots.findIndex(q=>q&&q.st==='venter');if(k>=0&&!s.skaal.ing.length){for(const id of s.slots[k].ordre.ing){t.iSkaal(id);await sleep(500)}if(s.slots[k].ordre.finish){t.tilbered(s.slots[k].ordre.finish);await sleep(2500)}t.server(k)}}catch(_){}await sleep(900)}
      try{T().tid(.3)}catch(_){}await sleep(3000);videre();await sleep(800);await hjem();await until(()=>inde('dyrepark'));return{ind_ms:ms}}],
    ['Ungestalden',async()=>{const ms=await ind('ungestald',()=>klik(27,15,-4));await sleep(1500);const R=['kael','vask','leg'];
      for(let k=0;k<8;k++){try{const t=T(),i=k%4,r=R[k%3];t.oenske(i,r);t.tool(r);if(r==='leg')t.tryk(i);else await stryg(-31.5+i*21,16,3);await until(()=>!t.busy(),20000)}catch(_){}await sleep(1200)}
      await sleep(2000);await hjem();await until(()=>inde('dyrepark'));await hjem();await until(ude);return{ind_ms:ms}}],
    ['Koncertsalen',async()=>{const g=await gaaTil('koncert','koncert');await until(()=>window.__koncert&&window.__koncert.ready,120000);await sleep(3000);
      /* hver sang: ønsk den, spol hen lige før det sted, hvor der sker mest, lyt et stykke, og spol til slutningen, så bandet bukker og skifter tilbage */
      const SANG={rock:46,disko:88.3,hawaii:102,klassisk:78,country:74.2,hiphop:103.2},L=window.__lyd;
      for(const k of Object.keys(SANG)){if(stop)break;begyndTrin('Koncert: '+k);const b=$(`#songs button[data-k=${k}]`);if(b)b.click();
        try{await until(()=>{const m=L.musikTid();return m&&m.id==='koncert.'+k},90000)}catch(_){}await sleep(6000);try{L.spol(SANG[k]-4)}catch(_){}await sleep(26000);
        try{const d=L.musikLaengde();if(d)L.spol(d-8)}catch(_){}try{await until(()=>window.__koncert.stil()==='hygge'&&!window.__koncert.optaget(),90000,500)}catch(_){}slutTrin({sang:k})}
      begyndTrin('Koncertsalen ud');await hjem();await until(ude);return{gaa_ms:g}}],
    /* ind og ud af de samme steder to gange: kommer grafikken i hukommelsen tilbage til det samme, eller hober den sig op? */
    ['Ind og ud',async()=>{const liste=[];const STED=[['vaerelse','kollegie',null],['eliksir','skole','eliksir'],['kost','skole','kost'],['fald','skole','fald'],['boblepop','arkade','boblepop'],['tryl','arkade','tryl'],['dyrekoekken','dyr','dyrekoekken'],['koncert','koncert',null]];
      for(let n=0;n<2;n++)for(const[id,hus,rum]of STED){if(stop)break;try{const m1=await ind(rum?(hus==='skole'?'gang':hus==='dyr'?'dyrepark':'arkade'):id,()=>S().enter(hus)),m2=rum?await ind(id,()=>S().enter(rum)):null;await sleep(5000);const tu=performance.now();await tilByen();const m3=Math.round(performance.now()-tu);await sleep(4000);const g=gl();liste.push(`${n+1}:${id}:${g?g.geo+'/'+g.tex:'-'}`);LOGr({trin:'Ind og ud: '+id,runde,besoeg:n+1,ind_ms:m1,rum_ms:m2,ud_ms:m3,gl:g,heapMB:heap(),proeve:proeve(),lyd:lydtal()});try{window.__log.nu()}catch(_){}}catch(e){liste.push(`${n+1}:${id}:fejl`);try{await tilByen()}catch(_){}}}
      return{byen_efter:liste}}],
    ['Kortet til sidst',async()=>{for(const p of[[-12.1,-10.6],[58.8,-2.4],[-30.5,-1.1],[10,19.6]]){try{window.__kort.goTo(p[0],p[1])}catch(_){}await sleep(5000)}return{}}]
  ];

  /* #stress: kun det hårde trin (ind og ud af otte steder to gange), så man har svaret på fem minutter i stedet for tyve */
  if(A.stress)for(let k=TRIN.length-1;k>=0;k--)if(TRIN[k][0]!=='Ind og ud'&&TRIN[k][0]!=='Kortet til sidst')TRIN.splice(k,1);
  /* hvor langt den er nået, gemmes, så et nedbrud kan logges og testen fortsætte fra næste trin */
  const SK='mm-autotest-status',gemStatus=(r,i)=>{try{localStorage.setItem(SK,JSON.stringify({runde:r,i,runder:A.runder,t:Date.now(),ver:window.__papver,stress:!!A.stress}))}catch(_){}};
  let fra=null;try{fra=JSON.parse(localStorage.getItem(SK)||'null')}catch(_){}
  /* kun en note fra samme udgave og fra den sidste time tæller som et nedbrud: 0.80 sprang hele turen over på grund af en gammel note fra 0.79 */
  if(fra&&fra.runder===A.runder&&!!fra.stress===!!A.stress&&fra.ver===window.__papver&&Date.now()-fra.t<3600e3){const navn=(TRIN[fra.i]||[])[0]||'?';vis(`Autotesten gik ned under "${navn}" (runde ${fra.runde}). Tryk for at fortsætte fra næste trin.`);kn.textContent='Fortsæt autotest';A.fra=fra}else{try{localStorage.removeItem(SK)}catch(_){}}
  const enhed=()=>{let gpu=null;try{const g=window.__renderer.getContext(),e=g.getExtension('WEBGL_debug_renderer_info');gpu=g.getParameter(e?e.UNMASKED_RENDERER_WEBGL:g.RENDERER)}catch(_){}
    return{ua:navigator.userAgent,gpu,skaerm:`${innerWidth}x${innerHeight}`,dpr:devicePixelRatio,kerner:navigator.hardwareConcurrency||null,hukommelseGB:navigator.deviceMemory||null,fuldskaerm:!!document.fullscreenElement}};

  /* bøgerne lægges tilbage: siden åbnes uden #autotest, og starten af siden gør resten, før spillet læser noget */
  const afslut=async(grund)=>{A.koerer=false;try{localStorage.removeItem(SK)}catch(_){}LOGr({trin:'slut',grund,runder:faerdige,fejlTrin,gl:gl(),heapMB:heap(),lyd:(()=>{try{return window.__lyd.status()}catch(_){return null}})()});try{window.__log.nu()}catch(_){}vis('Færdig ('+grund+'). Dine bøger lægges tilbage …');await sleep(2500);location.replace(location.pathname+location.search)};

  kn.onclick=async()=>{if(A.koerer){stop=true;kn.disabled=true;kn.textContent='Stopper …';return}
    A.koerer=true;kn.textContent='Stop';try{await document.documentElement.requestFullscreen()}catch(_){}let wl=null;const vaagen=async()=>{try{wl=await navigator.wakeLock.request('screen')}catch(_){}};vaagen();document.addEventListener('visibilitychange',()=>{if(!document.hidden&&A.koerer)vaagen()});
    try{window.__lyd&&window.__lyd.op&&window.__lyd.op()}catch(_){}
    await sleep(1500);LOGr(Object.assign({trin:A.fra?'genstart efter nedbrud':'start',stress:A.stress||undefined,proeve:proeve(),runder:A.runder,nedbrud:A.fra?{runde:A.fra.runde,trin:(TRIN[A.fra.i]||[])[0]}:undefined},enhed(),{gl:gl(),heapMB:heap()}));try{window.__log.nu()}catch(_){}
    const flushT=setInterval(()=>{try{window.__log.nu()}catch(_){}},10000);
    let grund='færdig';const r0=A.fra?A.fra.runde:1,i0=A.fra?A.fra.i+1:0;
    try{for(runde=r0;A.runder===0||runde<=A.runder;runde++){for(let ti=(runde===r0?i0:0);ti<TRIN.length;ti++){const[navn,fn]=TRIN[ti];if(stop)throw new Error('stoppet');gemStatus(runde,ti);begyndTrin(navn);let ekstra={};try{ekstra=await fn()||{}}catch(e){ekstra={fejl:String(e.message||e).slice(0,200)};fejlTrin.push(`${runde}: ${navn}: ${ekstra.fejl}`);if(stop)throw e;try{await tilByen()}catch(_){}}slutTrin(ekstra)}
      faerdige=runde;LOGr({trin:'runde slut',runde,gl:gl(),heapMB:heap()});try{window.__log.nu()}catch(_){}}}catch(e){grund=stop?'stoppet':'fejl: '+String(e.message||e).slice(0,120)}
    clearInterval(flushT);try{wl&&wl.release()}catch(_){}await afslut(grund)};
})();
