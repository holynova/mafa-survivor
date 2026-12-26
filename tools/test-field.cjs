// Isolated developer fixtures. Reuse the running Vite server, never a player's save.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const assert=require('node:assert/strict');
const out='.artifacts/field-guide';
require('node:fs').mkdirSync(out,{recursive:true});
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try{
  const errors=[];
  const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(9000);
  p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
  const click=s=>p.getByText(s,{exact:true}).first().click();
  const shot=name=>p.screenshot({path:out+'/'+name+'.png'});
  await p.goto('http://127.0.0.1:5178/?survivor');
  await click('技能图鉴');
  for(const role of ['战士','道士','法师']){
   await click(role);
   await p.locator('.recipe-book img').evaluateAll(els=>Promise.all(els.map(e=>e.decode())));
  }
  await shot('guide');
  const music=await p.evaluate(async()=>(await import(performance.getEntriesByType('resource').find(e=>new URL(e.name).pathname==='/src/sound.ts').name)).sounds.musicStatus);
  console.log(music);assert(music.playing&&music.track==='field');
  await click('‹ 大厅');await click('开始冒险');await click('法师');
  await p.locator('.camp-go:enabled').waitFor();await click('出战');
  await p.locator('.skip-guide').click();await p.locator('.bronze-pause-button').waitFor();
  const x=await p.evaluate(()=>window.__MAFA__.player.x);
  await p.keyboard.down('d');await p.waitForTimeout(490);await p.keyboard.up('d');
  assert.notEqual(x,await p.evaluate(()=>window.__MAFA__.player.x));
  await p.evaluate(()=>{
   const g=window.__MAFA__;g.step=()=>{};g.clock=138;
   const points=g.navigation.reachablePoints(g.player,0,520);
   const open=points.find(t=>[-160,0,160].every(dx=>[-100,0,100].every(dy=>g.canStand(t.x+dx,t.y+dy)&&g.attackLineClear(t,{x:t.x+dx,y:t.y+dy}))));
   if(open)Object.assign(g.player,{x:open.x,y:open.y});
   g.skills=[g.newSkill('lightning',6),g.newSkill('fireball',3)];
   g.survival.mainSkills=['lightning','fireball'];g.survival.charms.area=1;g.survival.storedEvolution=true;
  });
  await p.locator('.bronze-pause-button').click();await click('技能与装备');await click('进化');
  assert((await p.locator('.recipe').first().innerText()).includes('还差 1 级'));
  await p.waitForTimeout(400);await shot('progress');
  const blast=p.locator('.recipe').filter({hasText:'流星火雨'}).first();
  await blast.getByText('调整主修').click();await blast.getByText('替换火球术').click();
  assert.deepEqual(await p.evaluate(()=>window.__MAFA__.survival.mainSkills),['lightning','explosion']);
  await click('返回暂停');
  await p.setViewportSize({width:1050,height:750});
  await p.waitForTimeout(300);await click('继续');await p.locator('.bronze-pause-button').waitFor();
  await p.evaluate(async()=>{
   const g=window.__MAFA__,p=g.player;g.enemies=[];g.effects=[];
   const {updateRift}=await import('/src/rift.ts');
   for(const [id,dx,dy] of [['boss_ox',-150,-40],['boss_blood',165,-85],['boss_kong',125,118],['black_maggot',-94,138],['moth',-42,-98]]){
    const e=g.spawnEnemy(id);Object.assign(e,{x:p.x+dx,y:p.y+dy,dir:4});
    if(id==='boss_ox'){e.riftReadyAt=0;updateRift(g,e);}
   }
   g.drops=[{id:++g.id,x:p.x+70,y:p.y-105,heal:25,born:g.clock,gold:0,exp:0}];
   g.survival.chests=[{id:g.survival.nextChest++,x:p.x-196,y:p.y+100,eligible:true}];g.snapshotSurvival();g.emit();
  });
  await p.waitForFunction(async()=>{
   const {liveFramePosition}=await import(performance.getEntriesByType('resource').find(e=>new URL(e.name).pathname==='/src/renderer.ts').name);
   return window.__MAFA__.enemies.every(e=>liveFramePosition(e.kind+'/walk/0/0'));
  });
  await p.waitForFunction(()=>document.querySelector('#world canvas').width===window.innerWidth);
  await p.waitForTimeout(400);await p.locator('.bronze-pause-button').waitFor();await shot('monsters');
  await p.evaluate(()=>{
   const g=window.__MAFA__,p=g.player;g.enemies=[];
   const beam=g.effect('beam',p.x,p.y,350,.55,2);beam.life=.25;
   const flash=g.effect('nova',p.x,p.y,140,.64);flash.life=.29;
  });
  await p.waitForTimeout(650);await shot('spells');
  assert.deepEqual(errors,[]);console.log('PASS');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
