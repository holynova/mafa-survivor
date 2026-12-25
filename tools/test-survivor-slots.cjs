const {chromium}=require(process.env.PLAYWRIGHT_PATH || 'playwright');
const assert=require('node:assert/strict');
const {mkdirSync}=require('node:fs');
const url=process.env.MAFA_URL || 'http://127.0.0.1:5178/?survivor';
const key='mafa-survival-run-v1';
const out='.artifacts/diagnose-save';
mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
  const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  context.setDefaultTimeout(12000);
  const errors=[];
  context.on('page',p=>p.on('pageerror',e=>errors.push(e.message)));
  const open=async()=>{
   const p=await context.newPage();
   await p.goto(url,{waitUntil:'domcontentloaded'});
   await p.waitForSelector('.camp-home');
   return p;
  };
  const p=await open();
  const read=()=>p.evaluate(k=>JSON.parse(localStorage[k]||'null'),key);
  const click=(label,page=p)=>page.getByText(label,{exact:true}).first().click();
  const screenshot=name=>p.screenshot({path:out+'/'+name+'.png'});
  const pause=async()=>{await p.locator('.bronze-pause-button').click();await p.waitForSelector('.survivor-pause')};
  const restart=async()=>{await click('重新开始');await click('出战');await p.waitForSelector('.restart-prompt')};
  await click('开始冒险');await click('出战');
  await p.waitForSelector('.bronze-pause-button');
  await p.keyboard.down('d');await p.waitForTimeout(800);await p.keyboard.up('d');
  await screenshot('fight');
  await p.evaluate(()=>window.dispatchEvent(new Event('pagehide')));
  await p.waitForSelector('.survivor-pause');
  await p.waitForFunction(k=>JSON.parse(localStorage[k]).current.state.phase==='paused',key);
  const a=await read();
  assert(a.current.state.player.x>1104);
  await click('继续');await p.waitForSelector('.bronze-pause-button');
  await p.waitForTimeout(650);
  await p.reload();await p.waitForSelector('.resume-current');
  const afterReload=await read();
  assert.equal(afterReload.current.state.phase,'paused');
  assert(afterReload.current.state.clock>a.current.state.clock);
  await click('继续冒险');await p.waitForSelector('.survivor-pause');
  const paused=await read();
  const q=await open();
  await q.waitForSelector('.resume-current');
  await p.waitForTimeout(5400);
  assert.equal((await read()).revision,paused.revision,'paused page wrote while idle');
  assert.equal(await q.locator('[role=alertdialog]').count(),0);
  console.log('pause, movement and idle lobby passed');
  await click('继续冒险',q);
  await q.waitForSelector('.survivor-pause');
  await p.waitForSelector('.resume-current');
  assert.equal(await p.locator('[role=alertdialog]').count(),0);
  const claimed=await read();
  assert.notEqual(claimed.revision,paused.revision);
  await p.evaluate(()=>window.dispatchEvent(new Event('pagehide')));
  await q.evaluate(k=>window.dispatchEvent(new StorageEvent('storage',{key:k,newValue:'delayed'})),key);
  await p.waitForTimeout(250);
  assert.equal((await read()).revision,claimed.revision);
  assert(await q.locator('.survivor-pause').isVisible());
  await click('继续',q);await q.waitForSelector('.bronze-pause-button');
  await q.waitForTimeout(600);await q.locator('.bronze-pause-button').click();
  await q.waitForFunction(({key,clock})=>{
   const state=JSON.parse(localStorage[key]).current.state;
   return state.phase==='paused'&&state.clock>clock;
  },{key,clock:paused.current.state.clock});
  const latest=await read();
  await click('继续冒险');await p.waitForSelector('.survivor-pause');
  await q.waitForSelector('.resume-current');
  assert.equal((await read()).current.state.clock,latest.current.state.clock);
  await click('保存并回大厅');await p.waitForSelector('.resume-current');
  await q.close();await screenshot('home');
  assert.equal(await p.getByText(/管理存档/).count(),0);
  console.log('handoff both ways, delayed events and stale writes passed');
  const original=(await read()).current;
  await p.evaluate(({original,key})=>localStorage.setItem(key,JSON.stringify(original)),{original,key});
  await p.reload();await restart();await screenshot('confirm');await click('取消');await click('‹ 大厅');
  assert.equal((await read()).state.runId,original.state.runId);
  await p.evaluate(k=>{const set=Storage.prototype.setItem;Storage.prototype.setItem=function(name,...args){
   if(name===k)throw Error('quota');return set.call(this,name,...args);
  }},key);
  await restart();await click('确认出战');await p.waitForSelector('.survivor-error');
  assert.equal((await read()).state.runId,original.state.runId);
  await p.reload();await restart();await click('确认出战');await p.waitForSelector('.bronze-pause-button');
  const fresh=await read();
  assert.notEqual(fresh.current.state.runId,original.state.runId);
  assert.equal(fresh.reserve,null);
  await pause();await click('保存并回大厅');await p.waitForSelector('.resume-current');
  console.log('v1 restore, cancel, quota rollback and single restart passed');
  await p.evaluate(({key,original})=>{
   const data=JSON.parse(localStorage[key]);data.reserve=original;localStorage[key]=JSON.stringify(data);
  },{key,original});
  await p.reload();await click('继续冒险');await p.waitForSelector('.survivor-pause');
  await click('放弃本局');await click('确认放弃');await p.waitForSelector('.resume-current');
  assert.equal((await read()).current.state.runId,original.state.runId);
  assert.equal((await read()).reserve,null);
  await click('继续冒险');await p.waitForSelector('.survivor-pause');
  await click('放弃本局');await click('确认放弃');await p.waitForSelector('.camp-home');
  assert.equal((await read()).current,null);
  assert.equal(await p.locator('.resume-current').count(),0);
  console.log('legacy reserve recovered once, then cleared');
  if(await p.evaluate(()=>!!window.__MAFA__)){
   for(const won of [false,true]){
    await click('开始冒险');await click('出战');await p.waitForSelector('.bronze-pause-button');
    await p.evaluate(won=>{const g=window.__MAFA__;g.clock=315;g.finish(won)},won);
    await p.waitForSelector('.survivor-result');
    await p.waitForFunction(k=>!JSON.parse(localStorage[k]).current,key);
    await click('返回大厅');await p.waitForSelector('.camp-home');
   }
   const info=await p.evaluate(()=>[JSON.parse(localStorage['mafa-survival-progress-v1']),JSON.parse(localStorage['mafa-survival-records-v1'])]);
   assert(info[0].won.includes('biche'));assert(info[0].roleBest.warrior>=315);
   assert.deepEqual(info[1].map(r=>r.won),[true,false]);
   console.log('forced death and victory cleared run and retained permanent progress');
  }
  assert.deepEqual(errors,[]);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
