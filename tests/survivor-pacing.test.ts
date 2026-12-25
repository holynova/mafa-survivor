import {it,expect} from 'vitest';
import {Game} from '../src/game';
import {expNeeded} from '../src/rules';
import {survivorExpNeeded,survivorSpawnInterval} from '../src/survivor-pacing';
import {survivalDeath} from '../src/survivor';
const run=()=>{const g=new Game();g.survivorMode=true;g.start('normal');return g;};
it('keeps the first level approachable while slowing later XP requirements only in survival',()=>{const g=run(),old=new Game();for(const level of [1,5,10,20,40]){g.level=old.level=level;expect(old.experienceRequired).toBe(expNeeded(level));expect(g.experienceRequired).toBe(survivorExpNeeded(level));if(level>1)expect(g.experienceRequired).toBeGreaterThan(old.experienceRequired);}expect(survivorExpNeeded(1)).toBe(20);});
it('uses the new requirement for both entering and paying for the next level',()=>{const g=run();g.level=10;const cost=g.experienceRequired;g.exp=cost-1;g.step(.01);expect(g.level).toBe(10);g.exp=cost+7;g.step(.01);expect(g.level).toBe(11);expect(g.exp).toBe(7);expect(g.phase).toBe('upgrade');});
it('legacy awards every second elite chest, every boss chest, and no summoned reward',()=>{const g=run();g.survival.legacyPace=true;g.clock=480;const elite=()=>{const e=g.spawnEnemy('orc');e.elite=true;return e;};survivalDeath(g,elite());expect(g.survival.chests).toHaveLength(0);survivalDeath(g,elite());expect(g.survival.chests).toHaveLength(1);expect(g.survival.chests[0].eligible).toBe(true);survivalDeath(g,g.spawnEnemy('boss'));expect(g.survival.chests).toHaveLength(2);survivalDeath(g,g.spawnEnemy('boss',true));expect(g.survival.chests).toHaveLength(2);});
it('uses kill time for gold drops even when the monster spawned before two minutes',()=>{const g=run();g.clock=60;const e=g.spawnEnemy('boss');g.clock=120;survivalDeath(g,e);expect(g.survival.chests[0].eligible).toBe(true);});
it('preserves elite reward cadence on resume and accepts older saves',()=>{const g=run();const e=g.spawnEnemy('orc');e.elite=true;survivalDeath(g,e);const cp=g.snapshotSurvival()!;const restored=new Game();expect(restored.resumeSurvival(cp)).toBe(true);expect(restored.survival.eliteDefeats).toBe(1);const raw=JSON.parse(JSON.stringify(cp));delete raw.state.survival.eliteDefeats;expect(restored.resumeSurvival(raw)).toBe(true);expect(restored.survival.eliteDefeats).toBe(0);});
it('creates bounded recovery and pressure windows independently of player growth',()=>{expect(survivorSpawnInterval(20)).toBeCloseTo(1.1-20/1200);expect(survivorSpawnInterval(305)).toBeGreaterThan(survivorSpawnInterval(350));for(let t=0;t<=1800;t++)expect(survivorSpawnInterval(t)).toBeGreaterThanOrEqual(.14);});
it('places a stationary final boss on a nearby reachable clear line when the map offers one',async()=>{const {setWorldLayouts}=await import('../src/world');const layout=(await import('./fixtures/redmoon-layout.json')).default;setWorldLayouts({redmoon:layout} as Parameters<typeof setWorldLayouts>[0]);const g=run();g.unlockedMaps.add('redmoon');g.start('normal',176,'wizard',false,'redmoon');const nearby=g.navigation!.reachablePoints(g.player,160,260).filter(p=>g.canStand(p.x,p.y)&&g.attackLineClear(g.player,p));expect(nearby.length).toBeGreaterThan(0);g.clock=510;const {survivalTick}=await import('../src/survivor');survivalTick(g);const boss=g.enemies.find(e=>e.id===g.survival.finalBossId)!;expect(g.attackLineClear(g.player,boss)).toBe(true);expect(Math.hypot(boss.x-g.player.x,boss.y-g.player.y)).toBeLessThanOrEqual(260);});
it('paces twelve waves and gives breathing room at boss entries in new runs',async()=>{
 const {tenMinuteInterval}=await import('../src/survivor-pacing');
 const {survivalTick}=await import('../src/survivor');
 const g=run();expect(g.survival.legacyPace).toBe(false);
 for(const t of [135,270,405,510])expect(tenMinuteInterval(t)).toBeGreaterThan(tenMinuteInterval(t-1));
 for(let i=0;i<12;i++){g.clock=i*50;survivalTick(g);expect(g.wave).toBe(i+1);}
 const restored=new Game();expect(restored.resumeSurvival(g.snapshotSurvival())).toBe(true);
 expect(restored.survival.legacyPace).toBe(false);
});
