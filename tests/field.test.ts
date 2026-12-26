import {it,expect} from 'vitest';
import {Game} from '../src/game';
import {FIELD_ROSTER,MAPS,NATIVE_ELITES} from '../src/content';
import {CHAPTER_CHALLENGES} from '../src/chapter-challenge';
import {signature} from '../src/signatures';
import {enemyDangerZones} from '../src/encounters';
import {inRift,updateRift} from '../src/rift';
import {addFieldAssets} from '../src/field-assets';
import {effectSprites} from '../src/effect-visual';

it('gives each regular, bounty and chapter elite or boss a readable unique attack',()=>{
 const kinds=new Set([...Object.values(MAPS).map(m=>m.boss),...NATIVE_ELITES,...Object.values(CHAPTER_CHALLENGES).map(m=>m.kind)]);
 expect(new Set([...kinds].map(id=>signature(id).name)).size).toBe(kinds.size);
 for(const id of kinds){
  const g=new Game();g.survivorMode=true;g.start('normal',176);
  const e=g.spawnEnemy(id);
  Object.assign(e,{elite:true,dormant:false,awakenAt:0,riftReadyAt:0,x:g.player.x-160,y:g.player.y});
  expect(updateRift(g,e),id).toBe(true);
  const r=e.rift!;
  expect(inRift(g,r,g.player),id).toBe(true);
  expect(enemyDangerZones(e,0,true)).toHaveLength(r.lanes.length+(r.blasts?.length??0));
  const restored=new Game();
  expect(restored.resumeSurvival(g.snapshotSurvival()),id).toBe(true);
  expect(restored.enemies[0].rift).toEqual(r);
 }
});
it('keeps all 8 directions and a continuous animation sequence per field monster',()=>{
 const assets=addFieldAssets({pages:[],frames:{},animations:{},rightsStatus:'local'});
 for(const id of new Set(Object.values(FIELD_ROSTER).flat())){
  for(const action of ['idle','walk','attack','hurt','death'])for(let dir=0;dir<8;dir++){
   const clip=assets.animations[[id,action,dir].join('/')];
   expect(clip.length).toBeGreaterThan(0);
   for(const frame of clip)expect(assets.frames[frame].texture).toBe('field-'+id);
  }
 }
});
it('calibrates original beam directions and fits all eight nova frames before expiry',()=>{
 const g=new Game();
 for(const dir of [0,1,2,3,4,5,6,7]){
  const f=g.effect('beam',0,0,340,.55,dir);
  const [sprite]=effectSprites(f,true);
  expect(sprite.scale!*[300,512,435,512,300,512,435,512][dir]).toBeCloseTo(340);
  expect(sprite.frameRate!*f.total).toBeCloseTo(6);
 }
 const f=g.effect('nova',0,0,140,.64);f.life=.001;
 const [last]=effectSprites(f,true);expect(Math.floor(last.time*last.frameRate!)).toBe(7);
});
