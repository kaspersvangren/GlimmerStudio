/* ============ spillet: fra kortet ind ad dørene og ud igen ============
   Kortet bliver liggende bagt, mens man er inde i et rum. Rummet bygges når man går ind, og ryddes helt væk når man går ud,
   så der kun er ét rum i hukommelsen ad gangen. Det tøj man vælger i Garderoben, har heksen på ude i byen. */
const RUM={vaerelse:{navn:'Værelset',html:'<div id="panel" hidden><div id="tabs" role="tablist" aria-label="Hvad vil du lave om?"></div><div id="opts"></div></div>'},garderobe:{navn:'Garderoben',html:'<div id="panel"><div id="tabs" role="tablist" aria-label="Hvad vil du skifte?"></div><div id="opts"></div></div>'},
  koncert:{navn:'Koncertsalen',html:'<div id="songs" role="group" aria-label="Ønsk en sang"><span>Ønsk en sang</span></div><button id="tidKn" type="button" hidden>Tider</button><div id="tidP" class="kraft" hidden></div>'},
  gang:{navn:'Skolen',mus:'kaelder'},eliksir:{navn:'Eliksirtimen',mus:'kaelder'},bobler:{navn:'Boblebutikken'},arkade:{navn:'Arkaden',mus:'arkade',stem:'stemning',bil:1},gnom:{navn:'Bank en gnom',mus:'gnom',bil:1},praemie:{navn:'Præmiebutikken',mus:'arkade',stem:'stemning',bil:1},boblepop:{navn:'BoblePop',mus:'invader',bil:1,html:'<canvas id="tegnlag"></canvas>',lyde:['boble.pop','vandt','oev']},gribe:{navn:'Gribemaskinen',mus:'gribe',lyde:['gribe.motor','gribe.ned','gribe.luk','vandt','oev']},tryl:{navn:'Trylletegning',mus:'kost',bil:1,html:'<canvas id="tegnlag"></canvas>'},
  fald:{navn:'Faldskærm',mus:'fald'},bog:{navn:'Eventyrbogen',mus:'byen'},kost:{navn:'Kosteflyvning',mus:'kost'},dyrepark:{navn:'Dyreparken'},dyrekoekken:{navn:'Dyrekøkkenet',mus:'kost'},ungestald:{navn:'Ungestalden',html:'<div id="madvalg" class="valg" role="group" aria-label="Vælg foder" hidden></div><div id="pleje" class="valg" role="group" aria-label="Hvad vil du gøre?"></div>'}};
RUM.tryl.lyde=['nam','gave','fuser','nyt','boble.pop','vandt'];RUM.gnom.lyde=['gnom.slag','gnom.av','gnom.forbi','gnom.kanin','vandt'];RUM.bobler.lyde=['boble.tryk','boble.pop','vandt'];RUM.koncert.lyde=['koncert.ud','koncert.taeppe','koncert.klap'];RUM.eliksir.lyde=['vandt','fuser'];RUM.koncert.mus=null;RUM.koncert.stem='stemning.koncert';
/* musikken følger områder, ikke rum (LYDPLAN.md): sangen fortsætter, mens man går rundt i et område, og bliver bare dæmpet, når man går ind. Minispil har deres egen sang.
   OMRSANG er pladsholdere, indtil Kaspers egne sange kommer (Kasper 24. nov.) */
/* 8 sange i alt (Kasper 24. nov.: lidt færre er godt): fire områder og fire slags minispil; Faldskærm svæver og har sin egen. Starten bruger byens sang, dæmpet, og Værelset hører til Byen.
   Når Kaspers nye sang ligger i lyd/ som ny-<navn>.mp3 og står i MUSIK som 'ny.<navn>', bruges den; ellers spiller den gamle som pladsholder */
const OMR={bog:'start',garderobe:'byen',bobler:'byen',vaerelse:'byen',gang:'skolen',eliksir:'skolen',dyrepark:'dyreparken',dyrekoekken:'dyreparken',ungestald:'dyreparken',arkade:'arkaden',praemie:'arkaden'};
const OMRSANG0={start:'byen',byen:'byen',skolen:'kaelder',dyreparken:'byen',arkaden:'arkade'},SPILGRP={kost:'fart',fald:'svaev',tryl:'magi',boblepop:'leg',gnom:'leg',gribe:'leg'};
const nySang=(navn,gammel)=>LYD.har&&LYD.har('ny.'+navn)?'ny.'+navn:gammel;
const OMRSANG=new Proxy({},{get:(_,o)=>nySang(o==='start'?'byen':o,OMRSANG0[o])});
const rumOmr=id=>id==='garderobe'&&SPIL.data&&SPIL.data.nyHeks?'start':OMR[id];
const rumSang=id=>{const o=rumOmr(id);if(o)return OMRSANG[o];return SPILGRP[id]?nySang(SPILGRP[id],RUM[id].mus):RUM[id].mus};
/* ude på kortet venter musikken 12 sekunder, før den skifter til byens sang, så en kort tur ud og ind et nyt sted ikke giver to skift. Efter et minispil skifter den med det samme */
let kortMusT=0;const kortMusik=(fra)=>{clearTimeout(kortMusT);LYD.inde(false);const nu=LYD.musikNu;if(!fra||!OMR[fra]||!nu||nu===OMRSANG.byen){LYD.musik(OMRSANG.byen);return}/* byens sang glider ind næsten med det samme (Kasper 27. nov.; før ventede den 12 sekunder) */kortMusT=setTimeout(()=>{if(!SPIL.room)LYD.musik(OMRSANG.byen)},300)};
const DOORS={kollegie:'vaerelse',koncert:'koncert',skole:'gang',bobler:'bobler',arkade:'arkade',dyr:'dyrepark'};
const HUSNAVN={broend:'Øksebrønden',skole:'Magiskolen',bobler:'Boblebutikken',dyr:'Dyreparken',drage:'Dragehulen',arkade:'Arkaden',stoevle:'Den Flyvende Støvle',klokke:'Klokketårnet'};
const SLOTS=['hat','hår','pande','mærke','pupil','mund','tøj','kappe','støvler','tilbehør'];
const doorEl=document.getElementById('door'),doorT=document.getElementById('doorT'),rumEl=document.getElementById('rum'),hjemEl=document.getElementById('hjem'),hjemT=document.getElementById('hjemT'),toastEl=document.getElementById('toast'),stjN=document.getElementById('stjN'),stjEl=document.getElementById('stj');
/* beskeder: en kort besked går væk af sig selv. En lang bliver stående, til man trykker et sted (trykket virker også på det, man trykker på).
   vent(tekst, så) er en besked, hvor spillet står stille, til man har trykket: den bruges, når noget er færdigt, og man selv skal sige "videre" */
const videreEl=document.getElementById('videre'),LANG=42;let toastT=0,toastSat=0,ventFn=null;
/* en besked kan have et portræt af den, der siger den (o.portraet er en person i PERSONER) */
const toastTekst=(txt,o)=>{const p=o&&o.portraet&&typeof portraet==='function'?portraet(o.portraet):null;if(!p||!p.url){toastEl.textContent=txt;return false}
  const img=document.createElement('img');img.className='t-port';img.src=p.url;img.alt='';const d=document.createElement('div');d.className='t-tekst';const b=document.createElement('b');b.className='t-navn';b.textContent=p.navn;d.append(b,document.createTextNode(txt));toastEl.replaceChildren(img,d);return true};
const toast=(txt,o={})=>{if(ventFn)return;const lang=o.bliv||String(txt).length>=LANG;const pt=toastTekst(txt,o);toastEl.className='kraft'+(lang?' bliv':'')+(pt?' port':'');toastEl.hidden=false;toastSat=performance.now();clearTimeout(toastT);if(!lang)toastT=setTimeout(()=>{toastEl.hidden=true},laesetid(String(txt))*1000)};
/* en hjælpetekst, der kun kommer første gang i hver bog (Kasper 28. nov.). Den bliver stående, til man trykker, så den ikke forsvinder, før den er læst */
const enGang=(k,txt,o={})=>{const s=SPIL.data.set||(SPIL.data.set={});if(s[k])return false;s[k]=1;SPIL.save();toast(txt,Object.assign({bliv:true},o));return true};
const vent=(txt,saa,o)=>{clearTimeout(toastT);const pt=toastTekst(txt,o);toastEl.className='kraft vent'+(pt?' port':'');toastEl.hidden=false;toastSat=performance.now();ventFn=saa||(()=>{});videreEl.hidden=false};
const ventSlut=kald=>{const f=ventFn;ventFn=null;videreEl.hidden=true;toastEl.hidden=true;if(kald&&f)f()};
videreEl.addEventListener('pointerdown',e=>{e.preventDefault();if(performance.now()-toastSat>600){LYD.tryk();ventSlut(true)}});
addEventListener('pointerdown',()=>{if(!ventFn&&!toastEl.hidden&&toastEl.classList.contains('bliv')&&performance.now()-toastSat>450)toastEl.hidden=true},true);
/* alt hvad rummet selv har malet og bygget, slippes igen; det fælles papir (som byen også bruger) bliver liggende */
const ENGRYD=[];
function disposeRoom(room,matsBefore){const keep=new Set(MATS.values()),seen=new Set(),shared=new Set();for(const k in PAPER){shared.add(PAPER[k].tex);shared.add(PAPER[k].btex)}
  for(const sc of room.scenes){sc.traverse(o=>{if(o.geometry&&!o.isSprite)o.geometry.dispose();
      for(const m of(o.material?(Array.isArray(o.material)?o.material:[o.material]):[])){if(keep.has(m)||seen.has(m))continue;seen.add(m);
        for(const k of['map','bumpMap','normalMap','roughnessMap','emissiveMap','alphaMap'])if(m[k]&&m[k].dispose&&!shared.has(m[k])){m[k].dispose();if(m[k].userData.eng)ENGRYD.push(m[k])}/* selve materialet slippes ikke: så beholder grafikkortet det færdige program til næste rum */}
      if(o.isLight&&o.shadow&&o.shadow.map){o.shadow.map.dispose();o.shadow.map=null}});
    sc.environment=null;sc.clear()}
  /* papirfarver som kun dette rum brugte, glemmes også, så listen ikke vokser for hvert besøg */
  for(const[k,m]of[...MATS])if(!matsBefore.has(k))MATS.delete(k)
  room.ST.dispose()}
/* stjernerne: tjenes i timerne og spillene, bruges i Boblebutikken */
const visStj=()=>{stjN.textContent=SPIL.stj};visStj();
const bilN=document.getElementById('bilN'),bilEl=document.getElementById('bil');const visBil=()=>{bilN.textContent=SPIL.bil};visBil();
SPIL.givBil=n=>{if(n>0)LYD.ding();LOG.row('billetter',{n,ialt:Math.max(0,SPIL.bil+n)});SPIL.bil=Math.max(0,SPIL.bil+n);SPIL.save();visBil();bilEl.classList.remove('hop');void bilEl.offsetWidth;bilEl.classList.add('hop')};
SPIL.giv=n=>{if(n>0)LYD.ding();LOG.row('stjerner',{n,ialt:Math.max(0,SPIL.stj+n),ting:SPIL.har.length});SPIL.stj=Math.max(0,SPIL.stj+n);SPIL.save();visStj();stjEl.classList.remove('hop');void stjEl.offsetWidth;stjEl.classList.add('hop')};
/* rummene ligger i en stak: fra Værelset kan man gå videre ind i Garderoben, og tilbage-knappen fører ét trin ud ad gangen */
const stack=[],paaHeks=Object.assign({},SPIL.farver);let busy=false,dyrNyt=false;
/* skift bog uden at genindlæse siden, så musikken spiller videre og fuld skærm bliver ved (Kasper 25. nov.). Heksen og katten på kortet, stjernerne og billetterne følger med */
SPIL.skiftPlads=n=>{if(!SPIL.slettet)SPIL.save();try{localStorage.setItem('magiske-mig-pap.plads',String(n))}catch(_){}PLADS=n;SPIL.slettet=false;SPIL.laes(n);SPIL.rumStd();
  const lf=SPIL.lookFuld(),L=HEKS.L;for(const k of SLOTS)L[k]=SPIL.look[k]!==undefined?SPIL.look[k]:LOOK0[k];L.col=Object.assign({},LOOK0.col,lf.col);L.skin=lf.skin||LOOK0.skin;L.skinSh=lf.skinSh||LOOK0.skinSh;L.iris=lf.iris||LOOK0.iris;
  HEKS.setCol('hår',(lf.hair||LOOK0.hair)[0]);HEKS.build();for(const k in paaHeks)delete paaHeks[k];Object.assign(paaHeks,SPIL.farver);SPIL.nyKat();visStj();visBil();LOG.row('plads',{n,navn:SPIL.navn||''})};
function openRoom(id){LOG.maerk('ind i '+id);RUMNR++;RUMGEO=new Set();RUMTEX=new Set();const t0=performance.now(),ctx={id,alive:true,efter:[],look:{},room:null,env:scene.environment,mats:new Set(MATS.keys())};
  for(const k of SLOTS)ctx.look[k]=HEKS.L[k];Object.assign(ctx.look,SPIL.lookFuld());
  ctx.onLook=(k,v)=>{SPIL.look[k]=v;SPIL.save()};ctx.onCol=(k,v)=>{SPIL.farver[k]=v;SPIL.save()};ctx.dyr=Object.assign({},SPIL.dyr);ctx.onDyr=(k,v)=>{SPIL.dyr[k]=v;SPIL.save();dyrNyt=true};ctx.go=enter;ctx.say=toast;ctx.vent=vent;ctx.en=enGang;ctx.back=back;ctx.owns=SPIL.ejer;
  ctx.ready=()=>{SPIL.roomMs=Math.round(performance.now()-t0);LOG.skaerm(id);LOG.row('rum',Object.assign({id,ms:SPIL.roomMs},window.__rumtid||{}),id);LOG.flush();busy=false;doorEl.classList.add('gone');hjemEl.hidden=false};
  ctx.fail=(v,e)=>{if(!v)return;LOG.row('fejl',{besked:String(v).slice(0,300),rum:id,hvor:e&&e.stack?String(e.stack).split('\n').slice(0,4).join(' | ').slice(0,400):undefined});LOG.flush();busy=false;doorT.textContent=v;hjemEl.hidden=false};
  ctx.msg={classList:{add(){ctx.ready()}}};ctx.msgN={set textContent(v){ctx.fail(v)}};
  SPIL.room={id,ctx};document.body.dataset.rum=id;bilEl.hidden=!RUM[id].bil;clearTimeout(kortMusT);if(RUM[id].mus!==null)LYD.musik(rumSang(id)||OMRSANG.byen);LYD.inde(!!rumOmr(id));LYD.stemning(RUM[id].stem||null);LYD.forhent(RUM[id].lyde||[]);rumEl.innerHTML=RUM[id].html||'';/* første gang man har lavet sin heks, hedder knappen Færdig (Kasper 23. nov.) */const faerdig=id==='garderobe'&&!!SPIL.data.nyHeks;hjemEl.classList.toggle('faerdig',faerdig);hjemT.textContent=faerdig?'Færdig':stack.length>1?RUM[stack[stack.length-2]].navn:'Byen';
  setTimeout(()=>{try{ROOMS[id](ctx)}catch(e){console.error(e);ctx.fail('Fejl: '+e.message,e)}},40)}
/* oprydning (Kasper 30. nov., autotesten gik ned): alt, et rum har tegnet, huskes, og det, der ikke hører til byen, frigives, når man går ud. Så bliver der ikke grafik liggende i hukommelsen, som rummets egen oprydning har overset (fx Kosteflyvnings bane) */
/* Det, et rum smider ud, mens man er derinde (fx Garderobens småbilleder og tøj, der skiftes), slippes med det samme: før blev alle lærrederne holdt fast, til man gik ud (Kasper 1. dec.: Garderoben blev langsommere og langsommere) */
const rumSlip=e=>{const x=e.target;if(!x)return;x.__rt=0;x.__rg=0;if(RUMTEX)RUMTEX.delete(x);if(RUMGEO)RUMGEO.delete(x)};
let RUMGEO=null,RUMTEX=null,RUMNR=0;const TK=['map','bumpMap','normalMap','roughnessMap','metalnessMap','alphaMap','emissiveMap','aoMap','lightMap','displacementMap','envMap','matcap','gradientMap','specularMap'];{const ob=THREE.Object3D.prototype.onBeforeRender;THREE.Object3D.prototype.onBeforeRender=function(r,s,c,g,m){if(RUMGEO&&g&&g.isBufferGeometry&&g.__rg!==RUMNR){g.__rg=RUMNR;RUMGEO.add(g);g.addEventListener('dispose',rumSlip)}/* en scene kaldes også her, med det billede der tegnes til som fjerde led: det er ikke en form */if(RUMTEX&&m&&m.__rt!==RUMNR){m.__rt=RUMNR;for(const k of TK){const t=m[k];if(t&&t.isTexture&&!t.isRenderTargetTexture&&!t.userData.gemt&&t.__rt!==RUMNR){t.__rt=RUMNR;RUMTEX.add(t);t.addEventListener('dispose',rumSlip)}}if(m.uniforms)for(const k in m.uniforms){const t=m.uniforms[k]&&m.uniforms[k].value;if(t&&t.isTexture&&!t.isRenderTargetTexture&&!t.userData.gemt&&t.__rt!==RUMNR){t.__rt=RUMNR;RUMTEX.add(t);t.addEventListener('dispose',rumSlip)}}}}}
const rydRumGeo=()=>{if(!RUMGEO)return;const by=new Set();for(const sc of[scene,typeof live!=='undefined'?live:null])if(sc)sc.traverse(o=>{if(o.geometry)by.add(o.geometry)});for(const g of RUMGEO)if(!by.has(g))try{g.dispose()}catch(_){}RUMGEO=null;if(RUMTEX){const bt=new Set();for(const sc of[scene,typeof live!=='undefined'?live:null])if(sc){if(sc.environment)bt.add(sc.environment);if(sc.background&&sc.background.isTexture)bt.add(sc.background);sc.traverse(o=>{for(const m of[].concat(o.material||[])){if(!m)continue;for(const k of TK)if(m[k])bt.add(m[k]);if(m.uniforms)for(const k in m.uniforms){const v=m.uniforms[k]&&m.uniforms[k].value;if(v&&v.isTexture)bt.add(v)}}})}for(const t of RUMTEX)if(!bt.has(t)&&!t.userData.gemt)try{t.dispose();if(t.userData.eng)ENGRYD.push(t)}catch(_){}RUMTEX=null;
    /* de malede lærreder fra rummet tømmes med det samme. Ellers ligger de i hukommelsen (15-50 MB for et rum), til browseren selv rydder op, og det kan vare længe på en tablet */
    for(const t of ENGRYD)if(!bt.has(t)&&!t.userData.gemt){const c=t.image;try{if(c&&c.getContext&&c.width){c.width=0;c.height=0}}catch(_){}}}ENGRYD.length=0};
let sidsteRum=null;function closeRoom(){ventSlut(false);const r=SPIL.room;if(!r)return;sidsteRum=r.id;r.ctx.alive=false;try{for(const f of r.ctx.efter||[])f();if(r.ctx.cleanup)r.ctx.cleanup();if(r.ctx.room)disposeRoom(r.ctx.room,r.ctx.mats)}catch(e){console.error(e)}try{rydRumGeo()}catch(e){console.error(e)}rumEl.innerHTML='';SPIL.room=null}
function cover(txt,then){doorT.textContent=txt;doorEl.classList.remove('gone');hjemEl.hidden=true;toastEl.hidden=true;setTimeout(then,300)}
function toMap(){LOG.maerk('ud af rum');LOG.skaerm('by');delete document.body.dataset.rum;bilEl.hidden=true;kortMusik(sidsteRum);LYD.stemning(null);renderer.setRenderTarget(null);renderer.setClearColor('#0d0a12');renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.1;renderer.shadowMap.enabled=true;
  for(const k of SLOTS)if(SPIL.look[k]!==undefined&&HEKS.L[k]!==SPIL.look[k])HEKS.set(k,SPIL.look[k]);
  for(const k in SPIL.farver)if(paaHeks[k]!==SPIL.farver[k]){paaHeks[k]=SPIL.farver[k];HEKS.setCol(k,SPIL.farver[k])}
  if(dyrNyt){dyrNyt=false;SPIL.nyKat()}
  SPIL.pause=false;SPIL.rebake=false;if(window.__kortStr&&window.__kortStr()){bagHvorfor='ny størrelse, mens man var inde';bake()}
  requestAnimationFrame(()=>requestAnimationFrame(()=>{busy=false;doorEl.classList.add('gone')}))}
/* skift: det nye rum erstatter det, man står i, så Tilbage ikke fører tilbage dertil (bogen → Garderoben) */
function enter(id,{skift=false}={}){if(busy||!ROOMS[id])return;busy=true;SPIL.pause=true;if(skift)stack.pop();stack.push(id);cover(`Går ind i ${RUM[id].navn} …`,()=>{closeRoom();openRoom(id)})}
function back(){if(busy||!SPIL.room)return;busy=true;stack.pop();const to=stack[stack.length-1],ny=!to&&hjemEl.classList.contains('faerdig');if(ny){SPIL.data.nyHeks=false;SPIL.save();LOG.row('heks faerdig',{})}
  cover(to?`Går ind i ${RUM[to].navn} …`:'Går ud i byen …',()=>{closeRoom();if(to)openRoom(to);else{if(ny)himmel();toMap()}})}
/* fra himlen ned på byen: første gang man går ud i byen med sin nye heks, ser man op i nattehimlen med papskyer, og billedet panorerer ned, til byen ligger der.
   Byen er bagt som ét stort billede, så panoreringen laves med en himmel af pap foran og byen, der glider op nedefra */
function himmel(){const W=innerWidth,H=innerHeight,el=document.createElement('div');el.id='himmel';const cv=document.createElement('canvas'),sk=document.createElement('canvas'),bt=document.createElement('canvas');el.append(cv,sk,bt);document.body.appendChild(el);
  /* tre lag: himlen, skyerne højt oppe (glider hurtigere og giver dybde) og skybæltet forneden, som følger himlens kant, så kanten aldrig ses (Kasper 23. nov.) */
  const pr=Math.min(2,devicePixelRatio||1),HH=H*1.7,BH=H*.6,FADE=H*.22;for(const[c,h]of[[cv,HH],[sk,HH],[bt,BH*1.4]]){c.width=Math.round(W*pr);c.height=Math.round(h*pr);c.style.width=W+'px';c.style.height=h+'px'}
  const g=cv.getContext('2d');g.scale(pr,pr);const gr=g.createLinearGradient(0,0,0,HH);gr.addColorStop(0,'#070516');gr.addColorStop(.55,'#1c1440');gr.addColorStop(1,'#3a2a5e');g.fillStyle=gr;g.fillRect(0,0,W,HH);
  for(let k=0;k<260;k++){const x=Math.random()*W,y=Math.random()*HH*.85,r=Math.random()*1.4+.3;g.fillStyle=`rgba(255,${235+Math.random()*20|0},${200+Math.random()*55|0},${.4+Math.random()*.6})`;g.beginPath();g.arc(x,y,r,0,7);g.fill()}
  for(let k=0;k<6;k++){const x=Math.random()*W,y=Math.random()*HH*.6,r=4+Math.random()*3;g.fillStyle='#ffe9a8';g.beginPath();for(let j=0;j<10;j++){const a=-Math.PI/2+j*Math.PI/5,q=j%2?r*.42:r;g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}g.fill()}
  /* himlens bund toner blødt ud */{g.globalCompositeOperation='destination-out';const f=g.createLinearGradient(0,HH-FADE,0,HH);f.addColorStop(0,'rgba(0,0,0,0)');f.addColorStop(1,'rgba(0,0,0,1)');g.fillStyle=f;g.fillRect(0,HH-FADE,W,FADE);g.globalCompositeOperation='source-over'}
  /* papskyer: bløde puder med lys overkant og skygge under */
  const sky=(s,x,y,w,a,flad=true)=>{const n=6+Math.random()*4|0,P=[];for(let i=0;i<n;i++)P.push([x-w/2+w*(i+.5)/n,y-Math.random()*w*.12,w*(.12+Math.random()*.1)]);
    s.save();s.globalAlpha=a;s.fillStyle='rgba(10,6,24,.35)';for(const[px,py,r]of P){s.beginPath();s.arc(px+6,py+r*.5+8,r,0,7);s.fill()}if(flad)s.fillRect(x-w/2+6,y+8,w,w*.1);
    const c2=s.createLinearGradient(0,y-w*.3,0,y+w*.12);c2.addColorStop(0,'#f6f0ff');c2.addColorStop(1,'#b8a8d8');s.fillStyle=c2;for(const[px,py,r]of P){s.beginPath();s.arc(px,py+r*.5,r,0,7);s.fill()}if(flad)s.fillRect(x-w/2,y,w,w*.1);
    s.fillStyle='rgba(255,255,255,.08)';for(let k=0;k<w/3;k++)s.fillRect(x-w/2+Math.random()*w,y-Math.random()*w*.2,2,2);s.restore()};
  const s1=sk.getContext('2d');s1.scale(pr,pr);for(let k=0;k<7;k++)sky(s1,Math.random()*W,HH*(.12+k*.08),W*(.18+Math.random()*.2),.9);
  /* skybæltet: tre tætte rækker, der dækker himlens udtoning og lidt mere */const s2=bt.getContext('2d');s2.scale(pr,pr);
  for(const[y0,ww]of[[BH*.3,.26],[BH*.5,.3],[BH*.7,.34]])for(let x=-W*.12;x<W*1.15;x+=W*.12)sky(s2,x+Math.random()*W*.04,y0+Math.random()*BH*.06,W*(ww+Math.random()*.08),1);
  /* en sidste række runde skyer forneden, så bæltet ikke har en lige underkant */for(let x=-W*.08;x<W*1.1;x+=W*.07)sky(s2,x,BH*.8+Math.random()*BH*.05,W*(.14+Math.random()*.06),1,false);
  const BT0=HH-BH*.55;/* bæltets top, målt fra himlens top; dets midte ligger over himlens udtoning */
  const cvM=renderer.domElement,T=4.4,t0=performance.now();/* ingen lyd, når kameraet suser ned mod byen (Kasper 25. nov.) */
  const e=u=>u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2;
  /* himlen og bæltet glider samme vej, bæltet bare så meget længere, at det er ude af billedet, når himlen er det */
  const tik=()=>{const u=window.HIMMEL_U!=null?window.HIMMEL_U:Math.min(1,(performance.now()-t0)/1000/T),k=e(Math.max(0,(u-.18)/.82)),y=-k*HH;cv.style.transform=`translateY(${y}px)`;sk.style.transform=`translateY(${-k*HH*1.25}px)`;bt.style.transform=`translateY(${BT0+y-k*(BH*.95)}px)`;cvM.style.transform=`translateY(${(1-k)*H*.9}px)`;
    if(u<1)requestAnimationFrame(tik);else{cvM.style.transform='';el.remove()}};requestAnimationFrame(tik);window.__himmel={el,tik}}
const leave=back;hjemEl.addEventListener('click',back);
/* lyden kan slås fra og til */
/* udgaven står med lille skrift på indlæsningen, så man kan se, om det er den nye (Kasper 22. nov.) */
{const v=document.getElementById('msgV');if(v)v.textContent='Udgave '+VISTUDGAVE}
/* ny udgave: browseren gemmer gerne en gammel side. Ved start hentes udgave.txt uden om det gemte; er den nyere end den side, der kører, kommer der en knap, som henter den nye */
if(LOG.on){const tal=v=>{const m=/^pap-(\d+)\.(\d+)$/.exec(String(v).trim());return m?+m[1]*1000+ +m[2]:0},kn=document.getElementById('nyudg');
  fetch('udgave.txt?'+Date.now(),{cache:'no-store'}).then(r=>r.ok?r.text():'').then(t=>{const ny=String(t).trim();if(tal(ny)>tal(PAPVER)){kn.hidden=false;kn.addEventListener('click',()=>{location.replace(location.pathname+'?v='+encodeURIComponent(ny))});LOG.row('udgave',{har:PAPVER,findes:ny})}}).catch(()=>{})}
/* notesknappen: til den der tester. Den tager et lille billede af skærmen, i det øjeblik man trykker, og gemmer det sammen med typen, teksten og hvor man står,
   samme sted som statistikken. Inde på Claude-siden kan der ikke gemmes, så dér er knappen væk. */
{const kn=document.getElementById('noteknap'),bx=document.getElementById('note'),fm=document.getElementById('noteF'),tx_=document.getElementById('noteTxt'),inf=document.getElementById('noteI'),tb=[...document.querySelectorAll('#noteT button')];let type='ser-forkert-ud',billede=null,sted=null;
  const kan=!window.UDGIVET&&(LOG.on||location.protocol==='file:');kn.hidden=!kan;
  const vis=()=>tb.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.t===type))),luk=()=>{bx.hidden=true;billede=null;tx_.blur();setTimeout(()=>{window.__frys=false},700)};
  const tag=()=>{try{const c=renderer.domElement,k=Math.min(1,560/c.width),o=document.createElement('canvas');o.width=Math.round(c.width*k);o.height=Math.round(c.height*k);o.getContext('2d').drawImage(c,0,0,o.width,o.height);return o.toDataURL('image/jpeg',.6)}catch(e){return null}};
  SPIL.note=(t,tekst)=>{LOG.maerk('note gemmes');const d={type:t,tekst:String(tekst||'').slice(0,600),sted,rum:stack.slice(),skaerm:`${innerWidth}x${innerHeight}`,look:SPIL.look,farver:SPIL.farver,dyr:SPIL.dyr,indretning:SPIL.rum,indretningFarver:SPIL.rumc,stjerner:SPIL.stj,har:SPIL.har.length,billede};LOG.row('note',d,stack.length?stack[stack.length-1]:'by');LOG.flush();return d};
  kn.addEventListener('click',()=>{LOG.maerk('noteknap');sted=stack.length?stack[stack.length-1]:'by';const pn=document.getElementById('panel'),menu=document.querySelector('#tabs [aria-selected=true]');if(pn&&!pn.hidden&&menu)sted+=' · '+menu.textContent;
    /* billedet tages lige efter spillets næste tegning, før menuen her lægger sig over */
    requestAnimationFrame(()=>{billede=tag();inf.textContent=`Gemmer også: hvor du står (${sted}), hvad heksen har på, og et lille billede af skærmen, som den så ud lige nu. Udgave: ${PAPVER}.`;tx_.value='';vis();window.__frys=true;bx.hidden=false})});
  tb.forEach(b=>b.addEventListener('click',()=>{type=b.dataset.t;vis()}));document.getElementById('noteNej').addEventListener('click',luk);bx.addEventListener('pointerdown',e=>{if(e.target===bx)luk()});
  fm.addEventListener('submit',e=>{e.preventDefault();SPIL.note(type,tx_.value);luk();toast(LOG.on?'Noten er gemt':'Noten kan ikke gemmes her')})}
{const lb=document.getElementById('lydknap'),vis=()=>{lb.setAttribute('aria-pressed',String(LYD.til));lb.setAttribute('aria-label',LYD.til?'Slå lyden fra':'Slå lyden til')};vis();lb.addEventListener('click',()=>{LYD.skift();vis()})}
addEventListener('pointerdown',()=>{if(!stack.length)LYD.musik(OMRSANG.byen)},{once:true});
/* de lyde, der bruges overalt, hentes ved første tryk, så de er klar første gang (ellers kommer pladsholderen) */
addEventListener('pointerdown',()=>{try{LYD.forhent(['tryk','lyd.til','ding','valg','doer','bog.aabn','bog.blad','bog.luk','bog.pling','tast','tast.tung']);setTimeout(()=>LYD.forhentAlt(),1500)}catch(_){}},{once:true});
/* ungerne i Dyreparken: deres ur går, mens man spiller andre steder. Ungen kalder, når den mangler noget, og mister et hjerte, hvis den bliver glemt for længe */
{let sidst=performance.now(),n=0;SPIL.ungeUr=sek=>{if(!SPIL.data.unger||(SPIL.room&&SPIL.room.id==='ungestald'))return[];const sket=ungeTid(sek,false);for(const e of sket){const s=SPIL.data.unger[e.id],navn=UNGER[e.id].navn;if(ventFn){if(e.hvad==='kalder')s.adv=0;if(e.hvad==='sidste')s.adv2=0;continue}
      if(e.hvad==='mistet'){LYD.fil('unge.mistet',()=>LYD.oev(),1.6);toast(`${navn} har mistet et hjerte, fordi ingen kom. Skynd dig hen i Ungestalden!`)}else if(e.hvad==='sidste'){LYD.fil('unge.kald',()=>LYD.pip());toast(`${navn} bliver ked af det! Skynd dig til Ungestalden, før den mister et hjerte.`)}else{LYD.fil('unge.kald',()=>LYD.pip());toast(`${navn} kalder på dig i Ungestalden!`)}}
    if(sket.length||++n%10===0)SPIL.save();return sket};
  setInterval(()=>{const nu=performance.now(),dt=Math.min(2,(nu-sidst)/1000);sidst=nu;if(!document.hidden)SPIL.ungeUr(dt)},1000)}
/* et lille hjerte blinker over Dyreparken på kortet, så længe en unge mangler noget, så man kan se det, selv om man missede beskeden (Kasper 23. nov.) */
{let H=null;const lav=()=>{const S=SPIL.data.unger;if(!S)return false;for(const k in S){const s=S[k];if(Math.min(s.m,s.r,s.g)<.2)return true}return false};
  SPIL.ungeHjerte=()=>{const vis=lav()&&typeof HOUSE!=='undefined'&&HOUSE.dyr;if(!vis){if(H)H.visible=false;return}
    if(!H){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.translate(64,70);g.beginPath();g.moveTo(0,40);g.bezierCurveTo(-60,0,-40,-50,0,-22);g.bezierCurveTo(40,-50,60,0,0,40);g.closePath();g.fillStyle='#ff4f7e';g.fill();g.lineWidth=7;g.strokeStyle='#fff6ec';g.stroke();g.beginPath();g.ellipse(-16,-18,8,5,-.6,0,Math.PI*2);g.fillStyle='rgba(255,255,255,.7)';g.fill();
      const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;H=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthTest:false}));H.renderOrder=50;live.add(H);
      H.onBeforeRender=()=>{const k=.5+.5*Math.sin(performance.now()/260);H.material.opacity=.55+.45*k;const z=5.2*(.9+.2*k);H.scale.set(z,z,1)}}
    const d=HOUSE.dyr.door;H.position.set(d[0],25,d[1]);H.visible=true};
  setInterval(()=>{if(!SPIL.room)SPIL.ungeHjerte()},1000)}
SPIL.arrive=name=>{const id=DOORS[name];if(id&&ROOMS[id])enter(id);else if(HUSNAVN[name])toast(`${HUSNAVN[name]} åbner snart`)};
SPIL.enter=n=>enter(DOORS[n]||n);window.__renderer=renderer;window.__lyd=LYD;window.LOGTEST=()=>LOG.nu();window.LYDTEST=()=>LYD.status();SPIL.stack=stack;SPIL.leave=leave;SPIL.info=()=>Object.assign({programs:renderer.info.programs.length},renderer.info.memory);SPIL.heks=()=>Object.fromEntries(SLOTS.map(k=>[k,HEKS.L[k]]));window.__spil=SPIL;window.__papver=PAPVER;window.__log=LOG;
