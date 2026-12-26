// Use only the owner's local Woool survivor project. Preserve trimmed frame origins
// and both source pages of the five-direction sword animation.
import {readFileSync,writeFileSync,mkdirSync,copyFileSync} from 'node:fs';
import sharp from 'sharp';
const source='../woool-survivor-game/public/assets/woool',out='public/assets/field';
mkdirSync(out+'/icons',{recursive:true});
copyFileSync(source+'/items/2030410.png',out+'/icons/swift.png');
const pages=[];
const clips={
 dragon:{casting:'dragonCast'},meteor:{casting:'meteorCast',track:'meteorDrop'},
 iron:{casting:'ironCast'},roar:{casting:'roarCast',track:'roarWave'}
};
for(const [number,id] of [[2010,'dragon'],[1102,'thunder'],[3008,'curse'],[2003,'storm'],[2202,'meteor'],[2009,'wind'],[1004,'moon'],[1010,'rush'],[1008,'iron'],[3012,'legion'],[3303,'roar']]){
 if(id!=='storm')copyFileSync(source+'/skills/'+number+'.png',out+'/icons/'+id+'.png');
 for(let page=0;page<=(id==='thunder'?1:0);page++){
  const base=source+'/skills_fx/s_'+number+'@'+page,key='woool-'+id+'-'+page;
  const atlas=JSON.parse(readFileSync(base+'.json','utf8'));
  const frames={},anchors={};
  for(const [path,info] of Object.entries(atlas.frames)){
   const [,motion,file]=path.split('/');
   if(info.rotated)throw Error(path);
   const directional=['thunder','moon','rush'].includes(id);
   const clip=directional?id+'/'+file[0]:(clips[id]?.[motion]??id);
   const index=Number(file.slice(directional?1:0,-4));
   const name=clip+'/'+index;
   if(frames[name])throw Error("Duplicate frame "+name);
   const {sourceSize:s,spriteSourceSize:r,frame:f}=info;
   anchors[name]=[f.w,f.h,s.w/2-r.x,s.h/2-r.y];
   frames[name]={frame:f,trimmed:false,rotated:false,sourceSize:{w:f.w,h:f.h},spriteSourceSize:{x:0,y:0,w:f.w,h:f.h}};
  }
  const {size,width,height}=await sharp(base+'.png').webp({lossless:true}).toFile(out+'/'+key+'.webp');
  writeFileSync(out+'/'+key+'.json',JSON.stringify({frames}));
  pages.push({key,width,height,bytes:size,frames:anchors});
  console.log(key,Object.keys(frames).length,size);
 }
}
writeFileSync('src/woool-atlas.json',JSON.stringify(pages));
