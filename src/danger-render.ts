import type Phaser from 'phaser';
import type {DangerZone} from './encounters';

/** The damage boundary stays fixed. Only the winding clock and charge arrow move. */
export function drawDanger(g:Phaser.GameObjects.Graphics,z:DangerZone,impact=0,reduceFlash=false,survivor=false){
 const progress=Math.max(0,Math.min(1,z.progress));
 const opacity=impact?impact*(reduceFlash?.1:.24):survivor?(reduceFlash?.16:.15+progress*.12):.23+progress*.13;
 g.fillStyle(impact?0xff623b:0xdb282b,opacity);
 if(z.shape==='circle'){
  g.fillCircle(z.x,z.y,z.radius);
  if(!survivor||impact)return;
  g.lineStyle(4,0x360d08,.9).strokeCircle(z.x,z.y,z.radius);
  g.lineStyle(2,0xff9370,1).strokeCircle(z.x,z.y,z.radius);
  if(progress>0){
   g.lineStyle(3,0xffedac,1).beginPath()
    .arc(z.x,z.y,z.radius-5,-Math.PI/2,Math.PI*(progress*2-.5),false).strokePath();
  }
 }else{
  const dx=z.toX-z.x,dy=z.toY-z.y,len=Math.max(1,Math.hypot(dx,dy));
  const nx=-dy/len*z.width/2,ny=dx/len*z.width/2;
  const lane=[{x:z.x+nx,y:z.y+ny},{x:z.toX+nx,y:z.toY+ny},{x:z.toX-nx,y:z.toY-ny},{x:z.x-nx,y:z.y-ny}];
  g.fillPoints(lane,true);
  if(!survivor||impact)return;
  g.lineStyle(4,0x360d08,.9).strokePoints(lane,true);
  g.lineStyle(2,0xff9370,1).strokePoints(lane,true);
  if(len<24)return;
  const x=z.x+dx*progress,y=z.y+dy*progress;
  const tip={x:x+dx/len*10*(1-progress),y:y+dy/len*10*(1-progress)};
  const tail={x:x-dx/len*10*progress,y:y-dy/len*10*progress};
  const arrow=[{x:tail.x+nx*.44,y:tail.y+ny*.44},tip,{x:tail.x-nx*.44,y:tail.y-ny*.44}];
  g.lineStyle(5,0x360d08,.9).strokePoints(arrow,false);
  g.lineStyle(3,0xffedac,1).strokePoints(arrow,false);
 }
}
