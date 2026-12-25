import {describe, expect, it} from 'vitest';
import {Game, type Enemy} from '../src/game';
import {enemyDangerZones} from '../src/encounters';
import {updateTempleEnemy} from '../src/temple';
import {survivalBonuses, survivalChoices, tuneSurvivalEnemy} from '../src/survivor';
import {stompWindup} from '../src/boss-timing';

function arena(id:'cleave'|'talisman'|'fireball', rank:number, survival=true) {
  const g=new Game();
  g.survivorMode=survival;
  g.start('normal',176,id==='cleave'?'warrior':id==='talisman'?'taoist':'wizard');
  g.survival.spawnAt=100;
  g.basicCD=10;
  const skill=g.newSkill(id);
  skill.rank=rank;
  Object.assign(skill,survivalBonuses(skill),{cd:10,accuracy:100});
  g.skills=[skill];
  return g;
}
function place(g:Game,kind:string,x:number,y=0) {
  return Object.assign(g.spawnEnemy(kind),{
    x:g.player.x+x,y:g.player.y+y,hp:1000,maxHp:1000,speed:0,defense:0,magicDefense:0,
  });
}
function impact(g:Game,target:Enemy) {
  g.projectiles.push({id:123,x:target.x,y:target.y,vx:0,vy:0,life:1,dir:0,
    damage:100,skill:g.skills[0].id,targetId:target.id});
  g.step(.01);
}

describe('rank four combat rewards',()=>{
  it('adds a return stroke against the uncovered rear without double-hitting the front',()=>{
    for(const rank of [3,4]){
      const g=arena('cleave',rank);
      const front=place(g,'orc',45), rear=place(g,'orc',-45);
      const s=g.skills[0];
      s.cd=0;
      g.cast(s,true);
      expect(front.hp).toBeLessThan(1000);
      if(rank===3)expect(rear.hp).toBe(1000);
      else {
        expect(rear.hp).toBeLessThan(1000);
        expect(rear.hp).toBeGreaterThan(front.hp);
      }
    }
  });

  it('splashes one nearby enemy until evolution replaces it with a full burst',()=>{
    for(const [rank,evolved,expected] of [[3,false,[0,0]],[4,false,[0,45]],[8,true,[50,50]]] as const){
      const g=arena('fireball',rank);
      if(evolved)g.survival.evolved=['fireball'];
      const target=place(g,'orc',100), others=[place(g,'orc',150),place(g,'orc',100,45)];
      const distant=place(g,'orc',240);
      impact(g,target);
      expect(others.map(e=>1000-e.hp).sort((a,b)=>a-b)).toEqual(expected);
      expect(distant.hp).toBe(1000);
      expect(target.hp).toBe(900);
    }
  });

  it('increases talisman damage only against bosses in survival',()=>{
    for(const [rank,survival,kind,damage] of [[3,true,'boss',100],[4,true,'orc',100],[4,true,'boss',150],[4,false,'boss',100]] as const){
      const g=arena('talisman',rank,survival);
      const target=place(g,kind,120);
      impact(g,target);
      expect(1000-target.hp).toBe(damage);
    }
  });

  it('guarantees the missing catalyst after a main reaches rank eight, subject to inventory space',()=>{
    const g=arena('fireball',8);
    for(let i=0;i<20;i++)expect(survivalChoices(g).map(c=>c.id)).toContain('p:flame');
    g.survival.charms={magnet:1,life:1,recovery:1,haste:1,area:1,eagle:1};
    expect(survivalChoices(g).map(c=>c.id)).not.toContain('p:flame');
  });
});

describe('survival encounter pacing',()=>{
  it('raises mine durability over six minutes without the former opening wall',()=>{
    const g=arena('fireball',1);
    g.mapId='mine';
    const hp=[0,180,360].map(seconds=>{
      g.clock=seconds;
      const e=g.spawnEnemy('skeleton');
      tuneSurvivalEnemy(g,e,'normal');
      return e.hp;
    });
    expect(hp[0]).toBeLessThan(25);
    expect(hp[1]).toBeGreaterThan(hp[0]);
    expect(hp[2]).toBeGreaterThan(hp[1]);
  });

  it('opens with one fully telegraphed Zuma shock, then two pulses and three when enraged',()=>{
    const g=arena('fireball',1);
    const boss=place(g,'zumaLord',150);
    g.clock=20;
    const victim={...g.player,visible:true};
    for(const [phase,count] of [[1,1],[1,2],[2,3]] as const){
      boss.shockCD=0;
      boss.bossPhase=phase;
      updateTempleEnemy(g,boss,.01,victim);
      expect(boss.shock?.remaining).toBe(count);
      expect(boss.shock!.at-g.clock).toBeCloseTo(1.15);
      expect(enemyDangerZones(boss,g.clock+.575,true)[0].progress).toBeCloseTo(.5);
      for(let i=0;i<count;i++){
        g.clock=boss.shock!.at;
        updateTempleEnemy(g,boss,.01,victim);
      }
      expect(boss.shock).toBeUndefined();
      g.clock+=10;
    }
  });

  it('preserves classic shock and stomp timings',()=>{
    const g=arena('fireball',1,false);
    const boss=place(g,'zumaLord',150);
    boss.shockCD=0;
    updateTempleEnemy(g,boss,.01,{...g.player,visible:true});
    expect(boss.shock).toMatchObject({at:.8,remaining:3});
    expect(stompWindup('corpseKing',false)).toBe(1);
    expect(stompWindup('overlord',false)).toBe(.9);
  });
});

it('scales spawned enemies once, preserving difficulty and health on reload',()=>{
 const values=['story','normal','hard'] as const;
 const enemies=values.map(difficulty=>{
  const g=arena('cleave',1);g.survival.difficulty=difficulty;
  const e=g.spawnEnemy('orc');tuneSurvivalEnemy(g,e,'normal');
  const cp=g.snapshotSurvival()!;
  const restored=new Game();
  expect(restored.resumeSurvival(cp)).toBe(true);
  expect(restored.survival.difficulty).toBe(difficulty);
  expect(restored.enemies[0].hp).toBe(e.hp);
  Reflect.deleteProperty(cp.state.survival,'difficulty');
  expect(restored.resumeSurvival(cp)).toBe(true);
  expect(restored.survival.difficulty).toBe('normal');
  return e;
 });
 expect(enemies[0].hp).toBeCloseTo(enemies[1].hp*.8);
 expect(enemies[0].damage).toBeCloseTo(enemies[1].damage*.65);
 expect(enemies[2].hp).toBeCloseTo(enemies[1].hp*1.12);
 expect(enemies[2].damage).toBeCloseTo(enemies[1].damage*1.2);
});
