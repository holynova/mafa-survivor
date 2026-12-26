import type {Enemy,Fx} from "./game";
export type EffectSprite = {animation:string;x:number;y:number;time:number;depth:number;frameRate?:number;scale?:number;rotation?:number;flipX?:boolean};
export function effectSprites(f:Fx,classic=false,storm=false):EffectSprite[]{
 const age=f.total-f.life;
 const progress=age/f.total;
 const sprite=(frames:number,scale:number,dy:number,dx=0):EffectSprite[]=>[
  {animation:f.kind,x:f.x+dx,y:f.y+dy,time:age,depth:f.y+12,scale,frameRate:frames/f.total}
 ];
 switch(f.kind){
  case 'meteorCast':return sprite(10,.74,-25);
  case 'meteorDrop':return sprite(4,.75,-185*(1-progress)-10,95*(1-progress));
  case 'meteor':return sprite(21,f.radius/111,-8);
  case 'wind':return sprite(10,.84,-18);
  case 'ironCast':return sprite(6,.78,-20);
  case 'iron':return sprite(f.total*14,.72,-39);
  case 'legion':return sprite(13,.50,-16);
  case 'roarCast':return sprite(17,Math.min(1.5,f.radius/138),-20);
  case 'roar':return sprite(6,.5,-18);
  case 'roarWave':return sprite(7,.58,-18);
  case 'moon':case 'rush':{
   const dir=f.dir??4,moon=f.kind==='moon';
   return [{animation:f.kind+'/'+(dir>4?8-dir:dir),flipX:dir>4,x:f.x,y:f.y-9,time:age,
    depth:f.y+24,frameRate:(moon?6:5)/f.total,scale:f.radius/(moon?151:122)}];
  }
 }
 if(f.kind==='dragon'||f.kind==='dragonCast'||f.kind==='curse'){
  const [frames,scale,dy]=f.kind==='dragon'?[14,.58,4]:f.kind==='dragonCast'?[7,.7,-12]:[9,.62,-8];
  return [{animation:f.kind,x:f.x,y:f.y+dy,time:age,depth:f.y+24,frameRate:frames/f.total,scale}];
 }
 if(f.kind==='thunder'){
  const dir=f.dir??4;
  return [{animation:'thunder/'+(dir>4?8-dir:dir),flipX:dir>4,x:f.x,y:f.y-4,time:age,depth:f.y+24,frameRate:12/f.total,scale:f.radius/245}];
 }
 if(storm&&f.kind==='nova'&&!f.ground){
  return [{animation:'storm',x:f.x,y:f.y-5,time:age,depth:f.y+.2,frameRate:14/f.total,scale:f.radius/143}];
 }
 if(f.kind==="hellfire") {
  const angle=f.aimAngle??((f.dir??4)-2)*Math.PI/4,age=f.total-f.life;
  // Fixed ground-fire patches retain their original pixels; the cast direction
  // determines their world placement, rather than rotating the source texture.
  const spread=Math.max(0,((f.width??52)-52)/2),rows=spread>0 ? [-spread,0,spread] : [0];
  return rows.flatMap(offset=>Array.from({length:Math.max(1,Math.ceil(f.radius/48))},(_,index)=>{
   const distance=Math.min(f.radius,32+index*48),x=f.x+Math.cos(angle)*distance-Math.sin(angle)*offset,y=f.y+Math.sin(angle)*distance+Math.cos(angle)*offset;
   return {animation:"hellfire",x,y,time:age,depth:y+.2,frameRate:30};
  }));
 }
 if(f.kind==="beastflame") {
  const offset=Math.PI/5*((f.spread??1)-1),angle=((f.dir??4)-2)*Math.PI/4;
  return (offset>0 ? [-offset,0,offset] : [0]).map(rotation=>({animation:`beastflame/${f.dir??4}`,x:f.x,y:f.y,time:f.total-f.life,depth:Math.max(2100,f.y+300),scale:f.radius/140,rotation:rotation+(f.aimAngle??angle)-angle}));
 }
 if(f.kind==='nova'){
  return [{animation:'nova',x:f.x,y:f.y,time:f.total-f.life,depth:f.y-.5,
    frameRate:8/f.total,scale:f.radius/140}];
 }
 if(classic&&f.kind==='beam'){
  const dir=f.dir??4,native=(dir-2)*Math.PI/4;
  const rotation=(f.aimAngle??native)-native;
  // The eight original sprites are foreshortened. Keep the launch point
  // at the caster's hands when rotating, independent of the reach multiplier.
  const scale=f.radius/[300,512,435,512,300,512,435,512][dir];
  return [{animation:'beam/'+dir,x:f.x-32*scale*Math.sin(rotation),
   y:f.y+32*(scale*Math.cos(rotation)-1),time:f.total-f.life,depth:f.y+.25,
   scale,frameRate:6/f.total,rotation}];
 }
 if(f.kind==="beam") {
  const angle=f.aimAngle??((f.dir??4)-2)*Math.PI/4,spread=Math.max(0,((f.width??36)-36)/2);
  return (spread>0 ? [-spread,0,spread] : [0]).map(offset=>({animation:`beam/${f.dir??4}`,x:f.x-Math.sin(angle)*offset,y:f.y+Math.cos(angle)*offset,time:f.total-f.life,depth:Math.max(2100,f.y+300),scale:f.radius/520,rotation:angle-((f.dir??4)-2)*Math.PI/4}));
 }
 if(f.kind==="thrust") {
  const angle=((f.dir??4)-2)*Math.PI/4;
  return [{animation:`thrust/${f.dir??4}`,x:f.x,y:f.y,time:f.total-f.life,depth:Math.max(2100,f.y+300),frameRate:6/f.total,rotation:(f.aimAngle??angle)-angle}];
 }
 if(f.aimAngle!==undefined&&['womaShock','cleave','firesword'].includes(f.kind)){
  const angle=((f.dir??4)-2)*Math.PI/4;
  return [{animation:f.kind+'/'+(f.dir??4),x:f.x,y:f.y,time:f.total-f.life,depth:f.y+.2,
    frameRate:f.kind==='womaShock'?10:6/f.total,rotation:f.aimAngle-angle,
    scale:f.radius/(f.kind==='womaShock'?440:f.kind==='cleave'?70:96)}];
 }
 if(["cleave","powerstrike","firesword"].includes(f.kind))return [{animation:`${f.kind}/${f.dir??4}`,x:f.x,y:f.y,time:f.total-f.life,depth:Math.max(2100,f.y+300),frameRate:6/f.total,scale:f.kind==="cleave"?Math.max(1,f.radius/70):1}];
 const directional=["beam","powerstrike","thrust","cleave","firesword","womaShock","beastflame","overlordBlade"];
 return [{animation:directional.includes(f.kind)?`${f.kind}/${f.dir??4}`:f.kind,x:f.x,y:f.y,time:f.total-f.life,depth:Math.max(2100,f.y+300),frameRate:["heal","groupHeal","invisible","groupInvisible","ghost","armor","poison","skeleton"].includes(f.kind)?10/f.total:undefined}];
}
export function poisonTint(enemy:Pick<Enemy,"redPoison"|"greenPoison"> & {hp?:number},clock:number):number|undefined{
 if(enemy.hp!==undefined && enemy.hp<=0)return undefined;
 if((enemy.redPoison?.until??0)>clock)return 0xff7070;
 if((enemy.greenPoison?.until??0)>clock)return 0x66c5d8;
 return undefined;
}
