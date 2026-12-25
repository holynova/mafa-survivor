const {chromium}=require(process.env.PLAYWRIGHT_PATH || 'playwright'),assert=require('node:assert/strict');
(async()=>{
const b=await chromium.launch({channel:'chrome',headless:true});let p;
try{
const c=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
const url=process.env.MAFA_URL || 'http://127.0.0.1:5178/?survivor';
const key='mafa-survival-run-v1';
const get=()=>p.evaluate(k=>JSON.parse(localStorage[k]||'null'),key);
const wait=async s=>p.locator(s).first().waitFor({timeout:7000});
const click=async s=>p.getByText(s,{exact:true}).first().click({timeout:6000});
p=await c.newPage();p.on('pageerror',e=>console.error(e));p.setDefaultTimeout(6000);
await p.goto(url);await click('开始冒险');await click('出战');await wait('.bronze-pause-button');await p.locator('.bronze-pause-button').click();await click('保存并回大厅');await wait('.resume-current');const a=(await get()).current;console.log('saved',a.state.runId);
await p.evaluate(({a,key})=>localStorage.setItem(key,JSON.stringify(a)),{a,key});await p.reload();await wait('.resume-current');
await click('开始新的冒险');await click('出战');await click('取消');await click('‹ 大厅');assert.equal((await get()).state.runId,a.state.runId);
await p.evaluate(k=>{const set=Storage.prototype.setItem;Storage.prototype.setItem=function(key,...args){if(key===k)throw Error('quota');return set.call(this,key,...args)}},key);
await click('开始新的冒险');await click('出战');await click('替换当前冒险并出战');await wait('.survivor-error');assert.equal((await get()).state.runId,a.state.runId);console.log('quota rollback ok');
await p.reload();await click('开始新的冒险');await click('出战');await click('保留当前冒险并出战');await wait('.bronze-pause-button');await p.locator('.bronze-pause-button').click();await click('保存并回大厅');await wait('.resume-current');let slots=await get();assert.equal(slots.reserve.state.runId,a.state.runId);
await click('管理存档 · 2/2');await p.locator('button:has-text("继续保留局")').click();await wait('.survivor-pause');assert.equal((await get()).current.state.runId,a.state.runId);console.log('swapped');
const q=await c.newPage();q.setDefaultTimeout(10000);await q.goto(url);await q.locator('.resume-current').click();await q.waitForSelector('.survivor-pause');await wait('[role=alertdialog]');const rev=(await get()).revision;await p.evaluate(()=>window.dispatchEvent(new Event('pagehide')));await p.waitForTimeout(150);assert.equal((await get()).revision,rev);console.log('stale blocked');await q.getByText('放弃本局',{exact:true}).click();await q.getByText('确认放弃').click();await q.waitForSelector('.resume-current');assert.equal((await get()).current.state.runId,slots.current.state.runId);console.log('promote ok');
}catch(e){console.error(e,await p.locator('body').innerText());process.exitCode=1}finally{await b.close()}
})();
