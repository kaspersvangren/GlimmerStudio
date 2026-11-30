/* hele turen gennem rummene: fejl, tilbage-knappen og et rigtigt tryk på en dør i gangen */
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
  let fejl = 0; p.on('pageerror', e => { fejl++; console.log('FEJL', e.message, (e.stack || '').split('\n').slice(1, 3).join(' | ')) }); p.on('console', m => { if (m.type() === 'error' && !/GL Driver/.test(m.text())) { fejl++; console.log('konsol', m.text().slice(0, 300)) } });
  await p.route(/fonts\.googleapis/, r => r.fulfill({ path: __dirname + '/fonts-local.css', contentType: 'text/css' })); await p.route(/fonts\.gstatic/, r => r.abort());
  await p.route(/cdn\.jsdelivr\.net/, r => r.fulfill({ path: __dirname + (r.request().url().includes('clipper') ? '/../npm3/node_modules/clipper-lib/clipper.js' : r.request().url().includes('matter') ? '/../npm3/node_modules/matter-js/build/matter.min.js' : '/../npm3/node_modules/three/build/three.module.min.js'), contentType: 'application/javascript' }));
  await p.goto('file://' + __dirname + '/testspil.html');
  await p.waitForFunction(() => document.getElementById('msg').classList.contains('gone'), null, { timeout: 120000 });
  const i = id => p.waitForFunction(id => __spil.room && __spil.room.id === id && document.getElementById('door').classList.contains('gone') && !document.getElementById('hjem').hidden, id, { timeout: 120000 });
  const ude = () => p.waitForFunction(() => !__spil.room && document.getElementById('door').classList.contains('gone'), null, { timeout: 60000 });
  p.on('crash',()=>console.log('SIDEN CRASHEDE'));
  await p.evaluate(()=>{window.__koncertKort=true});await p.evaluate(()=>__spil.enter('koncert'));await i('koncert');console.log('inde',JSON.stringify(await p.evaluate(()=>__spil.info())));
  for(let n=1;n<=3;n++){await p.click('#songs button:nth-of-type('+n+')');await p.waitForFunction(()=>__koncert.stil()!=='hygge'&&!__koncert.optaget(),null,{timeout:200000});console.log('sang',n,await p.evaluate(()=>__koncert.stil()));await p.waitForTimeout(4000);await p.evaluate(()=>{const L=window.__lyd;const d=L.musikLaengde();if(d)L.spol(d-6)});
    await p.waitForFunction(()=>__koncert.stil()==='hygge'&&!__koncert.optaget(),null,{timeout:200000});console.log('tilbage',JSON.stringify(await p.evaluate(()=>__spil.info())))}
  await p.click('#hjem');await ude();console.log('ude',JSON.stringify(await p.evaluate(()=>__spil.info())));console.log('fejl i alt:',fejl);await b.close()})();
