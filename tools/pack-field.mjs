// Repack the owner's local Mir atlases, without changing any source pixels.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {PNG} from 'pngjs';
import sharp from 'sharp';
const dest='public/assets/field';
mkdirSync(dest+'/icons',{recursive:true});
const read=file=>JSON.parse(readFileSync(file,'utf8'));
function atlas(dir){
 const {frames,animations,pages}=read(dir+'/manifest.json');
 let current, sheet, index;
 function copy(name,target,x,y){
  const key=frames[name].texture;
  if(current!==key){
   const page=pages.find(p=>p.key===key);
   sheet=PNG.sync.read(readFileSync(dir+'/'+page.image));
   index=read(dir+'/'+page.data).frames;
   current=key;
  }
  const info=index[name];
  if(info.trimmed||info.rotated)throw Error(name);
  const r=info.frame;
  PNG.bitblt(sheet,target,r.x,r.y,r.w,r.h,x,y);
 }
 return {frames,animations,copy};
}
const local=atlas('public/assets/mir');
for(const [id,key] of Object.entries({flame:'蛇眼戒指',edge:'六角戒指',spirit:'白金项链',haste:'金项链',area:'放大镜',life:'铁手镯',gold:'金币（超）'})){
 const name=(id==='gold'?'item/':'package/')+key;
 const icon=new PNG(local.frames[name]);
 local.copy(name,icon,0,0);
 writeFileSync(dest+'/icons/'+id+'.png',PNG.sync.write(icon));
}
const source=atlas('../mafa-survivor-game/public/assets/mir');
const roster={};
for(const id of ['moth','black_maggot','boss_kong','boss_blood','boss_ox']){
 const rects={},meta={};
 let x=1,y=1,h=0;
 const width=1536;
 for(const [key,f] of Object.entries(source.frames).filter(([k])=>k.startsWith(id+'/')).sort((a,b)=>b[1].height-a[1].height)){
  const {width:w,height,originX,originY}=f;
  if(x+w>=width){x=1;y+=h+2;h=0;}
  rects[key]={frame:{x,y,w,h:height},rotated:false,trimmed:false,sourceSize:{w,h:height},spriteSourceSize:{x:0,y:0,w,h:height}};
  meta[key.slice(id.length+1)]=[w,height,originX,originY];
  x+=w+2;h=Math.max(h,height);
 }
 const height=y+h+1;
 if(!h||height>4096)throw Error(id+height);
 const page=new PNG({width,height});
 for(const [key,{frame}] of Object.entries(rects))source.copy(key,page,frame.x,frame.y);
 const {size}=await sharp(page.data,{raw:{width,height,channels:4}}).webp({lossless:true}).toFile(dest+'/'+id+'.webp');
 writeFileSync(dest+'/'+id+'.json',JSON.stringify({frames:rects}));
 roster[id]={width,height,bytes:size,frames:meta};
 console.log(id,width,height,size);
}
writeFileSync('src/field-atlas.json',JSON.stringify(roster));
