import woool from './woool-atlas.json';
import roster from './field-atlas.json';
import type {Manifest} from './renderer';

// Same anchor convention as the owner's Mir atlas. Rebuild ordered clips
// independently of the packing order (shelves are sorted by frame height).
export function addFieldAssets(manifest:Manifest) {
 for(const [id,page] of Object.entries(roster)){
  const texture='field-'+id;
  manifest.pages.push({key:texture,image:'../field/'+id+'.webp',data:'../field/'+id+'.json',
   width:page.width,height:page.height,lazy:true,bytes:page.bytes});
  for(const [suffix,[width,height,originX,originY]] of Object.entries(page.frames)){
   const name=id+'/'+suffix;
   manifest.frames[name]={texture,width,height,originX,originY,dx:24-originX,dy:16-originY};
   const end=name.lastIndexOf('/');
   (manifest.animations[name.slice(0,end)]??=[])[Number(name.slice(end+1))]=name;
  }
 }
 for(const {key,width,height,bytes,frames} of woool){
  manifest.pages.push({key,width,height,bytes,lazy:true,image:'../field/'+key+'.webp',data:'../field/'+key+'.json'});
  for(const [name,[w,h,originX,originY]] of Object.entries(frames)){
   manifest.frames[name]={texture:key,width:w,height:h,originX,originY,dx:24-originX,dy:16-originY};
   const end=name.lastIndexOf('/');
   const clip=manifest.animations[name.slice(0,end)]??=[];
   clip[Number(name.slice(end+1))]=name;
  }
 }
 return manifest;
}
