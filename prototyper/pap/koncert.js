/* ============ Koncertsalen indefra: et papirteater med gnome-band, fløjlstæppe og publikum ============
   Salen bages én gang. Bandet, tæppet, kulisserne og lyset ligger i det levende lag, så man kan ønske en sang. */
const scene=new THREE.Scene(),live=new THREE.Scene();scene.background=new THREE.Color('#120a14');
{let env=(typeof ctx!=='undefined')?ctx.env:null;/* i spillet lånes byens omgivelseslys */if(!env){const e=tx(makeEnv(),true);e.mapping=THREE.EquirectangularReflectionMapping;const pm=new THREE.PMREMGenerator(renderer);env=pm.fromEquirectangular(e).texture;pm.dispose();e.dispose()}scene.environment=env;live.environment=env;scene.environmentIntensity=live.environmentIntensity=.3;}
const key=new THREE.DirectionalLight('#ffd8b0',1.5);key.position.set(-30,80,140);key.target.position.set(0,20,0);scene.add(key,key.target);
key.castShadow=true;key.shadow.mapSize.set(4096,4096);Object.assign(key.shadow.camera,{left:-90,right:90,top:70,bottom:-20,near:40,far:320});key.shadow.bias=-.0004;key.shadow.normalBias=.05;key.shadow.radius=3;
scene.add(new THREE.HemisphereLight('#c9a8ff','#3a2018',.45));
const liveHemi=new THREE.HemisphereLight('#ffe2c0','#3a2018',.9);live.add(liveHemi);const liveKey=new THREE.DirectionalLight('#fff0dc',1.1);liveKey.position.set(-20,60,120);live.add(liveKey);
const SPOTS={},BUILD=[],HOUSE_=0;
const starPts=(x,y,r1,r2,rot=0)=>{const o=[];for(let i=0;i<10;i++){const a=Math.PI/2+rot+i/10*TAU,r=i%2?r2:r1;o.push([x+Math.cos(a)*r,y+Math.sin(a)*r])}return o};
const sm=(cp,seg=8)=>outline(cp,seg,0);
const pc=(parent,shape,o,z=0)=>put(parent,piece(shape,Object.assign({edge:o.mat?undefined:hexOf(shade(hexOf(o.color||o.ed||'#5a3040'),-.45))},o)),0,0,z);
const flatP=(parent,shape,o,x,y,z)=>{const m=piece(shape,o);m.rotation.x=-Math.PI/2;return put(parent,m,x,y,z)};
const glowSprite=(col,size,add=true)=>{const c=cv(64,64),g=c.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,col);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);const s=new THREE.Sprite(new THREE.SpriteMaterial({map:tx(c,true),transparent:true,depthWrite:false,blending:add?THREE.AdditiveBlending:THREE.NormalBlending}));s.scale.set(size,size,1);return s};
const GL=[];/* glød der flakker */
const OPEN={x0:-31,x1:31,y0:6,y1:40},ZW=6.2;/* scenens åbning og murens plan */

/* ---- salens væg med tapet, panel og pilastre; scenens åbning er skåret ud ---- */
BUILD.push(()=>{const W=box(-95,-2,95,72),hole=sm([[OPEN.x0,OPEN.y0-.1,1],[OPEN.x1,OPEN.y0-.1,1],[OPEN.x1,OPEN.y1-3],[OPEN.x1-4,OPEN.y1],[0,OPEN.y1+2.4],[OPEN.x0+4,OPEN.y1],[OPEN.x0,OPEN.y1-3]],6);
  for(const sh of clip([W],[hole],'diff'))put(scene,piece(sh,{t:.6,s:8,cap:1800,paint:P=>{P.wash('#5a1a2c',W,{top:'#3a1022',edge:0,clouds:14});
      for(let y=12;y<72;y+=6)for(let x=-95+((y/6)%2?3:0);x<95;x+=6){const d=[[x,y-1.6],[x+1.1,y],[x,y+1.6],[x-1.1,y]];P.fill(d,'#7a2a3e',.55);P.fill(circ(x,y,.35,.35,8),'#c9a04a',.45)}
      P.wash('#3a2010',box(-96,-3,96,10),{alpha:.95,edge:0,mode:'source-over',clouds:6});for(let x=-94;x<95;x+=8){P.score([...box(x+.6,1.2,x+7.4,8.4),[x+.6,1.2]],{w:.12,ink:.4,dark:'#1a0c06'})}}}),0,0,ZW);
  pieces(ring(hole,1.6),{mat:gold(),t:.5},scene,0,0,ZW+.5);pieces(ring(grow(hole,1.6)[0].outer,.7),{color:'#7a1a2a',kind:'water',t:.4},scene,0,0,ZW+.45);
  pieces(ring(hole,.45),{color:'#3a1a10',t:.3},scene,0,0,ZW+.75);
  /* lyre-skjoldet over scenen */
  pc(scene,circ(0,OPEN.y1+3.4,7.2,3.4,48),{mat:gold(),t:.3},ZW+.9);pc(scene,circ(0,OPEN.y1+3.4,6.4,2.7,48),{color:'#2a0e18',t:.3},ZW+1);
  {const L=[];L.push(thick([curve([[-2.2,OPEN.y1+1.4],[-3,OPEN.y1+3.6],[-1.6,OPEN.y1+5.4]],8),curve([[2.2,OPEN.y1+1.4],[3,OPEN.y1+3.6],[1.6,OPEN.y1+5.4]],8),[[-1.8,OPEN.y1+1.6],[1.8,OPEN.y1+1.6]],[[-1.3,OPEN.y1+5],[1.3,OPEN.y1+5]]],.28));for(const x of[-.7,0,.7])L.push(thick([[[x,OPEN.y1+1.7],[x,OPEN.y1+4.9]]],.06));for(const s of L)pieces(s,{mat:gold(),t:.1},scene,0,0,ZW+1.2)}
  /* pilastre på hver side af scenen, med lamper */
  for(const s of[-1,1]){const x=s*(OPEN.x1+6);pc(scene,box(x-2.4,0,x+2.4,58),{color:'#4a2a18',kind:'balsa',t:.8},ZW+.5);pc(scene,box(x-2.9,56,x+2.9,58.6),{mat:gold(),t:1},ZW+.7);pc(scene,box(x-2.9,0,x+2.9,2.4),{mat:gold(),t:1},ZW+.7);
    for(let y=4;y<55;y+=6.5)pc(scene,box(x-1.4,y,x+1.4,y+5),{color:'#5a3420',kind:'balsa',t:.2},ZW+1);
    pc(scene,sm([[x-1.2,30],[x+1.2,30],[x+1.6,33.4],[x,35],[x-1.6,33.4]],5),{mat:gold(),t:.6},ZW+1.3);pc(scene,box(x-.9,31,x+.9,33.6),{t:.05,mat:paperMat('#fff2d0','tissue',{glow:'#ffcf7a',gi:2})},ZW+1.55);
    GL.push({p:new THREE.Vector3(x,32.4,ZW+2.2),c:'rgba(255,210,140,.9)',s:9})}
  /* scenens forkant og gulv */
  pc(scene,box(OPEN.x0-1,0,OPEN.x1+1,OPEN.y0),{t:.5,s:14,paint:P=>{P.wash('#5a3420',null,{edge:0});for(let x=OPEN.x0;x<OPEN.x1;x+=2.4)P.score([[x,0],[x,6]],{w:.1,ink:.4,dark:'#1a0c06'});P.wash('#2a1408',box(-40,-1,40,1.2),{alpha:.5,edge:0})}},8.2);
  pc(scene,box(OPEN.x0-1.2,OPEN.y0-.6,OPEN.x1+1.2,OPEN.y0+.2),{mat:gold(),t:.6},8.5);
  flatP(scene,box(OPEN.x0-1,-8.4,OPEN.x1+1,16),{t:.3,s:12,paint:P=>{P.wash('#8a5a34',null,{edge:0,top:'#a06c3e'});for(let y=-16;y<9;y+=1.6){P.score([[-40,y],[40,y]],{w:.08,ink:.35,dark:'#3a1a08'});for(let x=-40+R(0,8);x<40;x+=R(6,12))P.score([[x,y],[x,y+1.6]],{w:.06,ink:.3,dark:'#3a1a08'})}}},0,OPEN.y0,0);
  /* fodlys i messingskåle */
  for(let k=0;k<9;k++){const x=mix(OPEN.x0+3,OPEN.x1-3,k/8);pc(scene,sm([[x-1.3,OPEN.y0-.2],[x+1.3,OPEN.y0-.2],[x+1,OPEN.y0+.9],[x-1,OPEN.y0+.9]],4),{mat:gold(),t:.8},8.9);GL.push({p:new THREE.Vector3(x,OPEN.y0+1.1,9.1),c:'rgba(255,230,170,.9)',s:5})}
  {const L=new THREE.PointLight('#ffd9a0',160,60,2);put(scene,L,0,10,14)}
  /* salens gulv: tæppe */
  flatP(scene,box(-95,-80,95,-6),{color:'#4a1420',kind:'water',t:.3},0,0,0)});

/* ---- ophængte kulisser (bagved) og den faste kappe med frynser foran ---- */
BUILD.push(()=>{for(const s of[-1,1])for(const[z,w,c]of[[-4,4.2,'#3a0e1c'],[-10,4.6,'#2e0a16']]){const x=s*(OPEN.x1-w/2+1);pc(scene,sm([[x-w/2,OPEN.y0],[x+w/2,OPEN.y0],[x+w/2,OPEN.y1+2],[x-w/2,OPEN.y1+2]],2),{t:.2,s:10,paint:P=>{P.wash(c,null,{edge:0});for(let k=0;k<5;k++)P.wash(shade(c,.15),box(x-w/2+k*w/5,0,x-w/2+k*w/5+w/10,50),{alpha:.5,edge:.4})}},z)}
  const v=[[OPEN.x1+1,OPEN.y1+3],[OPEN.x0-1,OPEN.y1+3]];for(let k=0;k<=7;k++){const x0=mix(OPEN.x0-1,OPEN.x1+1,k/7),x1=mix(OPEN.x0-1,OPEN.x1+1,(k+1)/7);if(k===7)break;for(let i=0;i<=8;i++){const t=i/8;v.push([mix(x0,x1,t),OPEN.y1-2.2-Math.sin(t*Math.PI)*3.2])}}
  const swag=toCCW(v);pc(scene,swag,{t:.25,s:16,paint:P=>{P.wash('#a0142a',swag,{top:'#c02838',edge:.6,clouds:6});for(let k=0;k<7;k++){const x0=mix(OPEN.x0-1,OPEN.x1+1,k/7),x1=mix(OPEN.x0-1,OPEN.x1+1,(k+1)/7);for(const d of[.3,.6,.9])P.score(curve([[x0,OPEN.y1+1-d*2],[(x0+x1)/2,OPEN.y1-1-d*3.2],[x1,OPEN.y1+1-d*2]],8),{w:.1,ink:.4,dark:'#4a0610'})}}},6.4);
  for(let k=0;k<7;k++){const x0=mix(OPEN.x0-1,OPEN.x1+1,k/7),x1=mix(OPEN.x0-1,OPEN.x1+1,(k+1)/7),f=[];for(let i=0;i<=8;i++){const t=i/8;f.push([mix(x0,x1,t),OPEN.y1-2.2-Math.sin(t*Math.PI)*3.2])}pieces(thick([f],.35),{mat:gold(),t:.15},scene,0,0,6.65);
    pc(scene,sm([[x1-.45,OPEN.y1-1.6],[x1+.45,OPEN.y1-1.6],[x1+.6,OPEN.y1-3.6],[x1,OPEN.y1-4.2],[x1-.6,OPEN.y1-3.6]],4),{mat:gold(),t:.4},6.8)}});

/* ---- logerne på siderne og lysekroner ---- */
BUILD.push(()=>{for(const s of[-1,1]){const cx=s*58;
    pc(scene,box(cx-16,20,cx+16,40),{color:'#140810',t:.3},ZW+.2);
    for(let k=0;k<6;k++){const x=cx-12+k*4.8,hd=[...circ(x,31.6,1.25,1.4,20)];const hat=k%3===0?[[x-2.2,32.6],[x+2.2,32.6],[x,36.6]]:k%3===1?box(x-1.1,32.4,x+1.1,34.8):[[x-1.6,32.4],[x+1.6,32.4],[x+1.2,33.4],[x-1.2,33.4]];pieces(clip([hd,sm([[x-2.6,26],[x+2.6,26],[x+2,29.4],[x,30.4],[x-2,29.4]],4),hat],[],'union'),{color:'#22101e',t:.1,edge:'#5a3a6a'},scene,0,0,ZW+.5)}
    const rail=sm([[cx-17,19],[cx+17,19],[cx+17.4,22],[cx+16,27.6],[cx,28.6],[cx-16,27.6],[cx-17.4,22]],6);pc(scene,rail,{t:.6,s:14,paint:P=>{P.wash('#7a1a2a',rail,{top:'#9a2436',edge:.5});for(let x=cx-15;x<cx+16;x+=3)P.fill(circ(x,23.4,.9,1.4,16),'#c9a04a',.6)}},ZW+1.4);
    pieces(thick([curve([[cx-17.4,27.8],[cx,28.9],[cx+17.4,27.8]],10)],.4),{mat:gold(),t:.3},scene,0,0,ZW+1.8);
    for(const e of[-1,1]){const dx=cx+e*15,dr=sm([[dx-e*1.5,40],[dx+e*2,40],[dx+e*2.4,29],[dx+e*.6,30.6],[dx-e*.2,36]],6);pc(scene,toCCW(dr),{color:'#a0142a',kind:'water',t:.25},ZW+1)}
    const top=toCCW([[cx-17,40.6],[cx+17,40.6],[cx+17,38],[cx+8,35.4],[cx,36.6],[cx-8,35.4],[cx-17,38]]);pc(scene,top,{color:'#8a1224',kind:'water',t:.3},ZW+1.1);pieces(thick([[[cx-17,38],[cx-8,35.4],[cx,36.6],[cx+8,35.4],[cx+17,38]]],.25),{mat:gold(),t:.12},scene,0,0,ZW+1.3)}
  /* lysekroner */
  for(const s of[-1,1]){const g=new THREE.Group();put(scene,g,s*42,56,22);cord(g,[[0,0,0],[0,20,0]],.08,'#c9a04a');
    pc(g,circ(0,-1,1.2,1.2,20),{mat:gold(),t:1.2},0);pieces(thick([curve([[-7,-1.6],[-3.6,-3.4],[0,-2.4],[3.6,-3.4],[7,-1.6]],10)],.3),{mat:gold(),t:.6},g,0,0,0);
    for(const x of[-7,-3.6,0,3.6,7]){const y=x===0?-2.4:Math.abs(x)>5?-1.6:-3.4;pc(g,box(x-.3,y,x+.3,y+1.6),{color:'#f6efe0',kind:'water',t:.6},.2);pc(g,circ(x,y,.7,.25,12),{mat:gold(),t:.8},.1);GL.push({p:new THREE.Vector3(s*42+x,56+y+2.1,22.6),c:'rgba(255,220,150,.95)',s:4.2,f:1})}
    for(let k=0;k<7;k++){const x=-6+k*2;cord(g,[[x,-2.6,.3],[x,-4.6-Math.abs(x)*.12,.3]],.04,'#e8f2ff');pc(g,sm([[x-.25,-4.8-Math.abs(x)*.12],[x+.25,-4.8-Math.abs(x)*.12],[x,-5.6-Math.abs(x)*.12]],3),{color:'#dff2ff',t:.15},.3)}
    const L=new THREE.PointLight('#ffcf8a',90,50,2);put(g,L,0,-2,2);g.traverse(m=>{if(m.isMesh)m.castShadow=false})}});

/* ---- publikum ved små borde med lamper (forrest i billedet) ---- */
BUILD.push(()=>{const SIL='#170c18',EDGE='#5a3a6a';
  const person=(x,z,k,kind)=>{const g=new THREE.Group();put(scene,g,x,0,z);g.scale.setScalar(k);const hd=circ(0,9.6,1.6,1.8,24),body=sm([[-3.6,0],[3.6,0],[3.2,6.4],[1.6,7.8],[0,8.1],[-1.6,7.8],[-3.2,6.4]],5);
    const hats={heks:[[-3.2,10.6],[3.2,10.6],[.6,14.8],[1.8,15.6],[-.4,14.6]],top:box(-1.3,10.6,1.3,13.8).concat([[1.3,10.6]]).slice(0,4),horn:null,bowler:circ(0,11,1.9,1.2,18),knold:circ(0,11.6,1,1,16),ører:null};
    const parts=[hd,body];if(kind==='top'){parts.push(box(-1.4,10.6,1.4,14),box(-2.4,10.5,2.4,11.1))}else if(kind==='horn'){parts.push(sm([[-1.2,10.6],[-2.6,13.4],[-.5,11]],3),sm([[1.2,10.6],[2.6,13.4],[.5,11]],3))}else if(kind==='ører'){parts.push(sm([[-1.6,10],[-2.2,12.6],[-.6,10.8]],3),sm([[1.6,10],[2.2,12.6],[.6,10.8]],3))}else if(hats[kind])parts.push(toCCW(hats[kind]));
    pieces(clip(parts.map(toCCW),[],'union'),{color:SIL,t:.2,edge:EDGE},g,0,0,0)};
  const table=(x,z,k=1)=>{const g=new THREE.Group();put(scene,g,x,0,z);g.scale.setScalar(k);const top=new THREE.Mesh(new THREE.CylinderGeometry(4.2,4.2,.3,32),paperMat('#efe2c8','card'));top.castShadow=top.receiveShadow=true;put(g,top,0,6.6,0);
    const cl=new THREE.Mesh(new THREE.CylinderGeometry(4.25,4.6,1.6,32,1,true),paperMat('#6a1424','card'));cl.material=cl.material.clone();cl.material.side=THREE.DoubleSide;put(g,cl,0,6,0);
    stick(g,0,0,6.4,0,.5,'#2a1810');pc(g,sm([[-.8,6.8],[.8,6.8],[.5,7.6],[.3,8.6],[-.3,8.6],[-.5,7.6]],4),{mat:gold(),t:.8},0);pc(g,sm([[-1.6,8.6],[1.6,8.6],[1,10.4],[-1,10.4]],3),{t:.05,mat:paperMat('#ffe6c0','tissue',{glow:'#ff9a5a',gi:1.6})},.1);
    GL.push({p:new THREE.Vector3(x,9.6*k,z+.6),c:'rgba(255,170,110,.85)',s:7*k,f:1})};
  const kinds=['heks','top','bowler','horn','knold','ører'];
  for(const[z,xs,k]of[[20,[-72,-50,-30,30,50,72],.72],[36,[-62,-38,-14,14,38,62],.86]]){for(const x of xs){table(x,z,k*.9);person(x-4.8*k,z-2,k,kinds[Math.floor(R(kinds.length))]);person(x+4.6*k,z-1.6,k*.96,kinds[Math.floor(R(kinds.length))])}}});

/* ---- scenen har dybde: trommerne står på en forhøjning bagerst, bassen på en lavere til højre, sang og guitar forrest ---- */
/* trommesættet og DJ-pulten skifter med stilen (hiphop: Jægeren er DJ) */
let KIT=null,DJ=null;
/* bukket sættes, når scenen er bygget; ønskerne kalder det, når en sang er slut */
let buk=()=>{};
const MARK=[{x:-14,z:2.6,ex:-1},{x:3,z:3.6,ex:1},{x:-3,z:-7.8,ex:-1},{x:15.5,z:-4.2,ex:1}];
const RIS=[{x0:-9.4,x1:3.4,z0:-11,z1:-4.2,h:2.6},{x0:9.6,x1:21.4,z0:-8,z1:-1.4,h:1.4}];
const floorY=(x,z)=>{for(const r of RIS)if(x>r.x0&&x<r.x1&&z>r.z0&&z<r.z1+.4)return r.h;return 0};
BUILD.push(()=>{for(const r of RIS){pc(scene,box(r.x0,OPEN.y0,r.x1,OPEN.y0+r.h),{t:.3,s:20,paint:P=>{P.wash('#5a1a2c',null,{edge:0,top:'#7a2238'});P.pen([[r.x0,OPEN.y0+r.h-.25],[r.x1,OPEN.y0+r.h-.25]],'#c9a04a',.12,.9);for(let x=r.x0+.8;x<r.x1;x+=1.6)P.fill(starPts(x,OPEN.y0+r.h*.45,.32,.13),'#c9a04a',.7)}},r.z1);
    flatP(scene,box(r.x0,-r.z1,r.x1,-r.z0),{color:'#6a4426',kind:'balsa',t:.2},0,OPEN.y0+r.h,0)}
  /* trommesættet står fast på forhøjningen */
  {const dk=new THREE.Group();KIT=dk;put(live,dk,-3,OPEN.y0+RIS[0].h,-5.6);dk.scale.setScalar(.74);pc(dk,circ(0,3,2.8,2.8,40),{color:'#efe6d8',kind:'water',t:.6},0);pc(dk,ring(circ(0,3,2.8,2.8,40),.35)[0],{color:'#b0283a',t:.65},.05);pc(dk,circ(0,3,1.1,.8,24),{color:'#d84a4a',t:.08},.35);pc(dk,box(-.25,2,.25,3),{color:'#efe3c8',t:.06},.36);
    for(const sx of[-1,1]){pc(dk,circ(sx*3.6,5.6,1.2,.6,20),{color:'#efe6d8',kind:'water',t:.5},-.2);pc(dk,circ(sx*4.6,8.6,1.7,.28,20),{mat:gold(),t:.15},-.3);stick(dk,sx*4.6,0,8.4,-.3,.12,'#8a8a96')}}
  /* sangeren holder selv mikrofonen */
});

/* ============ det levende lag: kulisser, tæppe, band og lys ============ */
/* sangene: hver har sit bagtæppe, sine farver på hatte og trøjer, sit lys og en lille ting på gnomerne */
const STY={
  hygge:{n:'Hyggelig',hats:['#e05a8a','#3b6fd1','#f2c230','#2f8f86'],tun:['#3f7a4a','#c25a2e','#7a4fb0','#b0283a'],light:'#ffe2b0',bd:'nat',acc:null},
  rock:{n:'Rock',hats:['#1a1a22','#2a1a2e','#1a1a22','#3a1218'],tun:['#2a2a32','#5a1020','#2a2a32','#1a1a22'],light:'#ff4a7a',bd:'rock',acc:['nitter']},
  disko:{n:'Disko',tun:['#f2f2ff','#ff5ab4','#5ae0ff','#ffd23a'],light:'#c87aff',bd:'disko',acc:['glimmer','briller','krave'],hats:['#3a2a20','#e8843a','#7a3ab8','#e0457a']},
  hawaii:{n:'Hawaii',hats:['#f2a03a','#3ac0a0','#ff6a5a','#f2d23a'],tun:['#ff6a5a','#3ac0a0','#f2a03a','#5aa0ff'],light:'#ffb070',bd:'solnedgang',acc:['krans','blomsterskjorte']},
  klassisk:{n:'Klassisk',hats:['#1a1a2a','#1a1a2a','#1a1a2a','#1a1a2a'],tun:['#1a1a2a','#20203a','#1a1a2a','#20203a'],light:'#bcd4ff',bd:'klassisk',acc:'butterfly'},
  country:{n:'Country',hats:['#a0642a','#7a4a22','#c08040','#8a5a2a'],tun:['#c03a2a','#3a5aa0','#c08a3a','#5a8a3a'],light:'#ffc070',bd:'lade',acc:'halstørklæde'},
  hiphop:{n:'Hiphop',hats:['#c8202e','#5a5a68','#3a5a2e','#f4eef6'],tun:['#1c1c24','#3c3c4a','#2a2e26','#262a4a'],light:'#d8b4ff',bd:'hiphop',acc:['sneakers']}};
let cur='hygge';
const BD={},BAND=[],SPOT=[];let curtain=null;
/* ---- bagtæpperne ---- */
function backdrop(kind){const g=new THREE.Group();put(live,g,0,0,-14);g.visible=false;const W=box(OPEN.x0-2,OPEN.y0,OPEN.x1+2,OPEN.y1+3);
  const sky=(top,bot,extra)=>pc(g,W,{t:.2,s:12,base:'water',paint:P=>{P.wash(bot,W,{top,edge:0,clouds:10});extra&&extra(P)}},0);
  if(kind==='nat'){sky('#14183a','#4a3a7a',P=>{for(let i=0;i<70;i++)P.fill(rnd()<.7?circ(R(-33,33),R(18,43),.12,.12,6):starPts(R(-33,33),R(22,43),.45,.17,R(1)),'#f6e7c0',R(.5,.9))});
    pc(g,circ(19,34,4,4,40),{color:'#f2e6c0',kind:'water',t:.15},.2);
    for(const[y,c,a,ph,z]of[[16,'#2a4a3a',3,.5,.4],[12,'#3a6a48',2.4,2,.6]]){const cp=[[OPEN.x1+2,OPEN.y0],[OPEN.x1+2,y]];for(let x=OPEN.x1;x>OPEN.x0-2;x-=2)cp.push([x,y+a*Math.sin(x*.12+ph)]);cp.push([OPEN.x0-2,y],[OPEN.x0-2,OPEN.y0]);pc(g,toCCW(cp),{color:c,kind:'water',t:.15},z)}
    for(const[x,s,c]of[[-24,1.2,'#e05a5a'],[-18,.8,'#7fd6ff'],[24,1,'#c9a0ff']]){pc(g,box(x-.4*s,OPEN.y0,x+.4*s,OPEN.y0+3*s),{color:'#efe3c8',kind:'water',t:.15},.8);const cap=[];for(let i=0;i<=12;i++){const a=i/12*Math.PI;cap.push([x+Math.cos(a)*2*s,OPEN.y0+3*s+Math.sin(a)*1.6*s])}pc(g,toCCW(cap),{color:c,t:.15},.85)}}
  if(kind==='rock'){sky('#0a0a14','#3a0a1e');for(const[x,y,k]of[[-20,30,1],[18,33,1.2],[2,38,.8]])pc(g,sm([[x-1,y+4*k],[x+2*k,y+4*k],[x+.4*k,y+1*k],[x+2.2*k,y+1*k],[x-1.6*k,y-4.4*k],[x-.2*k,y-.4*k],[x-2*k,y-.4*k]],2),{t:.05,mat:paperMat('#fff0a0','tissue',{glow:'#ffe23a',gi:2.2})},.3);
    for(let i=0;i<12;i++)pc(g,starPts(R(-30,30),R(12,42),R(.6,1.2),.3,R(1)),{t:.05,mat:paperMat('#ffd0f0','tissue',{glow:'#ff3a9a',gi:1.6})},.25)}
  if(kind==='disko'){sky('#200a3a','#6a1a7a',P=>{for(let i=0;i<120;i++)P.fill(circ(R(-33,33),R(8,43),R(.3,.7),R(.3,.7),10),['#ff5ab4','#5ae0ff','#ffd23a','#9a5aff'][i%4],.7)});
    const ball=new THREE.Mesh(new THREE.SphereGeometry(3,32,20),new THREE.MeshStandardMaterial({color:'#eef0ff',metalness:.55,roughness:.22,flatShading:true,emissive:'#5a4a8a',emissiveIntensity:.6}));put(g,ball,0,29.5,4);g.userData.ball=ball;cord(g,[[0,32.5,4],[0,46,4]],.06,'#c9a04a')}
  if(kind==='solnedgang'){sky('#ff8a5a','#ffd28a');pc(g,circ(0,15,9,9,48),{t:.1,mat:paperMat('#fff0c0','tissue',{glow:'#ffb04a',gi:1.3})},.2);pc(g,toCCW([[OPEN.x0-2,OPEN.y0],[OPEN.x1+2,OPEN.y0],[OPEN.x1+2,11],[OPEN.x0-2,11]]),{color:'#2a7aa0',kind:'water',t:.15},.4);
    for(const[x,s]of[[-22,1],[24,1.15]]){pieces(thick([curve([[x,OPEN.y0],[x+1.2*s,OPEN.y0+10*s],[x+2.4*s,OPEN.y0+17*s]],8)],.5*s),{color:'#3a2418',t:.15},g,0,0,.6);for(let k=0;k<6;k++){const a=k/6*Math.PI*2;pc(g,leafPts(x+2.4*s+Math.cos(a)*3*s,OPEN.y0+17*s+Math.sin(a)*1.6*s,6*s,1.5*s,a+Math.PI/2),{color:'#1a3a24',t:.1},.65)}}}
  if(kind==='klassisk'){sky('#1a2a5a','#3a5a9a');for(const x of[-22,-11,11,22]){pc(g,box(x-1.6,OPEN.y0,x+1.6,36),{t:.2,s:20,paint:P=>{P.wash('#e8e2f2',null,{edge:0});for(const d of[-.9,0,.9])P.score([[x+d,OPEN.y0],[x+d,36]],{w:.08,ink:.3,dark:'#8a86a0'})}},.4);pc(g,box(x-2.3,35,x+2.3,37),{color:'#e8e2f2',kind:'water',t:.3},.5)}
    pc(g,box(OPEN.x0-2,37,OPEN.x1+2,39),{color:'#e8e2f2',kind:'water',t:.3},.5)}
  if(kind==='lade'){sky('#ff9a5a','#ffd8a0');pc(g,toCCW([[OPEN.x0-2,OPEN.y0],[OPEN.x1+2,OPEN.y0],[OPEN.x1+2,13],[OPEN.x0-2,15]]),{color:'#c8a040',kind:'water',t:.15},.3);
    pc(g,[[10,OPEN.y0+5],[26,OPEN.y0+5],[26,OPEN.y0+14],[18,OPEN.y0+19],[10,OPEN.y0+14]],{t:.2,s:20,paint:P=>{boards(P,[[10,OPEN.y0+5],[26,OPEN.y0+5],[26,OPEN.y0+14],[18,OPEN.y0+19],[10,OPEN.y0+14]],'#a8382e',{dir:'v',h:1.1})}},.4);
    for(let x=-30;x<-6;x+=3)pc(g,box(x-.3,OPEN.y0,x+.3,OPEN.y0+4),{color:'#8a6a4a',kind:'balsa',t:.2},.6);pc(g,box(-30,OPEN.y0+2.6,-6,OPEN.y0+3.2),{color:'#8a6a4a',kind:'balsa',t:.2},.7)}
  if(kind==='hiphop'){sky('#0b0a24','#2a1850',P=>{for(let i=0;i<70;i++)P.fill(circ(R(-33,33),R(27,43),.11,.11,6),'#f6e7c0',R(.4,.9))});
    /* fuldmånen og den mørke skov bag graffitimuren */
    pc(g,circ(-21,32.6,3.4,3.4,48),{t:.1,mat:paperMat('#fff4d0','tissue',{glow:'#ffe6a0',gi:1.3})},.2);
    const gran=(x,y,s,c,z)=>{for(let k=0;k<3;k++){const yb=y+k*2.1*s,w=(2.5-k*.6)*s;pc(g,toCCW([[x-w,yb],[x+w,yb],[x,yb+3.3*s]]),{color:c,kind:'water',t:.12},z+k*.01)}};
    for(let x=-33;x<34;x+=4.4)gran(x+R(-1,1),25,R(1.1,1.6),'#141a34',.3);for(let x=-31;x<34;x+=5.2)gran(x+R(-1,1),24.5,R(.9,1.3),'#1c2846',.34);
    const mur=box(OPEN.x0-2,OPEN.y0,OPEN.x1+2,28.2);
    pc(g,mur,{t:.2,s:16,paint:P=>{brickwork(P,mur,'#4a3048',{bw:2.2,bh:1});const G2=P.g;
      const tag=(txt,x,y,sz,c1,c2,rot)=>{G2.save();G2.translate(P.X(x),P.Y(y));G2.rotate(rot);G2.font=`600 ${sz*P.s}px Fredoka, "Alegreya SC", sans-serif`;G2.textAlign='center';G2.textBaseline='middle';G2.lineJoin='round';G2.globalAlpha=1;
        G2.lineWidth=sz*.3*P.s;G2.strokeStyle='#120820';G2.strokeText(txt,0,0);const gr=G2.createLinearGradient(0,-sz*.45*P.s,0,sz*.45*P.s);gr.addColorStop(0,c1);gr.addColorStop(1,c2);G2.fillStyle=gr;G2.fillText(txt,0,0);G2.lineWidth=sz*.05*P.s;G2.strokeStyle='rgba(255,255,255,.75)';G2.strokeText(txt,-sz*.03*P.s,-sz*.04*P.s);G2.restore()};
      tag('BENHÅRD',-14.5,25.4,4.4,'#ff7ad8','#9a3aff',-.05);tag('STENHÅRD',14.5,25.4,4.4,'#ffe23a','#ff7a2a',.05);
      for(const[x,c]of[[-21,'#9a3aff'],[-9.5,'#b84aff'],[9,'#ff8a2a'],[19.5,'#ff8a2a']])P.pen([[x,23.4],[x,23.4-R(.8,2.2)]],c,.14,.85);
      /* en tydelig guldkrone mellem ordene: tre takker med en kugle på hver (Kasper 27. nov.) */{const kr=[[-2.5,24.4],[2.5,24.4],[2.8,27.5],[1.35,25.9],[0,28.3],[-1.35,25.9],[-2.8,27.5]],rund=(x,y,r)=>Array.from({length:14},(_,i)=>[x+r*Math.cos(i/14*6.283),y+r*Math.sin(i/14*6.283)]);P.fill(kr,'#ffd23e',.95);P.pen([...kr,kr[0]],'#120820',.2,.9);P.pen([[-2.3,25.1],[2.3,25.1]],'#c78a12',.16,.9);for(const[x,y]of[[-2.8,27.5],[0,28.3],[2.8,27.5]]){P.fill(rund(x,y+.35,.42),'#fff0a0',.95)}P.fill(rund(0,24.75,.3),'#ff4fa0',.95)}
      P.fill(starPts(-27,26.5,1,.42,.2),'#ffe23a',.85);P.fill(starPts(27.5,26,.8,.34,.5),'#ff7ad8',.85)}},.4);
    /* to store højttalere, der pumper med bassen */
    g.userData.woof=[];
    for(const sx of[-1,1]){const x=sx*26.5,kab=box(x-3.4,OPEN.y0,x+3.4,OPEN.y0+15.5);
      pc(g,kab,{t:.6,s:16,paint:P=>{P.wash('#1c1a24',kab,{top:'#2e2a3a',edge:.5});P.pen([[x-3.05,OPEN.y0+.45],[x+3.05,OPEN.y0+.45],[x+3.05,OPEN.y0+15.05],[x-3.05,OPEN.y0+15.05]],'#c9a04a',.1,.8,true)}},.9);
      for(const[y,r]of[[OPEN.y0+4.7,2.5],[OPEN.y0+10.6,1.8]]){const w=new THREE.Group();put(g,w,x,y,1.25);pc(w,circ(0,0,r,r,32),{color:'#4a4658',kind:'card',t:.1},0);pc(w,circ(0,0,r*.8,r*.8,32),{color:'#0e0d14',kind:'water',t:.1},.06);pc(w,circ(0,0,r*.3,r*.3,20),{color:'#5a566a',kind:'card',t:.1},.12);g.userData.woof.push(w)}
      pc(g,circ(x,OPEN.y0+14,.55,.55,16),{mat:gold(),t:.08},1.25)}}
  BD[kind]=g;g.userData.bd=kind;return g}

/* ---- en gnom af papir: støvler, bukser, trøje, arme, hoved med stort skæg, næse og hat ---- */
function gnome(i,inst){const G=new THREE.Group(),SKIN='#f4c8a0';const o={G,i,inst,mats:{},ud:[],hipUd:[],krop:{}};
  const mat=c=>paperMat(c,'water');
  for(const sx of[-1,1]){pc(G,sm([[sx*1-.9,0],[sx*1+.9+sx*.4,0],[sx*1+.8,1.1],[sx*1-.8,1.1]],3),{color:'#3a2418',t:.3},0);pc(G,box(sx*1-.7,1,sx*1+.7,3),{color:'#3a3a5a',kind:'water',t:.25},-.05)}
  o.tun=pc(G,sm([[-3,2.6],[3,2.6],[2.3,7.2],[-2.3,7.2]],4),{color:'#3f7a4a',kind:'water',t:.25},.1);pc(G,box(-2.7,4.1,2.7,4.7),{color:'#4a2a18',kind:'water',t:.1},.2);pc(G,box(-.45,4,.45,4.8),{mat:gold(),t:.12},.24);
  o.body=G;o.head=new THREE.Group();put(G,o.head,0,7.4,.3);const H=o.head;
  pc(H,circ(0,1.6,1.9,1.9,32),{color:SKIN,kind:'water',t:.2},.2);
  /* øjnene sidder lige under hattens skygge og lå før i samme dybde som den, så de flimrede, når gnomen vippede (Kasper 23. nov.: "bassistens øjne flimrer"). Nu ligger de tydeligt foran skyggen; brynene ligger bag den */
  for(const sx of[-1,1]){pc(H,circ(sx*.92,2.3,.22,.28,14),{color:'#1a1238',t:.06},.64);pc(H,circ(sx*.92-.07,2.4,.08,.08,8),{color:'#ffffff',t:.04},.7);o.ud.push(pc(H,sm([[sx*.45,2.72],[sx*1.4,2.78],[sx*1.45,2.98],[sx*.45,2.92]],3),{color:'#f2ede6',t:.06},.38))}
  /* spærrede øjne, når dragen kommer (Kasper 28. nov.) */o.chokOe=new THREE.Group();put(H,o.chokOe,0,0,0);o.chokOe.visible=false;for(const sx of[-1,1]){pc(o.chokOe,circ(sx*.95,2.3,.66,.7,18),{color:'#1a1238',t:.03},.655);pc(o.chokOe,circ(sx*.95,2.3,.58,.62,18),{color:'#ffffff',t:.04},.67);pc(o.chokOe,circ(sx*.95,2.25,.2,.2,12),{color:'#1a1238',t:.03},.73)}
  const beard=sm([[-2.3,1.4],[-2.6,-.4],[-1.8,-2.6],[-.8,-3.6],[0,-4],[.8,-3.6],[1.8,-2.6],[2.6,-.4],[2.3,1.4],[1.2,.7],[0,.9],[-1.2,.7]],8);
  pc(H,beard,{t:.2,s:40,paint:P=>{P.wash('#f6f2ea',beard,{top:'#ffffff',edge:.5});for(let k=0;k<12;k++){const x=R(-2,2);P.score(curve([[x*.6,.4],[x*.9,-1.6],[x,-3.4]],5),{w:.06,ink:.3,dark:'#b8b0a8'})}}},.35);
  pc(H,sm([[-1.9,1.2],[-.2,1.6],[0,1.3],[.2,1.6],[1.9,1.2],[1.2,.5],[0,.9],[-1.2,.5]],6),{color:'#ffffff',kind:'water',t:.12},.45);
  pc(H,circ(0,1.75,.72,.62,24),{color:'#f2a08a',kind:'water',t:.2},.55);pc(H,circ(-.22,1.95,.18,.14,10),{color:'#ffffff',t:.05},.62);
  o.hatG=new THREE.Group();put(H,o.hatG,0,3.25,0);o.hat=pc(o.hatG,sm([[-2.3,0],[2.3,0],[1.4,2.6],[.6,5.2],[1.6,6.4],[.2,6],[-.9,3.2]],6),{color:'#e05a8a',kind:'water',t:.25},.1);pc(o.hatG,sm([[-2.5,-.3],[2.5,-.3],[2.3,.4],[-2.3,.4]],3),{color:'#3a2418',kind:'water',t:.15},.3);
  o.armR=new THREE.Group();put(G,o.armR,2.2,6.6,.5);o.armL=new THREE.Group();put(G,o.armL,-2.2,6.6,.5);
  o.sleeveR=pc(o.armR,sm([[-.45,.3],[.45,.3],[.5,-3],[-.5,-3]],3),{color:'#3f7a4a',kind:'water',t:.2},0);pc(o.armR,circ(0,-3.3,.6,.6,16),{color:SKIN,kind:'water',t:.2},.1);
  o.sleeveL=pc(o.armL,sm([[-.45,.3],[.45,.3],[.5,-3],[-.5,-3]],3),{color:'#3f7a4a',kind:'water',t:.2},0);pc(o.armL,circ(0,-3.3,.6,.6,16),{color:SKIN,kind:'water',t:.2},.1);
  /* instrumenter */
  /* hænderne sidder på instrumenterne: armene ligger foran instrumentet, og hver arm har en hvilestilling (hv), som spillet svinger omkring */
  /* armene sidder bag skægget (Kasper 23. nov.: "sidder deres arme udenpå skægget?"); kun hænderne kommer frem foran instrumentet */
  const foran=()=>{o.armL.position.z=o.armR.position.z=.4},haand=(a,z)=>{pc(a,circ(0,-3.3,.62,.6,16),{color:SKIN,kind:'water',t:.16},z);pc(a,box(-.45,-3.42,.45,-3.36),{color:'#c89a78',t:.02},z+.09)},stil=(l,r,ls=1,rs=1)=>{o.hv={l,r};o.hvS={l:ls,r:rs};o.armL.rotation.z=l;o.armR.rotation.z=r;o.armL.scale.y=ls;o.armR.scale.y=rs};stil(0,0);
  if(inst==='guitar'){const gt=new THREE.Group();o.ud.push(gt);put(G,gt,0,4.5,.7);gt.rotation.z=1;pieces(clip([circ(0,0,1.9,1.7,28),circ(0,2.2,1.4,1.3,24)],[],'union'),{color:'#c0782e',t:.25},gt,0,0,0);pc(gt,circ(0,1,.5,.5,16),{color:'#2a1408',t:.05},.15);pc(gt,box(-.3,3,.3,7.8),{color:'#5a3420',kind:'balsa',t:.2},.05);pc(gt,box(-.5,7.6,.5,8.6),{color:'#3a2010',t:.25},.05);pc(gt,box(-.7,-1.1,.7,-.75),{color:'#3a2010',t:.08},.16);for(const x of[-.2,-.07,.07,.2])pieces(thick([[[x,-.95],[x*.8,8.3]]],.025),{color:'#f0e8d0',t:.03},gt,0,0,.22);for(const sx of[-1,1])for(const y of[8,8.3])pc(gt,circ(sx*.6,y,.12,.12,8),{color:'#d8c890',t:.08},.1);
    foran();stil(-2,-.72);haand(o.armL,.75);haand(o.armR,.75)}
  if(inst==='mic'){/* mikrofonen i højre hånd, oppe ved munden; venstre arm slår ud i takt */
    const mk=new THREE.Group();put(o.armR,mk,0,-3.3,.3);mk.scale.y=1/.45;pc(mk,box(-.2,-1.1,.2,-.3),{color:'#2a2a32',t:.3},0);const kugle=new THREE.Mesh(new THREE.SphereGeometry(.46,14,10),paperMat('#c0c4d0','card'));put(mk,kugle,0,-1.45,.1);
    foran();o.armR.position.z=1.25;stil(-2.5,-2.15,1,.45)}
  if(inst==='trommer'){/* stikkerne peger skråt op og ind mod midten, klar til at slå, ikke ned langs armen (Kasper 23. nov.) */
    foran();stil(-.62,.62,.8,.8);for(const a of[o.armL,o.armR]){const v=a===o.armL,h=new THREE.Group();h.position.set(0,-3.3,.35);h.scale.y=1/.8;a.add(h);o.ud.push(h);(o.stik=o.stik||[]).push(h);
      const ret=v?.62:Math.PI-.62,rot=ret-Math.PI/2-a.rotation.z,d=[Math.cos(ret-a.rotation.z),Math.sin(ret-a.rotation.z)];
      const st=new THREE.Mesh(new THREE.BoxGeometry(.18,2.8,.18),paperMat('#e8d0a0','balsa'));st.rotation.z=rot;st.position.set(d[0]*1.1,d[1]*1.1,0);h.add(st);
      const sp=new THREE.Mesh(new THREE.SphereGeometry(.17,8,6),paperMat('#f4e2c0','balsa'));sp.position.set(d[0]*2.5,d[1]*2.5,0);h.add(sp)}}
  if(inst==='bas'){/* kontrabassen står foran ham og læner sig ud til siden, så halsen går fri af ansigtet */
    const bg=new THREE.Group();o.ud.push(bg);put(G,bg,-1,0,.9);bg.rotation.z=.18;const B=sm([[0,0],[2.2,.6],[2.6,2.6],[1.6,4.2],[2.2,5.6],[1.4,7.2],[0,7.4],[-1.4,7.2],[-2.2,5.6],[-1.6,4.2],[-2.6,2.6],[-2.2,.6]],8);pc(bg,B,{t:.3,s:30,paint:P=>{P.wash('#9a4a1e',B,{top:'#c06a2a',edge:.6});for(const sx of[-1,1])P.pen(curve([[sx*.9,4],[sx*1.1,3],[sx*.8,2]],5),'#2a1408',.12,.9)}},0);pc(bg,box(-.28,7,.28,13.6),{color:'#3a2010',kind:'balsa',t:.2},.1);pc(bg,circ(0,14,.6,.6,16),{color:'#3a2010',t:.25},.1);for(const x of[-.35,-.12,.12,.35])pieces(thick([[[x,1.2],[x*.4,13.4]]],.03),{color:'#e8e0c8',t:.03},bg,0,0,.3);
    foran();stil(-2.96,-1.1,1,1.08);haand(o.armR,1);
    /* venstre arm går bag om halsen, og kun fingrene ligger foran på gribebrættet (Kasper 23. nov.: "armen ligger uden på gribebrættet") */
    o.armL.position.z=.45;const fing=new THREE.Group();o.armL.add(fing);o.ud.push(fing);pc(fing,sm([[-.62,-3.0],[.62,-3.0],[.7,-3.5],[.3,-3.95],[-.3,-3.95],[-.7,-3.5]],3),{color:SKIN,kind:'water',t:.12},.95);for(const y of[-3.35,-3.7])pc(fing,box(-.5,y-.03,.5,y+.03),{color:'#c89a78',t:.02},1.02)}
  /* hiphop: trommeslageren (Jægeren) bliver DJ ved en pult, de tre andre rapper i hver sin mikrofon (Kasper 25. nov.) */
  o.stil=stil;o.p0={l:o.hv.l,r:o.hv.r,ls:o.armL.scale.y,rs:o.armR.scale.y,zl:o.armL.position.z,zr:o.armR.position.z};o.mode=inst;
  for(const a of[o.armL,o.armR]){const st=new THREE.Group();a.add(st);o.hipUd.push(st);pc(st,box(-.09,-2.6,.09,.25),{color:'#f4f2ee',kind:'card',t:.03},.14)}
  if(i===2){o.modeHip='dj';o.pHip={l:-.42,r:.12,ls:.94,rs:.88,zl:.4,zr:.4};for(const a of[o.armL,o.armR]){const hh=new THREE.Group();a.add(hh);o.hipUd.push(hh);haand(hh,3)}}
  else{o.modeHip=i===3?'mic':'rap';o.pHip=i===1?o.p0:{l:i===0?-2.6:-1.7,r:-2.15,ls:1,rs:.45,zl:.4,zr:1.25};
    if(i!==1){const mk=new THREE.Group();put(o.armR,mk,0,-3.3,.3);mk.scale.y=1/.45;pc(mk,box(-.2,-1.1,.2,-.3),{color:'#2a2a32',t:.3},0);const kugle=new THREE.Mesh(new THREE.SphereGeometry(.46,14,10),paperMat(i===0?'#e8c060':'#c0c4d0','card'));put(mk,kugle,0,-1.45,.1);o.hipUd.push(mk)}}
  /* små ting til hver sang */
  o.acc={};
  o.acc.briller=new THREE.Group();put(H,o.acc.briller,0,0,.7);for(const sx of[-1,1])pc(o.acc.briller,sm([[sx*.25,1.98],[sx*1.55,1.98],[sx*1.45,2.62],[sx*.35,2.62]],3),{color:'#0a0a12',t:.06},0);pc(o.acc.briller,box(-.3,2.4,.3,2.55),{color:'#0a0a12',t:.05},0);
  o.acc.krans=new THREE.Group();put(G,o.acc.krans,0,0,.3);for(let k=0;k<13;k++){const a=(-112+224*k/12)*Math.PI/180,x=2.75*Math.sin(a),y=6.5-3.7*Math.cos(a);pieces(clip([0,1,2,3,4].map(j=>circ(x+Math.cos(j*1.256)*.27,y+Math.sin(j*1.256)*.27,.26,.26,10)),[],'union'),{color:['#ff6a9a','#ffd23a','#ff8a3a'][k%3],t:.05},o.acc.krans,0,0,k*.004);pc(o.acc.krans,circ(x,y,.13,.13,8),{color:'#fff6d0',t:.03},.06+k*.004)}
  o.acc.glimmer=new THREE.Group();put(G,o.acc.glimmer,0,0,.3);for(let k=0;k<7;k++)pc(o.acc.glimmer,starPts(R(-2,2),R(3,6.8),.35,.15,R(1)),{mat:gold(),t:.04},0);
  o.acc.butterfly=new THREE.Group();put(H,o.acc.butterfly,0,-3.9,.6);pc(o.acc.butterfly,sm([[0,0],[-1,.55],[-1,-.55]],3),{color:'#0a0a12',t:.06},0);pc(o.acc.butterfly,sm([[0,0],[1,.55],[1,-.55]],3),{color:'#0a0a12',t:.06},0);if(inst==='guitar')o.acc.butterfly.position.z=.2;/* butterflyen sad foran guitaren (Kasper 28. nov.); nu ligger den bag den */
  o.acc['halstørklæde']=new THREE.Group();put(G,o.acc['halstørklæde'],0,0,.3);pc(o.acc['halstørklæde'],sm([[-2.3,7.1],[2.3,7.1],[0,2.6]],3),{color:'#c03a2a',t:.06},0);
  o.acc.nitter=new THREE.Group();put(G,o.acc.nitter,0,0,.3);for(const sx of[-1,1]){for(let k=0;k<3;k++)pc(o.acc.nitter,toCCW([[sx*(1.5+k*.55),7.05],[sx*(2+k*.55),7.05],[sx*(1.9+k*.6),8.1-k*.15]]),{color:'#c8ccd8',kind:'card',t:.08},0)}for(let x=-2.2;x<=2.21;x+=.88)pc(o.acc.nitter,circ(x,4.4,.2,.2,8),{color:'#c8ccd8',kind:'card',t:.06},0);
  o.acc.krave=new THREE.Group();put(G,o.acc.krave,0,0,.3);for(const sx of[-1,1])pc(o.acc.krave,toCCW([[sx*.2,7.25],[sx*3.1,7.5],[sx*1.9,5.3]]),{color:'#ffffff',kind:'water',t:.06},0);
  o.acc.blomsterskjorte=new THREE.Group();put(G,o.acc.blomsterskjorte,0,0,.27);for(const[x,y]of[[-1.7,6],[1.6,6.5],[-2,3.3],[1.9,3.5],[2.2,5.2],[-2.3,5]]){for(let j=0;j<5;j++)pc(o.acc.blomsterskjorte,circ(x+Math.cos(j*1.256)*.2,y+Math.sin(j*1.256)*.2,.17,.17,8),{color:'#fff6e8',t:.03},0);pc(o.acc.blomsterskjorte,circ(x,y,.1,.1,6),{color:'#ffd23a',t:.03},.02)}
  o.acc.sneakers=new THREE.Group();put(G,o.acc.sneakers,0,0,0);for(const sx of[-1,1]){const s_=sm([[sx*1-1,-.08],[sx*1+1+sx*.5,-.08],[sx*1+1.05+sx*.35,.7],[sx*1+.3,1.2],[sx*1-.9,1.2]],3);pc(o.acc.sneakers,s_,{t:.14,s:40,paint:P=>{P.wash('#f8f6f2',s_,{edge:.4});P.wash('#c8c4cc',box(sx*1-1.6,-.2,sx*1+1.8,.22),{edge:.2});P.pen(curve([[sx*1-.6,.8],[sx*1+.2,.45],[sx*1+.9,.72]],5),['#c8202e','#7a5aff','#2f8a3a','#ff5ab4'][i],.14,.95)}},.22)}
  /* ---- et hoved til hver sang: nissehuen til de hyggelige, Kiss-maling og strithår til rock, afro til disko, cowboyhat til country, paryk til klassisk og stråhat til Hawaii ---- */
  o.hoved={hygge:o.hatG};o.hatG.userData.stil='hygge';const hd=k=>{const g=new THREE.Group();put(H,g,0,0,0);o.hoved[k]=g;g.userData.stil=k;return g},SORT='#15121c';
  {const g=hd('rock'),st=[];for(let k=0;k<22;k++){const a=-.5+k/21*(Math.PI+1),r=k%2?4.5-(k%3)*.3:2.8;st.push([Math.cos(a)*r*.95,2.1+Math.sin(a)*r])}st.push([-2.9,-1.6],[-1.6,.4],[1.6,.4],[2.9,-1.6]);pc(g,toCCW(st),{color:SORT,kind:'water',t:.12},-.12);
    pc(g,circ(0,1.6,1.9,1.9,32),{color:'#f6f4fc',kind:'water',t:.06},.29);const m=(sh,c=SORT)=>pc(g,sh,{color:c,kind:'water',t:.04},.37);
    if(i===0)m(starPts(.92,2.3,1.15,.5,.2));
    if(i===1)for(const sx of[-1,1])m(toCCW([[sx*.25,1.95],[sx*.5,2.7],[sx*1.85,3.3],[sx*1.45,2.6],[sx*1.9,2.25],[sx*1.4,1.85],[sx*.4,1.7]]));
    if(i===2){for(const sx of[-1,1]){m(circ(sx*.92,2.3,.55,.5,16));for(const q of thick([[[sx*.7,1.45],[sx*1.8,1.6]],[[sx*.7,1.3],[sx*1.8,1.1]]],.06))pc(g,q,{color:SORT,t:.04},.62)}pc(g,circ(0,1.62,.3,.24,10),{color:SORT,t:.04},.66)}
    if(i===3)for(const sx of[-1,1]){m(toCCW([[sx*.2,2.05],[sx*1.9,3.1],[sx*1.8,1.85]]),'#b8bcd0');m(toCCW([[sx*.45,2.1],[sx*1.55,2.75],[sx*1.5,2.02]]))}
    for(const sx of[-1,1])pc(g,circ(sx*.92,2.3,.3,.34,12),{color:'#ffffff',t:.04},.415);pc(g,sm([[-.5,.95],[.5,.95],[.3,.7],[-.3,.7]],3),{color:SORT,t:.04},.6)}
  {const g=hd('disko'),c=STY.disko.hats[i],bl=[circ(0,3.4,2.7,2.5,28)];for(let k=0;k<11;k++){const a=-.45+k/10*(Math.PI+.9);bl.push(circ(Math.cos(a)*2.75,3.3+Math.sin(a)*2.5,1.15,1.15,14))}const af=clip(bl,[],'union')[0].outer;
    pc(g,af,{t:.14,s:26,ed:hexOf(shade(c,-.4)),paint:P=>{P.wash(c,af,{top:hexOf(shade(c,.25)),edge:.7,clouds:6});for(let k=0;k<40;k++){const x=R(-3.6,3.6),y=R(.6,6.6);P.pen(curve([[x-.25,y],[x,y+.22],[x+.25,y]],4),hexOf(shade(c,-.35)),.07,.6)}}},-.12);
    for(const q of clip([af],[box(-5,3.1,5,9)],'inter'))pc(g,q,{t:.1,s:26,ed:hexOf(shade(c,-.4)),paint:P=>{P.wash(c,q.outer||q,{top:hexOf(shade(c,.25)),edge:.6,clouds:5});for(let k=0;k<26;k++){const x=R(-3.6,3.6),y=R(3.2,6.6);P.pen(curve([[x-.25,y],[x,y+.22],[x+.25,y]],4),hexOf(shade(c,-.35)),.07,.6)}}},.46);
    pc(g,box(-2.05,3.02,2.05,3.4),{mat:gold(),t:.06},.56);pc(g,starPts(0,3.21,.34,.15),{color:'#ff5ab4',t:.04},.62)}
  {const g=hd('country'),c=STY.country.hats[i],cd=hexOf(shade(c,-.3)),cr=sm([[-1.5,3.3],[1.5,3.3],[1.75,5.2],[.7,5.75],[0,5.25],[-.7,5.75],[-1.75,5.2]],5),br=sm([[-3.7,3.75],[-2.4,3.05],[0,2.9],[2.4,3.05],[3.7,3.75],[3.4,4.25],[1.7,3.6],[0,3.48],[-1.7,3.6],[-3.4,4.25]],6);
    pc(g,cr,{t:.2,s:30,ed:cd,paint:P=>{P.wash(c,cr,{top:hexOf(shade(c,.2)),edge:.6,clouds:4});P.pen(curve([[0,5.2],[0,4.5]],3),cd,.1,.6)}},.3);pc(g,box(-1.56,3.42,1.56,3.88),{color:cd,kind:'water',t:.06},.42);pc(g,starPts(0,3.65,.3,.13),{mat:gold(),t:.05},.48);
    pc(g,br,{t:.16,s:30,ed:cd,paint:P=>{P.wash(c,br,{top:hexOf(shade(c,.2)),edge:.6,clouds:4})}},.5);if(i===0)for(const q of thick([[[.5,.85],[2.7,.35]]],.07))pc(g,q,{color:'#e8c86a',t:.05},.64)}
  /* Snehvide-parykken: guitaristen tager den på midt i country-sangen (Kasper 29. nov.): sort hår til skuldrene med krøller i spidserne og en rød sløjfe */
  if(i===0){const g=new THREE.Group();put(H,g,0,0,0);g.visible=false;o.paryk=g;g.userData.stil='country';const HS='#17131d',HL='#3e3550';
    const bag=clip([circ(0,2.3,2.75,2.75,34),box(-3.05,-1.1,-1.5,2.6),box(1.5,-1.1,3.05,2.6),circ(-2.3,-1.15,.95,.75,16),circ(2.3,-1.15,.95,.75,16)],[],'union')[0].outer;
    pc(g,bag,{t:.14,s:30,ed:'#000000',paint:P=>{P.wash(HS,bag,{top:'#2a2436',edge:.6,clouds:3});for(const sx of[-1,1]){for(let y=-.6;y<2.4;y+=.7)P.pen(curve([[sx*2.9,y],[sx*2.2,y+.25],[sx*1.8,y-.1]],4),HL,.08,.6);const sp=[];for(let j=0;j<=14;j++){const a=j/14*TAU*1.3,r=.6*(1-j/17);sp.push([sx*2.3+Math.cos(a)*r*sx,-1.15+Math.sin(a)*r*.8])}P.pen(sp,HL,.08,.8)}}},-.14);
    const pande=sm([[-2.35,2.85],[-2.2,3.9],[-1.2,4.7],[0,4.95],[1.2,4.7],[2.2,3.9],[2.35,2.85],[1.55,3.3],[.75,3.05],[0,3.45],[-.9,3.05],[-1.7,3.35]],6);
    pc(g,pande,{t:.12,s:30,ed:'#000000',paint:P=>{P.wash(HS,pande,{top:'#2e2840',edge:.6,clouds:2});P.pen(curve([[-.2,4.85],[-.9,4.2],[-1.6,3.5]],4),HL,.08,.7);P.pen(curve([[.3,4.85],[1.1,4.2],[1.7,3.6]],4),HL,.08,.7)}},.47);
    const sl=new THREE.Group();put(g,sl,.9,4.75,.56);sl.rotation.z=-.25;for(const sx of[-1,1])pc(sl,sm([[0,0],[sx*1.5,.85],[sx*1.65,-.1],[sx*1.4,-.8]],4),{color:'#d8262a',kind:'water',t:.08},0);pc(sl,circ(0,0,.42,.36,12),{color:'#b01a20',kind:'water',t:.06},.06);
    o.parykSl=sl}
  {const g=hd('klassisk'),PW='#f4f1fa',PG='#b8b2c8',top=sm([[-2.25,2.95],[-2.2,4.4],[-1.1,5.3],[0,5.5],[1.1,5.3],[2.2,4.4],[2.25,2.95],[1.2,3.25],[0,3.08],[-1.2,3.25]],6);
    pc(g,top,{t:.16,s:30,ed:PG,paint:P=>{P.wash(PW,top,{top:'#ffffff',edge:.6,clouds:3});for(let x=-1.6;x<=1.61;x+=.8)P.pen(curve([[x,3.3],[x*1.05,4.3],[x*.8,5.2]],5),PG,.07,.6)}},.46);
    for(const sx of[-1,1])[[2.35,2.55],[2.6,1.45],[2.45,.35]].forEach(([x,y],k)=>{const q=circ(sx*x,y,.78,.72,18);pc(g,q,{t:.14,s:40,ed:PG,paint:P=>{P.wash(PW,q,{top:'#ffffff',edge:.6,clouds:2});const sp=[];for(let j=0;j<=14;j++){const a=j/14*TAU*1.4,r=.55*(1-j/16);sp.push([sx*x+Math.cos(a)*r,y+Math.sin(a)*r])}P.pen(sp,PG,.07,.7)}},.52+k*.01)});
    {const hh=sm([[2.1,1.2],[2.9,1.1],[3.3,-.6],[3,-1.6],[2.6,-.6]],4);pc(g,hh,{t:.12,s:30,ed:PG,paint:P=>{P.wash(PW,hh,{top:'#ffffff',edge:.6,clouds:2});P.pen(curve([[2.6,1],[3,-.4],[2.9,-1.4]],5),PG,.06,.6)}},.2);pc(g,toCCW([[2.75,1.05],[3.2,.55],[3.55,1.15],[3.2,.85],[2.95,1.5]]),{color:SORT,kind:'water',t:.06},.24)}}
  {const g=hd('hawaii'),c=STY.hawaii.hats[i],SG='#e8c48a',SD='#b8925a',br=sm([[-3.6,3],[3.6,3],[3.4,3.5],[-3.4,3.5]],3),cr=sm([[-1.85,3.45],[1.85,3.45],[1.65,4.9],[1,5.3],[-1,5.3],[-1.65,4.9]],5);
    pc(g,cr,{t:.2,s:30,ed:SD,paint:P=>{P.wash(SG,cr,{top:'#f6dca8',edge:.5,clouds:3});for(let y=3.7;y<5.3;y+=.32)P.pen([[-1.9,y],[1.9,y]],SD,.05,.5)}},.3);pc(g,box(-1.8,3.5,1.8,4),{color:c,kind:'water',t:.06},.42);
    pc(g,br,{t:.14,s:30,ed:SD,paint:P=>{P.wash(SG,br,{top:'#f6dca8',edge:.5,clouds:3});for(let x=-3.4;x<3.5;x+=.4)P.pen([[x,3.02],[x+.1,3.48]],SD,.05,.5)}},.5);
    for(let j=0;j<5;j++)pc(g,circ(1.25+Math.cos(j*1.256)*.36,3.85+Math.sin(j*1.256)*.36,.3,.3,10),{color:'#ff6a9a',t:.04},.56);pc(g,circ(1.25,3.85,.2,.2,8),{color:'#ffd23a',t:.04},.6)}
  /* hiphop: gnomerne er klædt ud som Rødhætte, Ulven (forsangeren), Jægeren (DJ) og Bedstemor, med guld og sneakers. Skægget bliver på */
  {const g=hd('hiphop'),kb=new THREE.Group();put(G,kb,0,0,0);o.krop.hiphop=kb;const GULD=paperMat('#ffd448','card',{metal:.35,rough:.4,glow:'#c88a00',gi:.35});
    const kaede=(w,yl,z)=>{const n=12;for(let k=0;k<=n;k++){const x=-w+2*w*k/n,y=yl+(7.1-yl)*Math.pow(x/w,2);pc(kb,circ(x,y,k%2?.24:.34,k%2?.34:.24,12),{mat:GULD,t:.08,edge:'#8a5a00'},z+(k%2)*.01)}};
    const sol=()=>{for(const sx of[-1,1])pc(g,sm([[sx*.25,1.98],[sx*1.55,1.98],[sx*1.45,2.62],[sx*.35,2.62]],3),{color:'#0a0a12',t:.06},.74);pc(g,box(-.3,2.4,.3,2.55),{color:'#0a0a12',t:.05},.74);for(const sx of[-1,1])pc(g,box(sx*.6,2.36,sx*.6+.35,2.46),{color:'#ffffff',t:.02},.8)};
    /* hårde, sammentrukne bryn: hiphopperen under udklædningen (Kasper 25. nov.) */
    if(i!==1)for(const sx of[-1,1])pc(g,sm([[sx*.35,2.6],[sx*1.5,2.92],[sx*1.55,3.16],[sx*.35,2.9]],3),{color:'#ece6dc',t:.06},.4);
    if(i!==2)for(const sx of[-1,1])for(const q of thick([[[sx*2.9,2.75],[sx*2.3,7.0]]],.13))pc(kb,q,{color:'#f4f2ee',kind:'card',t:.03},.25);
    if(i===0){const RD='#d0243a';
      const ht=clip([circ(0,2.0,2.85,2.95,36),toCCW([[-1.2,4.3],[.6,6.3],[1.5,4.2]])],[],'union')[0].outer;
      pc(g,ht,{t:.14,s:30,ed:'#5a0a18',paint:P=>{P.wash(RD,ht,{top:'#e84a5a',edge:.6,clouds:5});P.pen(curve([[-1.6,4.2],[0,5.0],[1.6,4.2]],6),'#a0182c',.08,.6)}},-.12);
      pieces(clip([circ(0,1.95,2.7,2.85,40)],[circ(0,1.75,2.05,2.1,40),box(-4,-3,4,1.2)],'diff'),{color:RD,kind:'water',t:.12},g,0,0,.46);
      sol();
      pc(kb,toCCW([[-4.3,.7],[4.3,.7],[2.9,8.6],[-2.9,8.6]]),{color:'#c01c30',kind:'water',t:.1},-.15);
      kaede(2.0,5.0,.75);pc(kb,circ(0,4.4,.6,.6,20),{mat:GULD,t:.07,edge:'#8a5a00'},.82);pc(kb,circ(0,4.4,.32,.32,14),{color:'#e8203a',kind:'card',t:.04},.88)}
    if(i===1){const GR='#7a7a8c';
      pc(g,circ(0,1.9,2.8,2.75,36),{color:'#5e5e70',kind:'water',t:.12},-.12);
      const kap=clip([circ(0,4.3,2.5,1.55,30),toCCW([[-2.4,4.5],[-2.05,7.3],[-.75,5.5]]),toCCW([[2.4,4.5],[2.05,7.3],[.75,5.5]])],[],'union')[0].outer;
      pc(g,kap,{t:.16,s:30,ed:'#3a3a48',paint:P=>{P.wash(GR,kap,{top:'#a8a8b8',edge:.6,clouds:5});for(const sx of[-1,1])P.fill(toCCW([[sx*1.95,5.0],[sx*1.85,6.6],[sx*1.05,5.4]]),'#f2a0b0',.9);for(let k=0;k<16;k++){const x=R(-2.2,2.2),y=R(3.2,5.6);P.pen([[x,y],[x+R(-.2,.2),y-.35]],'#55556a',.05,.5)}}},.5);
      for(const sx of[-1,1]){pc(g,sm([[sx*.55,4.8],[sx*1.0,5.15],[sx*1.55,4.88],[sx*1.0,4.58]],4),{color:'#ffd23a',t:.04},.58);pc(g,box(sx*1.0-.07,4.62,sx*1.0+.07,5.1),{color:'#120a10',t:.03},.62)}
      pc(g,circ(0,3.45,1.2,.72,24),{color:'#d4d4de',kind:'water',t:.08},.6);pc(g,circ(0,3.85,.45,.3,16),{color:'#141018',t:.05},.66);pc(g,circ(-.12,3.93,.12,.07,8),{color:'#ffffff',t:.03},.7);
      for(const sx of[-1,1])pc(g,toCCW([[sx*.3,2.85],[sx*.68,2.85],[sx*.49,2.5]]),{color:'#ffffff',kind:'card',t:.04},.64);
      sol();
      const hale=sm([[2.2,2.6],[3.6,2.4],[5.0,3.4],[5.6,4.9],[4.6,4.4],[3.4,3.6],[2.3,3.4]],6);pc(kb,hale,{t:.12,s:30,ed:'#3a3a48',paint:P=>{P.wash(GR,hale,{top:'#a8a8b8',edge:.6,clouds:4});P.fill(circ(5.2,4.5,.7,.6,12),'#e8e8f0',.9)}},-.15);
      kaede(2.1,4.7,.75);pieces(clip([circ(0,4.05,.72,.72,22)],[circ(.34,4.2,.56,.56,22)],'diff'),{mat:GULD,t:.07,edge:'#8a5a00'},kb,0,0,.82)}
    if(i===2){const GN='#3a5a2e';
      for(const q of thick([curve([[-2.3,2.0],[-2.4,4.4],[0,6.0],[2.4,4.4],[2.3,2.0]],12)],.22))pc(g,q,{color:'#2a2a32',kind:'card',t:.05},.2);
      for(const q of thick([curve([[1.0,3.7],[2.0,5.2],[2.9,7.2]],8)],.32))pc(g,q,{color:'#c8302a',kind:'water',t:.04},.26);
      const cr=sm([[-1.75,3.3],[1.75,3.3],[1.4,5.2],[.55,5.65],[0,5.35],[-.55,5.65],[-1.4,5.2]],5);pc(g,cr,{t:.18,s:30,ed:'#24381c',paint:P=>{P.wash(GN,cr,{top:'#4e7a3e',edge:.6,clouds:4})}},.32);
      pc(g,box(-1.78,3.38,1.78,3.85),{color:'#6a4426',kind:'water',t:.05},.42);
      pc(g,sm([[-3.3,3.05],[-2.2,3.25],[0,3.2],[2.2,3.25],[3.3,3.05],[3.0,3.6],[0,3.5],[-3.0,3.6]],5),{color:GN,kind:'water',t:.12},.5);
      for(const sx of[-1,1]){pc(g,sm([[sx*1.9,1.1],[sx*2.7,1.1],[sx*2.75,2.7],[sx*1.85,2.7]],4),{color:'#2a2a32',kind:'card',t:.1},.58);pc(g,circ(sx*2.3,1.9,.3,.52,14),{color:'#ff5ab4',t:.03},.64)}
      for(const sx of[-1,1]){const v=toCCW([[sx*2.3,7.2],[sx*1.0,7.2],[sx*1.2,2.7],[sx*3.0,2.7]]);pc(kb,v,{t:.1,s:40,paint:P=>{P.wash('#b8282a',v,{edge:.4});for(let x=-3;x<=3;x+=.6)P.pen([[x,2.6],[x,7.3]],'#2a0a0a',.16,.45);for(let y=2.8;y<=7.3;y+=.6)P.pen([[-3.1,y],[3.1,y]],'#2a0a0a',.16,.45)}},.28)}
      kaede(1.9,5.0,.75);for(const q of thick([curve([[-.6,4.6],[-.1,4.15],[.5,4.45]],6)],.22))pc(kb,q,{mat:GULD,t:.07,edge:'#8a5a00'},.82);pc(kb,circ(.62,4.55,.3,.38,12),{mat:GULD,t:.07,edge:'#8a5a00'},.83)}
    if(i===3){const HV='#fbf8f2';
      for(const sx of[-1,1])for(const[x,y]of[[2.05,2.75],[2.25,2.05]])pc(g,circ(sx*x,y,.45,.45,14),{color:'#c8c8d0',kind:'water',t:.08},.3);
      const kp=clip([circ(0,3.75,2.55,1.95,36)],[box(-4,0,4,3.0)],'diff')[0].outer;
      pc(g,kp,{t:.14,s:30,ed:'#c8bcc8',paint:P=>{P.wash(HV,kp,{top:'#ffffff',edge:.5,clouds:3});for(let k=0;k<26;k++)P.fill(circ(R(-2.2,2.2),R(3.3,5.4),.09,.09,6),'#e8c8d8',.8)}},.46);
      for(let k=0;k<=12;k++){const x=-2.6+k*5.2/12;pc(g,circ(x,3.0,.36,.3,12),{color:HV,kind:'water',t:.06},.5+(k%2)*.01)}
      pc(g,box(-2.45,3.25,2.45,3.55),{color:'#f08ab0',kind:'water',t:.05},.54);
      {const bx=1.9,by=3.4;pc(g,toCCW([[bx,by],[bx+.9,by+.55],[bx+.9,by-.55]]),{color:'#f08ab0',kind:'water',t:.05},.58);pc(g,toCCW([[bx,by],[bx-.9,by-.55],[bx-.9,by+.55]]),{color:'#f08ab0',kind:'water',t:.05},.58);pc(g,circ(bx,by,.22,.22,10),{color:'#d8608a',t:.04},.6)}
      for(const sx of[-1,1])pc(g,ring(circ(sx*.92,2.3,.55,.52,28),.1)[0],{mat:gold(),t:.04},.76);pc(g,box(-.38,2.36,.38,2.46),{mat:gold(),t:.04},.76);
      for(const sx of[-1,1]){const v=toCCW([[sx*3.15,7.55],[sx*1.0,7.55],[sx*1.5,3.6],[sx*2.9,4.4]]);pc(kb,v,{t:.1,s:40,paint:P=>{P.wash('#7a4a9a',v,{top:'#9a6aba',edge:.5});for(let y=4;y<7.5;y+=.35)P.pen([[sx*1,y],[sx*3.2,y]],'#5a2a7a',.06,.5)}},.28)}
      kaede(2.2,4.7,.77);pc(kb,circ(0,4.1,.6,.6,20),{mat:GULD,t:.07,edge:'#8a5a00'},.82);pc(kb,starPts(0,4.1,.42,.18),{color:'#ffffff',kind:'card',t:.04},.88)}}
  for(const k in o.hoved)if(k!=='hygge')o.hoved[k].visible=false;
  for(const k in o.acc)o.acc[k].visible=false;
  G.traverse(m=>{if(m.isMesh)m.castShadow=false});return o}
function dress(o,sty){const S=STY[sty];o.hat.material[0]=paperMat(S.hats[o.i],'water');o.hat.material[1]=o.hat.material[0];const t=paperMat(S.tun[o.i],'water');o.tun.material[0]=t;o.sleeveR.material[0]=t;o.sleeveL.material[0]=t;const A=[].concat(S.acc||[]);for(const k in o.acc)o.acc[k].visible=A.includes(k);for(const k in o.hoved)o.hoved[k].visible=k===sty;for(const k in o.krop)o.krop[k].visible=k===sty;
  const hp=sty==='hiphop';for(const u of o.ud)u.visible=!hp;for(const u of o.hipUd)u.visible=hp;const p=hp?o.pHip:o.p0;o.mode=hp?o.modeHip:o.inst;o.armL.position.z=p.zl;o.armR.position.z=p.zr;o.stil(p.l,p.r,p.ls,p.rs)}

/* ---- tæppet: to halvdele af fløjl i folder, der glider sammen ---- */
function makeCurtain(){const C={halves:[],t:0,target:0};for(const s of[-1,1]){const g=new THREE.Group();put(live,g,0,0,5.5+(s>0?.06:0));
    for(let k=0;k<9;k++){const x0=k*3.6,f=[[x0,OPEN.y0-.2],[x0+3.8,OPEN.y0-.2]];for(let i=0;i<=6;i++){const t=i/6;f.push([x0+3.8-t*3.8,OPEN.y0-.2+(i%2?-.25:.15)])}const strip=toCCW([[x0,OPEN.y0-.2],[x0+3.8,OPEN.y0-.2],[x0+3.8,OPEN.y1+3],[x0,OPEN.y1+3]]);
      const m=pc(g,strip.map(([x,y])=>[s*(x+.1),y]),{t:.2,s:10,paint:P=>{const r=toCCW(strip.map(([x,y])=>[s*(x+.1),y]));P.wash(k%2?'#9a1226':'#b81a30',r,{edge:.6,clouds:4});P.wash('#5a0614',box(s>0?x0+2.8:-x0-3.9,OPEN.y0-1,s>0?x0+3.9:-x0-2.8,OPEN.y1+4),{alpha:.5,edge:.8})}},k*.05)}
    pieces(thick([[[s*.1,OPEN.y0+.2],[s*33,OPEN.y0+.2]]],.3),{mat:gold(),t:.1},g,0,0,.5);
    C.halves.push({g,s})}return C}

/* ---- lyskegler ned over hver gnom ---- */
function cone(col){const c=cv(64,256),g=c.getContext('2d');const gr=g.createLinearGradient(0,0,0,256);gr.addColorStop(0,'rgba(255,255,255,.0)');gr.addColorStop(.15,'rgba(255,255,255,.55)');gr.addColorStop(1,'rgba(255,255,255,.12)');g.fillStyle=gr;g.beginPath();g.moveTo(26,0);g.lineTo(38,0);g.lineTo(64,256);g.lineTo(0,256);g.closePath();g.fill();
  const m=new THREE.Mesh(new THREE.PlaneGeometry(9,30),new THREE.MeshBasicMaterial({map:tx(c,true),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,color:col,opacity:.35}));return m}

/* ---- kamera og bagning ---- */
const cam=new THREE.PerspectiveCamera(30,1,20,800),CD=190;
const ST=makeStage({scene,live,cam,CD,fit:(c,w,h)=>{const asp=w/h,needW=128,needH=62;const H=Math.max(needH,needW/asp);c.fov=2*Math.atan(H/2/CD)*180/Math.PI;c.position.set(0,23+CD*Math.sin(.21),CD*Math.cos(.21)+10);c.lookAt(0,22,10)},P_:{aoR:.6,dof:[.12,.3],haze:[1.5,2,.0],hazeC:[.06,.03,.05],bloom:1.1,bg:'#120a14'}});

(async()=>{try{const fams=['Alegreya SC','Fredoka'];try{await Promise.race([Promise.all(fams.map(f=>document.fonts.load(`700 40px "${f}"`).catch(()=>{}))),new Promise(r=>setTimeout(r,3000))])}catch(_){}
  for(const b of BUILD){await new Promise(r=>setTimeout(r,0));if((typeof ctx!=='undefined')&&!ctx.alive)return;b()}
  for(const k of['nat','rock','disko','solnedgang','klassisk','lade','hiphop'])backdrop(k);
  /* DJ-pulten: to pladespillere og en mixer, der står, hvor trommerne står */
  {const g=new THREE.Group();put(live,g,-3,OPEN.y0+RIS[0].h,-5.6);g.visible=false;DJ={g,plade:[],fader:null};const fr=box(-5.4,0,5.4,2.7);
    pc(g,fr,{t:.5,s:24,paint:P=>{P.wash('#24202e',fr,{top:'#383244',edge:.5});P.pen([[-5.4,2.4],[5.4,2.4]],'#c9a04a',.1,.9);const G2=P.g;G2.save();G2.font=`600 ${1.2*P.s}px Fredoka, sans-serif`;G2.textAlign='center';G2.textBaseline='middle';G2.lineJoin='round';G2.lineWidth=.25*P.s;G2.strokeStyle='#120820';G2.strokeText('DJ JÆGER',P.X(0),P.Y(1.15));G2.fillStyle='#ffd23a';G2.fillText('DJ JÆGER',P.X(0),P.Y(1.15));G2.restore()}},0);
    pc(g,box(-5.7,2.55,5.7,3.0),{color:'#3a3644',kind:'card',t:.6},.1);
    for(const sx of[-1,1]){const cx=sx*3;pc(g,sm([[cx-2.4,2.9],[cx+2.4,2.9],[cx+2.2,4.1],[cx-2.2,4.1]],3),{color:'#4a4656',kind:'card',t:.1},.3);pc(g,circ(cx,3.5,1.85,.52,36),{color:'#0e0d14',kind:'card',t:.06},.36);pc(g,ring(circ(cx,3.5,1.25,.35,30),.05)[0],{color:'#2e2c38',t:.02},.38);pc(g,circ(cx,3.5,.5,.15,16),{color:sx<0?'#ff5ab4':'#ffd23a',t:.02},.4);
      const gl=pc(g,circ(0,0,.34,.07,8),{color:'#ffffff',t:.02},.42);DJ.plade.push({m:gl,cx,a:R(TAU)});for(const q of thick([[[cx+sx*2,3.95],[cx+sx*1.9,3.62],[cx+sx*.95,3.42]]],.06))pc(g,q,{color:'#c8ccd8',kind:'card',t:.03},.44)}
    pc(g,box(-.85,2.9,.85,4.5),{color:'#2a2834',kind:'card',t:.1},.32);for(const x of[-.4,.4])for(const y of[3.85,4.2])pc(g,circ(x,y,.13,.13,10),{mat:gold(),t:.03},.36);pc(g,box(-.6,3.18,.6,3.24),{color:'#0a0a10',t:.02},.36);DJ.fader=pc(g,box(-.12,3.05,.12,3.37),{color:'#ff5ab4',t:.03},.38)}
  const shTex=(()=>{const c=cv(64,64),g=c.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(10,4,10,.6)');gr.addColorStop(1,'rgba(10,4,10,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);return tx(c,false)})();
  const insts=['guitar','mic','trommer','bas'];insts.forEach((ins,i)=>{const o=gnome(i,ins),m=MARK[i];o.x=m.x;o.z=m.z;o.q=[];o.sc=.86;o.dir=1;put(live,o.G,m.x,OPEN.y0+.15+floorY(m.x,m.z),m.z);o.G.scale.setScalar(o.sc);BAND.push(o);const sp=cone('#ffe2b0');put(live,sp,m.x,OPEN.y0+15+floorY(m.x,m.z),m.z-1.5);SPOT.push(sp);
    o.sh=new THREE.Mesh(new THREE.PlaneGeometry(5,2.2),new THREE.MeshBasicMaterial({map:shTex,transparent:true,depthWrite:false}));o.sh.rotation.x=-Math.PI/2;live.add(o.sh)});
  for(const b of[0,1])for(const s of[-1,1]){/* lyskæder over scenen */}
  {const pts=[];for(let i=0;i<=24;i++){const t=i/24;pts.push([mix(OPEN.x0+3,OPEN.x1-3,t),OPEN.y1-5-2.6*Math.sin(t*Math.PI),-8])}cord(live,pts,.05,'#3a2a20');for(let i=1;i<24;i+=2){const[x,y,z]=pts[i];const s=glowSprite(['rgba(255,120,160,.95)','rgba(120,220,255,.95)','rgba(255,220,120,.95)','rgba(160,255,140,.95)'][(i>>1)%4],2.2);s.position.set(x,y-.6,z+.2);live.add(s);GL.push({spr:s,blink:R(TAU)})}}
  curtain=makeCurtain();
  for(const gl of GL){if(gl.spr)continue;const s=glowSprite(gl.c,gl.s);s.position.copy(gl.p);live.add(s);gl.spr=s;gl.base=gl.s;gl.ph=R(TAU)}
  setStyle('hygge',true);
  ST.bake();msg.classList.add('gone');
  let t=0,last=performance.now(),spil=0;
  /* takten: slagene i den sang, der spiller (målt på forhånd), så bandet bevæger sig i takt. Uden en sang står de stille */
  const SLAG={};if(typeof KONCERT_SLAG!=='undefined')for(const k in KONCERT_SLAG){const v=KONCERT_SLAG[k],a=[v[0]];for(let i=1;i<v.length;i++)a.push(a[i-1]+v[i]/1000);SLAG[k]=a}
  /* lydens ur på Android tæller i store hop (Kasper 23. nov.: "de bevæger sig med noget a la 2 fps"), så bandet følger et jævnt ur, der går med billederne og hele tiden trækkes blidt mod lydens tid. Ved et stort spring (ny sang, eller sløjfen starter forfra) hopper det med */
  /* bukket efter en ønsket sang: bandet står stille et øjeblik, bukker mod publikum, og så går de ud (Kasper 23. nov.) */
  let bukT=9;buk=()=>{bukT=0};
  /* ---------- små events i sangene (Kasper 28. nov.): pap-teater i snore og kulisser, styret af sangens ur ---------- */
  const EVT=(()=>{const ild=(c='#ffd04a',g='#ff7a2a')=>paperMat(c,'tissue',{glow:g,gi:1.8});
    const flamme=(h,w)=>sm([[-w*.5,0],[w*.5,0],[w*.55,h*.3],[w*.25,h*.55],[w*.35,h*.75],[w*.05,h*.62],[0,h],[-w*.12,h*.7],[-w*.4,h*.8],[-w*.3,h*.5],[-w*.55,h*.3]],6);
    const aktiv=(id,stil,t0,t1)=>cur===stil&&ur.id===id&&ur.t>=t0&&ur.t<=t1;
    /* --- Hawaii: en række papfrøer i flæseskørter danser can-can hen over scenekanten på de sidste omkvæd --- */
    const FR={g:new THREE.Group(),fr:[]};FR.g.userData.stil='hawaii';put(live,FR.g,0,OPEN.y0,4.6);FR.g.visible=false;
    for(let i=0;i<6;i++){const f=new THREE.Group();put(FR.g,f,i*5.6,0,0);const ben=[];
      for(const sx of[-1,1]){const b=new THREE.Group();put(f,b,sx*.8,2.3,-.1);pc(b,sm([[-.32,0],[.32,0],[.28,-1.9],[sx*.9,-2.3],[sx*.95,-2.6],[-.35,-2.5]],4),{color:'#3f9a3a',kind:'water',t:.15},0);ben.push(b)}
      pc(f,box(-2.9,4.25,2.9,4.65),{color:'#4aa844',kind:'water',t:.12},-.2);
      pc(f,sm([[-2,1.7],[-1.7,2.3],[-1.2,1.75],[-.7,2.35],[-.2,1.75],[.3,2.35],[.8,1.75],[1.3,2.35],[1.75,1.75],[2,2.6],[1.3,3.1],[-1.3,3.1]],5),{color:'#fff2f8',t:.08},.05);
      pc(f,sm([[-1.75,2.05],[-1.4,2.55],[-.95,2.05],[-.5,2.6],[0,2.05],[.5,2.6],[.95,2.05],[1.4,2.55],[1.75,2.05],[1.6,3.2],[-1.6,3.2]],5),{color:'#ff8fc7',kind:'water',t:.1},.1);
      pc(f,circ(0,3.9,1.5,1.4,24),{color:'#5fbf4a',kind:'water',t:.15},.15);pc(f,circ(0,3.7,.9,.85,20),{color:'#d8f0a8',t:.06},.22);
      pc(f,circ(0,5.55,1.75,1.05,28),{color:'#5fbf4a',kind:'water',t:.15},.25);
      for(const sx of[-1,1]){pc(f,circ(sx*.95,6.4,.6,.6,18),{color:'#5fbf4a',kind:'water',t:.12},.3);pc(f,circ(sx*.95,6.45,.42,.42,16),{color:'#ffffff',t:.05},.36);pc(f,circ(sx*.95+.05,6.4,.2,.24,10),{color:'#1a1238',t:.04},.4);pc(f,circ(sx*1.15,5.2,.28,.18,10),{color:'#ff9fc0',t:.03},.32)}
      pc(f,sm([[-.9,5.2],[0,4.75],[.9,5.2],[.8,5.32],[0,4.95],[-.8,5.32]],5),{color:'#2a3a1a',t:.04},.34);
      pc(f,sm([[-.2,6.4],[.3,6.6],[.2,7.1],[-.3,7]],4),{color:'#ff4fa0',kind:'water',t:.06},.42);
      FR.fr.push({f,ben,i})}
    /* --- Klassisk: et papdragehoved på en lang hals, der stikkes skråt ind fra venstre hjørne (kroppen er gemt bag scenekanten). Hovedet sidder i forlængelse af halsen og peger skråt ned; ilden er skåret i samme pap og går ind mellem figurerne: bag sangeren, foran trommerne (Kasper 28. nov., skitse A) --- */
    const DR={g:new THREE.Group(),k:new THREE.Group(),oeje:null,ANG:-.66,POS:[-14,25,-1.5]};put(live,DR.g,DR.POS[0],DR.POS[1],DR.POS[2]);DR.g.add(DR.k);DR.g.rotation.z=DR.ANG;DR.g.visible=false;DR.g.userData.stil='klassisk';{const k=DR.k,G='#4aa860',GM='#2f7a4a',S=1.25;
      const sk=new THREE.Group();k.add(sk);sk.scale.setScalar(S);
      /* halsen: et langt papbånd bagud, med pigge på oversiden og lys bug */
      pc(sk,sm([[-48,3.6],[-5,3.2],[-4,-3],[-48,-3.6]],3),{color:G,kind:'water',t:.25},-.1);
      pc(sk,sm([[-48,-1.2],[-5,-1],[-4.4,-2.8],[-48,-3.4]],3),{color:'#f2d27a',t:.05},-.02);
      for(let i=0;i<10;i++){const x=-7.4-i*3.6,h=i<3?3.4:2.6;pc(sk,sm([[x-1.5,3],[x-.4,3+h],[x+1.3,3]],2),{color:i%2?'#e0457a':'#c8306a',kind:'water',t:.1},-.14)}
      /* nakkekammen: takket hud bag hovedet, og små takker ned ad snuden (Kasper 28. nov.: "lidt mere dragedetalje") */
      pc(sk,sm([[-5.2,-2.6],[-9.2,-3.6],[-7,-1.4],[-10.2,-.6],[-7.2,.6],[-10,2.2],[-6.8,2.6],[-8.6,4.6],[-5.4,3.4]],4),{color:'#2f7a4a',kind:'water',t:.14},-.06);
      for(const[x,y]of[[-9.2,-3.6],[-10.2,-.6],[-10,2.2],[-8.6,4.6]])pc(sk,circ(x+.5,y*.92,.38,.38,10),{color:'#e0457a',t:.04},-.02);
      for(const[x,y,h]of[[-1,4.4,1.6],[1.2,4.1,1.3],[3.2,3.2,1],[5,2.2,.8]])pc(sk,sm([[x-.7,y-.2],[x+.1,y+h],[x+.7,y-.4]],2),{color:'#e0457a',kind:'water',t:.08},-.04);
      pc(sk,sm([[-2.2,-3.4],[-3.4,-5.6],[-.8,-3.6]],2),{color:'#f6e8c8',kind:'water',t:.08},-.04);
      /* ilden: skåret i samme pap, sidder fast foran munden */
      pc(sk,sm([[6.2,.6],[17,3.4],[13.6,1.2],[19,.4],[14.4,-1],[18,-3.6],[12,-2.4],[9.6,-4.2],[8.4,-2],[6.2,-1.2]],5),{mat:ild('#ff8a2a','#ff6a20'),t:.12},-.05);
      pc(sk,sm([[6.4,.3],[12.4,1.4],[10.6,.2],[14,-.6],[10.2,-1.4],[11.4,-2.8],[8,-1.6],[6.4,-.9]],4),{mat:ild('#ffd84a','#ffb03a'),t:.08},.05);
      /* hovedet */
      pc(sk,sm([[-6.6,-1],[-5.8,3],[-3,4.6],[1,4.2],[4,2.8],[6.6,1.6],[7.4,.6],[6.8,-.2],[3.2,-.4],[6.6,-1.4],[6.4,-2.6],[2,-3.4],[-3,-3.6],[-6,-2.8]],8),{color:G,kind:'water',t:.28},0);
      pc(sk,sm([[3.2,-.35],[6.7,-.15],[6.6,-1.3]],2),{color:'#c0304a',t:.04},.15);
      for(const x of[3.8,4.9,5.9])pc(sk,sm([[x,-.25],[x+.4,-1],[x+.8,-.25]],2),{color:'#ffffff',t:.03},.18);
      for(const[x,y]of[[-3.6,.2],[-1.8,-1.2],[-.2,-2.2],[-4.4,-1.8],[1.6,-2.4],[-2.4,-2.8]])pc(sk,circ(x,y,.7,.5,12),{color:GM,t:.03},.16);
      pc(sk,circ(6.5,1.5,.28,.18,8),{color:'#1f5a3a',t:.03},.16);
      for(const[x,h]of[[-4.6,3.4],[-2.4,4.2]])pc(sk,sm([[x-.7,3.6],[x-2.2,3.6+h],[x+.6,4.2]],2),{color:'#f6e8c8',kind:'water',t:.12},-.08);
      const e=new THREE.Group();put(sk,e,-.4,1.7,.35);pc(e,circ(0,0,1.55,1.55,28),{color:'#ffffff',t:.18},0);pc(e,circ(0,0,1.65,1.65,28),{color:'#1a1238',t:.04},-.05);
      const p=new THREE.Group();put(e,p,0,-.6,.22);pc(p,circ(0,0,.72,.72,20),{color:'#111018',t:.04},0);DR.oeje={p,r:1.55,x:0,y:-.6,vx:0,vy:0};
      put(sk,glowSprite('rgba(255,150,60,.45)',9),12,0,.3)}
    /* --- Rock: flammesøjler af pap ved scenekanten på de store slag, og trommestikkerne flyver op på slutakkorden --- */
    /* rullende ildkugler af pap (Kasper 29. nov., skitse A): en takket papsøjle skyder op, og øverst folder en sky af krøllede papkugler sig ud, ruller opad og falder sammen */
    const ildK=(c,g)=>paperMat(c,'tissue',{glow:g,gi:.7});const SOEJ=[];for(const x of[-25,-12,12,25]){const g=new THREE.Group();g.userData.stil='rock';put(live,g,x,OPEN.y0,5);pc(g,box(-1.4,0,1.4,.9),{color:'#2a2a32',t:.4},0);
      const fl=new THREE.Group();put(g,fl,0,.8,.1);const sj=sm([[-1.5,0],[1.5,0],[1.3,2.5],[1.9,4.5],[1.2,6.5],[1.6,8.6],[.9,10],[-.9,10],[-1.5,8.2],[-1.1,6.2],[-1.8,4.2],[-1.2,2.3]],4);
      pc(fl,sj,{mat:ildK('#ff8a2a','#ff5a1a'),t:.06,edge:'#8a2a08'},0);pc(fl,sm([[-.8,0],[.8,0],[.6,3],[1,5.5],[.4,8.5],[-.4,8.5],[-.9,5.2],[-.6,2.8]],4),{mat:ildK('#ffd84a','#ffb03a'),t:.04},.08);
      const ku=new THREE.Group();put(g,ku,0,11,.2);const kl=[];
      for(let k=0;k<13;k++){const a=Math.random()*6.283,d=Math.random()*2.4,r=1.5+Math.random()*1.1,c=new THREE.Group();put(ku,c,Math.cos(a)*d,Math.sin(a)*d*.8,.02*k);pc(c,circ(0,0,r,r,16),{mat:ildK('#ff7a1a','#ff4a10'),t:.05,edge:'#8a2a08'},0);kl.push({c,a,d,sp:(Math.random()-.5)*1.6})}
      for(let k=0;k<8;k++){const a=Math.random()*6.283,d=Math.random()*1.6,r=.8+Math.random()*.7,c=new THREE.Group();put(ku,c,Math.cos(a)*d,Math.sin(a)*d*.8,.4+.02*k);pc(c,circ(0,0,r,r,14),{mat:ildK('#ffc63a','#ff9a2a'),t:.04,edge:'#b05a10'},0);kl.push({c,a,d,sp:(Math.random()-.5)*2})}
      for(let k=0;k<4;k++){const c=new THREE.Group();put(ku,c,(Math.random()-.5)*1.4,(Math.random()-.5)*1.2,.7);pc(c,circ(0,0,.5,.5,12),{mat:ildK('#fff2b0','#ffe08a'),t:.03},0);kl.push({c,a:0,d:0,sp:0})}
      put(ku,glowSprite('rgba(255,140,40,.3)',13),0,0,.9);fl.visible=ku.visible=false;SOEJ.push({g,fl,ku,kl,ph:Math.random()*9})}
    /* hvilke søjler der blusser op ved hvert slag: ved de tre hurtige skiftes yderste og inderste, og så alle */
    const HVEM={f3:[0,3],f4:[1,2]};
    const ROCKSLAG=()=>['f1','f2','f3','f4','f5','f6','f7','f8'].map(k=>TT('koncert.rock',k));
    const STIK={fly:[],laand:false};for(let k=0;k<2;k++){const g=new THREE.Group();const st=new THREE.Mesh(new THREE.BoxGeometry(.18,2.8,.18),paperMat('#e8d0a0','balsa'));g.add(st);const sp=new THREE.Mesh(new THREE.SphereGeometry(.17,8,6),paperMat('#f4e2c0','balsa'));sp.position.y=1.4;g.add(sp);live.add(g);g.visible=false;STIK.fly.push({g,x:0,y:0,z:0,vx:0,vy:0,vz:0,vr:0,r:0,ned:false})}
    const tromme=()=>BAND.find(o=>o.inst==='trommer');
    const stikIHaand=vis=>{const o=tromme();if(o&&o.stik)for(const h of o.stik)h.visible=vis};

    /* --- Country: æbleheksen fra Snehvide (Kasper 29. nov.): en krumbøjet papheks i sort kappe med en kurv røde æbler humper ind fra højre, rækker kurven frem, bandet ryster på hovedet, og hun stamper surt og skynder sig ud --- */
    const HX={g:new THREE.Group(),arm:null,sur:null,x:40,vend:1};HX.g.userData.stil='country';put(live,HX.g,40,OPEN.y0,4.3);HX.g.visible=false;{const g=new THREE.Group();HX.g.add(g);HX.k=g;g.scale.setScalar(.95);const K='#2b2236',KL='#3d3150',HUD='#c6d19c',HUDM='#a9b67c';
      const kappe=sm([[-3,0],[3.8,0],[3.6,2.6],[3.1,5.6],[2.2,8],[.8,9.6],[-.6,9.9],[-1.8,9],[-2.5,7.2],[-2.6,4.4],[-3.2,2]],6);
      pc(g,kappe,{t:.24,s:30,ed:'#120c18',paint:P=>{P.wash(K,kappe,{top:KL,edge:.6,clouds:4});for(const x of[-1.2,.4,1.9])P.pen(curve([[x,8],[x+.4,4],[x+.2,.2]],4),'#1a1222',.12,.7)}},0);
      const haette=sm([[-3.6,9.6],[-3.2,11.8],[-1.6,13.1],[.4,13],[1.8,11.6],[2,9.6],[.6,8.6],[-2.2,8.4]],6);
      pc(g,haette,{t:.2,s:30,ed:'#120c18',paint:P=>{P.wash(KL,haette,{top:'#4e4064',edge:.6,clouds:3})}},.05);
      for(let k=0;k<6;k++)pc(g,sm([[-2.6+k*.32,11.3],[-2.4+k*.32,11.3],[-2.7+k*.5,8.2-k*.15],[-2.9+k*.5,8.3-k*.15]],2),{color:'#ecebe4',t:.03},.1);
      const ans=circ(-2.2,10.2,1.65,1.75,26);pc(g,ans,{t:.16,s:30,ed:'#5a6a3a',paint:P=>{P.wash(HUD,ans,{top:'#d8e2b0',edge:.6,clouds:2});P.pen(curve([[-3,9.2],[-2.4,9.4],[-1.7,9.1]],3),'#6a7a4a',.07,.7)}},.2);
      const naese=sm([[-3.1,10.6],[-4.6,9.9],[-5.6,8.7],[-5.2,8.5],[-4.1,9.2],[-3.2,9.6]],4);pc(g,naese,{t:.12,s:30,ed:'#5a6a3a',paint:P=>{P.wash(HUDM,naese,{top:HUD,edge:.6})}},.28);
      pc(g,circ(-4.5,9.55,.22,.22,10),{color:'#6a5a2a',t:.03},.34);
      pc(g,circ(-2.7,10.75,.42,.42,14),{color:'#ffffff',t:.04},.3);pc(g,circ(-2.85,10.7,.2,.2,10),{color:'#1a1238',t:.03},.34);
      pc(g,sm([[-3.3,11.25],[-2.2,11.35],[-2.2,11.15],[-3.3,11.05]],2),{color:'#ecebe4',t:.03},.33);
      pc(g,sm([[-3.3,9],[-2.3,8.85],[-2.35,9.05],[-3.25,9.2]],2),{color:'#4a2a2a',t:.03},.3);pc(g,box(-2.95,8.7,-2.75,9.02),{color:'#f2ecd0',t:.02},.34);
      /* armen med kurven: drejer om skulderen */
      const a=new THREE.Group();put(g,a,-.4,7.2,.5);HX.arm=a;pc(a,sm([[-.9,.6],[.7,.4],[-2.6,-2.8],[-3.8,-2.3]],4),{color:K,kind:'water',t:.16},0);pc(a,circ(-3.4,-2.75,.55,.5,14),{color:HUD,kind:'water',t:.1},.1);
      const kv=new THREE.Group();put(a,kv,-3.6,-3.2,.2);HX.kv=kv;
      pc(kv,sm([[-2.1,0],[-1.8,1.6],[0,2.6],[1.8,1.6],[2.1,0],[1.7,0],[1.4,1.3],[0,2.1],[-1.4,1.3],[-1.7,0]],5),{color:'#8a5a22',kind:'card',t:.06},-.05);
      for(const[x,y]of[[-1.2,.55],[.1,.75],[1.25,.5],[-.6,1.25],[.75,1.25]]){pc(kv,circ(x,y,.68,.64,18),{color:'#d42228',kind:'water',t:.1},.1+y*.02);pc(kv,circ(x-.2,y+.22,.18,.14,8),{color:'#ff9a8a',t:.03},.16+y*.02);pc(kv,box(x-.05,y+.55,x+.05,y+.9),{color:'#4a2a10',t:.02},.14)}
      const kurv=sm([[-2.2,.3],[2.2,.3],[1.7,-1.9],[-1.7,-1.9]],3);pc(kv,kurv,{t:.14,s:30,ed:'#5a3a12',paint:P=>{P.wash('#b47a36',kurv,{top:'#cc9450',edge:.5});for(let y=-1.6;y<.2;y+=.45)P.pen([[-2.1+(.2-y)*.2,y],[2.1-(.2-y)*.2,y]],'#7a4e1c',.07,.8);for(let x=-1.6;x<1.7;x+=.55)P.pen([[x,.25],[x*.8,-1.85]],'#8a5a24',.05,.5)}},.3);
      /* sur: en lille sort kruse-sky over hovedet, når hun stamper */
      const sur=new THREE.Group();put(g,sur,-1.4,14.2,.4);sur.visible=false;HX.sur=sur;pc(sur,sm([[-1.6,0],[-1,.9],[-.4,0],[.2,.9],[.8,0],[1.4,.9],[1.9,.1],[1.4,-.3],[.8,.4],[.2,-.4],[-.4,.4],[-1,-.4]],2),{color:'#1a1222',t:.04},0)}
    /* --- Disko: kun forsangeren bevæger sig, så drysser chips i pap ned over ham, til han er begravet, og til sidst stikker hovedet op af bunken (Kasper 29. nov.) --- */
    const chip=(r)=>{const p=[];for(let k=0;k<10;k++){const a=k/10*TAU,rr=r*(1+.12*Math.sin(a*3+1.3));p.push([Math.cos(a)*rr,Math.sin(a)*rr*.66])}return sm(p,3)};
    const chipMat=k=>({t:.05,s:20,ed:'#a8641a',paint:P=>{P.wash(['#f5c64a','#f0b840','#f8d060'][k%3],null,{top:'#fde08a',edge:.5});P.pen(curve([[-.5,-.05],[0,.18],[.5,-.05]],3),'#d0902a',.07,.7)}});
    const CH={g:new THREE.Group(),bunke:new THREE.Group(),fald:[],x:3,z:4.95,sat:false,slutT:null};put(live,CH.g,CH.x,OPEN.y0,CH.z);CH.g.visible=false;CH.g.userData.stil='disko';CH.g.add(CH.bunke);{const b=CH.bunke;
      const hoej=sm([[-6.6,0],[-6,3.6],[-5,7.6],[-3.8,10.8],[-2.2,12.6],[0,13.2],[2.2,12.6],[3.8,10.8],[5,7.6],[6,3.6],[6.6,0]],8);pc(b,hoej,{t:.2,s:30,ed:'#a8641a',paint:P=>{P.wash('#e8b43e',hoej,{top:'#f6cc5a',edge:.6,clouds:5});for(let k=0;k<60;k++){const x=R(-5.6,5.6),y=R(.3,12*(1-Math.abs(x)/6.4));P.pen(curve([[x-.5,y],[x,y+.2],[x+.5,y]],3),'#c8862a',.06,.6)}}},0);
      for(let k=0;k<56;k++){const tt=Math.random(),u=R(-1,1),y=12.6*tt*(1-Math.pow(Math.abs(u),2.4))+.4,x=u*6*(1-tt*.4),c=new THREE.Group();put(b,c,x,Math.min(12.6,y),.18+k*.003);c.rotation.z=R(0,3.1);pc(c,chip(R(.7,1.05)),chipMat(k),0)}}
    for(let k=0;k<24;k++){const c=new THREE.Group();CH.g.add(c);pc(c,chip(R(.75,1)),chipMat(k),0);c.visible=false;CH.fald.push({c,x:0,y:0,vy:0,vr:0,z:R(-.3,.25),ph:k/14})}
    /* bunkens højde målt fra midten (samme form som papbunken, skaleret op) */const BH=[[0,13.2],[2.2,12.6],[3.8,10.8],[5,7.6],[6,3.6],[6.6,0]],bunkeH=dx=>{dx=Math.abs(dx)/1.22;for(let k=1;k<BH.length;k++)if(dx<=BH[k][0]){const[a,ha]=BH[k-1],[b,hb]=BH[k];return 1.22*(ha+(hb-ha)*(dx-a)/(b-a))}return 0};
    /* hvem står stille lige nu (0 = Rødhætte/guitar, 1 = forsanger/Ulven, 2 = trommer/Jægeren, 3 = bas/Bedstemor), og guitarsoloen (Kasper 28. nov.) */
    const iv=(id,a,b)=>ur.t>=TT(id,a)&&ur.t<TT(id,b);
    const stille=i=>{if(ur.t==null)return 0;if(ur.id==='koncert.rock'&&cur==='rock')return iv('koncert.rock','kun','alle')&&i!==1?1:0;if(ur.id==='koncert.disko'&&cur==='disko')return iv('koncert.disko','kun','alle')&&i!==1?1:0;if(ur.id==='koncert.country'&&cur==='country'){const a=TT('koncert.country','peg'),b=TT('koncert.country','ryst')+1.7;return ur.t>=a&&ur.t<=b?1:0}
      if(ur.id==='koncert.hiphop'&&cur==='hiphop'){const H='koncert.hiphop';if(iv(H,'rh','rhs'))return i!==0?1:0;if(iv(H,'bm','bms'))return i!==3?1:0;if(iv(H,'jg','jgs'))return i!==2?1:0;
        const B=['b1','b2','b3','b4','b5','b6','b7','b8','b9'];for(let n=0;n<8;n++)if(iv(H,B[n],B[n+1]))return(n%2===0?i===1:i===0)?1:0}return 0};
    const solo=i=>i===0&&ur.id==='koncert.rock'&&cur==='rock'&&ur.t!=null&&iv('koncert.rock','solo','soloslut')?1:0;
    /* hovedrysten: hele bandet siger nej tak til heksen; guitaristen siger nej til at tage parykken af. Forsangeren peger på parykken lige før */
    const C_='koncert.country',iC=()=>cur==='country'&&ur.id===C_&&ur.t!=null;
    const ryst=i=>{if(!iC())return 0;const t=ur.t,a=TT(C_,'nej'),b=TT(C_,'ryst');const w=(t0,d)=>t>t0&&t<t0+d?Math.sin(Math.PI*(t-t0)/d):0;return Math.max(w(a,1.5),i===0?w(b,1.7):0)};
    const peg=i=>{if(i!==1||!iC())return 0;const t=ur.t,a=TT(C_,'peg'),b=TT(C_,'ryst')+.9;if(t<a||t>b+.4)return 0;return Math.min(1,(t-a)/.3,(b+.4-t)/.4)};
    /* forsangeren løftes op af chipsbunken: kun hovedet stikker op */
    let loftV=0,efterSang=false;const loft=o=>{if(o.i!==1)return 0;if(!efterSang)return loftV;const u=CH.slutT==null?1:Math.min(1,(performance.now()/1000-CH.slutT)/.9),h=Math.max(0,bunkeH(o.x-CH.x)-.5);return mix(9.8,h,u*u*(3-2*u))};
    /* guitaristens højre arm, når han bytter hat for paryk: op til hatten, ud til siden med den, op igen med håret, og tilbage til guitaren */
    const hatArm=i=>{if(i!==0||!iC())return null;const u=ur.t-TT(C_,'paryk');if(u<0||u>1.7)return null;const K=[[0,0,0],[.4,3,1],[.5,3,1],[.8,1.7,1],[1,3,1],[1.2,3,1],[1.7,3,0]];for(let k=1;k<K.length;k++)if(u<=K[k][0]){const[a,ra,wa]=K[k-1],[b,rb,wb]=K[k],f=(u-a)/(b-a),e=f*f*(3-2*f);return{r:ra+(rb-ra)*e,w:wa+(wb-wa)*e}}return null};
    const daekket=()=>CH.g.visible;
    return {chok:0,stille,solo,ryst,peg,loft,hatArm,daekket,tick(dt,beat){
      /* æbleheksen */
      {const t=ur.t,on=iC()&&t>TT(C_,'ind')-.3&&t<TT(C_,'ud')+3.2;HX.g.visible=on;if(on){const ti=TT(C_,'ind'),tl=TT(C_,'loft'),tn=TT(C_,'nej'),tu=TT(C_,'ud'),e=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};
        const ind=e((t-ti)/3),stamp=t>tu&&t<tu+.8,ud=e((t-tu-.8)/1.6),x=40-29*ind+36*ud,gaar=(t>ti&&t<ti+3)||(t>tu+.8&&t<tu+2.4);
        HX.g.position.x=x;HX.k.scale.x=.95*(t>tu+.75?-1:1);HX.k.position.y=gaar?.45*Math.abs(Math.sin(t*(t>tu?11:6))):stamp?.6*Math.abs(Math.sin((t-tu)*Math.PI*5)):0;HX.k.rotation.z=gaar?.05*Math.sin(t*(t>tu?11:6)):0;
        const op=e((t-tl)/.5)*(1-e((t-tn-1.1)/.6));HX.arm.rotation.z=-.85*op+.05*Math.sin(t*3);HX.kv.rotation.z=-HX.arm.rotation.z;HX.sur.visible=t>tu-.1&&t<tu+2;if(HX.sur.visible)HX.sur.rotation.z=.25*Math.sin(t*20)}}
      /* Snehvide-parykken: hatten flyver af, parykken popper på */
      {const o=BAND.find(b=>b.paryk);if(o){const tp=TT(C_,'paryk'),hat=o.hoved.country;if(cur!=='country'||(iC()&&ur.t<tp))o.parykSat=false;const on=iC()&&ur.t>tp;if(on)o.parykSat=true;
        /* sangen er slut: parykken bliver på, og hatten bliver liggende på gulvet, til sceneskiftet (Kasper 29. nov.) */if(!on&&o.parykSat){o.paryk.visible=true;o.paryk.scale.setScalar(1);hat.visible=false;if(o.hatGulv)o.hatGulv.visible=true}else if(on){const u=ur.t-tp;o.paryk.visible=u>1;const pk=Math.min(1,Math.max(0,(u-1)/.25));o.paryk.scale.setScalar(.55+.45*pk+.1*Math.sin(pk*Math.PI));
          /* hånden tager fat i hatten, fører den ud til siden og kaster den; den bliver liggende på gulvet resten af sangen */
          const b=Math.max(0,u-.8),ly=-3.6+4*b-14*b*b,lagt=ly<-10.3;hat.visible=!lagt;if(hat.visible){const a=Math.min(1,Math.max(0,(u-.42)/.38)),e=a*a*(3-2*a);hat.position.set(3*e+6*b,-3.6*e+4*b-14*b*b,0);hat.rotation.z=-.5*e-4*b}
          if(lagt){if(!o.hatGulv){o.hatGulv=hat.clone(true);live.add(o.hatGulv)}const hg=o.hatGulv;if(!hg.visible||hg.userData.sat!==tp){hg.userData.sat=tp;hg.visible=true;hg.position.set(o.x+(3+6*.85)*o.sc,OPEN.y0+.15+floorY(o.x,o.z)+(-7.4*0+7.4-10.3+3.25*0)*o.sc+.1,o.z+.5);hg.scale.setScalar(o.sc);hg.rotation.z=-.12}}const r=ryst(0);if(o.parykSl)o.parykSl.rotation.z=-.25+.5*r*Math.sin(t*15);o.pr=1}
        else if(o.pr){o.pr=0;o.paryk.visible=false;hat.position.set(0,0,0);hat.rotation.z=0;hat.visible=cur==='country';if(o.hatGulv)o.hatGulv.visible=false}}}
      /* chipsene */
      {const D_='koncert.disko',spiller=cur==='disko'&&ur.id===D_&&ur.t!=null;if(cur!=='disko'||(spiller&&ur.t<TT(D_,'chips'))){CH.sat=false;CH.slutT=null}const on=spiller&&ur.t>TT(D_,'chips');if(on){CH.sat=true;CH.slutT=null}
        /* når sangen er slut, bliver bunken liggende: forsangeren kravler op, bukker oven på den og kravler ned, når bandet går ud. Den forsvinder først ved sceneskiftet (Kasper 29. nov.) */
        efterSang=CH.sat&&!on;if(efterSang&&CH.slutT==null)CH.slutT=performance.now()/1000;CH.g.visible=on||efterSang;loftV=0;if(efterSang){CH.bunke.scale.set(1.22,1.22,1);for(const f of CH.fald)if(f.c.visible){f.vy-=14*dt;f.y+=f.vy*dt;f.c.position.y=f.y;if(f.y<13)f.c.visible=false}}
        if(on){const t=ur.t,c0=TT(D_,'chips'),c1=TT(D_,'begravet'),th=TT(D_,'hoved'),u=Math.min(1,(t-c0)/Math.max(1,c1-c0)),g=1-Math.pow(1-u,1.4);
        const sk=1.22*(.08+.92*g);CH.bunke.scale.set(Math.max(.05,sk),Math.max(.05,sk),1);const top=13.2*sk;
        for(const f of CH.fald){const regn=t<c1+.6;if(!f.c.visible){if(!regn)continue;if(Math.random()<dt*1.3){f.c.visible=true;f.x=R(-5,5);f.y=R(35.5,37);f.vy=-R(3,7);f.vr=R(-5,5)}continue}
          f.vy-=14*dt;f.y+=f.vy*dt;f.x+=Math.sin(f.y*.4+f.ph*9)*dt*1.5;f.c.rotation.z+=f.vr*dt;f.c.position.set(f.x,f.y,f.z);if(f.y<top*(1-Math.pow(Math.min(1,Math.abs(f.x)/(6.6*sk/.92+.01)),2.4))+.3)f.c.visible=false}
        const lu=t-th;if(lu>0){const p=Math.min(1,lu/.3);loftV=9.8*p+1.2*Math.sin(Math.min(1,lu/.5)*Math.PI)*(1-p*.5)}}else if(!efterSang)for(const f of CH.fald)f.c.visible=false}

      /* frøerne */
      {const H='koncert.hawaii',ti=TT(H,'ind'),tu=TT(H,'ude'),ta=TT(H,'alle'),on=aktiv(H,'hawaii',ti-.5,tu+1.5);FR.g.visible=on;if(on){const u=(ur.t-ti)/Math.max(1,tu-ti);FR.g.position.x=-62+u*(62+34);const alle=ur.t>ta&&ur.t<ta+3.7;
        for(const q of FR.fr){const ph=beat+(q.i%2?Math.PI:0),sp=Math.max(0,Math.sin(ph)),sp2=Math.max(0,-Math.sin(ph));
          if(alle){const a=Math.max(0,Math.sin(beat));q.ben[0].rotation.z=-1.9*a;q.ben[1].rotation.z=.15*a}else{q.ben[0].rotation.z=-1.7*sp;q.ben[1].rotation.z=1.7*sp2}
          q.f.position.y=.35*Math.abs(Math.sin(beat));q.f.rotation.z=.08*Math.sin(ph)}}}
      /* dragen: halsen skubbes skråt ind fra venstre hjørne langs sin egen retning, ryster lidt som holdt i hånden; gnomerne strækker armene op og spærrer øjnene op ved første AV */
      {const t=ur.t,KI=TT('koncert.klassisk','ind'),KU=TT('koncert.klassisk','ud'),on=aktiv('koncert.klassisk','klassisk',KI-.5,KU+1.7);DR.g.visible=on;this.chok=0;if(on){const e=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)},u=e((t-KI)/1.2)-e((t-KU)/1.2),ryst=u>.98?1:.4,kx=DR.k.position.x,ky=DR.k.position.y;
        DR.k.position.set(-46*(1-u)+.3*Math.sin(t*5.3)*ryst,.3*Math.sin(t*4.1+1)*ryst,0);DR.k.rotation.z=.04*Math.sin(t*3.7)*ryst;
        const o=DR.oeje,ax=(DR.k.position.x-kx)/Math.max(dt,.001),ay=(DR.k.position.y-ky)/Math.max(dt,.001),lim=o.r*.5;o.vx+=(-ax*.05-o.x*2)*dt;o.vy+=(-9-ay*.05)*dt;o.vx*=.95;o.vy*=.95;o.x+=o.vx*dt*5;o.y+=o.vy*dt*5;const d=Math.hypot(o.x,o.y);if(d>lim){o.x*=lim/d;o.y*=lim/d;o.vx*=-.4;o.vy*=-.4}
        const ca=Math.cos(-DR.ANG),sa=Math.sin(-DR.ANG);o.p.position.x=o.x*ca-o.y*sa;o.p.position.y=o.x*sa+o.y*ca;
        const KA=TT('koncert.klassisk','av');/* armene og øjnene bliver oppe, til dragen trækker sig ud (Kasper 28. nov.) */this.chok=t<KA?0:t<KU?Math.min(1,(t-KA)/.15):Math.max(0,1-(t-KU)/.4)}}
      /* flammesøjlerne */
      {const on=cur==='rock'&&ur.id==='koncert.rock',K=['f1','f2','f3','f4','f5','f6','f7','f8'];SOEJ.forEach((s,n)=>{let u=-1;if(on)for(const k of K){const v=ur.t-TT('koncert.rock',k);if(v>0&&v<1.4&&(!HVEM[k]||HVEM[k].includes(n)))u=Math.max(u,v)}
        if(u<0){s.fl.visible=s.ku.visible=false;return}const e=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};
        const op=e(u/.2),ned=e((u-.55)/.5);s.fl.visible=true;s.fl.scale.set(1+.08*Math.sin(t*19+s.ph),Math.max(.01,op*(1-ned)),1);
        const ud=e((u-.12)/.35),fald=e((u-.85)/.5),sk=Math.max(.01,(.25+.95*ud)*(1-fald));s.ku.visible=u>.1;s.ku.scale.setScalar(sk);s.ku.position.y=11*op+2.6*ud+2*e((u-.5)/.9);
        for(const q of s.kl){q.c.rotation.z+=q.sp*dt*2;const r=1+.25*ud;q.c.position.x=Math.cos(q.a+u*q.sp)*q.d*r;q.c.position.y=Math.sin(q.a+u*q.sp)*q.d*.8*r}})}
      /* trommestikkerne */
      {const o=tromme(),on=cur==='rock'&&ur.id==='koncert.rock'&&ur.t>TT('koncert.rock','slut');if(on&&!STIK.laand&&o){STIK.laand=true;stikIHaand(false);STIK.fly.forEach((f,k)=>{f.x=o.x+(k?1.6:-1.6);f.z=o.z+.6;f.y=OPEN.y0+floorY(o.x,o.z)+7.2;f.vx=(k?1:-1)*R(1.5,3);f.vz=R(5,7);f.vy=R(15,18);f.vr=(k?-1:1)*R(9,13);f.r=0;f.ned=false;f.g.visible=true})}
        if(!on&&STIK.laand){STIK.laand=false;stikIHaand(true);for(const f of STIK.fly)f.g.visible=false}
        if(STIK.laand)for(const f of STIK.fly){if(!f.ned){f.vy-=30*dt;f.x+=f.vx*dt;f.z+=f.vz*dt;f.y+=f.vy*dt;f.r+=f.vr*dt;const gulv=OPEN.y0+floorY(f.x,f.z)+.2;if(f.y<gulv&&f.vy<0){f.y=gulv;if(f.vy<-6){f.vy*=-.3;f.vr*=.4;f.vx*=.5;f.vz*=.3}else{f.ned=true;f.r=Math.PI/2}}}f.g.position.set(f.x,f.y,f.z);f.g.rotation.z=f.r}}
    }}})();
  /* ---------- markeringsværktøj (kun i testudgaven): sæt, ret og prøv sangenes tider, og gem dem med noterne (Kasper 28. nov.) ---------- */
  {const kn=document.getElementById('tidKn'),bx=document.getElementById('tidP');const kan=kn&&bx&&!window.UDGIVET&&((typeof LOG!=='undefined'&&LOG.on)||location.protocol==='file:');
    if(kan){kn.hidden=false;let aaben=false,sidst='',forrigeT=null;const gamle={};let NYE={};try{NYE=JSON.parse(localStorage.getItem('magiske-mig-pap.nyemark')||'{}')||{}}catch(_){NYE={}}
      let ryddet=false;const rydNye=()=>{if(ryddet)return;ryddet=true;/* markeringer, der nu er bygget som events, fjernes af sig selv (køres først, når alt er sat op) */for(const id in NYE){const ts=(TID0[id]||[]).map(x=>x[2]);NYE[id]=(NYE[id]||[]).filter(m=>!ts.some(v=>Math.abs(v-m.t)<.06));if(!NYE[id].length)delete NYE[id]}try{localStorage.setItem('magiske-mig-pap.nyemark',JSON.stringify(NYE))}catch(_){}};
      const gemNye=()=>{try{localStorage.setItem('magiske-mig-pap.nyemark',JSON.stringify(NYE))}catch(_){}};
      const pil=document.createElement('div');pil.id='tidPil';pil.hidden=true;bx.parentNode.appendChild(pil);let pilT=null;const visPil=txt=>{pil.textContent='▼ '+(txt||'her');pil.hidden=false;clearTimeout(pilT);pilT=setTimeout(()=>{pil.hidden=true},1300)};
      const fmt=t=>{const m=Math.floor(t/60),s=t-m*60;return m+':'+(s<10?'0':'')+s.toFixed(1).replace('.',',')};
      const gem=()=>{try{localStorage.setItem('magiske-mig-pap.tider2',JSON.stringify(TIDR))}catch(_){}};
      const saet=(id,k,v)=>{(gamle[id]=gamle[id]||{});if(!(k in gamle[id]))gamle[id][k]=TT(id,k);(TIDR[id]=TIDR[id]||{})[k]=Math.max(0,Math.round(v*10)/10);gem();tegn(true)};
      const fortryd=(id,k)=>{if(gamle[id]&&k in gamle[id]){TIDR[id][k]=gamle[id][k];delete gamle[id][k];gem();tegn(true)}};
      const navn=id=>{const k=id.split('.')[1];return STY[k]?STY[k].n:k};
      const tegn=(tving)=>{const id=ur.id&&/^koncert\./.test(ur.id)&&!HYGGE.includes(ur.id)?ur.id:null,nu=ur.t;const hd=bx.querySelector('.tidH');if(hd)hd.textContent=id?`${navn(id)} · ${fmt(nu||0)}`:'Ønsk en sang, så kan du sætte dens tider';
        const nøgle=id||'';if(!tving&&nøgle===sidst)return;sidst=nøgle;const L=bx.querySelector('.tidL');L.textContent='';if(!id)return;
        for(const[k,lbl]of (TID0[id]||[])){const r=document.createElement('div');r.className='tidR';const v=TT(id,k),ret=gamle[id]&&k in gamle[id];
          const t_=document.createElement('div');t_.className='tidN';t_.textContent=lbl;const tv=document.createElement('b');tv.textContent=fmt(v)+(ret?' ✎':'');t_.appendChild(tv);r.appendChild(t_);
          const k_=document.createElement('div');k_.className='tidK';const b=(txt,fn,cls)=>{const e=document.createElement('button');e.type='button';e.textContent=txt;if(cls)e.className=cls;e.addEventListener('click',ev=>{ev.stopPropagation();fn()});k_.appendChild(e)};
          b('Nu',()=>{if(ur.id===id)saet(id,k,ur.t)},'nu');b('−0,1',()=>saet(id,k,TT(id,k)-.1));b('+0,1',()=>saet(id,k,TT(id,k)+.1));b('Prøv',()=>{if(ur.id===id&&L_&&L_.spol){L_.spol(Math.max(0,TT(id,k)-3));ur.t=Math.max(0,TT(id,k)-3)}});if(ret)b('Fortryd',()=>fortryd(id,k));
          r.appendChild(k_);L.appendChild(r)}
        /* Kaspers egne, nye markeringer: et sted i sangen og hvad der skal ske dér */
        (NYE[id]||[]).forEach((m,i)=>{const r=document.createElement('div');r.className='tidR ny';const t_=document.createElement('div');t_.className='tidN';
          const inp=document.createElement('input');inp.type='text';inp.maxLength=80;inp.placeholder='Hvad skal der ske?';inp.value=m.txt||'';inp.addEventListener('input',()=>{m.txt=inp.value;gemNye()});inp.addEventListener('keydown',ev=>ev.stopPropagation());
          const tv=document.createElement('b');tv.textContent=fmt(m.t);t_.appendChild(inp);t_.appendChild(tv);r.appendChild(t_);
          const k_=document.createElement('div');k_.className='tidK';const b=(txt,fn,cls)=>{const e=document.createElement('button');e.type='button';e.textContent=txt;if(cls)e.className=cls;e.addEventListener('click',ev=>{ev.stopPropagation();fn()});k_.appendChild(e)};
          const flyt=d=>{m.t=Math.max(0,Math.round((m.t+d)*10)/10);gemNye();tv.textContent=fmt(m.t)};
          b('Nu',()=>{if(ur.id===id){m.t=Math.round(ur.t*10)/10;gemNye();tv.textContent=fmt(m.t)}},'nu');b('−0,1',()=>flyt(-.1));b('+0,1',()=>flyt(.1));b('Prøv',()=>{if(ur.id===id&&L_&&L_.spol){L_.spol(Math.max(0,m.t-3));ur.t=Math.max(0,m.t-3);forrigeT=null}});b('✕',()=>{NYE[id].splice(i,1);gemNye();tegn(true)},'slet');
          r.appendChild(k_);L.appendChild(r)});
        const nb=document.createElement('button');nb.type='button';nb.className='nyt';nb.textContent='+ Nyt sted';nb.addEventListener('click',ev=>{ev.stopPropagation();if(ur.id!==id)return;(NYE[id]=NYE[id]||[]).push({t:Math.round(ur.t*10)/10,txt:''});gemNye();tegn(true);const ii=bx.querySelectorAll('.tidR.ny input');if(ii.length)ii[ii.length-1].focus()});L.appendChild(nb)};
      bx.innerHTML='<div class="tidH"></div><div class="tidL"></div><div class="tidB"><button type="button" class="tidGem">Gem tiderne</button><button type="button" class="tidLuk">Luk</button></div>';
      bx.querySelector('.tidLuk').addEventListener('click',()=>{aaben=false;bx.hidden=true});
      bx.querySelector('.tidGem').addEventListener('click',()=>{const alle={};for(const id in TID0){alle[id]={};for(const[k]of TID0[id])alle[id][k]=TT(id,k)}
        try{LOG.row('note',{type:'tider',tekst:'Koncerttider fra markeringsværktøjet',tider:alle,rettet:TIDR,nye:NYE,sted:'koncert'},'koncert');LOG.flush()}catch(_){}
        const g=bx.querySelector('.tidGem');g.textContent='Gemt ✓';setTimeout(()=>{g.textContent='Gem tiderne'},1600)});
      kn.addEventListener('click',()=>{aaben=!aaben;bx.hidden=!aaben;if(aaben)tegn(true)});
      const iv=setInterval(()=>{if(!levende()||!document.body.contains(bx)){clearInterval(iv);return}rydNye();if(aaben)tegn(false);/* en lille pil på scenen, når sangen passerer en ny markering */const id=ur.id;if(id&&NYE[id]&&ur.t!=null){if(forrigeT!=null&&ur.t>forrigeT&&ur.t-forrigeT<1)for(const m of NYE[id])if(m.t>forrigeT&&m.t<=ur.t)visPil(m.txt);forrigeT=ur.t}else forrigeT=null},120)}}
  /* Ulven hyler (AHUUU): sekunder i sangen, hvor han smider hovedet tilbage og strækker armen op */
  /* alle tidspunkter for sangenes events samlet ét sted; markeringsværktøjet kan rette dem, og rettelserne huskes på enheden, til de er lagt fast her (Kasper 28. nov.) */
  const TID0={'koncert.country':[['ind','Æbleheksen kommer ind',74.2],['loft','Hun løfter kurven',78.6],['nej','Bandet ryster på hovedet',81.4],['ud','Hun bliver sur og haster ud',83.1],['paryk','Guitaristen tager parykken på',102.8],['peg','Forsangeren peger på parykken (alle holder pause)',166.3],['ryst','Guitaristen ryster på hovedet',168.8]],
    'koncert.disko':[['kun','Kun forsangeren',84.1],['alle','Alle igen',88.1],['chips','Chipsene begynder at falde',88.3],['begravet','Helt begravet',118.8],['hoved','Hovedet stikker op',122.4]],
    'koncert.klassisk':[['ind','Dragen kommer ind',78],['av','Første AV: armene op',79.6],['ud','Dragen går ud',84.4]],
    'koncert.hawaii':[['ind','Frøerne danser ind',102],['alle','Alle frøer sparker',121.8],['ude','Frøerne er ude',141]],
    'koncert.rock':[['f1','Flammer',46],['f2','Flammer',75.6],['solo','Guitarsolo starter',82.5],['soloslut','Guitarsolo slut',88.3],['f3','Flammer',101.9],['f4','Flammer',102.8],['f5','Flammer',103.6],['kun','Kun forsangeren',109.1],['alle','Resten af bandet med igen',112.9],['f6','Flammer',125.7],['f7','Flammer',188.1],['f8','Flammer',194.6],['slut','Stikkerne flyver',205.6]],
    'koncert.hiphop':[['h1','Ulvehyl 1',.2],['h4','Ulven hyler igen',7.7],['h4s','Hylet stopper',13.5],['rh','Kun Rødhætte',35.8],['rhs','Alle igen',38.9],['bm','Kun Bedstemor',67.9],['bms','Alle igen',70.7],
      ['b1','Bridge: Rødhætte (Ulven står stille)',103.2],['b2','Ulven (Rødhætte står stille)',106.2],['b3','Rødhætte',109.5],['b4','Ulven',112.6],['b5','Rødhætte',115.9],['b6','Ulven',119],['b7','Rødhætte',122.1],['b8','Ulven',124.7],['b9','Alle',130],
      ['jg','Kun Jægeren',139.6],['jgs','Alle igen',142.2],['h2','Ulvehyl 2',190.9],['h3','Ulvehyl 3',194.2]]};
  /* tider2: de gamle rettelser er lagt fast i TID0 (28. nov.), og flammerne er nummereret om */let TIDR={};try{TIDR=JSON.parse(localStorage.getItem('magiske-mig-pap.tider2')||'{}')||{}}catch(_){TIDR={}}
  const TT=(id,k)=>{const r=TIDR[id]&&TIDR[id][k];if(typeof r==='number')return r;const e=(TID0[id]||[]).find(x=>x[0]===k);return e?e[2]:0};
  const HYLD=[3.2,1.4,2.1],HYL={get 'koncert.hiphop'(){return['h1','h2','h3'].map((k,i)=>{const a=TT('koncert.hiphop',k);return[a,a+HYLD[i]]}).concat([[TT('koncert.hiphop','h4'),TT('koncert.hiphop','h4s')]])}};let hylH=0;
  const ur={id:null,t:0,dt:0};
  const slagFase=()=>{const L_=typeof LYD!=='undefined'?LYD:null,m0=L_&&L_.musikTid&&L_.musikTid();if(!m0||!m0.id){ur.id=null;return null}
    const lat=L_.forsinkelse?L_.forsinkelse():0,mt=m0.t-lat;if(ur.id!==m0.id||Math.abs(mt-ur.t)>.35){ur.id=m0.id;ur.t=mt}else{ur.t+=ur.dt;ur.t+=(mt-ur.t)*Math.min(1,ur.dt*1.5)}const m={id:m0.id,t:ur.t};const key=m.id.replace('koncert.','').replace(/^lounge(\d)$/,'lounge-$1'),a=SLAG[key];
    if(!a)return m.t*2.2;if(m.t<a[0])return null;let lo=0,hi=a.length-1;if(m.t>=a[hi])return hi+Math.min(1,(m.t-a[hi])/((a[hi]-a[hi-1])||.45));while(hi-lo>1){const md=(lo+hi)>>1;if(a[md]<=m.t)lo=md;else hi=md}return lo+(m.t-a[lo])/(a[hi]-a[lo])};
  const loop=now=>{if((typeof ctx!=='undefined')&&!ctx.alive)return;requestAnimationFrame(loop);const dt=Math.max(0,Math.min(.05,(now-last)/1000));last=now;t+=dt;ur.dt=dt;bukT+=dt;const fase=slagFase();{const hl=ur.id&&HYL[ur.id];let mal=0;if(hl&&cur==='hiphop')for(const[s0,e0]of hl)if(ur.t>s0&&ur.t<e0)mal=1;hylH+=(mal-hylH)*Math.min(1,dt*7)}spil+=((fase==null?0:1)-spil)*Math.min(1,dt*(fase==null?6:3));const beat=(fase==null?0:fase)*Math.PI;EVT.tick(dt,beat);
    for(const o of BAND){const walking=o.q.length>0;{const s_=EVT.stille(o.i),so=EVT.solo(o.i);o.st=(o.st||0)+(s_-(o.st||0))*Math.min(1,dt*10);o.solo=(o.solo||0)+(so-(o.solo||0))*Math.min(1,dt*6)}const sp_=spil*(1-o.st);
      if(walking){const[tx_,tz_]=o.q[0],dx=tx_-o.x,dz=tz_-o.z,d=Math.hypot(dx,dz),st=Math.min(d,13*dt);if(d<.05)o.q.shift();else{o.x+=dx/d*st;o.z+=dz/d*st;if(Math.abs(dx)>.2)o.dir=dx>0?1:-1;o.wp=(o.wp||0)+st}}
      else o.dir+=(1-o.dir)*Math.min(1,dt*8);
      const hop=walking?Math.abs(Math.sin((o.wp||0)*.55))*1.1:Math.abs(Math.sin(beat+o.i*.15))*.35*sp_*(1+1.6*o.solo);o.fy=(o.fy===undefined?floorY(o.x,o.z):o.fy+(floorY(o.x,o.z)-o.fy)*Math.min(1,dt*10));
      o.G.position.set(o.x,OPEN.y0+.15+o.fy+hop+EVT.loft(o),o.z);if(o.mode==='mic')o.armR.position.z=EVT.daekket()?.3:1.25;o.G.scale.set(o.sc*(o.dir<0?-1:1),o.sc,o.sc);o.G.rotation.z=walking?.06*Math.sin((o.wp||0)*.55)*o.dir:0;{const u=bukT-o.i*.08,b=u>0&&u<1.7?Math.sin(Math.PI*u/1.7):0;o.G.rotation.x=walking?0:.6*b;o.head.rotation.x=walking?0:.3*b}
      o.sh.position.set(o.x,OPEN.y0+.22+o.fy,o.z+.3);o.sh.material.opacity=1-hop*.25;
      o.head.rotation.z=.08*Math.sin(beat*.5+o.i)*sp_;if(o.mode==='rap'&&o.i===1){o.head.rotation.z+=.4*hylH;o.head.position.y=7.4+.6*hylH}else o.head.position.y=7.4;o.hatG.rotation.z=.06*Math.sin(beat*.5+o.i+1)*sp_;{const ry=EVT.ryst(o.i);if(ry>0)o.head.rotation.z+=.3*ry*Math.sin(t*15);const pg=EVT.peg(o.i);if(pg>0)o.head.rotation.z+=.22*pg}
      if(!walking){const hv=o.hv,k=sp_*(1+1.2*o.solo);if(o.mode==='guitar'){o.armR.rotation.z=hv.r+.16*Math.sin(beat*2)*k;o.armL.rotation.z=hv.l+.03*Math.sin(beat)*k;const ha=EVT.hatArm(o.i);if(ha)o.armR.rotation.z=mix(o.armR.rotation.z,ha.r,ha.w)}if(o.mode==='mic'){o.armL.rotation.z=hv.l+.3*Math.sin(beat*.5)*k;const pg=EVT.peg(o.i);if(pg>0)o.armL.rotation.z=mix(o.armL.rotation.z,-1.75+.12*Math.sin(t*9),pg)}if(o.mode==='rap'){o.armL.rotation.z=hv.l-.35*Math.abs(Math.sin(beat))*k;if(o.i===1)o.armL.rotation.z=mix(o.armL.rotation.z,-2.68,hylH)}if(o.mode==='dj'){o.armL.rotation.z=hv.l+.13*Math.sin(beat*2)*k;o.armR.rotation.z=hv.r+.1*Math.sin(beat*.5)*k}if(o.mode==='trommer'){o.armL.rotation.z=hv.l-.32*Math.max(0,Math.sin(beat))*k;o.armR.rotation.z=hv.r+.32*Math.max(0,Math.sin(beat+Math.PI))*k}if(o.mode==='bas'){o.armR.rotation.z=hv.r+.1*Math.sin(beat*2)*k;o.armL.rotation.z=hv.l+.03*Math.sin(beat*.5)*k}}if(o.chokOe){const c=walking?0:EVT.chok;o.chokOe.visible=c>.3;if(c>0){o.armL.rotation.z=mix(o.armL.rotation.z,-2.75,c);o.armR.rotation.z=mix(o.armR.rotation.z,2.75,c)}const sy=1+.3*c;if(c>0||o.chokS){o.chokS=c>0;o.armL.scale.y=(o.hvS?.l??1)*sy;o.armR.scale.y=(o.hvS?.r??1)*sy}}
      /* guitarsolo: træder frem, headbanger og hopper */if(o.solo>.01&&!walking){o.G.position.z+=2.6*o.solo;o.head.rotation.x+=.5*Math.abs(Math.sin(beat*2))*o.solo;o.G.rotation.z+=.1*Math.sin(beat)*o.solo;o.armR.rotation.z+=.25*Math.sin(beat*4)*o.solo}
      const m=MARK[o.i],on=Math.hypot(o.x-m.x,o.z-m.z)<1.5?1:0,sp=SPOT[o.i];sp.userData.a=(sp.userData.a??1)+(on-(sp.userData.a??1))*Math.min(1,dt*4);sp.material.opacity=.35*sp.userData.a}
    for(const gl of GL){if(gl.blink!==undefined){const k=.6+.4*Math.sin(t*2+gl.blink);gl.spr.scale.set(2.2*k,2.2*k,1)}else{const k=gl.f?(.92+.08*Math.sin(t*9+gl.ph)*Math.sin(t*5.3)):(.95+.05*Math.sin(t*3+gl.ph));gl.spr.scale.set(gl.base*k,gl.base*k,1)}}
    SPOT.forEach((sp,i)=>{sp.rotation.z=.08*Math.sin(t*.7+i*1.3)});
    if(BD.disko&&BD.disko.visible)BD.disko.userData.ball.rotation.y+=dt*.8;
    if(BD.hiphop&&BD.hiphop.visible){const kick=fase==null?0:Math.pow(1-(fase%1),3)*spil;for(const w of BD.hiphop.userData.woof)w.scale.setScalar(1+.1*kick)}
    if(DJ&&DJ.g.visible){DJ.plade.forEach((p,j)=>{p.a+=dt*3.4;const a=p.a+(j===0?1.3*Math.sin(beat*2)*spil:0);p.m.position.x=p.cx+1.25*Math.cos(a);p.m.position.y=3.5+.35*Math.sin(a)});DJ.fader.position.x=.45*Math.sin(beat*.5)*spil}
    /* tæppet */
    /* de to halvdele går helt sammen og overlapper lidt på midten, så der ikke står en sprække */
    const c=curtain;c.t+=(c.target-c.t)*Math.min(1,dt*2.6);if(Math.abs(c.target-c.t)<.012)c.t=c.target;for(const h of c.halves){h.g.position.x=h.s*mix(28,-1.4,c.t);h.g.scale.x=mix(.18,1,c.t)}
    ST.draw()};requestAnimationFrame(loop);
  window.__koncert={ready:true,band:()=>BAND.map(o=>[+(o.st||0).toFixed(2),+(o.solo||0).toFixed(2),+(EVT.chok||0).toFixed(2)]),buk:()=>buk(),luk:()=>{curtain.target=1},gardin:()=>curtain.t,setStyle,bakeMs:ST.bakeMs,stil:()=>cur,optaget:()=>busy}}catch(e){msgN.textContent='Fejl: '+e.message;console.error(e)}})();

/* ---- ønsk en sang: tæppet går for, bandet skifter tøj, og tæppet går fra igen ---- */
let busy=false;
/* hukommelsen (Kasper 30. nov., tabletten gik ned efter fem sange): når bandet skifter tøj bag tæppet, frigives grafikken til de andre sanges tøj, bagtæpper og begivenheder. Den lægges op igen, næste gang den sang ønskes */
function frigivAndre(){const S=STY[cur],fremmed=o=>(o.userData.stil&&o.userData.stil!==cur)||(o.userData.bd&&o.userData.bd!==S.bd)||(o===(DJ&&DJ.g)&&cur!=='hiphop');
  const keepG=new Set(),keepT=new Set(),skrot=[],tex=m=>{const r=[];for(const x of[].concat(m||[]))for(const k of['map','bumpMap','normalMap','roughnessMap','alphaMap','emissiveMap'])if(x&&x[k])r.push(x[k]);return r};
  const gaa=(o,f)=>{f=f||fremmed(o);if(o.geometry){if(f)skrot.push(o);else{keepG.add(o.geometry);for(const t of tex(o.material))keepT.add(t)}}for(const c of o.children)gaa(c,f)};gaa(live,false);
  let n=0;for(const o of skrot){if(!keepG.has(o.geometry)){o.geometry.dispose();n++}for(const t of tex(o.material))if(!keepT.has(t))t.dispose()}return n}
function setStyle(k,now){const S=STY[k];cur=k;for(const n in BD)BD[n].visible=n===S.bd;for(const o of BAND)dress(o,k);if(KIT)KIT.visible=k!=='hiphop';if(DJ)DJ.g.visible=k==='hiphop';try{frigivAndre()}catch(e){console.warn('frigiv',e)}SPOT.forEach(sp=>sp.material.color.set(S.light));liveHemi.color.set(S.light);
  if(curtain&&now){curtain.t=0;curtain.target=0}}
/* tøjet skiftes først, når tæppet er helt for, så ingen ser det ske */
const until=f=>new Promise(r=>{const c=()=>(f()||((typeof ctx!=='undefined')&&!ctx.alive))?r():setTimeout(c,50);c()});
/* bandet går ud i kulissen, tæppet går for, og de kommer gående ind igen i det nye tøj */
const OFF=42;
function walkOut(){for(const o of BAND){const m=MARK[o.i],r=RIS.find(r=>m.x>r.x0&&m.x<r.x1&&m.z>r.z0&&m.z<r.z1+.4);o.q=[];if(r)o.q.push([m.ex<0?r.x0-1.6:r.x1+1.6,m.z]);o.q.push([m.ex*OFF,m.z])}}
function walkIn(){for(const o of BAND){const m=MARK[o.i],r=RIS.find(r=>m.x>r.x0&&m.x<r.x1&&m.z>r.z0&&m.z<r.z1+.4);o.q=[];if(r)o.q.push([m.ex<0?r.x0-1.6:r.x1+1.6,m.z]);o.q.push([m.x,m.z])}}
const idle=()=>BAND.every(o=>!o.q.length);
/* musikken: lounge i baggrunden. En ønsket sang (Kaspers egne) spilles én gang, så klapper publikum, og loungen kommer tilbage */
  const L_=typeof LYD!=='undefined'?LYD:null,levende=()=>(typeof ctx==='undefined')||ctx.alive,HYGGE=['koncert.lounge1','koncert.lounge2','koncert.lounge3','koncert.lounge4'],lounge=ny=>{if(L_&&levende()){if(L_.radio)L_.radio(HYGGE,{ny:!!ny});else L_.musik(HYGGE[0])}};if(L_)setTimeout(lounge,600);
  /* hygge er ikke noget, man ønsker: det er det, bandet spiller, når ingen har ønsket noget. Når en ønsket sang er slut, og der er klappet, går de selv ud og kommer tilbage i hyggetøjet */
  let oenskeNr=0;const visValg=k=>document.querySelectorAll('#songs button').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.k===k)));
  async function wish(k){if(busy||k===cur)return;busy=true;const nr=++oenskeNr;visValg(k);if(L_){L_.musik(null);await new Promise(r=>setTimeout(r,900));L_.fil('koncert.ud')}walkOut();await until(idle);if(L_)L_.taeppe();curtain.target=1;await until(()=>curtain.t>=1);setStyle(k);await new Promise(r=>setTimeout(r,450));if(L_)L_.taeppe();curtain.target=0;await until(()=>curtain.t<.12);walkIn();if(L_&&k!=='hygge')L_.klap();await until(idle);busy=false;
    if(!levende())return;const hjem=ms=>setTimeout(()=>{if(levende()&&nr===oenskeNr&&cur===k)wish('hygge')},ms);if(k==='hygge'){lounge(true);return}
    if(L_)L_.stemning(null);if(!(L_&&L_.sang('koncert.'+k,fejl=>{if(!levende()||nr!==oenskeNr)return;L_.stemning('stemning.koncert');if(fejl){hjem(0);return}setTimeout(()=>{if(!levende()||nr!==oenskeNr)return;buk();L_.klap()},700);hjem(4600)}))){if(L_)L_.stemning('stemning.koncert');lounge();hjem(typeof window!=='undefined'&&window.__koncertKort?1500:25000)}}
  /* hver ønskeknap har sin genres udseende (Kasper 30. nov.): pynten er ren tegning, teksten er knappens navn */
  const PYNT={rock:'<i class="fl"><b></b><b></b><b></b><b></b><b></b></i><i class="nit n1"></i><i class="nit n2"></i><i class="nit n3"></i><i class="nit n4"></i>',
    disko:'<i class="kugle"></i><i class="glim"></i>',
    hawaii:'<i class="blomst"><b></b><b></b><b></b><b></b><b></b><u></u></i><i class="skoert"></i>',
    klassisk:'<svg class="node" viewBox="0 0 24 24"><path d="M7 18.5a3 2.3 -20 1 1 0-.1zM18 16.5a3 2.3 -20 1 1 0-.1zM9.6 17.6V5.2l11-2.6v12.4" fill="none" stroke="#e8c25a" stroke-width="1.8"/><ellipse cx="7" cy="18" rx="3" ry="2.2" transform="rotate(-20 7 18)" fill="#e8c25a"/><ellipse cx="18" cy="16" rx="3" ry="2.2" transform="rotate(-20 18 16)" fill="#e8c25a"/><path d="M9.6 5.2l11-2.6v3l-11 2.6z" fill="#e8c25a"/></svg>',
    country:'<i class="stjerne"></i>',
    hiphop:'<i class="dryp d1"></i><i class="dryp d2"></i><i class="dryp d3"></i>'};
  {const box_=document.getElementById('songs');for(const k in STY){if(k==='hygge')continue;const b=document.createElement('button');b.type='button';b.textContent=STY[k].n;b.dataset.k=k;b.className='g-'+k;if(PYNT[k]){const d=document.createElement('span');d.className='pynt';d.setAttribute('aria-hidden','true');d.innerHTML=PYNT[k];b.prepend(d)}b.setAttribute('aria-pressed','false');b.addEventListener('click',()=>wish(k));box_.appendChild(b)}}
