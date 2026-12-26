import {signature} from './signatures';
import {inRift} from './rift';
import {inShockLane} from './temple';
import {inMeleeArc,chargeWindup,chargeRadius,SHOCK_HALF_WIDTH,JUMP_RADIUS,attackProfile} from './enemy-attack';
import {stompWindup,stompRadius,shockWindup} from './boss-timing';
import type {Enemy,Game} from './game';
import {isBossKind,MONSTERS} from './content';
export const monsterName=(kind:string)=>MONSTERS.find(m=>m.id===kind)?.name??kind;
export const eliteScale=(e:Pick<Enemy,'elite'|'kind'>)=>e.elite&&!isBossKind(e.kind)&&!e.kind.startsWith("boss_")?1.45:1;
export function activeBosses(g:Game){return g.enemies.filter(e=>e.hp>0&&isBossKind(e.kind)).sort((a,b)=>Number(b.id===g.survival.finalBossId)-Number(a.id===g.survival.finalBossId)||a.born-b.born);}
export function announceEncounter(g:Game,e:Enemy){
 const boss=isBossKind(e.kind),current=g.encounterAlert;
 if(!boss&&current&&current.boss&&current.until>g.clock)return;
 g.telemetry.event(g,"encounter",{id:e.id,kind:e.kind,boss,final:e.id===g.survival.finalBossId});
 g.encounterAlert={name:monsterName(e.kind),boss,final:e.id===g.survival.finalBossId,until:g.clock+(boss?4:3)};
 g.sound(`encounter:${e.kind}:attack`);g.emit();
}
export type DangerZone={id:string;shape:'sector';x:number;y:number;radius:number;angle:number;halfAngle:number;progress:number;until:number}|{id:string;shape:'circle';rift?:boolean;x:number;y:number;radius:number;progress:number;until:number}|{id:string;shape:'lane';rift?:boolean;charge?:boolean;venom?:boolean;x:number;y:number;toX:number;toY:number;width:number;progress:number;until:number};
/** Derive warnings from the actual locked attack state, never cosmetic random circles. */
export function enemyDangerZones(e:Enemy,clock:number,survivorMode=false):DangerZone[]{
 if(e.hp<=0||!e.elite&&!isBossKind(e.kind))return [];
 const progress=(until:number,duration:number)=>Math.max(0,Math.min(1,1-(until-clock)/duration));
 const r=e.rift;
 if(survivorMode&&r)return [...r.lanes.map(({origin,target},i)=>({
  id:`${e.id}:rift:${r.at}:${i}`,shape:'lane' as const,rift:true,...origin,toX:target.x,toY:target.y,
  width:r.width,until:r.at,progress:progress(r.at,r.duration),
 })),...(r.blasts??[]).map((b,i)=>({
  id:`${e.id}:blast:${r.at}:${i}`,shape:'circle' as const,rift:true,...b,
  until:r.at,progress:progress(r.at,r.duration),
 }))];
 if(e.shock)return [{id:`${e.id}:shock:${e.shock.at}`,shape:'lane',venom:e.kind==='chulong',x:e.shock.origin.x,y:e.shock.origin.y,toX:e.shock.target.x,toY:e.shock.target.y,width:SHOCK_HALF_WIDTH*2,until:e.shock.at,progress:progress(e.shock.at,shockWindup(e.kind,survivorMode))}];
 if(e.stompAt!==undefined&&e.stompOrigin)return [{id:`${e.id}:stomp:${e.stompAt}`,shape:'circle',...e.stompOrigin,radius:stompRadius(e.kind,survivorMode),until:e.stompAt,progress:progress(e.stompAt,stompWindup(e.kind,survivorMode))}];
 if(e.bossJumpTarget&&clock<(e.bossJumpUntil??0))return [{id:`${e.id}:jump:${e.bossJumpUntil}`,shape:'circle',...e.bossJumpTarget,radius:JUMP_RADIUS,until:e.bossJumpUntil!,progress:progress(e.bossJumpUntil!,1.4)}];
 if(e.chargeTarget&&clock<(e.chargeWindupUntil??0))return [{id:`${e.id}:charge:${e.chargeWindupUntil}`,shape:'lane',charge:survivorMode,x:e.x,y:e.y,toX:e.chargeTarget.x,toY:e.chargeTarget.y,width:chargeRadius(e)*2,until:e.chargeWindupUntil!,progress:progress(e.chargeWindupUntil!,chargeWindup(e.kind))}];
 if(survivorMode&&e.windup>0&&!e.ranged&&e.meleeAim!==undefined){
  const {radius,halfAngle,windup}=attackProfile(e);
  return [{id:e.id+':melee',shape:'sector',x:e.x,y:e.y,radius,halfAngle,angle:e.meleeAim,until:clock+e.windup,progress:progress(clock+e.windup,windup)}];
 }
 if(e.windup>0&&!e.ranged)return [{id:`${e.id}:melee`,shape:'circle',x:e.x,y:e.y,radius:isBossKind(e.kind)?105:46,until:clock+e.windup,progress:1-e.windup/(isBossKind(e.kind)?.65:.4)}];
 return [];
}

// Check the player's foot position against the committed attack, never HP,
// target selection or a decorative sprite. Cover still blocks the warning.
export function heroThreat(g:Game,e:Enemy){
 if(e.hp<=0||!e.elite&&!isBossKind(e.kind))return;
 const p=g.player;
 if(e.rift)return inRift(g,e.rift,p)?signature(e.kind).name:undefined;
 if(e.shock){
  const {origin,target}=e.shock;
  if(inShockLane(p,origin,target)&&g.attackLineClear(e.kind==='chulong'?e:origin,p))
   return e.kind==='chulong'?'毒雾内':'冲击波';
 }else if(e.stompAt!==undefined&&e.stompOrigin){
  const o=e.stompOrigin;
  if(Math.hypot(p.x-o.x,p.y-o.y)<stompRadius(e.kind,true)&&g.attackLineClear(o,p)&&
    (e.kind==='corpseKing'||g.attackLineClear(e,p)))return '震地';
 }else if(e.bossJumpTarget){
  const o=e.bossJumpTarget;
  if(Math.hypot(p.x-o.x,p.y-o.y)<JUMP_RADIUS&&g.attackLineClear(o,p))return '跃击';
 }else if(e.chargeTarget&&(e.chargeUntil??0)>g.clock){
  const t=e.chargeTarget,r=chargeRadius(e);
  if((inShockLane(p,e,t,r)||Math.hypot(p.x-t.x,p.y-t.y)<r||Math.hypot(p.x-e.x,p.y-e.y)<r)&&g.attackLineClear(e,p))return '冲锋';
 }else if(e.windup>0&&inMeleeArc(e,p)&&g.attackLineClear(e,p))return '横扫';
}

export function compassBearing(dx:number,dy:number){
 const directions=['东','东南','南','西南','西','西北','北','东北'];
 const arrows=['→','↘','↓','↙','←','↖','↑','↗'];
 const sector=(Math.round(Math.atan2(dy,dx)/(Math.PI/4))+8)%8;
 return {direction:directions[sector],arrow:arrows[sector]};
}

/** A bearing, not a path: never suggests walking straight through source walls. */
export function finalBossBearing(g:Game,e:Enemy){
 if(!g.survivorMode||e.hp<=0||e.id!==g.survival.finalBossId)return null;
 const dx=e.x-g.player.x,dy=e.y-g.player.y,distance=Math.hypot(dx,dy);
 const blocked=!g.attackLineClear(g.player,e);
 if(distance<=80&&!blocked)return null;
 return {...compassBearing(dx,dy),
   status:blocked?'视线受阻':distance>g.detectionRange?'远处':'',blocked};
}

/** Closing the gap trades safety for damage. Companions can maintain pressure too. */
export const CLOSE_BONUS=25;
export const closeBonus=(g:Game,e:Enemy)=>(e.counterUntil??0)>g.clock?80:CLOSE_BONUS;
export const beastReach=(radius=0)=>140*(1+radius/100);
export function closeBossPressure(g:Game,e:Enemy){
 if(!g.survivorMode||g.survival.legacyPace||g.survival.finalBossId!==e.id)return false;
 const close=(actor:{x:number;y:number;hp:number},reach=112)=>actor.hp>0&&Math.hypot(actor.x-e.x,actor.y-e.y)<=reach&&g.attackLineClear(actor,e);
 return close(g.player)||g.pets.some(p=>close(p,p.source==='beast'?beastReach(g.skills.find(s=>s.id==='beast')?.radius):112));
}
