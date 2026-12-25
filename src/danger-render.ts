import type Phaser from 'phaser';
import type {DangerZone} from './encounters';
import type {Enemy} from './game';
import {rangedTiming} from './ranged-timing';

// Terrain is -100, actor shadows are -40. Never draw ground marks in the HUD.
export const DANGER_DEPTH=-50;
export const ENEMY_MAGIC=['firewall','poison','explosion','cleave','firesword','hellfire','talismanHit'];
const polar=(p:{x:number;y:number},angle:number,r:number)=>({x:p.x+Math.cos(angle)*r,y:p.y+Math.sin(angle)*r});
type Graphic=Phaser.GameObjects.Graphics;
type Point={x:number;y:number};
function edge(g:Graphic,points:Point[],closed=false,color=0xffb266){
 g.lineStyle(4,0x300d06,.85).strokePoints(points,closed);
 g.lineStyle(2,color,.96).strokePoints(points,closed);
}

/** World-space range is stationary. Embers move, the safe side of the boundary never does. */
export function drawDanger(g:Graphic,z:DangerZone,impact=0,reduceFlash=false,survivor=false){
 const p=Math.max(0,Math.min(1,z.progress));
 const opacity=impact?impact*(reduceFlash?.08:.18):survivor?(reduceFlash?.12:.10+p*.12):.23+p*.13;
 const venom=z.shape==='lane'&&z.venom;
 const gold=venom?0xb5ee70:0xffab53;
 g.fillStyle(venom?0x55771a:0xd63515,opacity);
 if(z.shape==='sector'){
  const arc=(r:number)=>Array.from({length:21},(_,i)=>polar(z,z.angle+z.halfAngle*(i/10-1),r));
  const fan=[{x:z.x,y:z.y},...arc(z.radius)];
  g.fillPoints(fan,true);
  if(!impact){
   edge(g,fan,true);
   g.lineStyle(3,0xffde8c,.9).strokePoints(arc(z.radius*(.28+.7*p)),false);
  }
  return;
 }
 if(z.shape==='circle'){
  if(!survivor){g.fillCircle(z.x,z.y,z.radius);return;}
  // Broken stone teeth at the outer edge, with the brightest tips facing the impact.
  const count=16;
  for(let i=0;i<count;i++){
   const a=i*Math.PI*2/count;
   const left=polar(z,a-.173,z.radius),right=polar(z,a+.173,z.radius);
   const tip=polar(z,a,z.radius-(i%2?8:15));
   g.fillPoints([left,tip,right],true);
   if(!impact)edge(g,[left,polar(z,a,z.radius),right],false,i/count<p?0xffe196:0xc96232);
  }
  if(!impact){
   const r=z.radius*(.21+.67*p);
   for(let i=0;i<4;i++){
    const a=i*Math.PI/2;
    edge(g,[polar(z,a-.13,r-8),polar(z,a,r),polar(z,a+.13,r-8)]);
   }
  }
  return;
 }
 const dx=z.toX-z.x,dy=z.toY-z.y,len=Math.max(1,Math.hypot(dx,dy));
 const nx=-dy/len*z.width/2,ny=dx/len*z.width/2;
 const lane=[{x:z.x+nx,y:z.y+ny},{x:z.toX+nx,y:z.toY+ny},{x:z.toX-nx,y:z.toY-ny},{x:z.x-nx,y:z.y-ny}];
 if(z.charge){
  const angle=Math.atan2(dy,dx);
  const cap=(point:Point,a:number)=>Array.from({length:13},(_,i)=>polar(point,a+Math.PI*(i/12-.5),z.width/2));
  lane.splice(0,4,...cap(z,angle+Math.PI),...cap({x:z.toX,y:z.toY},angle));
 }
 g.fillPoints(lane,true);
 if(!survivor||impact)return;
 edge(g,lane,true,gold);
 if(len<24)return;
 if(z.rift){
  // Twin fronts close in from the edges. Their meeting marks impact time.
  for(const side of [-1,1]){
   const x=nx*side*(1-p),y=ny*side*(1-p);
   g.lineStyle(2,0xffdc88,.86).lineBetween(z.x+x,z.y+y,z.toX+x,z.toY+y);
  }
  return;
 }
 const tip={x:z.x+dx*p,y:z.y+dy*p};
 const tail={x:tip.x-dx/len*16,y:tip.y-dy/len*16};
 edge(g,[{x:tail.x+nx*.55,y:tail.y+ny*.55},tip,{x:tail.x-nx*.55,y:tail.y-ny*.55}],false,0xffebaf);
}

type MagicFrame={name:string;x:number;y:number;depth:number;time:number;scale:number;alpha:number};
/** Cosmetic only. Never spawn a gameplay firewall or a second damaging projectile. */
export function enemyMagic(e:Enemy,zone:DangerZone|undefined,t:number,reduced:boolean){
 const frames:MagicFrame[]=[];
 const add=(name:string,point:Point,scale:number,alpha:number,delay=0,depth=DANGER_DEPTH+1)=>{
  frames.push({name,x:point.x,y:point.y,scale,alpha:alpha*(reduced?.57:1),time:t+delay,depth});
 };
 if(e.rangedFireAt!==undefined&&e.rangedTarget){
  const venom=['spider','evilSnake','moonSpider','oneEyeSpider'].includes(e.kind);
  const p=Math.max(0,1-(e.rangedFireAt-t)/rangedTiming(e.kind,true).windup);
  const angle=Math.atan2(e.rangedTarget.y-e.y,e.rangedTarget.x-e.x);
  const point=polar(e,angle,18+8*p);
  add(venom?'poison':e.kind.includes('Archer')?'talismanHit':'firewall',
   {x:point.x,y:point.y-(venom?0:16)},.42+.39*p,.92,0,e.y+.2);
 }else if(zone){
  const p=zone.progress;
  if(zone.shape==='circle'){
   for(let i=0;i<8;i++)add('firewall',polar(zone,Math.PI*i/4,zone.radius-9),.28+.27*p,.88,i*.13);
   add('firewall',zone,.35+p*.55,.92);
  }else if(zone.shape==='sector'){
   for(const side of [-1,0,1])add('firewall',polar(zone,zone.angle+side*zone.halfAngle*.8,zone.radius*(.3+.63*p)),.27+.19*p,.9,side*.1+.1);
  }else if(zone.rift){
   const dx=zone.toX-zone.x,dy=zone.toY-zone.y;
   const count=Math.max(1,Math.ceil(Math.hypot(dx,dy)/76));
   for(let i=0;i<count;i++){
    const f=(i+.5)/count;
    add('firewall',{x:zone.x+dx*f,y:zone.y+dy*f},.32+.28*p,.82,i*.11);
   }
  }else{
   const angle=Math.atan2(zone.toY-zone.y,zone.toX-zone.x);
   const at={x:zone.x+(zone.toX-zone.x)*p,y:zone.y+(zone.toY-zone.y)*p};
   for(const side of [-1,1])add(zone.venom?'poison':'firewall',polar(at,angle+side*Math.PI/2,zone.width*.34),zone.venom?.65:.48,.94,side*.12+.12);
   add(zone.venom?'poison':'firewall',zone,.7,.95);
  }
 }else if(e.chargeTarget&&t<(e.chargeUntil??0)){
  const angle=Math.atan2(e.y-e.chargeTarget.y,e.x-e.chargeTarget.x);
  for(let i=0;i<3;i++)add('firewall',polar(e,angle,i*17),.65-i*.13,.93-i*.18,i*.12);
 }
 return frames;
}
