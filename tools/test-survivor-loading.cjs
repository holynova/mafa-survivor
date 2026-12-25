const {chromium}=require(process.env.PLAYWRIGHT_PATH || 'playwright');
const path=require('node:path');
const assert=require('node:assert/strict');

async function test(browser,fail){
 const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
 p.setDefaultTimeout(8000);
 const errors=[],requests=new Set();
 let failed=false,audio=0;
 p.on('pageerror',e=>errors.push(e.message));
 await p.route('**/*',async route=>{
  const url=new URL(route.request().url());
  if(url.hostname!=='127.0.0.1')return route.abort();
  const file=url.pathname==='/'?'/index.html':decodeURIComponent(url.pathname);
  requests.add(file);
  if(!failed&&file.endsWith(fail)){failed=true;return route.abort();}
  if(/\/(audio|music)\//.test(file)){audio++;return;}
  return route.fulfill({path:path.resolve('dist'+file)});
 });
 try{
  await p.goto('http://127.0.0.1:43177/?survivor',{waitUntil:'domcontentloaded'});
  await p.getByText('开始冒险',{exact:true}).click();
  await p.getByRole('button',{name:'重试加载'}).click();
  await p.locator('.camp-go:enabled').waitFor();
  assert(failed);assert.equal(audio,0);
  await p.getByRole('button',{name:'法师',exact:true}).click();
  await p.locator('.camp-location').click();
  await p.locator('.bronze-chapter').nth(1).click();
  await p.locator('.survivor-chapters .survivor-primary').click();
  await p.locator('.camp-go:enabled').click();
  await p.waitForFunction(()=>document.querySelector('.bronze-clock time')?.innerText==='00:01');
  assert(audio>0);assert.equal(await p.locator('.game-preload').count(),0);
  await p.locator('.bronze-pause-button').click();
  await p.getByText('保存并回大厅').click();
  await p.waitForSelector('.resume-current');
  requests.clear();
  await p.reload();
  assert.match(await p.locator('.camp-save').innerText(),/法师/);
  await p.waitForSelector('.game-preload',{state:'detached'});
  const manifest=require('../dist/assets/mir/runtime.json');
  const pageFor=model=>{
   const frame=Object.keys(manifest.frames).find(k=>k.startsWith(model+'/'));
   return '/assets/mir/'+manifest.pages.find(p=>p.key===manifest.frames[frame].texture).image;
  };
  for(const model of ['scarecrow','cleave'])assert(!requests.has(pageFor(model)),model+' was loaded during mine restore');
  for(const model of ['fireball','skeleton'])assert(requests.has(pageFor(model)),model+' was missing during mine restore');
  console.log('returned to wizard/mine without warrior or scarecrow',Array.from(requests).filter(f=>f.endsWith('.webp')));
  await p.locator('.resume-current').click();
  await p.waitForSelector('.survivor-pause');
  await p.goto('http://127.0.0.1:43177/');
  await p.waitForSelector('.lobby-tabs');
  assert.deepEqual(errors,[]);
  console.log(fail,'retry, muted battle, wizard restore and classic lobby passed');
 }finally{await p.close();}
}
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{for(const fail of ['/runtime.json','/atlas-0.webp'])await test(browser,fail);}
 finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
