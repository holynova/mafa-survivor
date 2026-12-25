const fs=require('fs'),{execFileSync}=require('child_process');
const base='public/assets/mir/',out='src/assets/bronze/';
const {frames,pages,animations}=JSON.parse(fs.readFileSync(base+'runtime.json'));
const order=require('./equipment-appearance.json').weaponOrder;
const poses={};
const atlases={};
function crop(name,ref){
 const f=frames[ref],pg=pages.find(p=>p.key===f.texture);
 atlases[pg.data]??=JSON.parse(fs.readFileSync(base+pg.data));
 const {x,y,w,h}=atlases[pg.data].frames[ref].frame;
 execFileSync('cwebp',['-quiet','-lossless','-crop',x-x%2,y-y%2,w+x%2,h+y%2,base+pg.image,'-o',out+name+'.webp'].map(String));
 return {name,x:-f.originX-x%2,y:-f.originY-y%2};
}
for(const [role,armor,weapon,dir] of [['warrior',6,14,4],['wizard',7,16,3],['taoist',8,19,5]]){
 poses[role]=animations['dress-'+armor+'/idle/'+dir].map((body,i)=>{
 const weaponFrame=animations['weapon-'+weapon+'/idle/'+dir][i];
 const pair=[crop(role+'-body-'+i,body),crop(role+'-arm-'+i,weaponFrame)];
 return order[dir*10+i]?pair.reverse():pair;
 });
}
fs.writeFileSync('src/hero-poses.json',JSON.stringify(poses,null,2)+'\n');
