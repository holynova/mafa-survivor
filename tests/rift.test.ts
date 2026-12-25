import {expect,it,vi} from 'vitest';
import {Game} from '../src/game';
import {canStartMajorAttack,majorAttackActive} from '../src/attack-budget';
import {closeBonus,enemyDangerZones} from '../src/encounters';
import {enemyActionCue} from '../src/enemy-action-cue';
import {inRift,updateRift} from '../src/rift';
import {survivalTick,tuneSurvivalEnemy} from '../src/survivor';

function battle(){
  const g=new Game();
  g.survivorMode=true;
  g.start('normal',176);
  g.clock=510;
  g.survival.spawnAt=999;
  survivalTick(g);
  const boss=g.enemies.find(e=>e.id===g.survival.finalBossId)!;
  Object.assign(boss,{x:g.player.x-180,y:g.player.y});
  g.clock=511;
  return {g,boss};
}

it('gives the final boss stronger pursuit, damage and health than the same phase boss',()=>{
  const {g,boss}=battle(),phase=g.spawnEnemy('boss');
  g.clock=boss.born;
  tuneSurvivalEnemy(g,phase,'boss');
  expect(boss.speed).toBeGreaterThan(phase.speed*1.5);
  expect(boss.damage).toBeCloseTo(phase.damage*1.3);
  expect(boss.hp).toBeCloseTo(phase.hp*.92*1.4);
  expect(phase.riftReadyAt).toBeUndefined();
  expect(updateRift(g,phase)).toBe(false);
});

it('projects an elite lane along travel, freezes the aim and lets a sidestep escape',()=>{
  const {g,boss}=battle();
  boss.hp=0;
  const e=g.spawnEnemy('orcBrave');
  Object.assign(e,{x:g.player.x-110,y:g.player.y+90});
  tuneSurvivalEnemy(g,e,'elite');
  g.input={x:1,y:0};
  g.clock++;
  expect(updateRift(g,e)).toBe(true);
  const r=e.rift!;
  expect(r.center.x).toBeCloseTo(g.player.x+60);
  expect(r.lanes).toHaveLength(1);
  expect(inRift(g,r,{x:g.player.x+190,y:g.player.y})).toBe(true);
  expect(inRift(g,r,{x:g.player.x,y:g.player.y+87})).toBe(true);
  g.player.y+=90;
  g.input={x:0,y:1};
  expect(inRift(g,r,g.player)).toBe(false);
  const hurt=vi.spyOn(g,'hurt');
  g.clock=r.at;
  updateRift(g,e);
  expect(hurt).not.toHaveBeenCalled();
  expect(e.rift).toBeUndefined();
  expect(e.riftReadyAt).toBeGreaterThan(g.clock+4);
});

it('resolves intersections only once and refreshes aim for the enraged three-lane return',()=>{
  const {g,boss}=battle();
  boss.bossPhase=2;
  const hurt=vi.spyOn(g,'hurt').mockImplementation(()=>{});
  updateRift(g,boss);
  const first=boss.rift!;
  expect(first.lanes).toHaveLength(2);
  expect(first.lanes[0].target.x-first.lanes[0].origin.x).toBeCloseTo(620);
  expect(majorAttackActive(boss,g.clock)).toBe(true);
  g.player.x+=80;
  g.clock=first.at-.02;
  updateRift(g,boss);
  expect(hurt).not.toHaveBeenCalled();
  g.clock=first.at;
  updateRift(g,boss);
  expect(hurt).toHaveBeenCalledTimes(1);
  const next=boss.rift!;
  expect(g.effects.filter(f=>f.ground&&f.kind==='hellfire')).toHaveLength(2);
  expect(new Game().resumeSurvival(g.snapshotSurvival())).toBe(true);
  expect(next.center.x).toBeCloseTo(first.center.x+80);
  expect(next.angle-first.angle).toBeCloseTo(Math.PI/4);
  const zones=enemyDangerZones(boss,g.clock,true);
  expect(new Set(zones.map(z=>z.id)).size).toBe(3);
  expect(zones.every(z=>z.shape==='lane'&&z.width===next.width&&z.until===next.at)).toBe(true);
  expect(enemyActionCue(boss,g.clock,true)?.text).toContain('追击');
  const gap=next.angle+Math.PI/6;
  g.player.x+=110*Math.cos(gap);
  g.player.y+=110*Math.sin(gap);
  g.clock=next.at;
  updateRift(g,boss);
  expect(hurt).toHaveBeenCalledTimes(1);
  expect(boss.rift).toBeUndefined();
  expect(closeBonus(g,boss)).toBe(80);
  expect(boss.staggerUntil).toBeCloseTo(g.clock+1.25);
  g.clock+=1.26;
  expect(closeBonus(g,boss)).toBe(25);
});

it('clips each arm against walls and cancels a follow-up that would aim through a wall',()=>{
  const {g,boss}=battle(),wall=g.player.x+100;
  vi.spyOn(g,'attackLineClear').mockImplementation((from,to)=>(from.x-wall)*(to.x-wall)>=0);
  updateRift(g,boss);
  const r=boss.rift!;
  expect(r.lanes[0].target.x).toBeLessThan(wall);
  expect(r.center.x-r.lanes[0].origin.x).toBeCloseTo(310);
  g.clock=r.at;
  g.player.x=wall+5;
  updateRift(g,boss);
  expect(boss.rift).toBeUndefined();
  expect(g.damageTaken.sources).toEqual({});
});

it('preserves active warnings on resume and respects other major attacks and death',()=>{
  const {g,boss}=battle(),a=g.spawnEnemy('whiteBoar'),b=g.spawnEnemy('corpseKing');
  a.stompAt=b.stompAt=g.clock+1;
  expect(updateRift(g,boss)).toBe(false);
  b.stompAt=undefined;
  expect(updateRift(g,boss)).toBe(true);
  expect(canStartMajorAttack(g,b)).toBe(false);
  const cp=g.snapshotSurvival()!,restored=new Game();
  expect(restored.resumeSurvival(cp)).toBe(true);
  expect(restored.enemies[0].rift).toEqual(boss.rift);
  const bad=structuredClone(cp);
  bad.state.enemies[0].rift!.width=500;
  expect(restored.resumeSurvival(bad)).toBe(false);
  boss.hp=0;g.clock=boss.rift!.at;
  expect(updateRift(g,boss)).toBe(false);
  expect(enemyDangerZones(boss,g.clock,true)).toEqual([]);
  expect(g.damageTaken.sources).toEqual({});
});

it('keeps summons, ordinary spawns, classic and legacy encounters out of the new pattern',()=>{
  const {g,boss}=battle();
  expect(g.spawnEnemy('orcBrave',true).riftReadyAt).toBeUndefined();
  const normal=g.spawnEnemy('orc');
  tuneSurvivalEnemy(g,normal,'normal');
  expect(normal.riftReadyAt).toBeUndefined();
  g.survivorMode=false;
  expect(updateRift(g,boss)).toBe(false);
  g.survivorMode=true;g.survival.legacyPace=true;
  const elite=g.spawnEnemy('orcBrave');
  tuneSurvivalEnemy(g,elite,'elite');
  expect(elite.riftReadyAt).toBeUndefined();
  expect(updateRift(g,boss)).toBe(false);
});
