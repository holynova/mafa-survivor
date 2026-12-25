// Run against the development server in isolated browser contexts. No personal saves.
const {chromium}=require(process.env.PLAYWRIGHT_PATH || 'playwright');
const assert=require('node:assert/strict');
const {mkdirSync}=require('node:fs');
const url=process.env.MAFA_URL || 'http://127.0.0.1:5178/?survivor';
const out='.artifacts/legend';
mkdirSync(out,{recursive:true});

async function check(browser,width,height){
 const context=await browser.newContext({viewport:{width,height},hasTouch:true,isMobile:width<1000,
   reducedMotion:width===320?'reduce':'no-preference'});
 try {
  const p=await context.newPage(),errors=[],images=new Set();
  p.setDefaultTimeout(8000);
  p.on('pageerror',error=>errors.push(error.message));
  p.on('request',r=>{
   const path=new URL(r.url()).pathname;
   if(path.includes('/assets/legend/'))images.add(path.split('/').pop());
  });
  const byName=name=>p.getByRole('button',{name,exact:true});
  const shot=async name=>{
   await p.waitForTimeout(250);
   assert(await p.locator('.camp,.survivor-panel').evaluateAll(els=>els.every(el=>el.scrollWidth<=el.clientWidth+1)),name+' horizontal overflow');
   await p.screenshot({path:out+'/'+name+width+'.png'});
  };
  await p.goto(url);
  await byName('开始冒险').waitFor();
  await p.locator('h1 img').evaluate(img=>img.decode());
  await shot('home');
  assert.deepEqual([...images].sort(),[width<height?'heroes-tall.webp':'heroes.webp','title.webp']);
  await byName('开始冒险').click();
  await p.locator('.camp-go:enabled').waitFor();
  await shot('setup');
  const go=await p.locator('.camp-go').boundingBox();
  assert(go.y>=0&&go.y+go.height<=height,'出战 outside viewport');
  await byName('法师').click();
  await p.locator('.camp-location').click();
  const chapters=p.locator('.bronze-chapter');
  assert.equal(await chapters.count(),10);
  await chapters.nth(1).click();
  await shot('maps');
  await byName('确认').click();
  await byName('出战').click();
  await p.locator('.bronze-pause-button').waitFor();
  const start=await p.evaluate(()=>window.__MAFA__.player.x);
  await p.keyboard.down('d');
  await p.waitForFunction(x=>window.__MAFA__.player.x>x+8,start);
  await p.keyboard.up('d');
  await shot('game');
  await byName('暂停游戏').click();
  await shot('pause');
  await byName('保存并回大厅').click();
  await byName('继续冒险').waitFor();
  await shot('saved');
  await byName('技能图鉴').click();
  const tiles=new Set();
  for(const role of ['战士','道士','法师']){
   await p.locator('.camp-book .survivor-tabs').getByRole('button',{name:role}).click();
   const positions=await p.locator('.survivor-skill-picker .mir-skill-icon').evaluateAll(els=>
    els.map(el=>getComputedStyle(el).backgroundImage==='none'?'':el.style.backgroundPosition));
   for(const position of positions){assert(position);tiles.add(position);}
  }
  assert.equal(tiles.size,33);
  await shot('book');
  await byName('‹ 大厅').click();
  await byName('继续冒险').click();
  await byName('技能与装备').click();
  await shot('equip');
  await byName('关闭技能与装备').click();
  await byName('继续').click();
  // Use the actual pool to show a skill and a passive together, independent of RNG.
  await p.evaluate(async()=>{
   const g=window.__MAFA__,{survivalChoices}=await import('/src/survivor.ts');
   const pool=Array.from({length:50},()=>survivalChoices(g)).flat();
   g.choices=['s:fireball','s:lightning','p:area'].map(id=>pool.find(c=>c.id===id));
   g.phase='upgrade';g.emit();
  });
  await p.locator('.survivor-choice').first().waitFor();
  await shot('cards');
  const reroll=await p.locator('.bronze-reroll').boundingBox();
  assert(reroll.y+reroll.height<=height,'reroll outside viewport');
  const kinds=await p.locator('.survivor-choice > :first-child').evaluateAll(els=>els.map(e=>getComputedStyle(e).backgroundImage));
  assert.equal(kinds.length,3);
  assert(kinds.every(k=>k.includes('.webp')));
  await p.locator('.survivor-choice').first().click();
  await p.locator('.bronze-pause-button').waitFor();
  assert.equal(await p.evaluate(()=>window.__MAFA__.skills[0].rank),2);
  assert.deepEqual(errors,[]);
  console.log('passed',width,height);
 } finally {await context.close();}
}

(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
  for(const [width,height] of [[390,844],[320,568],[844,390],[1280,800]])await check(browser,width,height);
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
