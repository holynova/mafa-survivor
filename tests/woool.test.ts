import {it,expect} from 'vitest';
import {Game} from '../src/game';
import {survivalTick} from '../src/survivor';
import {EVOLUTIONS} from '../src/survivor-evolutions';
import {addFieldAssets} from '../src/field-assets';
import {effectSprites} from '../src/effect-visual';
import {wooolSkills} from '../src/woool';

function run(id:'thrust'|'skeleton'|'beam',rank=7){
 const g=new Game();g.survivorMode=true;
 g.start('normal',176,id==='thrust'?'warrior':id==='skeleton'?'taoist':'wizard');
 g.skills=[g.newSkill(id,rank)];
 const state=g.survival;
 // This suite covers v1.5 saves, whose beam can still evolve.
 if(id==='beam')state.classicDragon=true;
 g.clock=130;state.eliteAt=state.spawnAt=state.bossAt=999;
 state.charms[EVOLUTIONS[id]!.charm]=1;
 state.chests.push({id:state.nextChest++,x:g.player.x,y:g.player.y,eligible:true});
 survivalTick(g);
 expect(state.evolved).toEqual([id]);expect(state.chests).toHaveLength(0);
 g.phase='battle';
 const targets=Array.from({length:14},(_,i)=>{
  const e=g.spawnEnemy('cat');
  return Object.assign(e,{x:g.player.x+60+8*i,y:g.player.y,hp:2000,maxHp:2000});
 });
 return {g,targets};
}

for(const [id,at7,at8] of [['thrust',10,10],['skeleton',2,3],['beam',3,4]] as const){
 for(const rank of [7,8])it(id+' uses one chest and a shared cooldown, persists at rank '+rank,()=>{
  const {g,targets}=run(id,rank);
  g.hit(targets[0],100,id);
  const count=rank===7?at7:at8;
  expect(targets.filter(t=>t.hp<2000)).toHaveLength(count);
  const first=g.damageDealt['evolution:'+id];expect(first).toBeGreaterThan(0);
  expect(g.effects.some(f=>f.kind===wooolSkills[id])).toBe(true);
  g.hit(targets[1],100,id);expect(g.damageDealt['evolution:'+id]).toBe(first);
  const other=new Game();expect(other.resumeSurvival(g.snapshotSurvival())).toBe(true);
  expect(other.survival.evoReadyAt).toEqual(g.survival.evoReadyAt);
  expect(other.effects).toEqual(g.effects);
  g.clock+=2;g.hit(targets[0],100,id);expect(g.damageDealt['evolution:'+id]).toBeGreaterThan(first);
 });
}
it('prioritizes the boss and never reaches through a wall',()=>{
 const {g,targets}=run('skeleton');
 targets[13].kind='boss';targets[12].elite=true;
 const wall=targets[11].x;g.attackLineClear=(_,t)=>t.x!==wall;
 g.hit(targets[0],100,'skeleton');
 expect(targets[13].hp).toBeLessThan(2000);expect(targets[12].hp).toBeLessThan(2000);expect(targets[1].hp).toBe(2000);
 const {g:h,targets:t}=run('beam');
 h.attackLineClear=(_,p)=>p.x<t[2].x;
 t[0].hp=1;h.hit(t[0],100,'beam');
 expect(t[1].hp).toBeLessThan(2000);expect(t[2].hp).toBe(2000);
});
it('indexes every attack direction, cast and alternate storm without missing frames',()=>{
 const manifest=addFieldAssets({pages:[],frames:{},animations:{},rightsStatus:'owner'});
 const g=new Game();
 for(let dir=0;dir<8;dir++){
  const f=g.effect('thunder',100,100,128,.75,dir);
  const [sprite]=effectSprites(f);
  expect(sprite.flipX).toBe(dir>4);
  const clip=manifest.animations[sprite.animation];expect(clip.length).toBe(12);
  for(const name of clip)expect(manifest.frames[name]).toBeDefined();
 }
 for(const [name,n] of Object.entries({dragon:14,dragonCast:7,curse:9,storm:14})){
  const clip=manifest.animations[name];expect(clip.length).toBe(n);
  for(const frame of clip)expect(manifest.frames[frame]).toBeDefined();
 }
 const f=g.effect('nova',0,0,140,.64);
 expect(effectSprites(f,true,true)[0].animation).toBe('storm');
 f.ground=true;expect(effectSprites(f,true,true)[0].animation).toBe('nova');
});

it('switches the recommendation to an unlearned recipe without removing a learned skill',async()=>{
 const {replaceMainSkill}=await import('../src/survivor-focus');
 const g=new Game();g.survivorMode=true;g.start('normal',176,'wizard');g.pause();
 g.survival.mainSkills=['fireball','lightning'];g.survival.focusMisses.lightning=2;
 expect(replaceMainSkill(g,'lightning','beam')).toBe(true);
 expect(g.survival.mainSkills).toEqual(['fireball','beam']);
 expect(g.skills.map(s=>s.id)).toEqual(['fireball']);
 expect(g.survival.focusMisses.lightning).toBeUndefined();
 expect(replaceMainSkill(g,'beam','thrust')).toBe(false);
 expect(replaceMainSkill(g,'beam','fireball')).toBe(false);
});
it('keeps piercing the densest line and adds one elite bolt until the chain replaces it',()=>{
 for(const rank of [3,4,7]){
  const g=new Game();g.survivorMode=true;g.start('normal',176,'wizard');
  const skill=g.newSkill('beam',rank);skill.cd=0;g.skills=[skill];
  if(rank===7)g.survival.evolved=['beam'];
  for(let i=0;i<2;i++)Object.assign(g.spawnEnemy('cat'),{x:g.player.x+50+i*30,y:g.player.y});
  const elite=g.spawnEnemy('orcBrave');Object.assign(elite,{x:g.player.x,y:g.player.y+170});
  const before=elite.hp;g.cast(skill);
  expect(g.effects.filter(f=>f.kind==='lightning')).toHaveLength(rank===4?1:0);
  if(rank===4)expect(elite.hp).toBeLessThan(before);
  if(rank===3)expect(skill.cd).toBe(2);
 }
});
