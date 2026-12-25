import {expect,it} from 'vitest';
import {Game} from '../src/game';
import {chargeDuration,inMeleeArc,lockEndpoint,meleeProfile} from '../src/enemy-attack';
import {heroThreat,closeBossPressure,enemyDangerZones} from '../src/encounters';
import {DANGER_DEPTH,enemyMagic} from '../src/danger-render';
import {effectSprites} from '../src/effect-visual';
import {inShockLane} from '../src/temple';

function arena(){
 const g=new Game();g.survivorMode=true;g.start('normal',176,'wizard');
 g.survival.spawnAt=100;g.skills[0].cd=100;g.basicCD=100;
 const e=g.spawnEnemy('orcBrave');Object.assign(e,{elite:true,x:g.player.x-39,y:g.player.y,attackCD:0,damage:12});
 return {g,e};
}
it.each([false,true])('uses the locked sector after a sidestep or save, dodge=%s',dodge=>{
 const {g,e}=arena();
 g.step(.01);
 const zone=enemyDangerZones(e,g.clock,true)[0];
 expect(zone).toMatchObject({shape:'sector',angle:0,radius:64});
 expect(inMeleeArc(e,{x:e.x+65,y:e.y})).toBe(false);
 expect(inMeleeArc(e,{x:e.x+1,y:e.y+40})).toBe(false);
 const resumed=new Game();expect(resumed.resumeSurvival(g.snapshotSurvival())).toBe(true);
 expect(resumed.enemies[0].meleeAim).toBe(0);
 if(dodge)g.player.x=e.x-39;
 const hp=g.player.hp;
 for(let i=0;i<12;i++)g.step(.05);
 expect(g.player.hp<hp).toBe(!dodge);
 const swing=g.effects.find(f=>f.kind==='cleave')!;
 expect(swing.aimAngle).toBe(0);expect(effectSprites(swing)[0].animation).toBe('cleave/2');
});
it('locks dash length to the speed budget, and shock geometry to the first blocked tile',()=>{
 const {g,e}=arena();e.speed=36;e.x=g.player.x-220;
 g.step(.01);
 const zone=enemyDangerZones(e,g.clock,true)[0];
 expect(zone.shape).toBe('lane');
 if(zone.shape!=='lane')throw Error('missing charge');
 expect(zone.toX-zone.x).toBeCloseTo(36*4*chargeDuration(e.kind));
 expect(zone.width).toBe(64);
 g.attackLineClear=(_,to)=>to.x<e.x+88;
 const end=lockEndpoint(g,e,g.player,440);
 expect(end.x-e.x).toBe(80);
 expect(inShockLane({x:e.x+79,y:e.y+38},e,end)).toBe(true);
 expect(inShockLane({x:e.x+81,y:e.y},e,end)).toBe(false);
});
it('animates the locked footprint below shadows without injecting damaging fire into the game',()=>{
 const {g,e}=arena();e.stompAt=1;e.stompOrigin={x:444,y:333};
 const zone=enemyDangerZones(e,.5,true)[0];
 const full=enemyMagic(e,zone,.5,false),reduced=enemyMagic(e,zone,.5,true);
 expect(DANGER_DEPTH).toBeGreaterThan(-100);
 expect(full.length).toBe(9);expect(full.every(f=>f.depth< -40&&f.name==='firewall')).toBe(true);
 expect(full.at(-1)).toMatchObject({x:444,y:333});
 expect(reduced[0].alpha).toBeLessThan(full[0].alpha);
 expect(g.effects).toHaveLength(0);
 expect(meleeProfile('boss').radius).toBeGreaterThan(meleeProfile(e.kind).radius);
});
it('rewards fighting the final boss up close only on an unobstructed line in new runs',()=>{
 const {g}=arena(),boss=g.spawnEnemy('boss');boss.x=g.player.x+112;boss.y=g.player.y;
 expect(closeBossPressure(g,boss)).toBe(false);
 g.survival.finalBossId=boss.id;
 const hp=boss.hp;g.hit(boss,100,'basic');expect(hp-boss.hp).toBe(125);
 boss.x++;expect(closeBossPressure(g,boss)).toBe(false);
 boss.x--;g.survival.legacyPace=true;expect(closeBossPressure(g,boss)).toBe(false);
 g.survival.legacyPace=false;g.attackLineClear=()=>false;expect(closeBossPressure(g,boss)).toBe(false);
});
it('counts a living beast in its upgraded breath range without buffing distant allies',()=>{
 const {g}=arena(),boss=g.spawnEnemy('boss');
 g.survival.finalBossId=boss.id;boss.x=g.player.x+290;boss.y=g.player.y;
 const skill=g.newSkill('beast');g.skills=[skill];
 const beast={x:boss.x-161,y:boss.y,source:'beast',hp:10} as typeof g.pets[number];
 g.pets=[beast];
 expect(closeBossPressure(g,boss)).toBe(false);
 skill.radius=20;expect(closeBossPressure(g,boss)).toBe(true);
 beast.hp=0;expect(closeBossPressure(g,boss)).toBe(false);
});

it('uses the wider elite sweep for initiation, ground color, warning and damage',()=>{
 const {g,e}=arena();
 e.riftReadyAt=99;
 e.x=g.player.x-74;
 g.step(.01);
 expect(enemyDangerZones(e,g.clock,true)[0]).toMatchObject({shape:'sector',radius:100,halfAngle:Math.PI*4/9});
 g.player.x=e.x+99;
 expect(heroThreat(g,e)).toBe('横扫');
 g.player.x=e.x+101;
 expect(heroThreat(g,e)).toBeUndefined();
 g.player.x=e.x+99;
 const hp=g.player.hp;
 for(let i=0;i<14;i++)g.step(.05);
 expect(g.player.hp).toBeLessThan(hp);
 expect(g.effects.find(f=>f.kind==='cleave')?.radius).toBe(100);
 expect(heroThreat(g,e)).toBeUndefined();
});

it('marks a wide charge in reach at 370 and clears the warning outside the lane',()=>{
 const {g,e}=arena();
 Object.assign(e,{x:g.player.x-370,speed:130,riftReadyAt:99});
 g.step(.01);
 expect(enemyDangerZones(e,g.clock,true)[0]).toMatchObject({shape:'lane',width:96,charge:true});
 g.player.y+=47;
 expect(heroThreat(g,e)).toBe('冲锋');
 g.player.y+=2;
 expect(heroThreat(g,e)).toBeUndefined();
});

it('warns at the feet for visible jump, stomp and shock hits only',()=>{
 const {g}=arena(),e=g.spawnEnemy('boss'),p=g.player;
 e.bossJumpTarget={x:p.x+90,y:p.y};e.bossJumpUntil=1;
 expect(heroThreat(g,e)).toBe('跃击');
 e.bossJumpTarget=undefined;
 e.stompOrigin={x:p.x+80,y:p.y};e.stompAt=1;
 expect(heroThreat(g,e)).toBe('震地');
 e.stompAt=undefined;
 e.shock={origin:{x:p.x-100,y:p.y},target:{x:p.x+100,y:p.y},at:1,remaining:1};
 expect(heroThreat(g,e)).toBe('冲击波');
 g.attackLineClear=()=>false;
 expect(heroThreat(g,e)).toBeUndefined();
});

it('widens ranged elite coverage without changing ordinary shots',()=>{
 const {g}=arena(),e=g.spawnEnemy('oneEyeSpider');
 Object.assign(e,{elite:true,riftReadyAt:99,rangedCD:0,x:g.player.x-510,y:g.player.y});
 g.step(.01);
 expect(e.rangedTarget).toEqual({x:g.player.x,y:g.player.y});
 g.fireEliteProjectile(e);
 expect(g.projectiles.filter(p=>p.majorSource===e.id)).toHaveLength(5);
});
