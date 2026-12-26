// Run against the local Vite preview. Each case gets a disposable profile.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const assert=require('node:assert/strict'),out='.artifacts/v15';
require('node:fs').mkdirSync(out,{recursive:true});
const base='http://127.0.0.1:5178/';
async function exercise(b,clip,id){
 const p=await b.newPage({viewport:{width:900,height:670}});
 try{
  const errors=[];p.setDefaultTimeout(20000);
  p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
  await p.goto(base+'tools/woool-trial.html?survivor&skill='+clip);
  await p.getByText('继续',{exact:true}).click();
  if(clip==='rush'){await p.waitForTimeout(420);await p.keyboard.press('Space');}
  const source=clip==='legion'?'skeleton':clip==='moon'?'evolution:cleave:alt':'evolution:'+id;
  await p.waitForFunction(s=>window.__MAFA__.damageDealt[s]>0,source,{timeout:12000});
  const result=await p.evaluate(s=>{const g=window.__MAFA__;
    return {damage:g.damageDealt[s],branch:g.survival.branches,pets:g.pets.length,save:!!g.snapshotSurvival()};},source);
  if(clip==='legion')assert.equal(result.pets,8);
  assert(result.save);
  await p.waitForTimeout(90);
  await p.screenshot({path:out+'/'+clip+'-play.png'});
  assert.deepEqual(errors,[]);console.log(clip,result);
 }finally{await p.close()}
}
async function choose(b){
 const p=await b.newPage({viewport:{width:1280,height:820}});
 try{
  const errors=[];p.setDefaultTimeout(20000);p.on('pageerror',e=>errors.push(e.message));
  const click=name=>p.getByText(name,{exact:true}).first().click();
  await p.goto(base+'?survivor');
  await click('开始冒险');await click('道士');
  await p.locator('.camp-go:enabled').waitFor();await click('出战');await p.locator('.skip-guide').click();
  await p.locator('.bronze-pause-button').click();
  await p.evaluate(()=>{const g=window.__MAFA__;g.survival.mainSkills=['skeleton'];g.skills=[g.newSkill('skeleton',7)];
   g.survival.charms={spirit:1,life:1};g.survival.storedEvolution=true;g.emit();});
  await click('技能与装备');await click('进化');
  const fork=p.locator('.recipe[data-id=skeleton]');
  await fork.getByText('指定强化骷髅术').click();
  assert.equal(await p.evaluate(()=>window.__MAFA__.survival.branches.skeleton),'alt');
  for(const [width,height] of [[1280,820],[390,844],[320,568],[844,390]]){
   await p.setViewportSize({width,height});await p.waitForTimeout(260);
   await fork.scrollIntoViewIfNeeded();
   await p.locator('.recipe-book img').evaluateAll(nodes=>Promise.all(nodes.map(n=>n.decode())));
   assert(await fork.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
   await p.screenshot({path:out+'/fork-'+width+'.png'});
  }
  await p.setViewportSize({width:390,height:844});await fork.getByText('取消指定').click();
  await click('返回暂停');await click('继续');
  await p.locator('.survivor-choice[data-kind=evolution]').first().waitFor();
  await p.waitForTimeout(400);await p.screenshot({path:out+'/fork-choice.png'});
  await p.locator('.survivor-choice').filter({hasText:'强化骷髅术'}).click();
  await p.locator('.ev-reward').waitFor();await click('暂停菜单');
  await click('保存并回大厅');await p.locator('.resume-current').waitFor();
  await p.reload();await p.locator('.resume-current').click();await p.locator('.survivor-pause').waitFor();
  assert.deepEqual(await p.evaluate(()=>window.__MAFA__.survival.branches),{skeleton:'alt'});
  await click('技能与装备');await click('进化');
  assert.match(await fork.innerText(),/分支已关闭/);
  assert.deepEqual(errors,[]);console.log('branch selection and reload PASS');
 }finally{await p.close()}
}
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 const cases={tree:'',meteor:'explosion',moon:'cleave',legion:'skeleton',roar:'trap',rush:'dash',iron:'swordsmanship',wind:'shield'};
 try{
  for(const [name,id] of Object.entries(cases)){
   if(process.argv.length>2&&!process.argv.slice(2).includes(name))continue;
   try{if(name==='tree')await choose(b);else await exercise(b,name,id)}
   catch(e){console.error(name,e);process.exitCode=1}
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
