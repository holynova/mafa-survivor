const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const assert=require('node:assert/strict');
const out='.artifacts/field-guide';
require('node:fs').mkdirSync(out,{recursive:true});
async function play(browser,role,id,charm,clip){
 const p=await browser.newPage({viewport:{width:920,height:740}});
 const errors=[];
 try{
  p.setDefaultTimeout(12000);
  p.on('pageerror',e=>errors.push(e.message));
  p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
  const click=s=>p.getByText(s,{exact:true}).first().click();
  const shot=name=>p.screenshot({path:out+'/'+name+'.png'});
  await p.goto('http://127.0.0.1:5178/?survivor');
  if(id==='lightning'){
   await click('设置');await click('画面与反馈');
   await p.getByLabel('地狱雷光使用传世版动画').check();
   await click('‹ 大厅');
  }
  await click('开始冒险');await click(role);
  await p.locator('.camp-go:enabled').waitFor();await click('出战');
  await p.locator('.skip-guide').click();
  await p.locator('.bronze-pause-button').waitFor();
  await p.keyboard.down('a');await p.waitForTimeout(340);await p.keyboard.up('a');
  await p.evaluate(({id,charm})=>{
   const g=window.__MAFA__;
   g.clock=165;g.skills=[g.newSkill(id,7)];g.survival.charms[charm]=1;
   g.survival.chests.push({id:g.survival.nextChest++,x:g.player.x,y:g.player.y,eligible:true});
   g.enemies=[];g.survival.spawnAt=g.survival.eliteAt=g.survival.bossAt=900;
  },{id,charm});
  await p.waitForFunction(id=>window.__MAFA__.survival.evolved.includes(id),id);
  await p.waitForTimeout(380);await shot(id+'-unlock');
  await click('试试新招');await p.locator('.bronze-pause-button').waitFor();
  await p.evaluate(id=>{
   const g=window.__MAFA__,p=g.player;g.step=()=>{};g.enemies=[];g.effects=[];
   const points=g.navigation.reachablePoints(p,0,510);
   const open=points.find(t=>[-130,0,130].every(dx=>[-85,0,85].every(dy=>g.canStand(t.x+dx,t.y+dy)&&g.attackLineClear(t,{x:t.x+dx,y:t.y+dy}))));
   if(open)Object.assign(p,{x:open.x,y:open.y});
   const side=id==='thrust'?-1:1;
   for(const [x,y] of [[100,0],[180,74],[120,-82]]){
    const e=g.spawnEnemy('orc');Object.assign(e,{x:p.x+x*side,y:p.y+y,hp:1000,maxHp:1000});
   }
   if(id==='lightning'){g.skills[0].cd=0;g.cast(g.skills[0]);}else g.hit(g.enemies[0],100,id);
   for(const f of g.effects)f.life=f.total*(id==='lightning'?.38:.6);
   if(!g.damageDealt['evolution:'+id+(id==='lightning'?':alt':'')]||!g.snapshotSurvival())throw Error('missing proc or save');
   g.emit();
  },id);
  await p.waitForFunction(async name=>{
   const {liveFramePosition}=await import(performance.getEntriesByType('resource').find(e=>new URL(e.name).pathname==='/src/renderer.ts').name);
   return !!liveFramePosition(name+'/3');
  },clip);
  await p.waitForTimeout(550);await shot(id+'-fx');
  if(id==='lightning'){
   await p.evaluate(()=>{const g=window.__MAFA__;g.effects=[];const f=g.effect('nova',g.player.x,g.player.y,140,.64);f.life=.37;});
   await p.waitForTimeout(500);await shot('storm-fx');
  }
  await p.locator('.bronze-pause-button').click();
  await click('保存并回大厅');await p.locator('.resume-current').waitFor();
  await p.reload();await p.locator('.resume-current').click();await p.waitForSelector('.survivor-pause');
  assert(await p.evaluate(id=>window.__MAFA__.survival.evolved.includes(id),id));
  assert.deepEqual(errors,[]);console.log(role,id,'PASS');
 }finally{await p.close();}
}
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try{
  await play(b,'法师','lightning','haste','dragon');
  await play(b,'战士','thrust','edge','thunder/2');
  await play(b,'道士','skeleton','spirit','curse');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
