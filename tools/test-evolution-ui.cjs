const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright'),assert=require('node:assert/strict');
const out='.artifacts/v16';
require('node:fs').mkdirSync(out,{recursive:true});
// A local fixture uses the production choice, targeting, combat and save paths.
// Each attempt gets a disposable browser profile and the fixture's in-memory save.
(async()=>{
const b=await chromium.launch({channel:'chrome'});
try{
 const p=await b.newPage({viewport:{width:1280,height:800}});
 const errors=[];p.setDefaultTimeout(9500);
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
 const shot=async name=>{await p.waitForTimeout(240);await p.screenshot({path:out+'/'+name+'.png'});};
 const click=async name=>p.getByText(name,{exact:true}).first().click();
 const sizes=async tag=>{for(const [width,height] of [[1280,800],[844,390],[320,568],[390,844]]){
 await p.setViewportSize({width,height});await shot(tag+width);
 const layout=await p.evaluate(()=>{
  const root=document.querySelector('.ev-screen,.ev-menu');
  const buttons=[...root.querySelectorAll('button')].map(el=>el.getBoundingClientRect());
  return {inside:buttons.every(r=>r.width===0||r.left>=-1&&r.right<=innerWidth+1),scroll:root.scrollHeight-root.clientHeight};
 });
 assert(layout.inside,tag+' controls exceed '+width);
 if(tag!=='pause')assert.equal(layout.scroll,0,tag+' vertical overflow at '+width);
 }};
 await p.goto('http://127.0.0.1:5178/tools/woool-trial.html?survivor&skill=dragon&choice=1');
 try{await p.locator('.survivor-choice').first().waitFor()}catch(e){await shot('failure');throw e}
 await sizes('pick');
 assert.deepEqual(await p.locator('.verdict').allTextContents(),['选后立即进化','还缺火焰戒指','选后还差 1 级']);
 const before=await p.evaluate(()=>window.__MAFA__.clock);
 await p.locator('.pick-card .link').first().click();
 await p.waitForTimeout(280);await shot('preview');
 await p.keyboard.press('1');await p.getByText(/进化前 ·/).click();await shot('before');
 await p.keyboard.press('Escape');await p.locator('.ev-preview').waitFor({state:'detached'});
 assert.equal(await p.evaluate(()=>window.__MAFA__.clock),before);
 await p.locator('.survivor-choice').first().click();await p.locator('.ev-reward').waitFor();await p.waitForTimeout(900);await shot('flight');
 assert.equal(await p.locator('.mir-skill-slot.is-evolved[data-skill=lightning]').count(),1);
 await sizes('reward');await click('重播');await click('暂停菜单');
 await sizes('pause');
 await p.locator('.ev-belt button').nth(1).click();
 assert.match(await p.locator('.skill-edit h4').first().innerText(),/爆裂火焰/);
 await click('返回暂停');await click('进化');await shot('book');
 await p.getByText('追踪流星火雨',{exact:true}).click();await shot('tracked');
 await click('返回暂停');await shot('target');await click('设置');await shot('options');
 await click('本局');await click('保存并回大厅');await p.locator('.resume-current').click();await p.locator('.ev-menu').waitFor();
 assert.equal(await p.evaluate(()=>window.__MAFA__.survival.tracked),'explosion');
 await click('继续');await p.waitForFunction(()=>window.__MAFA__.damageDealt['evolution:lightning:alt']>0);await shot('battle');
 assert.deepEqual(errors,[]);
 console.log('PASS');
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
