import {expect,it} from 'vitest';
import {survivorRecap} from '../src/survivor-recap';
import {Game} from '../src/game';
import {newPressure,samplePressure,spawnRate,rewardGrace,potionChance} from '../src/survivor-pressure';
import {survivalChoicePool,survivalChoices,survivalTick} from '../src/survivor';
import {choiceHint} from '../src/upgrade-copy';
import {skillMetrics} from '../src/skill-metrics';
import {tenMinuteInterval} from '../src/survivor-pacing';

function run(){
 const g=new Game();g.survivorMode=true;g.start('normal',176,'wizard');return g;
}
function clearWindow(g:Game){
 const p=g.survival.pressure;
 g.clock=p.sampleAt;p.admitted=100;p.cleared=100;
 samplePressure(g);
}
function surround(g:Game){
 for(let i=0;i<4;i++){
  const e=g.spawnEnemy('scarecrow');
  e.x=g.player.x+40*Math.cos(i*Math.PI/2);e.y=g.player.y+40*Math.sin(i*Math.PI/2);
 }
}
it('counts actual mob HP removed without overkill, elites, bosses or reinforcements',()=>{
 const g=run();survivalTick(g);
 const e=g.enemies[0],p=g.survival.pressure;
 expect(p.admitted).toBe(e.maxHp);
 g.hit(e,1e6,'basic');
 expect(p.cleared).toBe(e.maxHp);
 const elite=g.spawnEnemy('cat');elite.elite=true;
 for(const other of [elite,g.spawnEnemy('boss'),g.spawnEnemy('cat',true)])g.hit(other,1,'basic');
 expect(p.cleared).toBe(e.maxHp);
});
it.each([['story',1.1],['normal',1.2],['hard',1.3]] as const)('bounds %s after sustained clears and eases even during a hold',(difficulty,cap)=>{
 const g=run();g.survival.difficulty=difficulty;
 for(let i=0;i<3;i++)clearWindow(g);
 expect(spawnRate(g)).toBe(1);
 for(let i=0;i<10;i++)clearWindow(g);
 expect(spawnRate(g)).toBeCloseTo(cap);
 rewardGrace(g,'evolution');g.player.hp=20;
 clearWindow(g);expect(g.survival.pressure.rate).toBeCloseTo(cap-.1);
 for(let i=0;i<8;i++)clearWindow(g);
 expect(spawnRate(g)).toBe(.8);
});
it('holds new pressure after an upgrade without consuming RNG or stacking repeat swaps',()=>{
 const g=run();for(let i=0;i<5;i++)clearWindow(g);
 const p=g.survival.pressure,rate=p.rate,seed=g.rng.seed;
 rewardGrace(g,'upgrade');clearWindow(g);expect(p.rate).toBe(rate);
 rewardGrace(g,'gear',4);
 const until=p.holdUntil;expect(until-g.clock).toBeGreaterThanOrEqual(32);
 clearWindow(g);rewardGrace(g,'gear',4);
 expect(p.holdUntil).toBe(until);expect(g.rng.seed).toBe(seed);
 g.clock=until+1;p.admitted=p.cleared=100;samplePressure(g);
 expect(p.rate).toBeGreaterThan(rate);
});
it('keeps the phase entry, final encounter and old pace independent of surge pressure',()=>{
 const g=run();g.survival.pressure.rate=1.2;
 g.clock=135;expect(spawnRate(g)).toBe(1);
 g.clock=151;expect(spawnRate(g)).toBe(1.2);
 g.clock=510;survivalTick(g);
 expect(g.survival.spawnAt).toBeCloseTo(510+tenMinuteInterval(510));
 expect(g.survival.finalBossId).toBeGreaterThan(0);
 g.survival.legacyPace=true;g.clock=220;expect(spawnRate(g)).toBe(1);
});
it('guarantees the next ordinary potion after a dry spell only when injured and out of reserves',()=>{
 const g=run();g.player.hp=45;g.clock=6;expect(potionChance(g)).toBe(.04);
 g.clock=10;expect(potionChance(g)).toBeGreaterThan(.04);
 g.clock=14;expect(potionChance(g)).toBe(1);
 g.potions.reserve.push(20);expect(potionChance(g)).toBe(.04);
 g.potions.reserve=[];g.hit(g.spawnEnemy('cat',true),1e6,'basic');
 expect(g.drops).toHaveLength(0);
 g.hit(g.spawnEnemy('cat'),1e6,'basic');
 expect(g.drops.some(d=>d.heal===20)).toBe(true);
 expect(g.survival.pressure.lastPotion).toBe(14);
 expect(potionChance(g)).toBe(.04);
});
it('breaks out only once, spares bosses, and preserves the spent rescue on reload',()=>{
 const g=run();surround(g);
 const boss=g.spawnEnemy('boss');boss.x=g.player.x+70;boss.y=g.player.y;
 const x=boss.x;
 g.player.hp=20;g.hurt(5,'physical',true);
 expect(g.survival.pressure.rescued).toBe(true);
 expect(survivorRecap(g).healing).toContainEqual({name:'绝境突围',amount:15});
 expect(g.player.hp).toBeGreaterThan(20);expect(boss.x).toBe(x);
 expect(g.enemies[0].x-g.player.x).toBeGreaterThan(40);
 const restored=new Game();expect(restored.resumeSurvival(g.snapshotSurvival())).toBe(true);
 expect(restored.survival.pressure).toEqual(g.survival.pressure);
 restored.pause();surround(restored);restored.player.hp=15;restored.hurt(5,'physical',true);
 expect(restored.player.hp).toBeLessThan(15);
});
it('does not resurrect lethal hits or grant a breakout in legacy games',()=>{
 const g=run();surround(g);g.survival.legacyPace=true;g.player.hp=20;
 g.hurt(5,'physical',true);expect(g.survival.pressure.rescued).toBe(false);
 g.survival.legacyPace=false;g.hurt(500,'physical',true);expect(g.phase).toBe('dead');
});
it('defaults old snapshots and rejects an out-of-range controller',()=>{
 const g=run(),cp=g.snapshotSurvival()!;
 const old=JSON.parse(JSON.stringify(cp));delete old.state.survival.pressure;
 const next=new Game();expect(next.resumeSurvival(old)).toBe(true);
 expect(next.survival.pressure).toEqual(newPressure());
 cp.state.survival.pressure.rate=4;expect(next.resumeSurvival(cp)).toBe(false);
});
it('shows marginal gains after soft caps and keeps a capped recipe available',()=>{
 const g=run();g.upgrades.cooldown_reduction=24;g.recompute();
 const haste=()=>survivalChoicePool(g).find(c=>c.id==='p:haste');
 expect(haste()?.description).toContain('+3%');
 expect(haste()?.value).toBe(6);
 g.upgrades.cooldown_reduction=80;g.upgrades.skill_radius=80;g.recompute();
 expect(haste()).toBeUndefined();
 g.skills.push(g.newSkill('lightning'));
 expect(survivalChoicePool(g).find(c=>c.id==='p:area')?.description).toContain('进化');
});
it('offers a banked evolution and an emergency choice when slots are free',()=>{
 const g=run();g.survival.storedEvolution=true;g.survival.charms.flame=1;g.survival.mainSkills=[];
 g.skills=[g.newSkill('fireball',6)];g.player.hp=20;
 const choices=survivalChoices(g);
 expect(choiceHint(g,choices.find(c=>c.skill==='fireball')!)?.label).toBe('可进化');
 expect(choiceHint(g,choices.find(c=>c.id==='p:life')!)?.label).toBe('立即回血');
});
it('distinguishes a first extra target from a fourth target without promising extra single-target damage',()=>{
 const g=run();
 const hint=()=>choiceHint(g,survivalChoicePool(g).find(c=>c.skill==='fireball')!)?.label;
 expect(hint()).toBe('目标数+100%');
 g.skills=[g.newSkill('fireball',7)];expect(hint()).toBe('目标数+33%');
 expect(skillMetrics(g,g.newSkill('fireball',8)).join()).toContain('最多4个');
});
