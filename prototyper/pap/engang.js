/* hele turen gennem rummene: fejl, tilbage-knappen og et rigtigt tryk på en dør i gangen */
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
  let fejl = 0; p.on('pageerror', e => { fejl++; console.log('FEJL', e.message, (e.stack || '').split('\n').slice(1, 3).join(' | ')) }); p.on('console', m => { if (m.type() === 'error' && !/GL Driver/.test(m.text())) { fejl++; console.log('konsol', m.text().slice(0, 300)) } });
  await p.route(/fonts\.googleapis/, r => r.fulfill({ path: __dirname + '/fonts-local.css', contentType: 'text/css' })); await p.route(/fonts\.gstatic/, r => r.abort());
  await p.route(/cdn\.jsdelivr\.net/, r => r.fulfill({ path: __dirname + (r.request().url().includes('clipper') ? '/../npm3/node_modules/clipper-lib/clipper.js' : r.request().url().includes('matter') ? '/../npm3/node_modules/matter-js/build/matter.min.js' : '/../npm3/node_modules/three/build/three.module.min.js'), contentType: 'application/javascript' }));
  await p.goto('file://' + __dirname + '/testspil.html');
  const i = id => p.waitForFunction(id => __spil.room && __spil.room.id === id && document.getElementById('door').classList.contains('gone') && !document.getElementById('hjem').hidden, id, { timeout: 120000 });
  const ude = () => p.waitForFunction(() => !__spil.room && document.getElementById('door').classList.contains('gone'), null, { timeout: 60000 });
  const T=()=>p.evaluate(()=>[document.getElementById('toast').hidden,document.getElementById('toast').textContent,document.getElementById('toast').className]);
  for(const [hus,rum] of [['skole','gang'],['arkade','arkade'],['dyr','dyrepark'],['bobler','bobler']]){
    await p.evaluate(h=>__spil.enter(h),hus);await i(rum);await p.waitForTimeout(1500);console.log(rum,'1. gang:',JSON.stringify(await T()));
    await p.mouse.click(640,700);await p.evaluate(()=>document.getElementById('hjem').click());await ude();
    await p.evaluate(h=>__spil.enter(h),hus);await i(rum);await p.waitForTimeout(1500);console.log(rum,'2. gang:',JSON.stringify(await T()));
    await p.evaluate(()=>document.getElementById('hjem').click());await ude();}
  console.log('set:',await p.evaluate(()=>JSON.stringify(JSON.parse(localStorage.getItem('magiske-mig-pap')).data.set)));
  console.log('fejl i alt:',fejl);await b.close()})();
