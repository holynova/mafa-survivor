import {signature} from './signatures';
import {COUNTER_DURATION} from './rift';
import {enemyDangerZones} from './encounters';
import type {Enemy} from './game';
import {isBossKind} from './content';
import {rangedTiming} from './ranged-timing';
import {stompRecovery} from './boss-timing';
export type EnemyActionCue={text:string;progress:number;state:'windup'|'recovery'};
/** Actor status only: no line, aim marker, or implied damage area. */
export function enemyActionCue(e:Enemy,clock:number,survivorMode:boolean):EnemyActionCue|null{
 if(!survivorMode||e.hp<=0||!e.elite&&!isBossKind(e.kind))return null;
 if((e.counterUntil??0)>clock)return {text:'反击时机',progress:(e.counterUntil!-clock)/COUNTER_DURATION,state:'recovery'};
 if(['whiteBoar','redMoon'].includes(e.kind)&&(e.staggerUntil??0)>clock){
  return {text:'反击时机',progress:Math.max(0,Math.min(1,(e.staggerUntil!-clock)/stompRecovery(e.kind,survivorMode))),state:'recovery'};
 }
 const zone=enemyDangerZones(e,clock,true)[0];
 if(zone){
  const text=e.rift?signature(e.kind).name+(e.rift.followUp?' · 追击':''):zone.shape==='sector'?'横扫':zone.shape==='lane'?zone.charge?'冲锋':zone.venom?'毒雾':'冲击波':e.bossJumpTarget?'跃击':'震地';
  return {text:'! '+text,progress:zone.progress,state:'windup'};
 }
 if(!e.ranged)return null;
 const timing=rangedTiming(e.kind,survivorMode);
 if(e.rangedFireAt!==undefined&&e.rangedTarget&&clock<e.rangedFireAt){
  const action=['spider','evilSnake','moonSpider','oneEyeSpider'].includes(e.kind)?'喷毒':['zumaArcher','skeletonArcher'].includes(e.kind)?'齐射':e.kind==='flameWoma'?'喷火':'攻击';
  return {text:`! ${action}蓄力`,progress:Math.max(0,Math.min(1,1-(e.rangedFireAt-clock)/timing.windup)),state:'windup'};
 }
 if(e.kind==='evilSnake'&&(e.staggerUntil??0)>clock){
  return {text:'反击时机',progress:Math.max(0,Math.min(1,(e.staggerUntil!-clock)/timing.recovery)),state:'recovery'};
 }
 return null;
}
