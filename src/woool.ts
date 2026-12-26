import {isBossKind} from './content';
import type {Game,Enemy} from './game';
import type {SkillId} from './spells';

export const wooolSkills:Partial<Record<SkillId,string>>={beam:'dragon',thrust:'thunder',skeleton:'curse',explosion:'meteor',shield:'wind',dash:'rush',swordsmanship:'iron',trap:'roar'};
export const wooolEffects=['dragon','dragonCast','thunder','curse','meteor','meteorDrop','meteorCast','wind','moon','rush','iron','ironCast','legion','roar','roarCast','roarWave'] as const;

type Position={x:number;y:number};
const rangeAt=(a:Position,b:Position)=>Math.hypot(a.x-b.x,a.y-b.y);
const priority=(e:Enemy)=>isBossKind(e.kind)?2:e.elite?1:0;

// A single proc per cast or pack. Evolution damage is tagged separately
// so it can neither recurse nor inherit on-hit weapon healing.
export function castWoool(g:Game,id:'beam'|'thrust'|'skeleton',impact:Enemy,damage:number){
 const max=g.skills.some(s=>s.id===id&&s.rank===8);
 const nearby=(from:Enemy,radius:number)=>g.enemies.filter(t=>t.hp>0&&rangeAt(from,t)<=radius&&g.attackLineClear(from,t))
   .sort((a,b)=>rangeAt(from,a)-rangeAt(from,b)||a.id-b.id);
 const source='evolution:'+id;
 if(id==='beam'){
  // The beam can kill its first target. Start the chain at the impact point,
  // then walk to the closest unvisited living enemy at each hop.
  let from=impact;
  const struck=new Set<number>();
  g.effect('dragonCast',g.player.x,g.player.y,0,7/15);
  for(let i=0;i<(max?4:3);i++){
   const next:Enemy|undefined=nearby(from,180).find(t=>!struck.has(t.id));
   if(!next)break;
   struck.add(next.id);
   g.effect('dragon',next.x,next.y,0,14/16).alpha=i===0?.94:.69;
   g.hit(next,damage*1.25*Math.pow(.8,i),source,'magic');
   from=next;
  }
 }else if(id==='thrust'){
  const radius=max?152:128,dir=g.direction(impact.x-g.player.x,impact.y-g.player.y);
  g.effect('thunder',impact.x,impact.y,radius,12/16,dir);
  for(const t of nearby(impact,radius).slice(0,10))g.hit(t,damage*.95,source,'physical');
 }else{
  const targets=nearby(impact,200).sort((a,b)=>priority(b)-priority(a));
  for(const t of targets.slice(0,max?3:2)){
   g.effect('curse',t.x,t.y,0,9/15);
   g.hit(t,damage*1.6,source,'magic','summon');
  }
 }
}

export const empowered=(g:Game,id:SkillId)=>g.survivorMode&&g.survival.evolved.includes(id);
export const legion=(g:Game)=>g.survival.branches.skeleton==='alt'&&empowered(g,'skeleton');
const maxed=(g:Game,id:SkillId)=>g.skills.some(s=>s.id===id&&s.rank===8);
function victims(g:Game,point:Position,radius:number){
 return g.enemies.filter(t=>t.hp>0&&rangeAt(point,t)<=radius&&g.attackLineClear(point,t))
  .sort((a,b)=>rangeAt(point,a)-rangeAt(point,b)||a.id-b.id).slice(0,24);
}
function repel(g:Game,t:Enemy,distance:number){
 if(t.hp<=0||t.elite||isBossKind(t.kind))return;
 const d=rangeAt(g.player,t);
 g.pushEnemy(t,d?(t.x-g.player.x)/d:1,d?(t.y-g.player.y)/d:0,distance);
}

// Combat events, not renderer timers. Save the exact stage and due time across pauses.
export type Ember=Position&{at:number;radius:number;damage:number;stage:'drop'|'hit'|'burn'};
export function meteorRain(g:Game,center:Position,damage:number,radius:number){
 g.effect('meteorCast',g.player.x,g.player.y,0,.5).targetId=0;
 const anchors=victims(g,center,radius*1.3);
 const count=maxed(g,'explosion')?4:3;
 for(let i=0;i<count;i++){
  const {x,y}=i===0?center:(anchors[Math.floor(i*anchors.length/count)]??center);
  g.survival.meteors.push({x,y,radius:Math.min(165,radius*.85),damage:damage*.68,at:g.clock+i*.24,stage:'drop'});
 }
}
export type DragonBolt={at:number;targetId:number;damage:number};
function strike(g:Game,e:Enemy,damage:number){
 g.effect('dragon',e.x,e.y,0,14/16);
 g.hit(e,damage,'evolution:lightning:alt','magic');
}
// Set the chain at cast time, then recheck targets on the combat clock. Pausing freezes all hops.
export function dragonLightning(g:Game,targets:Enemy[],damage:number,limit:number){
 const live=targets.filter(e=>e.hp>0&&g.attackLineClear(g.player,e));
 const first=live.sort((a,b)=>priority(b)-priority(a))[0];
 if(!first)return;
 const chain=[first];
 while(chain.length<limit){
  const from=chain.at(-1)!;
  const next=live.filter(e=>!chain.includes(e)&&rangeAt(from,e)<=210&&g.attackLineClear(from,e))
   .sort((a,b)=>rangeAt(from,a)-rangeAt(from,b)||a.id-b.id)[0];
  if(!next)break;
  chain.push(next);
 }
 g.effect('dragonCast',g.player.x,g.player.y,0,7/15);
 g.survival.bolts=chain.slice(1).map((e,i)=>({at:g.clock+.2*(i+1),targetId:e.id,damage:damage*2.25*Math.pow(.8,i+1)}));
 strike(g,first,damage*2.25);
}
export function tickWoool(g:Game){
 while(g.survival.bolts[0]?.at<=g.clock){
  const bolt=g.survival.bolts.shift()!;
  const e=g.enemies.find(t=>t.id===bolt.targetId&&t.hp>0);
  if(e&&g.attackLineClear(g.player,e))strike(g,e,bolt.damage);
 }
 const returning=g.survival.moonReturn;
 if(returning&&returning.at<=g.clock){
  g.survival.moonReturn=undefined;
  sweep(g,returning.damage,returning.dir,false);
 }
 if(!g.survival.meteors.length)return;
 g.survival.meteors=g.survival.meteors.filter(m=>{
  if(m.at>g.clock)return true;
  if(m.stage==='drop'){
   g.effect('meteorDrop',m.x,m.y,m.radius,.32);
   m.stage='hit';m.at+=.32;
  }else{
   const hit=m.stage==='hit';
   for(const e of victims(g,m,m.radius))g.hit(e,m.damage*(hit?1:.38),'evolution:explosion','magic');
   if(!hit)return false;
   g.effect('meteor',m.x,m.y,m.radius,1.05).alpha=.78;
   m.stage='burn';m.at+=.82;
  }
  return true;
 });
}
export function spinningSlash(g:Game,damage:number){
 const dir=g.player.dir;
 sweep(g,damage,dir,true);
 if(maxed(g,'cleave'))g.survival.moonReturn={at:g.clock+.28,damage:damage*.6,dir:(dir+2)%8};
}
function sweep(g:Game,damage:number,dir:number,push:boolean){
 const radius=maxed(g,'cleave')?155:135;
 for(const side of [dir,(dir+4)%8])g.effect('moon',g.player.x,g.player.y,radius,.41,side).targetId=0;
 for(const e of victims(g,g.player,radius)){
  g.hit(e,damage,'evolution:cleave:alt','physical');
  if(push)repel(g,e,22);
 }
}
export function rushLanding(g:Game,damage:number){
 const radius=maxed(g,'dash')?145:115;
 g.effect('rush',g.player.x,g.player.y,radius,.38,g.player.dir);
 for(const e of victims(g,g.player,radius))g.hit(e,damage,'evolution:dash','physical');
}
export function lionRoar(g:Game,damage:number,radius:number){
 const group=victims(g,g.player,radius);
 if(!group.length)return false;
 const {x,y}=g.player;
 g.effect('roarCast',x,y,radius,.68);
 for(const t of group){
  g.hit(t,damage,'evolution:trap','magic');
  if(t.hp<=0||t.elite||isBossKind(t.kind))continue;
  t.roarUntil=g.clock+(maxed(g,'trap')?1.8:1.4);
  t.windup=0;
  repel(g,t,84);
 }
 for(const t of group.slice(0,6))g.effect('roar',t.x,t.y,0,.42).alpha=.72;
 return true;
}
// Activate on impact, not on a free-running timer. Recoil can't trigger or refresh either defence.
export function defensiveReaction(g:Game,raw:number){
 const times=g.survival.evoReadyAt;
 if(empowered(g,'shield')&&g.player.shieldUntil>g.clock&&(times.shield??0)<=g.clock){
  times.shield=g.clock+(maxed(g,'shield')?1.5:2);
  g.effect('wind',g.player.x,g.player.y,140,.58).targetId=0;
  for(const e of victims(g,g.player,140)){
   g.hit(e,14+raw*.6,'evolution:shield','magic');
   repel(g,e,92);
  }
 }
 if(!empowered(g,'swordsmanship'))return 0;
 if(times.swordsmanship===undefined||g.clock>=times.swordsmanship+5){
  const duration=maxed(g,'swordsmanship')?4:3;
  times.swordsmanship=g.clock+duration;
  g.effect('ironCast',g.player.x,g.player.y,0,.35).targetId=0;
  g.effect('iron',g.player.x,g.player.y,0,duration).targetId=0;
 }
 if(g.clock>=times.swordsmanship)return 0;
 for(const e of victims(g,g.player,110))g.hit(e,16+raw*.9,'evolution:swordsmanship','physical');
 return .30;
}
