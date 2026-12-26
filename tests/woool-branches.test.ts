import {it,expect} from 'vitest';
import {Game} from '../src/game';
import {getSkill,type SkillId} from '../src/spells';
import {survivalTick,survivalChoices} from '../src/survivor';
import {allRoutes,eligibleEvolutions,planBranch,routeFor,routes} from '../src/survivor-evolutions';
import {changeSurvivalSkill} from '../src/survivor-skill-management';
import {survivorRecap} from '../src/survivor-recap';
import {updateSurvivorProgress,readSurvivorProgress} from '../src/survivor-progress';
import {addFieldAssets} from '../src/field-assets';
import {effectSprites} from '../src/effect-visual';
import {tickWoool,wooolEffects} from '../src/woool';

function setup(id:SkillId,rank=7){
 const g=new Game();g.survivorMode=true;
 g.start('normal',176,getSkill(id).classId);
 g.skills=[g.newSkill(id,rank)];g.skills[0].cd=0;
 g.survival.mainSkills=[id];g.clock=185;
 g.survival.spawnAt=g.survival.eliteAt=g.survival.bossAt=999;
 return g;
}
function evolved(id:SkillId,rank=7){
 const g=setup(id,rank),path=routes(id).at(-1)!;
 g.survival.charms[path.recipe.charm]=1;g.survival.storedEvolution=true;
 survivalTick(g);expect(g.survival.evolved).toEqual([id]);expect(g.phase).toBe('paused');
 g.pause();return g;
}
function enemy(g:Game,x=40,y=0){
 return Object.assign(g.spawnEnemy('cat'),{x:g.player.x+x,y:g.player.y+y,hp:2000,maxHp:2000,speed:0});
}
function reload(g:Game){
 const h=new Game();expect(h.resumeSurvival(g.snapshotSurvival())).toBe(true);
 if(h.phase==='paused')h.pause();
 return h;
}

it('indexes all nineteen recipes and their original animation sequences',()=>{
 expect(allRoutes).toHaveLength(19);expect(new Set(allRoutes.map(r=>r.key)).size).toBe(19);
 expect(allRoutes.filter(r=>r.icon)).toHaveLength(10);
 const m=addFieldAssets({pages:[],frames:{},animations:{},rightsStatus:'owner'}),g=new Game();
 for(const name of wooolEffects)for(let dir=0;dir<8;dir++){
  const f=g.effect(name,10,12,100,1,dir);
  const [sprite]=effectSprites(f);const clip=m.animations[sprite.animation];
  expect(clip?.length).toBeGreaterThan(0);
  for(const key of clip)expect(m.frames[key]).toBeDefined();
 }
});
for(const id of ['skeleton','cleave'] as const){
 it(id+' shows both branches, persists an open choice and locks only the chosen route',()=>{
  const g=setup(id);for(const r of routes(id))g.survival.charms[r.recipe.charm]=1;
  g.survival.storedEvolution=true;survivalTick(g);
  expect(g.choices.map(c=>c.id)).toEqual(['evo:'+id,'evo:'+id+':alt']);
  const h=reload(g);h.choose('evo:'+id+':alt');h.choose('evo:'+id);
  expect(h.survival.storedEvolution).toBe(false);
  expect(h.survival.evolved).toEqual([id]);expect(eligibleEvolutions(h)).toHaveLength(0);
  expect(planBranch(h,id,'main')).toBe(false);
  const j=reload(h);expect(routeFor(j,id)?.branch).toBe('alt');
  expect(survivorRecap(j).build[0].evolution).toBe(routes(id)[1].recipe.name);
  const map=new Map<string,string>(),store={getItem:(k:string)=>map.get(k)??null,setItem:(k:string,v:string)=>{map.set(k,v);}};
  updateSurvivorProgress(j,store);
  expect(readSurvivorProgress(store).evolved).toEqual([id+':alt']);
 });
 it(id+' saves a request and holds a chest even when the opposite charm drops first',()=>{
  const g=setup(id);g.pause();expect(planBranch(g,id,'alt')).toBe(true);
  g.survival.charms[routes(id)[0].recipe.charm]=1;g.survival.storedEvolution=true;
  const h=reload(g);survivalTick(h);
  expect(h.survival.storedEvolution).toBe(true);
  const charm=routes(id)[1].recipe.charm;
  expect(survivalChoices(h).map(c=>c.id)).toContain('p:'+charm);
  h.survival.charms[charm]=1;survivalTick(h);
  expect(h.survival.branches[id]).toBe('alt');
  h.skills.push(h.newSkill(id==='skeleton'?'talisman':'dash'));
  expect(changeSurvivalSkill(h,id,null)).toBe(true);expect(h.survival.branches[id]).toBeUndefined();
 });
 it(id+' keeps v1.4 evolutions even if both requirements are met',()=>{
  const g=setup(id);g.survival.evolved=[id];
  for(const r of routes(id))g.survival.charms[r.recipe.charm]=1;
  const data=JSON.parse(JSON.stringify(g.snapshotSurvival()));
  delete data.state.survival.branches;delete data.state.survival.meteors;
  const h=new Game();expect(h.resumeSurvival(data)).toBe(true);
  expect(routeFor(h,id)?.branch).toBe('main');
 });
}
it('resumes falling meteors and delayed burn once without hitting through walls',()=>{
 const g=evolved('explosion',8),target=enemy(g);g.cast(g.skills[0]);
 expect(g.survival.meteors).toHaveLength(4);tickWoool(g);
 const h=reload(g);const blocked=enemy(h);h.attackLineClear=(_,t)=>t!==blocked;
 for(let i=0;i<70;i++){h.clock+=.05;tickWoool(h);}
 expect(h.enemies[0].hp).toBeLessThan(target.hp);expect(blocked.hp).toBe(2000);
 expect(h.damageDealt['evolution:explosion']).toBeGreaterThan(0);
 expect(h.survival.meteors).toHaveLength(0);
});
it('wind needs an active shield and a real hit, and only pushes ordinary enemies',()=>{
 const g=evolved('shield'),a=enemy(g),b=enemy(g,60);b.elite=true;
 const speed=g.moveSpeed;g.cast(g.skills[0]);expect(g.moveSpeed).toBeCloseTo(speed*1.12);
 const first=a.x,second=b.x;g.rng.next=()=>.9;g.hurt(12);
 expect(a.x).toBeGreaterThan(first);expect(b.x).toBe(second);
 const damage=g.damageDealt['evolution:shield'];expect(damage).toBeGreaterThan(0);
 g.clock+=1;g.hurt(12);expect(g.damageDealt['evolution:shield']).toBe(damage);
});
it('iron body blocks the first hit, reflects nearby and respects downtime after resume',()=>{
 const g=evolved('swordsmanship');enemy(g);g.rng.next=()=>.9;
 g.hurt(24);const first=g.maxHP-g.player.hp;expect(first).toBeGreaterThan(0);
 const h=reload(g);h.rng.next=()=>.9;h.clock+=3.2;
 const damage=h.damageDealt['evolution:swordsmanship'];expect(damage).toBeGreaterThan(0);
 const hp=h.player.hp;h.hurt(24);expect(hp-h.player.hp).toBeGreaterThan(first);
 expect(h.damageDealt['evolution:swordsmanship']).toBe(damage);
});
it('the moon branch sweeps both sides once per cast, without the old on-hit rings',()=>{
 const g=evolved('cleave',8);const a=enemy(g),b=enemy(g,-55);
 g.cast(g.skills[0]);expect(g.effects.filter(f=>f.kind==='moon')).toHaveLength(2);
 expect(g.damageDealt['evolution:cleave:alt']).toBeGreaterThan(0);
 expect(g.damageDealt['evolution:cleave']).toBeUndefined();
 expect(a.hp).toBeLessThan(2000);expect(b.hp).toBeLessThan(2000);
 const h=reload(g);const before=h.damageDealt['evolution:cleave:alt'];h.clock+=.29;tickWoool(h);
 expect(h.damageDealt['evolution:cleave:alt']).toBeGreaterThan(before);
 expect(h.survival.moonReturn).toBeUndefined();
});
it('rush cuts enemies on the path, stops at a boss, and still lands the second strike',()=>{
 const g=evolved('dash');g.player.dir=2;const a=enemy(g,55),b=enemy(g,152);
 a.level=1;b.kind='boss';const x=b.x;g.cast(g.skills[0],true);
 expect(g.player.x).toBeLessThan(x);expect(b.x).toBe(x);
 expect(a.hp).toBeLessThan(2000);expect(b.hp).toBeLessThan(2000);expect(g.effects.some(f=>f.kind==='rush')).toBe(true);
});
it('roar stuns through damage and does not move or stun elites',()=>{
 const g=evolved('trap');const a=enemy(g),b=enemy(g,80);b.elite=true;const x=b.x;
 g.cast(g.skills[0]);g.hit(a,1,'basic');expect(a.roarUntil).toBeGreaterThan(g.clock);
 expect(b.roarUntil).toBeUndefined();expect(b.x).toBe(x);expect(b.hp).toBeLessThan(2000);
 expect(reload(g).enemies[0].roarUntil).toBe(a.roarUntil);
});
it('legion buffs existing and new skeletons once without granting the curse or extra slots',()=>{
 const g=setup('skeleton',8);g.cast(g.skills[0]);const p=g.pets[0],hp=p.maxHp;p.hp=hp/2;
 g.survival.charms.life=1;g.survival.storedEvolution=true;survivalTick(g);
 expect(p.maxHp).toBeCloseTo(hp*1.45);expect(p.hp/p.maxHp).toBeCloseTo(.5);
 const h=reload(g);for(let i=0;i<6;i++){h.skills[0].cd=0;h.cast(h.skills[0]);}
 expect(h.pets).toHaveLength(8);for(const pet of h.pets)expect(pet.maxHp).toBeCloseTo(p.maxHp);
 const e=enemy(h);h.hit(e,30,'skeleton');expect(h.effects.some(f=>f.kind==='curse')).toBe(false);
});
it('keeps focus and branch planning separate, rejecting a wrong class or a missing seventh charm',()=>{
 const g=setup('cleave');g.pause();
 expect(planBranch(g,'skeleton','alt')).toBe(false);
 g.survival.charms={edge:1,life:1,area:1,magnet:1,eagle:1,swift:1};
 expect(planBranch(g,'cleave','alt')).toBe(false);
 expect(planBranch(g,'cleave','main')).toBe(true);
 expect(g.survival.mainSkills).toEqual(['cleave']);
 expect(planBranch(g,'cleave','main')).toBe(true);
 expect(g.survival.branches).toEqual({});
});
it('prioritizes a learned main at rank six near three minutes but still allows an early evolution',()=>{
 const g=setup('explosion',6);g.skills.unshift(g.newSkill('ice',8));
 g.clock=175;g.survival.mainSkills=['explosion'];
 expect(survivalChoices(g)[0].skill).toBe('explosion');
 g.clock=146;g.skills[1].rank=7;g.survival.charms.flame=1;g.survival.storedEvolution=true;
 survivalTick(g);expect(g.survival.evolved).toEqual(['explosion']);
});
