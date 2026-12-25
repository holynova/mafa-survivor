import {isBossKind} from './content';
import type {Enemy,Game} from './game';
import type {Point} from './world';

export const SHOCK_HALF_WIDTH=38;
export const CHARGE_RADIUS=32;
// Timed survivor elites carry the rift cooldown. Summoned adds and old
// encounters without it keep their original attack geometry.
export const empoweredElite=(e:Enemy)=>e.elite&&e.riftReadyAt!==undefined&&!isBossKind(e.kind);
export const chargeRadius=(e:Enemy)=>empoweredElite(e)?48:CHARGE_RADIUS;
export const chargeRange=(e:Enemy)=>empoweredElite(e)?390:e.kind==='skeletonWarrior'?180:300;
export const JUMP_RADIUS=110;
export const chargeDuration=(kind:string)=>kind==='skeletonWarrior'?.6:.9;
export const chargeWindup=(kind:string)=>kind==='skeletonWarrior'?.5:.7;
const cleave={radius:64,halfAngle:Math.PI/3,windup:.55,engage:46};
const smash={radius:96,halfAngle:Math.PI*5/12,windup:.72,engage:72};
export const meleeProfile=(kind:string)=>isBossKind(kind)?smash:cleave;

const wideCleave={radius:100,halfAngle:Math.PI*4/9,windup:.68,engage:76};
export const attackProfile=(e:Enemy)=>empoweredElite(e)?wideCleave:meleeProfile(e.kind);

export function inMeleeArc(e:Enemy,point:Point){
 const dx=point.x-e.x,dy=point.y-e.y,d=Math.hypot(dx,dy);
 const {radius,halfAngle}=attackProfile(e);
 return e.meleeAim!==undefined && d<radius &&
   dx*Math.cos(e.meleeAim)+dy*Math.sin(e.meleeAim)>=d*Math.cos(halfAngle);
}

/** Lock the exact endpoint once. A charge needs room for the actor, a spell only needs sight. */
export function lockEndpoint(g:Game,e:Point,target:Point,range:number,charge=false){
 const dx=target.x-e.x,dy=target.y-e.y,d=Math.hypot(dx,dy);
 const distance=d===0?0:charge?Math.min(d,range):range;
 const at=(r:number)=>({x:e.x+dx/(d||1)*r,y:e.y+dy/(d||1)*r});
 if(!g.survivorMode)return charge?{x:target.x,y:target.y}:at(distance);
 let end=at(0);
 for(let i=1;i<=Math.ceil(distance/8);i++){
  const p=at(Math.min(distance,i*8));
  if(!g.attackLineClear(e,p)||charge&&(!g.canStand(p.x,p.y)||g.obstacles.some(o=>Math.hypot(p.x-o.x,p.y-o.y)<=o.r+12)))break;
  end=p;
 }
 return end;
}
