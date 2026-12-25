import {empoweredElite} from './enemy-attack';
import {clipEnemyStep} from './body-contact';
import {rangedTiming} from "./ranged-timing";
import {isBossKind} from './content';
import {canStartMajorAttack} from './attack-budget';
import type {Enemy,Game} from "./game";
import type {Point} from "./world";

/** Shared ranged windup: a fixed aim, a visible warning, then a dodgeable shot. */
export function updateRangedEnemy(g:Game,e:Enemy,dt:number,victim:Point & {visible:boolean}) {
  if(!e.ranged)return false;
  const timing=rangedTiming(e.kind,g.survivorMode);
  if((e.staggerUntil ?? 0)>g.clock)return true;
  if (e.ranged) {
    e.rangedCD=Math.max(0,(e.rangedCD ?? 1)-dt);
    if (e.rangedFireAt !== undefined && e.rangedTarget) {
      if (g.clock>=e.rangedFireAt) {
        g.fireEliteProjectile(e,e.rangedTarget);
        e.rangedTarget=undefined; e.rangedFireAt=undefined;
        e.rangedCD=timing.cooldown;
        e.windup=0; e.staggerUntil=g.clock+timing.recovery;
      }
      return true;
    }
    const d=Math.hypot(victim.x-e.x,victim.y-e.y);
    if ((!(e.elite||isBossKind(e.kind))||canStartMajorAttack(g,e)) && victim.visible && d<(empoweredElite(e)?530:420) && e.rangedCD===0 && (!g.navigation || g.navigation.lineClear(e,victim,0))) {
      e.rangedTarget={x:victim.x,y:victim.y}; e.rangedFireAt=g.clock+timing.windup;
      g.monsterSound(e,"attack");
      e.dir=g.direction(victim.x-e.x,victim.y-e.y);
      return true;
    }
    if (d<145) {
      const x=e.x+(e.x-victim.x)/Math.max(1,d)*e.speed*dt;
      const y=e.y+(e.y-victim.y)/Math.max(1,d)*e.speed*dt;
      if(g.canStand(x,y)) {const fromX=e.x,fromY=e.y;e.x=x;e.y=y;clipEnemyStep(g,e,fromX,fromY);return true;}
    }
  }
  return false;
}
