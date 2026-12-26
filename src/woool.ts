import {isBossKind} from './content';
import type {Game,Enemy} from './game';
import type {SkillId} from './spells';

export const wooolSkills:Partial<Record<SkillId,string>>={beam:'dragon',thrust:'thunder',skeleton:'curse'};
export const wooolEffects=['dragon','dragonCast','thunder','curse'] as const;

const range=(a:Enemy,b:Enemy)=>Math.hypot(a.x-b.x,a.y-b.y);
const priority=(e:Enemy)=>isBossKind(e.kind)?2:e.elite?1:0;

// A single proc per cast or pack. Evolution damage is tagged separately
// so it can neither recurse nor inherit on-hit weapon healing.
export function castWoool(g:Game,id:'beam'|'thrust'|'skeleton',impact:Enemy,damage:number){
 const max=g.skills.some(s=>s.id===id&&s.rank===8);
 const nearby=(from:Enemy,radius:number)=>g.enemies.filter(t=>t.hp>0&&range(from,t)<=radius&&g.attackLineClear(from,t))
   .sort((a,b)=>range(from,a)-range(from,b)||a.id-b.id);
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
