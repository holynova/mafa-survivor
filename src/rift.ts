import {canStartMajorAttack} from './attack-budget';
import {lockEndpoint} from './enemy-attack';
import type {Enemy, Game} from './game';
import {inShockLane} from './temple';
import type {Point} from './world';

export type Rift = {
  center: Point;
  lanes: {origin:Point; target:Point}[];
  width: number;
  angle: number;
  at: number;
  duration: number;
  followUp: boolean;
};

// Snapshot the direction of travel. Running straight stays in the first lane.
// Each arm stops at its first wall, even when the opposite arm is unobstructed.
function lockRift(g:Game,e:Enemy,previous?:Rift):Rift|undefined {
  const boss=e.id===g.survival.finalBossId, enraged=boss&&e.bossPhase===2;
  const p=g.player, dx=p.x-e.x, dy=p.y-e.y;
  if(Math.hypot(dx,dy)>(boss?520:510)||!g.attackLineClear(e,p))return;
  const speed=Math.hypot(g.input.x,g.input.y);
  const heading=speed>.05?Math.atan2(g.input.y,g.input.x):Math.atan2(dy,dx);
  const angle=previous?previous.angle+Math.PI/4:heading;
  const ahead=lockEndpoint(g,p,{x:p.x+g.input.x,y:p.y+g.input.y},
    Math.min(1,speed)*(previous?92:60));
  const center=g.attackLineClear(e,ahead)?ahead:{x:p.x,y:p.y};
  const count=boss?(previous&&enraged?3:2):1;
  const reach=boss?310:320;
  const lanes=[];
  for(let i=0;i<count;i++){
    const a=angle+Math.PI*i/count;
    const arm=(sign:number)=>lockEndpoint(g,center,
      {x:center.x+sign*Math.cos(a),y:center.y+sign*Math.sin(a)},reach);
    const origin=arm(-1),target=arm(1);
    if(Math.hypot(origin.x-target.x,origin.y-target.y)>=16)lanes.push({origin,target});
  }
  if(!lanes.length)return;
  const duration=(boss?(previous?1:1.12):1.02)+(g.survival.difficulty==='story'?.25:0);
  e.dir=g.direction(dx,dy);
  g.monsterSound(e,'attack');
  return {center,lanes,angle,width:boss?(count===3?92:112):176,
    duration,at:g.clock+duration,followUp:!!previous};
}

export function riftHits(r:Rift,point:Point){
  return r.lanes.some(l=>inShockLane(point,l.origin,l.target,r.width/2));
}

export function inRift(g:Game,r:Rift,actor:Point){
  return riftHits(r,actor)&&g.attackLineClear(r.center,actor);
}

export const COUNTER_DURATION=1.25;
export function updateRift(g:Game,e:Enemy){
  if(e.riftReadyAt===undefined||!g.survivorMode||g.survival.legacyPace||e.hp<=0)return false;
  const boss=e.id===g.survival.finalBossId;
  const r=e.rift;
  if(!r){
    if(g.clock<e.riftReadyAt||e.dormant||(e.awakenAt??0)>g.clock||
      (e.staggerUntil??0)>g.clock||e.chargeTarget||!canStartMajorAttack(g,e))return false;
    e.rift=lockRift(g,e);
    if(!e.rift)e.riftReadyAt=g.clock+.2;
    else if(g.encounterAlert)g.encounterAlert.until=Math.min(g.encounterAlert.until,g.clock);
    return !!e.rift;
  }
  if(g.clock<r.at)return true;
  // One damage roll per actor for the entire volley, including the intersection.
  const damage=e.damage*(boss?1.35:1.5);
  if(inRift(g,r,g.player))g.hurt(damage,'magic',false,e.kind+':rift');
  for(const pet of g.pets)if(pet.hp>0&&inRift(g,r,pet))g.hurtPet(pet,damage,'magic');
  for(const {origin,target} of r.lanes){
    const dx=target.x-origin.x,dy=target.y-origin.y;
    const fx=g.effect('hellfire',origin.x,origin.y,Math.hypot(dx,dy),.45,e.dir);
    fx.aimAngle=Math.atan2(dy,dx);
    fx.ground=true;
    fx.alpha=.64;
  }
  e.rift=boss&&!r.followUp?lockRift(g,e,r):undefined;
  if(!e.rift){
    e.staggerUntil=g.clock+(boss?COUNTER_DURATION:.45);
    if(boss)e.counterUntil=e.staggerUntil;
    e.riftReadyAt=g.clock+(boss?(e.bossPhase===2?3.2:4.6):4.4);
  }
  return true;
}
