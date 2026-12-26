import {signature,strikePlan} from './signatures';
import {canStartMajorAttack} from './attack-budget';
import {lockEndpoint} from './enemy-attack';
import type {Enemy, Game} from './game';
import {inShockLane} from './temple';
import type {Point} from './world';

export type Rift = {
  center: Point;
  lanes: {origin:Point; target:Point}[];
  blasts?: (Point & {radius:number})[];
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
  const spec=signature(e.kind);
  const lanes=[];
  for(const {anchor,direction,back,front} of strikePlan(e.kind,center,angle,!!previous,enraged)){
    if(!g.attackLineClear(center,anchor))continue;
    const arm=(sign:number,reach:number)=>lockEndpoint(g,anchor,
      {x:anchor.x+sign*Math.cos(direction),y:anchor.y+sign*Math.sin(direction)},reach);
    const origin=arm(-1,back),target=arm(1,front);
    if(Math.hypot(origin.x-target.x,origin.y-target.y)>=16)lanes.push({origin,target});
  }
  if(!lanes.length)return;
  const duration=(spec.windup-(previous?.12:0))+(g.survival.difficulty==='story'?.25:0);
  // Pin the hammer impact or poison pools to the original cast, even across a save.
  const blasts:(Point & {radius:number})[]=[];
  const blast=(along:number,side:number,radius:number)=>{
    const x=center.x+along*Math.cos(angle)-side*Math.sin(angle);
    const y=center.y+along*Math.sin(angle)+side*Math.cos(angle);
    if(g.attackLineClear(center,{x,y}))blasts.push({x,y,radius});
  };
  switch(e.kind){
   case 'whiteBoar':blast(0,0,132);break;
   case 'boss_kong':blast(170,0,107);break;
   case 'giantBug':blast(118,0,115);break;
   case 'evilSnake':blast(-135,115,92);break;
   case 'chulong':if(!previous){blast(135,-102,95);blast(135,102,95);}break;
   case 'redMoon':if(previous)blast(0,0,110);break;
   case 'womaLord':if(!previous)blast(-180,0,92);break;
   case 'boss_blood':blast(-168,0,98);break;
  }
  e.dir=g.direction(dx,dy);
  g.monsterSound(e,'attack');
  return {center,lanes,angle,...(blasts.length?{blasts}:{}),width:previous&&enraged?Math.min(92,spec.width):spec.width,
    duration,at:g.clock+duration,followUp:!!previous};
}

export function riftHits(r:Rift,point:Point){
  return r.blasts?.some(b=>Math.hypot(point.x-b.x,point.y-b.y)<=b.radius)||r.lanes.some(l=>inShockLane(point,l.origin,l.target,r.width/2));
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
  for(const b of r.blasts??[]){
    const fx=g.effect(signature(e.kind).magic,b.x,b.y,b.radius,.55);
    fx.ground=true;
    fx.alpha=.8;
  }
  for(const {origin,target} of r.lanes){
    const dx=target.x-origin.x,dy=target.y-origin.y;
    const {magic}=signature(e.kind);
    if(magic!=='hellfire'){
      const steps=Math.ceil(Math.hypot(dx,dy)/(magic==='lightning'?160:112));
      for(let i=0;i<steps;i++){
        const t=(i+.5)/steps;
        const fx=g.effect(magic,origin.x+dx*t,origin.y+dy*t,r.width*.55,.42);
        fx.ground=true;
        fx.alpha=.65;
      }
      continue;
    }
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
