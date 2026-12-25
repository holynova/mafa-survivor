import {it,expect} from 'vitest';
import {Game} from '../src/game';
import {survivorRecap} from '../src/survivor-recap';
it('records the actual fatal hit rather than mistaking the largest lifetime damage source for it',()=>{const g=new Game();g.survivorMode=true;g.start('normal');g.damageTaken={physical:500,magic:0,sources:{'orc:melee':500}};g.player.hp=1;g.hurt(10000,'magic',true,'evilSnake:projectile');expect(g.result?.deathSource).toBe('evilSnake:projectile');const r=survivorRecap(g);expect(r.top[0].id).toBe('orc:melee');expect(r.cause).toContain('弹体');expect(r.total).toBe(501);});
it('distinguishes overtime loss from fatal damage and uses recorded recovery without inventing natural regeneration',()=>{const g=new Game();g.survivorMode=true;g.start('normal');g.survival.timedOut=true;g.tao.healing={bloodPotion:35,groupHeal:20};g.combatRecovery.healing={onKill:5,lifeSteal:10};g.finish(false);const r=survivorRecap(g);expect(r.cause).toBe('决战时间耗尽');expect(g.result?.deathSource).toBeUndefined();expect(r.healing.map(h=>h.amount)).toEqual([5,10,35,20]);expect(r.healing.at(-1)?.name).toContain('含友方');});
it('reports maxed-but-not-evolved build guidance and ignores later mutations to the damage ledger',()=>{const g=new Game();g.survivorMode=true;g.start('normal');g.skills[0].rank=8;g.damageTaken={physical:20,magic:10,sources:{'orc:melee':20,'spider:projectile':10}};g.finish(false);g.damageTaken.sources['orc:melee']=999;const r=survivorRecap(g);expect(r.total).toBe(30);expect(r.top[0].amount).toBe(20);expect(r.build[0].rank).toBe(8);expect(r.tip).toContain('进化宝箱');});
it('offers factual early-weapon advice without promising a guaranteed upgrade',()=>{const g=new Game();g.survivorMode=true;g.start('normal',176,'warrior');g.clock=375;g.finish(false);expect(survivorRecap(g).tip).toContain('武器仍为1阶');expect(survivorRecap(g).tip).toContain('随机');g.survival.equipmentLocks=['weapon'];expect(survivorRecap(g).tip).toContain('解锁');g.equipment.weapon={itemId:'equip-extra-青铜剑',paid:0};expect(survivorRecap(g).tip).not.toContain('武器仍为1阶');g.equipment.weapon={itemId:'equip-extra-木剑',paid:0};g.clock=60;expect(survivorRecap(g).tip).not.toContain('武器仍为1阶');});

it('explains early contact deaths, lane attacks and remaining boss health',()=>{
 const g=new Game();g.survivorMode=true;g.start('normal');
 g.finish(false,'orc:melee');
 expect(survivorRecap(g).tip).toContain('外圈');
 g.start('normal');g.finish(false,'zumaLord:shock');
 expect(survivorRecap(g).tip).toContain('侧面');
 g.start('normal');const boss=g.spawnEnemy('boss');boss.hp=boss.maxHp*.25;
 g.survival.finalBossId=boss.id;g.survival.timedOut=true;g.finish(false);
 expect(survivorRecap(g).remaining).toBe(25);
});
