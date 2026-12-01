const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1280,height:800}});
await ctx.route(/supabase\.co/,r=>r.fulfill({status:201,body:''}));
let netLuk=false;const H={'Access-Control-Allow-Origin':'*'};
await ctx.route(/cdn\.jsdelivr\.net/,r=>netLuk?r.abort():r.fulfill({headers:H,path:__dirname+(r.request().url().includes('clipper')?'/../npm3/node_modules/clipper-lib/clipper.js':r.request().url().includes('matter')?'/../npm3/node_modules/matter-js/build/matter.min.js':'/../npm3/node_modules/three/build/three.module.min.js'),contentType:'application/javascript'}));
await ctx.route(/fonts\.googleapis/,r=>netLuk?r.abort():r.fulfill({headers:H,path:__dirname+'/fonts-local.css',contentType:'text/css'}));await ctx.route(/fonts\.gstatic/,r=>r.abort());
const p=await ctx.newPage();const fejl=[];p.on('pageerror',e=>fejl.push(e.message));
await p.goto('http://localhost:8790/');await p.waitForFunction(()=>document.getElementById('msg')&&document.getElementById('msg').classList.contains('gone'),null,{timeout:120000});
const tilstand=()=>p.evaluate(()=>({fs:getComputedStyle(document.getElementById('fs')).display,forsideKnap:(()=>{const b=document.querySelector('.fs-fuld');return b?getComputedStyle(b).display:'findes ikke'})(),udgave:(document.querySelector('.fs-udg')||{}).textContent,msgV:document.getElementById('msgV').textContent,somApp:document.documentElement.classList.contains('som-app')}));
console.log('almindelig fane:',JSON.stringify(await tilstand()));await p.screenshot({path:__dirname+'/../skud/app-fane.png'});
await p.addInitScript(()=>{const mm=window.matchMedia.bind(window);window.matchMedia=q=>/display-mode/.test(q)?{matches:true,media:q,addEventListener(){},removeEventListener(){},addListener(){},removeListener(){}}:mm(q)});
await p.reload();await p.waitForFunction(()=>document.getElementById('msg')&&document.getElementById('msg').classList.contains('gone'),null,{timeout:120000});await p.waitForTimeout(1500);
console.log('som installeret app:',JSON.stringify(await tilstand()));await p.screenshot({path:__dirname+'/../skud/app-installeret.png'});
/* ind i spillet: knappen skal også være væk dér */
await p.evaluate(()=>{window.__kort&&0});await p.evaluate(()=>{const k=document.querySelector('.fs-titel button:not(.fs-fuld)');if(k)k.click()});await p.waitForTimeout(2000);await p.evaluate(()=>{const b=document.querySelector('.bog,.fs-bog,[data-plads]');if(b)b.click()});await p.waitForTimeout(1500);await p.screenshot({path:__dirname+'/../skud/app-installeret-2.png'});
console.log('fejl:',fejl);await b.close()})();
