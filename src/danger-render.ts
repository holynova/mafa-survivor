import {signature} from './signatures';
import type Phaser from 'phaser';
import type {DangerZone} from './encounters';
import type {Enemy} from './game';
import {rangedTiming} from './ranged-timing';

// Terrain is -100, actor shadows are -40. Never draw ground marks in the HUD.
export const DANGER_DEPTH=-50;
export const ENEMY_MAGIC=['lightning','ice','nova','firewall','poison','explosion','cleave','firesword','hellfire','talismanHit'];
const polar=(p:{x:number;y:number},angle:number,r:number)=>({x:p.x+Math.cos(angle)*r,y:p.y+Math.sin(angle)*r});
type Graphic=Phaser.GameObjects.Graphics;
type Point={x:number;y:number};
// Only translucent ground color marks the hit area. The source magic frames
// and the enemy's cast bar provide timing without drawing a second boundary.
export function drawDanger(g:Graphic,z:DangerZone,impact=0,reduceFlash=false,survivor=false,color?:number){
 const p=Math.max(0,Math.min(1,z.progress));
 const opacity=impact?impact*(reduceFlash?.08:.18):survivor?(reduceFlash?.27:.23+p*.17):.23+p*.13;
 const venom=z.shape==='lane'&&z.venom;
 g.fillStyle(color??(venom?0x86b634:0xe64112),opacity);
 if(z.shape==='circle'){
  g.fillCircle(z.x,z.y,z.radius);
  return;
 }
 if(z.shape==='sector'){
  const arc=Array.from({length:25},(_,i)=>polar(z,z.angle+z.halfAngle*(i/12-1),z.radius));
  g.fillPoints([{x:z.x,y:z.y},...arc],true);
  return;
 }
 const dx=z.toX-z.x,dy=z.toY-z.y,len=Math.max(1,Math.hypot(dx,dy));
 const nx=-dy/len*z.width/2,ny=dx/len*z.width/2;
 if(z.charge){
  const angle=Math.atan2(dy,dx);
  const cap=(point:Point,a:number)=>Array.from({length:13},(_,i)=>polar(point,a+Math.PI*(i/12-.5),z.width/2));
  g.fillPoints([...cap(z,angle+Math.PI),...cap({x:z.toX,y:z.toY},angle)],true);
 }else{
  g.fillPoints([{x:z.x+nx,y:z.y+ny},{x:z.toX+nx,y:z.toY+ny},{x:z.toX-nx,y:z.toY-ny},{x:z.x-nx,y:z.y-ny}],true);
 }
}

/** Draw under actor shadows, so neither boots nor the weapon get painted over. */
export function drawHeroFooting(g:Graphic,hero:Point,danger:boolean){
 const color=danger?0xff4a15:0xffcf68;
 for(const size of [1,.78,.56,.34]){
  g.fillStyle(color,danger?.24:.14).fillEllipse(hero.x,hero.y+2,46*size,21*size);
 }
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
  if(zone.shape==='circle'&&zone.rift){
   const {magic}=signature(e.kind);
   add(magic==='lightning'?'nova':magic,zone,.44+.52*p,.84);
  }else if(zone.shape==='circle'){
   for(let i=0;i<8;i++)add('firewall',polar(zone,Math.PI*i/4,zone.radius-9),.28+.27*p,.88,i*.13);
   add('firewall',zone,.35+p*.55,.92);
  }else if(zone.shape==='sector'){
   for(const side of [-1,0,1])add('firewall',polar(zone,zone.angle+side*zone.halfAngle*.8,zone.radius*(.3+.63*p)),.27+.19*p,.9,side*.1+.1);
  }else if(zone.rift){
   const dx=zone.toX-zone.x,dy=zone.toY-zone.y;
   const count=Math.max(1,Math.ceil(Math.hypot(dx,dy)/76));
   for(let i=0;i<count;i++){
    const f=(i+.5)/count;
    const {magic}=signature(e.kind);
    add(magic==='hellfire'?'firewall':magic==='lightning'?'nova':magic,{x:zone.x+dx*f,y:zone.y+dy*f},.32+.28*p,.82,i*.11);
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
