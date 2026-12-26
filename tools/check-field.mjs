import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
const json=path=>JSON.parse(readFileSync(path,'utf8'));
const root='public/assets/field';
const field=json('src/field-atlas.json'),woool=json('src/woool-atlas.json');
let count=0;
for(const [id,{width,height,bytes,frames}] of [...Object.entries(field),...woool.map(page=>[page.key,page])]){
 const image=root+'/'+id+'.webp';
 assert.equal(statSync(image).size,bytes,image);
 const table=json(root+'/'+id+'.json').frames;
 assert.equal(Object.keys(table).length,Object.keys(frames).length,id);
 for(const [name,[w,h]] of Object.entries(frames)){
  const key=field[id]?id+'/'+name:name,rect=table[key].frame;
  assert.equal(rect.w,w,key);assert.equal(rect.h,h,key);
  assert(rect.x>=0&&rect.x+w<=width&&rect.y>=0&&rect.y+h<=height,key);
  count++;
 }
}
const icons=['flame','edge','haste','spirit','area','gold','dragon','curse','thunder','swift','life','meteor','wind','moon','rush','iron','legion','roar'];
for(const icon of icons){
 const header=readFileSync(root+'/icons/'+icon+'.png').subarray(1,4);
 assert.equal(header.toString(),'PNG',icon);
}
console.log('Supplementary atlas check passed:',count,'frames,',icons.length,'icons');
