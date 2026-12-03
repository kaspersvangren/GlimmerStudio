/* ============ håndværket: papirtyper, præcise snit, lag og huller ============
   Alt nyt bygges af "stykker": et præcist udskåret stykke papir/karton med tykkelse,
   evt. med huller (vinduer), og med et fælles papirmateriale, så intet skal males pr. stykke. */
const CL=ClipperLib,CS=1000;
const toC=pts=>pts.map(p=>({X:Math.round(p[0]*CS),Y:Math.round(p[1]*CS)}));
const fromC=path=>path.map(p=>[p.X/CS,p.Y/CS]);
function treeShapes(tree){const out=[];const walk=n=>{for(const ch of n.Childs()){if(ch.IsHole())continue;out.push({outer:fromC(ch.Contour()),holes:ch.Childs().map(h=>fromC(h.Contour()))});for(const h of ch.Childs())walk(h)}};walk(tree);return out}
function clip(subj,clp,type){const c=new CL.Clipper();c.AddPaths(subj.map(toC),CL.PolyType.ptSubject,true);if(clp&&clp.length)c.AddPaths(clp.map(toC),CL.PolyType.ptClip,true);
  const tree=new CL.PolyTree();c.Execute({union:CL.ClipType.ctUnion,inter:CL.ClipType.ctIntersection,diff:CL.ClipType.ctDifference}[type],tree,CL.PolyFillType.pftNonZero,CL.PolyFillType.pftNonZero);return treeShapes(tree)}
/* tykke linjer med runde led og ender (stier), og en form gjort større/mindre */
function thick(lines,w){const co=new CL.ClipperOffset(2,CS*.02);for(const l of lines)co.AddPath(toC(l),CL.JoinType.jtRound,CL.EndType.etOpenRound);const tree=new CL.PolyTree();co.Execute(tree,w*CS);return treeShapes(tree)}
function grow(pts,d,round=true){const co=new CL.ClipperOffset(2,CS*.02);co.AddPath(toC(pts),round?CL.JoinType.jtRound:CL.JoinType.jtMiter,CL.EndType.etClosedPolygon);const tree=new CL.PolyTree();co.Execute(tree,d*CS);return treeShapes(tree)}
const ring=(pts,d,round)=>clip(grow(pts,d,round).map(s=>s.outer),[pts],'diff');

/* præcise former */
const box=(x0,y0,x1,y1)=>[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];
function arch(cx,y0,w,h,n=18){const r=w/2,yc=y0+h-r,o=[[cx-r,y0],[cx+r,y0],[cx+r,yc]];for(let i=1;i<n;i++){const a=i/n*Math.PI;o.push([cx+Math.cos(a)*r,yc+Math.sin(a)*r])}o.push([cx-r,yc]);return o}
function circ(cx,cy,rx,ry=rx,n=40){const o=[];for(let i=0;i<n;i++){const a=i/n*TAU;o.push([cx+Math.cos(a)*rx,cy+Math.sin(a)*ry])}return o}
function wedge(cx,cy,r0,r1,a0,a1,n=6){const o=[];for(let i=0;i<=n;i++){const a=mix(a0,a1,i/n);o.push([cx+Math.cos(a)*r1,cy+Math.sin(a)*r1])}for(let i=n;i>=0;i--){const a=mix(a0,a1,i/n);o.push([cx+Math.cos(a)*r0,cy+Math.sin(a)*r0])}return o}
const area=p=>{let A=0;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];A+=a[0]*b[1]-b[0]*a[1]}return A/2};
const toCCW=p=>area(p)<0?p.slice().reverse():p,toCW=p=>area(p)>0?p.slice().reverse():p;

/* farver */
function rgbOf(c){if(c[0]==='#'){const n=parseInt(c.slice(1),16);return[(n>>16)&255,(n>>8)&255,n&255]}const m=c.match(/[\d.]+/g).map(Number);return m.slice(0,3)}
const rgba=(c,a)=>{const[r,g,b]=rgbOf(c);return`rgba(${r},${g},${b},${a})`};
const hexOf=c=>{const[r,g,b]=rgbOf(c);return'#'+[r,g,b].map(v=>Math.round(clamp(v,0,255)).toString(16).padStart(2,'0')).join('')};

/* ---- papirtyperne: sømløse fliser, tegnet én gang ---- */
function paperTile({tone=[244,240,232],mottle=7,fibers=1600,flen=[4,14],falpha=[.04,.1],noise=7,dots=0,dotR=[2,5],bumpFib=.25,gravel=0,S=512}){
  const c=cv(S,S),g=c.getContext('2d'),b=cv(S,S),h=b.getContext('2d');
  g.fillStyle=`rgb(${tone})`;g.fillRect(0,0,S,S);h.fillStyle='#808080';h.fillRect(0,0,S,S);
  const wrap=(x,y,r,f)=>{for(const ox of[-S,0,S])for(const oy of[-S,0,S]){if(x+ox+r<0||x+ox-r>S||y+oy+r<0||y+oy-r>S)continue;f(x+ox,y+oy)}};
  for(let i=0;i<60;i++){const x=R(S),y=R(S),r=R(40,140),d=rnd()<.5;wrap(x,y,r,(X,Y)=>{const gr=g.createRadialGradient(X,Y,0,X,Y,r);gr.addColorStop(0,d?`rgba(90,70,50,${mottle/255})`:`rgba(255,255,255,${mottle/255})`);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(X-r,Y-r,2*r,2*r)})}
  for(let i=0;i<dots;i++){const x=R(S),y=R(S),r=R(...dotR),up=rnd()<.55;wrap(x,y,r,(X,Y)=>{const gr=h.createRadialGradient(X,Y,0,X,Y,r);gr.addColorStop(0,up?'rgba(255,255,255,.45)':'rgba(0,0,0,.4)');gr.addColorStop(1,'rgba(128,128,128,0)');h.fillStyle=gr;h.fillRect(X-r,Y-r,2*r,2*r)})}
  for(let i=0;i<gravel;i++){const x=R(S),y=R(S),r=R(1,3.2),v=R(-50,40);wrap(x,y,r+2,(X,Y)=>{g.fillStyle=`rgba(${v<0?'70,55,40':'255,250,235'},${Math.abs(v)/160})`;g.beginPath();g.ellipse(X,Y,r,r*R(.6,1),R(3),0,TAU);g.fill();h.fillStyle='rgba(255,255,255,.5)';h.beginPath();h.ellipse(X,Y,r,r*.8,0,0,TAU);h.fill();h.fillStyle='rgba(0,0,0,.35)';h.beginPath();h.ellipse(X+r*.5,Y+r*.6,r*.8,r*.5,0,0,TAU);h.fill()})}
  g.lineCap=h.lineCap='round';
  for(let i=0;i<fibers;i++){const x=R(S),y=R(S),a=R(TAU),l=R(...flen),dx=Math.cos(a)*l,dy=Math.sin(a)*l,light=rnd()<.5;
    wrap(x,y,l,(X,Y)=>{g.strokeStyle=light?'rgba(255,255,255,1)':'rgba(110,90,70,1)';g.globalAlpha=R(...falpha);g.lineWidth=R(.5,1.2);g.beginPath();g.moveTo(X,Y);g.quadraticCurveTo(X+dx*.5+R(-2,2),Y+dy*.5+R(-2,2),X+dx,Y+dy);g.stroke();
      h.strokeStyle=light?'#fff':'#000';h.globalAlpha=bumpFib*R(.3,1);h.lineWidth=1;h.beginPath();h.moveTo(X,Y);h.lineTo(X+dx,Y+dy);h.stroke()})}
  g.globalAlpha=h.globalAlpha=1;
  const id=g.getImageData(0,0,S,S),d=id.data;for(let i=0;i<d.length;i+=4){const n=(rnd()-.5)*noise;d[i]+=n;d[i+1]+=n;d[i+2]+=n}g.putImageData(id,0,0);
  return{c,b}}
const PAPER={};
function makePapers(){if(PAPER.card)return;
  PAPER.card={...paperTile({tone:[246,243,236],mottle:5,fibers:1400,falpha:[.03,.08],noise:6,bumpFib:.2}),k:1/14,bs:.5};
  PAPER.water={...paperTile({tone:[248,245,238],mottle:8,fibers:900,falpha:[.03,.07],noise:6,dots:1700,dotR:[2,6],bumpFib:.15}),k:1/12,bs:1.1};
  PAPER.tissue={...paperTile({tone:[252,248,238],mottle:26,fibers:700,flen:[18,60],falpha:[.08,.2],noise:10,bumpFib:.1}),k:1/9,bs:.2};
  PAPER.sand={...paperTile({tone:[238,226,200],mottle:10,fibers:600,falpha:[.03,.07],noise:8,gravel:900,bumpFib:.15}),k:1/10,bs:.9};
  PAPER.kraft={c:KR.c,b:KR.b,k:1/12,bs:1.2};
  /* balsatræ med årer */
  {const S=256,c=cv(S,S),g=c.getContext('2d');g.fillStyle='#e8d2a6';g.fillRect(0,0,S,S);for(let i=0;i<90;i++){const y=R(S),a=R(.04,.16);g.strokeStyle=rnd()<.6?`rgba(150,105,60,${a})`:`rgba(255,240,210,${a})`;g.lineWidth=R(.6,2.4);g.beginPath();g.moveTo(0,y);for(let x=0;x<=S;x+=16)g.lineTo(x,y+Math.sin(x/S*TAU*2+i)*2);g.stroke()}
   PAPER.balsa={c,b:c,k:1/6,bs:.3}}
  /* pigmentkorn til akvarellen: hvidt med små mørke prikker */
  {const S=256,c=cv(S,S),g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,S,S);for(let i=0;i<2600;i++){g.fillStyle=`rgba(60,40,70,${R(.05,.22)})`;g.beginPath();g.arc(R(S),R(S),R(.4,1.4),0,TAU);g.fill()}PAPER.gran={c}}
  for(const k in PAPER){if(k==='gran')continue;const p=PAPER[k];p.tex=tx(p.c,true);p.tex.wrapS=p.tex.wrapT=THREE.RepeatWrapping;p.btex=tx(p.b,false);p.btex.wrapS=p.btex.wrapT=THREE.RepeatWrapping}}
const MATS=new Map();
function paperMat(color,kind='card',o={}){const key=color+kind+JSON.stringify(o);if(MATS.has(key))return MATS.get(key);makePapers();const p=PAPER[kind];
  const m=new THREE.MeshStandardMaterial({color:new THREE.Color(hexOf(color)),map:p.tex,bumpMap:p.btex,bumpScale:p.bs,roughness:o.rough??.9,metalness:o.metal??0});
  if(o.glow){m.emissive=new THREE.Color(o.glow);m.emissiveMap=p.tex;m.emissiveIntensity=o.gi??1.6}
  if(o.env)m.envMapIntensity=o.env;MATS.set(key,m);return m}
/* guldfolie og den farvede kerne i kanten af et snit */
const gold=()=>paperMat('#e0b964','card',{metal:.85,rough:.33,env:3.2});
const coreOf=(c,kind)=>kind==='water'||kind==='tissue'?'#efe7d8':kind==='kraft'?'#b08a5a':hexOf(shade(hexOf(c),.1));

/* ---- geometri: en plade med tykkelse og huller; papiret ligger i verdens-målestok ---- */
function slabGeo(outer,holes,t,uv){
  outer=toCCW(outer);holes=(holes||[]).map(toCW);const loops=[outer,...holes];
  const tris=THREE.ShapeUtils.triangulateShape(outer.map(p=>new THREE.Vector2(p[0],p[1])),holes.map(h=>h.map(p=>new THREE.Vector2(p[0],p[1]))));
  const flat=[].concat(...loops),n=flat.length,pos=[],nor=[],uvs=[],fi=[],bi=[],si=[];
  for(const p of flat){pos.push(p[0],p[1],t/2);nor.push(0,0,1);uvs.push(...uv(p[0],p[1]))}
  for(const p of flat){pos.push(p[0],p[1],-t/2);nor.push(0,0,-1);uvs.push(...uv(p[0],p[1]))}
  for(let[a,b,c]of tris){const A=flat[a],B=flat[b],C=flat[c];if((B[0]-A[0])*(C[1]-A[1])-(B[1]-A[1])*(C[0]-A[0])<0)[b,c]=[c,b];fi.push(a,b,c);bi.push(n+a,n+c,n+b)}
  let v=2*n;for(const L of loops){let acc=0;for(let i=0;i<L.length;i++){const a=L[i],b=L[(i+1)%L.length],dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy)||1e-6,nx=dy/len,ny=-dx/len;
    pos.push(a[0],a[1],t/2,b[0],b[1],t/2,b[0],b[1],-t/2,a[0],a[1],-t/2);for(let k=0;k<4;k++)nor.push(nx,ny,0);uvs.push(acc/3,1,(acc+len)/3,1,(acc+len)/3,0,acc/3,0);acc+=len;si.push(v,v+3,v+2,v,v+2,v+1);v+=4}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));
  g.setIndex([...fi,...bi,...si]);g.addGroup(0,fi.length,0);g.addGroup(fi.length,bi.length,1);g.addGroup(fi.length+bi.length,si.length,2);return g}

/* maleren på rigtigt papir: akvarel-lag, ridsede fuger og en fin pen */
class Painter2 extends Painter{
  constructor(pts,s,opt={}){super(pts,s,Object.assign({},opt,{noBump:false}));makePapers();const B=PAPER[opt.base||'water'];
    const k=this.s/(B.k*B.c.width),fill=(ctx,img)=>{ctx.save();ctx.globalAlpha=1;ctx.scale(k,k);ctx.fillStyle=ctx.createPattern(img,'repeat');ctx.fillRect(0,0,this.w/k+2,this.h/k+2);ctx.restore()};
    fill(this.g,B.c);fill(this.hc,B.b)}
  clipTo(ctx,region){if(region){this.path(ctx,region);ctx.clip()}}
  /* et lag akvarel: gennemsigtig farve, mørkere kant hvor pigmentet samler sig, korn og skyer */
  wash(color,region,{alpha=.92,edge=.55,grain=.3,top=null,clouds=6,blur=.35,mode='multiply'}={}){const{w,h,s,g}=this,L=scratch(0,w,h),l=L.getContext('2d');
    l.clearRect(0,0,w,h);l.save();this.clipTo(l,region);
    if(top){const gr=l.createLinearGradient(0,this.Y(this.maxy),0,this.Y(this.miny));gr.addColorStop(0,top);gr.addColorStop(1,color);l.fillStyle=gr}else l.fillStyle=color;l.fillRect(0,0,w,h);
    for(let i=0;i<clouds;i++){const x=R(w),y=R(h),r=R(.15,.45)*Math.max(w,h),c2=shade(hexOf(color),R(-.14,.1)),gr=l.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,rgba(c2,.5));gr.addColorStop(1,rgba(c2,0));l.fillStyle=gr;l.fillRect(x-r,y-r,2*r,2*r)}
    if(grain){l.globalAlpha=grain;l.globalCompositeOperation='multiply';const p=l.createPattern(PAPER.gran.c,'repeat');l.fillStyle=p;l.fillRect(0,0,w,h);l.globalCompositeOperation='source-over';l.globalAlpha=1}
    if(region&&edge){l.globalCompositeOperation='source-atop';l.filter=`blur(${Math.max(1,blur*s*.5)}px)`;l.strokeStyle=shade(hexOf(color),-.3);l.globalAlpha=edge;l.lineWidth=blur*s;this.path(l,region);l.stroke();l.filter='none';l.globalAlpha=1;l.globalCompositeOperation='source-over'}
    l.restore();g.save();g.globalCompositeOperation=mode;g.globalAlpha=alpha;g.drawImage(L,0,0);g.restore()}
  /* en jævn, dækkende farve (farvet karton eller tryk) */
  flat(color,region,alpha=1){const g=this.g;g.save();g.globalAlpha=alpha;g.globalCompositeOperation='multiply';g.fillStyle=color;if(region){this.path(g,region);g.fill()}else g.fillRect(0,0,this.w,this.h);g.restore()}
  /* en ridset fuge: rille i relieffet og en svag mørk streg */
  score(pts,{w=.07,ink=.22,closed=false,dark='#3a2a40'}={}){const{g,hc}=this,lw=Math.max(1,w*this.s),P=pts.map(p=>[this.X(p[0]),this.Y(p[1])]);
    const tr=(ctx,dx,dy)=>{ctx.beginPath();P.forEach((p,i)=>i?ctx.lineTo(p[0]+dx,p[1]+dy):ctx.moveTo(p[0]+dx,p[1]+dy));if(closed)ctx.closePath();ctx.stroke()};
    hc.save();hc.lineCap=hc.lineJoin='round';hc.strokeStyle='#000';hc.globalAlpha=.55;hc.lineWidth=lw;tr(hc,0,0);hc.strokeStyle='#fff';hc.globalAlpha=.35;hc.lineWidth=lw*.6;tr(hc,lw*.6,lw*.6);hc.restore();
    g.save();g.lineCap=g.lineJoin='round';g.strokeStyle=dark;g.globalAlpha=ink;g.lineWidth=lw*.8;tr(g,0,0);g.strokeStyle='#fff';g.globalAlpha=ink*.5;g.lineWidth=lw*.5;tr(g,lw*.6,lw*.6);g.restore()}
  pen(pts,color,w=.06,alpha=.9,closed=false){const g=this.g;g.save();g.lineCap=g.lineJoin='round';g.strokeStyle=color;g.globalAlpha=alpha;g.lineWidth=Math.max(.8,w*this.s);g.beginPath();pts.forEach((p,i)=>i?g.lineTo(this.X(p[0]),this.Y(p[1])):g.moveTo(this.X(p[0]),this.Y(p[1])));if(closed)g.closePath();g.stroke();g.restore()}
  /* kvadersten: rækker af forskellig højde, sten af forskellig bredde, hver med sin egen tone */
  ashlar(region,color,{rowH=[1.1,1.5],bw=[1.8,3.4],tint=.09,ink=.2}={}){const g=this.g;g.save();this.clipTo(g,region);this.hc.save();this.clipTo(this.hc,region);
    for(let y=this.miny,r=0;y<this.maxy;r++){const rh=R(...rowH);let x=this.minx-R(0,bw[0]);
      while(x<this.maxx){const sw=R(...bw),st=box(x+.04,y+.04,x+sw-.04,y+rh-.04);this.flat(shade(hexOf(color),R(-tint,tint*.6)),st,.35);this.score([...st,st[0]],{w:.08,ink});x+=sw}y+=rh}
    g.restore();this.hc.restore()}}

/* ---- et stykke: præcist udskåret, evt. med huller, af en bestemt papirtype ----
   shape: punkter eller {outer,holes}. paint: maler forsiden på akvarelpapir (ellers bruges det fælles papir). */
/* et malet stykkes lærreder bruges kun af det ene stykke: de mærkes, så de kan tømmes med det samme, når rummet forlades (se rydRumGeo i spil.js) */
const ENG=t=>{t.userData.eng=true;return t};
/* Garderobens småbilleder bygger deres figur uden papirets struktur (den kan ikke ses i den størrelse): så er der kun halvt så meget at sende til grafikkortet */
let ALT_FLADT=false;
/* ---- genbrug af malet papir (Kasper 3. dec.: "kan man ikke bruge teksturer fremfor at tegne det forfra hele tiden?") ----
   I Garderoben males de samme stykker igen og igen: hvert småbillede bygger figuren om, og hvert stykke blev malet forfra og sendt til grafikkortet (ca. 0,18 s stilstand pr. småbillede på tabletten).
   Mens lageret er åbent, males et stykke kun første gang. Malerens opskrift (alle kald og tal) køres først "tørt" uden lærred og giver en nøgle; findes nøglen, bruges det billede, der allerede ligger på grafikkortet.
   Tilfældighederne (stjerner, prikker, skyer i akvarellen) starter samme sted for samme stykke, så opskriften er den samme hver gang. */
let PAPIRLAGER=null,PAPIRUR=0,PAPIRLEDIG=0,PAPIRLEDIGE=0,PAPIRLOFT=24;const PAPIRTAL={hit:0,nye:0,ude:0,fejl:0,forskel:0,toerMs:0,maleMs:0};
const papirHash=s=>{let h1=0xdeadbeef,h2=0x41c6ce57;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);h1=Math.imul(h1^c,2654435761);h2=Math.imul(h2^c,1597334677)}h1=Math.imul(h1^(h1>>>16),2246822507)^Math.imul(h2^(h2>>>13),3266489909);h2=Math.imul(h2^(h2>>>16),2246822507)^Math.imul(h1^(h1>>>13),3266489909);return 4294967296*(2097151&h2)+(h1>>>0)};
const toerSer=v=>{const t=typeof v;return t==='function'?'f':t==='object'&&v!==null?JSON.stringify(v,(k,x)=>typeof x==='function'?'f':x):String(v)};
/* et lærred uden lærred: husker alt, der bliver bedt om, og tegner ingenting */
function toerOptager(log,navn){const boern=new Map();return new Proxy(function(){},{
  get(_,k){if(k===Symbol.toPrimitive||k==='valueOf')return()=>0;if(k==='toString')return()=>navn;if(typeof k==='symbol')return undefined;let b=boern.get(k);if(!b){b=toerOptager(log,navn+'.'+k);boern.set(k,b)}return b},
  set(_,k,v){log.push(navn+'.'+String(k)+'=',toerSer(v));return true},
  apply(_,th,a){log.push(navn+'(',a.length?toerSer(a):'');let b=boern.get('()');if(!b){b=toerOptager(log,navn+'()');boern.set('()',b)}return b}})}
/* en maler uden pensel: samme mål som den rigtige, men hvert kald skrives bare ned */
function toerMaler(pts,s,cap,log){let minx=1e9,maxx=-1e9,miny=1e9,maxy=-1e9;for(const[x,y]of pts){minx=Math.min(minx,x);maxx=Math.max(maxx,x);miny=Math.min(miny,y);maxy=Math.max(maxy,y)}
  const W=maxx-minx,H=maxy-miny;s=Math.min(s,(cap||1536)/Math.max(W,H));const w=Math.max(2,Math.round(W*s)),h=Math.max(2,Math.round(H*s));
  const T={minx,miny,maxx,maxy,W,H,s,w,h,noBump:false,X:x=>(x-minx)*s,Y:y=>(maxy-y)*s,g:toerOptager(log,'g'),hc:toerOptager(log,'h')};
  return new Proxy(T,{get(t,k){if(k in t)return t[k];if(typeof k==='symbol')return undefined;return(...a)=>{log.push(k,toerSer(a))}}})}
const papirUd=E=>{for(const t of[E.map,E.bump])if(t){delete t.dispose;t.dispose();const c=t.image;try{if(c&&c.getContext&&c.width){c.width=0;c.height=0}}catch(_){}}for(const g of E.geo.values()){delete g.dispose;g.dispose()}E.geo.clear();if(PAPIRLAGER)PAPIRLAGER.delete(E.key);PAPIRTAL.ude++};
/* de stykker, ingen bruger lige nu, må fylde op til loftet; derefter ryger de ældste ud */
const PAPIRMAKS=300;const papirTrim=()=>{if(!PAPIRLAGER||(PAPIRLEDIG<=PAPIRLOFT&&PAPIRLEDIGE<=PAPIRMAKS))return;const ledige=[...PAPIRLAGER.values()].filter(E=>!E.brugere.size).sort((a,b)=>a.t-b.t);for(const E of ledige){if(PAPIRLEDIG<=PAPIRLOFT*.7&&PAPIRLEDIGE<=PAPIRMAKS*.7)break;PAPIRLEDIG-=E.mb;PAPIRLEDIGE--;papirUd(E)}};
/* et materiale er færdigt med sit papir (figurens oprydning kalder den; den tåler at blive kaldt flere gange for det samme materiale) */
function papirSlip(m){const E=m&&m.userData&&m.userData.papir;if(!E)return;m.userData.papir=null;if(!PAPIRLAGER||PAPIRLAGER.get(E.key)!==E)return;if(E.brugere.delete(m)&&!E.brugere.size){PAPIRLEDIG+=E.mb;PAPIRLEDIGE++;papirTrim()}}
const papirMatUd=e=>papirSlip(e.target);
const papirILager=m=>{const E=m&&m.userData&&m.userData.papir;return!!(E&&PAPIRLAGER&&PAPIRLAGER.get(E.key)===E)};
function papirLagerTil(){if(PAPIRLAGER)papirLagerFra();PAPIRLAGER=new Map();PAPIRLEDIG=0;PAPIRLEDIGE=0;PAPIRLOFT=(typeof KVAL!=='undefined'&&KVAL.lav)?12:24;for(const k in PAPIRTAL)PAPIRTAL[k]=0}
/* lageret lukkes, når man går ud: det ledige smides ud med det samme; det, figuren stadig har på, ryddes af rummets almindelige oprydning lige efter */
function papirLagerFra(){if(!PAPIRLAGER)return;const L=PAPIRLAGER;PAPIRLAGER=null;for(const E of L.values()){if(!E.brugere.size){for(const t of[E.map,E.bump])if(t){delete t.dispose;t.dispose();const c=t.image;try{if(c&&c.getContext&&c.width){c.width=0;c.height=0}}catch(_){}}for(const g of E.geo.values()){delete g.dispose;g.dispose()}}else{for(const t of[E.map,E.bump])if(t){delete t.dispose;t.userData.eng=true}for(const g of E.geo.values())delete g.dispose}}PAPIRLEDIG=0;PAPIRLEDIGE=0}
if(typeof window!=='undefined')window.__papirTal=()=>{if(!PAPIRLAGER)return null;let brugt=0,mb=0;for(const E of PAPIRLAGER.values()){mb+=E.mb;if(E.brugere.size)brugt++}return{hit:PAPIRTAL.hit,nye:PAPIRTAL.nye,ude:PAPIRTAL.ude,fejl:PAPIRTAL.fejl,forskel:PAPIRTAL.forskel,antal:PAPIRLAGER.size,iBrug:brugt,mb:Math.round(mb),ledigMb:Math.round(PAPIRLEDIG),toerMs:Math.round(PAPIRTAL.toerMs),maleMs:Math.round(PAPIRTAL.maleMs)}};
/* en fast start for tilfældighederne, mens noget bygges (kun når lageret er åbent): så bliver figurens former de samme, hver gang den samme del bygges */
const fastFroe=(n,f)=>function(){if(!PAPIRLAGER)return f.apply(this,arguments);const gl=rnd;rnd=rng(n);try{return f.apply(this,arguments)}finally{rnd=gl}};
function papirStykke(outer,paint,s,cap,bs,fl){const gl=rnd;try{const t0=performance.now(),froe=papirHash(JSON.stringify(outer)+bs)%2147483647,log=[];rnd=rng(froe);const D=toerMaler(outer,s,cap,log);paint(D);
    const key=froe+'|'+s+'|'+cap+'|'+bs+'|'+(fl?1:0)+'|'+papirHash(log.join('\u0001'));let E=PAPIRLAGER.get(key);const t1=performance.now();PAPIRTAL.toerMs+=t1-t0;
    if(E){PAPIRTAL.hit++;if(!E.brugere.size){PAPIRLEDIG-=E.mb;PAPIRLEDIGE--}
      /* kontrol til test (window.__papirKontrol): mal stykket alligevel og se, at det er punkt for punkt det samme som det gemte */
      if(typeof window!=='undefined'&&window.__papirKontrol){rnd=rng(froe);const P=new Painter2(outer,s,{cap,base:bs});paint(P);const c=E.map.image;let n=-1;if(P.w===c.width&&P.h===c.height){n=0;const a=P.g.getImageData(0,0,P.w,P.h).data,b=c.getContext('2d').getImageData(0,0,P.w,P.h).data;for(let i=0;i<a.length;i++)if(a[i]!==b[i])n++}if(n){PAPIRTAL.forskel++;if(PAPIRTAL.forskel<6)console.warn('papir forskel',key,n,P.w,P.h,c.width,c.height)}}}
    else{rnd=rng(froe);const P=new Painter2(outer,s,{cap,base:bs});paint(P);if(fl&&P.b){P.b.width=0;P.b.height=0}
      E={key,map:tx(P.c,true),bump:fl?null:tx(P.b,false),geo:new Map(),brugere:new Set(),t:0,mb:P.w*P.h*4*1.34*(fl?1:2)/1048576,minx:P.minx,miny:P.miny,W:P.W,H:P.H};
      /* et delt billede må ikke smides ud, fordi ét stykke er færdigt med det: det er lageret, der bestemmer */
      for(const t of[E.map,E.bump])if(t){t.userData.delt=true;t.dispose=function(){}}
      PAPIRLAGER.set(key,E);PAPIRTAL.nye++;PAPIRTAL.maleMs+=performance.now()-t1}
    E.t=++PAPIRUR;return E}catch(e){PAPIRTAL.fejl++;if(PAPIRTAL.fejl<4)console.warn('papirlager',e);return null}finally{rnd=gl}}
function piece(shape,{color='#ffffff',kind='card',t=.2,edge,paint,s=24,cap=1024,base,front,both=false,mat,fladt=false}={}){
  const outer=shape.outer||shape,holes=shape.holes||[];let fm,uv,geo=null;
  if(paint){const fl=fladt||ALT_FLADT,bs=base||kind,E=PAPIRLAGER?papirStykke(outer,paint,s,cap,bs,fl):null;
    if(E){fm=new THREE.MeshStandardMaterial(fl?{map:E.map,roughness:.9}:{map:E.map,bumpMap:E.bump,bumpScale:PAPER[bs].bs,roughness:.9});fm.userData.own=true;fm.userData.papir=E;E.brugere.add(fm);fm.addEventListener('dispose',papirMatUd);uv=(x,y)=>[(x-E.minx)/E.W,(y-E.miny)/E.H];
      /* den udskårne form deles også: samme stykke papir har samme form, så den skal ikke regnes ud og sendes til grafikkortet igen */
      const gk=t+'|'+(holes.length?JSON.stringify(holes):'');geo=E.geo.get(gk);if(!geo){geo=slabGeo(outer,holes,t,uv);geo.dispose=function(){};E.geo.set(gk,geo)}}
    else{const P=new Painter2(outer,s,{cap,base:bs});paint(P);fm=new THREE.MeshStandardMaterial(fl?{map:ENG(tx(P.c,true)),roughness:.9}:{map:ENG(tx(P.c,true)),bumpMap:ENG(tx(P.b,false)),bumpScale:PAPER[bs].bs,roughness:.9});fm.userData.own=true;uv=(x,y)=>[(x-P.minx)/P.W,(y-P.miny)/P.H]}}
  else{makePapers();fm=mat||paperMat(color,kind);const k=PAPER[kind].k;uv=(x,y)=>[x*k,y*k]}
  const bm=both?fm:paperMat(paint?'#f2ece0':color,paint?'water':kind),em=paperMat(edge||coreOf(paint?'#f2ece0':color,paint?'water':kind),'card');
  const m=new THREE.Mesh(geo||slabGeo(outer,holes,t,uv),[fm,bm,em]);m.castShadow=m.receiveShadow=true;return m}
/* lægger flere stykker fra en clip-operation */
function pieces(shapes,o,parent,x=0,y=0,z=0){return shapes.map(s=>put(parent,piece(s,o),x,y,z))}
/* en firkantet balsapind */
function stick(parent,x,y0,y1,z,w=.5,color='#c9a575'){const m=new THREE.Mesh(new THREE.BoxGeometry(w,y1-y0,w),paperMat(color,'balsa'));m.castShadow=m.receiveShadow=true;return put(parent,m,x,(y0+y1)/2,z)}

/* ---- tag af tagsten: rækker af bølgekantede strimler, hver række lidt foran den over ---- */
function shingleRoof(parent,shape,{color,rowH=1.05,tile=1.3,z=0,dz=.1,t=.14,kind='card',vary=.05,backing=true}){
  let miny=1e9,maxy=-1e9,minx=1e9,maxx=-1e9;for(const[x,y]of shape){miny=Math.min(miny,y);maxy=Math.max(maxy,y);minx=Math.min(minx,x);maxx=Math.max(maxx,x)}
  if(backing)put(parent,piece(shape,{color:shade(hexOf(color),-.45),kind,t}),0,0,z-dz);
  let row=0;for(let y=maxy;y>miny-rowH;y-=rowH,row++){const top=y+rowH*.5,bot=y-rowH,ph=row%2?tile/2:0,band=[[maxx+1,top],[minx-1,top]];
    for(let x=minx-1-ph;x<maxx+1+tile;x+=tile){for(let k=0;k<=6;k++){const a=Math.PI+k/6*Math.PI;band.push([x+tile/2+Math.cos(a)*tile/2,bot+rowH*.45+Math.sin(a)*rowH*.45])}}
    const col=shade(hexOf(color),R(-vary,vary));pieces(clip([toCCW(band)],[shape],'inter'),{color:col,kind,t},parent,0,0,z+row*dz)}
  return z+row*dz}

/* ---- et vindue: hul i muren, silkepapir bag hullet der lyser, sprosser, karm og sålbænk ---- */
function windowParts(parent,shape,z,{t=.3,glow='#ffcf7a',lit=true,frame='#3a2c38',fw=.32,mull='#3a2c38',cross=true,sill='#b9b0c9',curtain=null}={}){
  let minx=1e9,maxx=-1e9,miny=1e9,maxy=-1e9;for(const[x,y]of shape){minx=Math.min(minx,x);maxx=Math.max(maxx,x);miny=Math.min(miny,y);maxy=Math.max(maxy,y)}
  const cx=(minx+maxx)/2,back=z-t/2;
  put(parent,piece(grow(shape,.35)[0].outer,{t:.03,mat:lit?paperMat('#fff0c8','tissue',{glow,gi:1.7}):paperMat('#3a3350','tissue')}),0,0,back-.08);
  if(curtain)for(const s of[-1,1]){const x0=s<0?minx:maxx,cw=(maxx-minx)*.3,cp=[[x0,maxy+.2],[x0+(s<0?cw:-cw),maxy+.2],[x0+(s<0?cw*.35:-cw*.35),mix(miny,maxy,.45)],[x0+(s<0?cw*.8:-cw*.8),miny-.2],[x0,miny-.2]];
    pieces(clip([toCCW(cp)],[shape],'inter'),{color:curtain,kind:'tissue',t:.03,mat:paperMat(curtain,'tissue',lit?{glow:shade(hexOf(curtain),.2),gi:.5}:{})},parent,0,0,back-.04)}
  const mw=.14,strips=[box(cx-mw/2,miny-1,cx+mw/2,maxy+1)];if(cross)strips.push(box(minx-1,mix(miny,maxy,.52)-mw/2,maxx+1,mix(miny,maxy,.52)+mw/2));
  pieces(clip(strips,[shape],'inter'),{color:mull,t:.08},parent,0,0,back+.06);
  pieces(ring(shape,fw,false),{color:frame,t:.14},parent,0,0,z+t/2+.07);
  if(sill)put(parent,piece(box(minx-fw-.25,miny-fw-.32,maxx+fw+.25,miny-fw+.02),{color:sill,kind:'water',t:.34}),0,0,z+t/2+.17)}

/* ---- flere værktøjer: huse med dør og sted, skilte, malede mønstre, tråde og kroner ---- */
const HOUSE={},HOUSEG=[];
/* et hus er en gruppe; door = midt for døren (x,z), spot = hvor heksen stiller sig */
function house(name,door,spot){const g=new THREE.Group();g.userData.house=name;scene.add(g);HOUSE[name]={g,door,spot};HOUSEG.push(g);SPOTS[name]=spot;return g}
/* et skilt: plade, kant og bygningens egen skrift — mærket, så kvalitetstjekket kan finde det */
function plate(parent,name,text,font,w,h,{bg='#241632',fg='#f6e7c0',frame=null,goldText=false,size=h*.55,ls=0,x=0,y=0,z=0,shadow=null,stroke=null,sw=.12,extra=null,t=.2}={}){
  const g=new THREE.Group();put(parent,g,x,y,z);
  if(frame)put(g,piece(box(-w/2-.28,-.28,w/2+.28,h+.28),frame==='gold'?{mat:gold(),t:.14}:{color:frame,kind:'balsa',t:.16}),0,0,-.12);
  const m=piece(box(-w/2,0,w/2,h),{t,s:Math.min(60,1100/w),base:'card',paint:P=>{P.flat(bg);P.text(text,0,h/2+size*.04,size,fg,{font,ls,gold:goldText,shadow,stroke,sw});extra&&extra(P)}});
  m.userData.sign=name;g.add(m);return g}
/* malede mønstre på akvarelpapir */
function boards(P,region,color,{h=.9,dir='h',ink=.25}={}){P.wash(color,region,{grain:.25,clouds:8,edge:.35});const g=P.g;g.save();P.clipTo(g,region);P.hc.save();P.clipTo(P.hc,region);
  if(dir==='h')for(let y=P.miny;y<P.maxy;y+=h){P.flat(shade(hexOf(color),-.18),box(P.minx,y,P.maxx,y+h*.22),.45);P.flat(shade(hexOf(color),R(-.05,.05)),box(P.minx,y,P.maxx,y+h),.25);P.score([[P.minx,y],[P.maxx,y]],{w:.07,ink})}
  else for(let x=P.minx;x<P.maxx;x+=h){P.flat(shade(hexOf(color),R(-.07,.05)),box(x,P.miny,x+h,P.maxy),.35);P.score([[x,P.miny],[x,P.maxy]],{w:.07,ink});for(let k=0;k<2;k++){const y=R(P.miny,P.maxy);P.pen([[x+h*.3,y],[x+h*.5,y+.2]],shade(hexOf(color),-.3),.04,.35)}}
  g.restore();P.hc.restore()}
function brickwork(P,region,color,{bw=1.5,bh=.62,tint=.12,ink=.3}={}){P.wash(color,region,{grain:.3,clouds:8,edge:.35});const g=P.g;g.save();P.clipTo(g,region);P.hc.save();P.clipTo(P.hc,region);
  for(let y=P.miny,r=0;y<P.maxy;y+=bh,r++)for(let x=P.minx-(r%2?bw/2:0);x<P.maxx;x+=bw){const b=box(x+.05,y+.05,x+bw-.05,y+bh-.05);P.flat(shade(hexOf(color),R(-tint,tint*.5)),b,.4);P.score([...b,b[0]],{w:.07,ink})}
  g.restore();P.hc.restore()}
/* en tråd/snor i rummet */
function cord(parent,pts,r=.05,color='#e9e4d8'){const c=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p)));const m=new THREE.Mesh(new THREE.TubeGeometry(c,Math.max(8,pts.length*8),r,5,false),paperMat(color,'card'));m.castShadow=true;parent.add(m);return m}
/* en bulet krone/sky: cirkel med buer langs kanten */
function puff(cx,cy,rx,ry,n=9,bump=.22,seed=0){const o=[];const ph=R(TAU);for(let i=0;i<n;i++){const a0=i/n*TAU+ph,a1=(i+1)/n*TAU+ph,am=(a0+a1)/2,k=1+R(-.08,.08);
  const p0=[cx+Math.cos(a0)*rx,cy+Math.sin(a0)*ry],p1=[cx+Math.cos(a1)*rx,cy+Math.sin(a1)*ry],bx=cx+Math.cos(am)*rx*(1+bump)*k,by=cy+Math.sin(am)*ry*(1+bump)*k;
  for(let j=0;j<6;j++){const t=j/6,u=1-t;o.push([u*u*p0[0]+2*u*t*bx+t*t*p1[0],u*u*p0[1]+2*u*t*by+t*t*p1[1]])}}return o}
/* et udklippet blad */
const leafPts=(x,y,l,w,a)=>{const o=[];for(let i=0;i<=8;i++){const t=i/8,yy=-l/2+t*l,xx=Math.sin(t*Math.PI)*w/2;o.push([xx,yy])}for(let i=7;i>0;i--){const t=i/8,yy=-l/2+t*l,xx=-Math.sin(t*Math.PI)*w/2;o.push([xx,yy])}return o.map(([px,py])=>[x+px*Math.cos(a)-py*Math.sin(a),y+px*Math.sin(a)+py*Math.cos(a)])};
/* samler alle de faste papstykker i en gruppe til få store stykker, så grafikchippen får færre ting at tegne. Papir af samme slags samles, selv om farven er forskellig:
   farven flyttes ud i hjørnerne af stykket. Selvlysende, metal og malede stykker samles kun med deres egne. Én samling pr. stykke vej (celle), så det, der er uden for billedet, stadig springes over.
   Stykker, der bevæger sig, skal markeres med userData.levende (eller ligge under en gruppe, der er det); figurer, tekster og lysskær røres ikke */
const FAM=new Map();
function famMat(m){if(m.userData.own||m.vertexColors||(m.emissive&&(m.emissive.r+m.emissive.g+m.emissive.b)>0)||m.metalness>0||m.transparent)return{k:m.uuid,m,farve:null};
  const k='f'+(m.map?m.map.uuid:'-')+(m.bumpMap?m.bumpMap.uuid:'-')+m.bumpScale+'|'+m.roughness+'|'+m.side;let f=FAM.get(k);if(!f){f=m.clone();f.color.set(1,1,1);f.vertexColors=true;f.userData.fam=true;FAM.set(k,f)}return{k,m:f,farve:m.color}}
/* bygger én geometri af flere stykker (hver med sin matrix og sine papirfamilier); trekanter med samme materiale lægges i samme tegning */
function famGeo(dele){const P=[],N=[],U=[],C=[],I=[],tri=new Map(),nM=new THREE.Matrix3(),v=new THREE.Vector3();
  for(const{g,M,fam}of dele){const pa=g.attributes.position,na=g.attributes.normal,ua=g.attributes.uv;if(M)nM.getNormalMatrix(M);
    const idx=g.index?g.index.array:null,cnt=idx?idx.length:pa.count,gs=g.groups.length?g.groups:[{start:0,count:cnt,materialIndex:0}];
    for(const q of gs){const f=fam[Math.min(q.materialIndex||0,fam.length-1)],fc=f.farve,map=new Map();let L=tri.get(f.m);if(!L)tri.set(f.m,L=[]);
      for(let j=q.start;j<q.start+q.count;j++){const i=idx?idx[j]:j;let ni=map.get(i);if(ni===undefined){ni=P.length/3;map.set(i,ni);
        v.fromBufferAttribute(pa,i);if(M)v.applyMatrix4(M);P.push(v.x,v.y,v.z);v.fromBufferAttribute(na,i);if(M)v.applyMatrix3(nM).normalize();N.push(v.x,v.y,v.z);U.push(ua.getX(i),ua.getY(i));if(fc)C.push(fc.r,fc.g,fc.b);else C.push(1,1,1)}L.push(ni)}}}
  const G=new THREE.BufferGeometry(),mats=[];G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));G.setAttribute('color',new THREE.Float32BufferAttribute(C,3));
  for(const[m,L]of tri){if(!L.length)continue;G.addGroup(I.length,L.length,mats.length);mats.push(m);for(const x of L)I.push(x)}
  G.setIndex(P.length/3>65535?new THREE.Uint32BufferAttribute(I,1):new THREE.Uint16BufferAttribute(I,1));if(mats.length===1)G.clearGroups();G.computeBoundingSphere();G.computeBoundingBox();return{G,mat:mats.length===1?mats[0]:mats}}
const famOk=o=>{const g=o.geometry;if(!o.isMesh||o.isSkinnedMesh||o.isInstancedMesh||!g||!g.attributes.position||!g.attributes.normal||!g.attributes.uv||Object.keys(g.attributes).length!==3)return null;
  const mats=Array.isArray(o.material)?o.material:[o.material];if(mats.some(m=>!m||!m.isMeshStandardMaterial))return null;return mats.map(famMat)};
/* hvert stykke papir tegnes normalt i tre omgange (forside, bagside, kant). Her bliver det til én omgang, når de tre er samme slags papir; stykkerne bliver ved med at kunne bevæge sig hver for sig.
   Bruges kun, hvor farverne ikke skiftes undervejs */
/* får stykket senere nyt papir (fx prikkerne i Boblepops sigtelinje, der skifter farve), får det sin oprindelige form tilbage, så det nye papir sidder rigtigt */
function enFarve(root){let n=0;root.traverse(o=>{if(o.userData.enFarve||!Array.isArray(o.material))return;const fam=famOk(o);if(!fam)return;const{G,mat}=famGeo([{g:o.geometry,M:null,fam}]);
    for(const x of[].concat(mat))x.userData.fam=true;const org=o.geometry,nM=[].concat(mat).length;o.geometry=G;let m_=mat;Object.defineProperty(o,'material',{configurable:true,enumerable:true,get(){return m_},set(v){const a=[].concat(v);o.geometry=a.length===nM&&a.every(x=>x&&x.userData.fam)?G:org;m_=v}});o.userData.enFarve=1;n++});return n}
function samlStatisk(root,{celle=240}={}){root.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(root.matrixWorld).invert(),B={},ud=[];
  const ok=o=>{for(let p=o;p&&p!==root;p=p.parent)if(p.userData.levende)return false;return true};
  root.traverse(o=>{if(!o.visible||o.userData.ryd||!ok(o))return;const fam=famOk(o);if(!fam)return;const g=o.geometry;
    const M=new THREE.Matrix4().multiplyMatrices(inv,o.matrixWorld),c=new THREE.Vector3();if(!g.boundingBox)g.computeBoundingBox();g.boundingBox.getCenter(c).applyMatrix4(M);
    const key=fam.map(f=>f.k).join('|')+'#'+Math.floor(c.x/celle)+(o.castShadow?'s':'')+(o.receiveShadow?'r':'');(B[key]=B[key]||{cast:o.castShadow,recv:o.receiveShadow,dele:[]}).dele.push({g,M,fam,o})});
  let n=0;for(const k in B){const b=B[k];if(b.dele.length<2)continue;const{G,mat}=famGeo(b.dele);const m=new THREE.Mesh(G,mat);m.castShadow=b.cast;m.receiveShadow=b.recv;m.userData.samlet=true;root.add(m);n++;for(const{o}of b.dele)ud.push(o)}
  const brugt=new Set();for(const o of ud){o.parent.remove(o);brugt.add(o.geometry)}root.traverse(o=>{if(o.geometry)brugt.delete(o.geometry)});for(const g of brugt)g.dispose();
  const tom=[];root.traverse(o=>{if(o!==root&&!o.isMesh&&!o.isSprite&&!o.isLight&&o.children.length===0&&!o.userData.levende)tom.push(o)});for(const o of tom)o.parent&&o.parent.remove(o);
  return{efter:n}}
/* til figurer, der bevæger sig led for led: de stykker, der sidder fast på det samme led, samles til ét. Leddene selv og alt, der er navngivet i skaan (øjenlåg, kugler og lign.), røres ikke */
function samlStiv(root,skaan=[]){const S=new Set();for(const x of skaan)if(x)for(const k in x){const v=x[k];if(v&&v.isObject3D)S.add(v);else if(Array.isArray(v))for(const w of v)if(w&&w.isObject3D)S.add(w)}
  const noder=[];root.traverse(o=>{if(!o.isMesh)noder.push(o)});let n=0;
  for(const p of noder){const dele=[];for(const c of p.children){if(!c.isMesh||!c.visible||S.has(c)||c.userData.ryd||!Array.isArray(c.material))continue;const mats=Array.isArray(c.material)?c.material:[c.material];if(mats.some(m=>m&&m.transparent))continue;const fam=famOk(c);if(!fam)continue;c.updateMatrix();dele.push({g:c.geometry,M:c.matrix.clone(),fam,o:c})}
    if(dele.length<2)continue;const{G,mat}=famGeo(dele);const m=new THREE.Mesh(G,mat);m.castShadow=dele[0].o.castShadow;m.receiveShadow=dele[0].o.receiveShadow;m.userData.noShadow=dele[0].o.userData.noShadow;m.userData.enFarve=1;
    const i=p.children.indexOf(dele[0].o);for(const d of dele)p.remove(d.o);p.add(m);p.children.splice(p.children.indexOf(m),1);p.children.splice(Math.min(i,p.children.length),0,m);n++}
  enFarve(root);return n}
