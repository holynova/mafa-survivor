import type {Game,Upgrade} from './game';
import {getSkill} from './spells';
import {CHARMS} from './survivor';
import {allRoutes,availableRoutes,evolutionRank,routeByKey,routeFor,type Route} from './survivor-evolutions';

export const charmName=(key:string)=>CHARMS.find(c=>c.id===key)?.name??key;
export const isTracked=(g:Game,path:Route)=>g.survival.tracked===path.id&&routeFor(g,path.id)===path;
function learned(g:Game,path:Route,c?:Upgrade){
 const rank=g.skills.find(s=>s.id===path.id)?.rank??0;
 const held=!!g.survival.charms[path.recipe.charm];
 const after=rank+Number(c?.id==='s:'+path.id);
 const has=held||c?.id==='p:'+path.recipe.charm;
 const need=evolutionRank(g.survival.legacyPace);
 return {rank,held,after,has,need,ready:has&&after>=need};
}
function candidates(g:Game){
 const ids=new Set(allRoutes.map(r=>r.id));ids.add('beam');
 return [...ids].filter(id=>getSkill(id).classId===g.classId&&!g.survival.evolved.includes(id))
  .flatMap(id=>availableRoutes(g,id));
}
/** Project one offer without rolling the RNG, consuming a chest, or mutating skills. */
export function project(g:Game,r:Route,c?:Upgrade){
 const {rank,held,after,has,need,ready}=learned(g,r,c);
 const s=g.survival,opening=c?.id==='evo:'+r.key,stored=s.storedEvolution||opening;
 const ground=s.chests.some(chest=>chest.eligible);
 const blocked=!after&&g.skills.length>=6?'技能栏已满':!has&&Object.keys(s.charms).length>=6?'护符栏已满':'';
 const missing=[!after?getSkill(r.id).name+' '+need+'级':after<need?'升至'+need+'级':'',!has?charmName(r.recipe.charm):''].filter(Boolean);
 const immediate=ready&&stored;
 const multiple=immediate&&!opening&&candidates(g).filter(p=>learned(g,p,c).ready).length>1;
 const verdict=opening?'消耗金箱，进化此招':blocked||(!ready?
   missing.length===2?missing.join(' ＋ '):!has?'还缺'+missing[0]:!after?missing[0]:(c?'选后':'')+'还差 '+(need-after)+' 级':
   stored?multiple?'开箱选择进化':c?'选后立即进化':'继续后自动进化':ground?'拾取地上金箱':s.legacyPace?'追猎第 8 分钟起登场的精英':g.clock<120?'02:00 起猎精英取箱':'击败精英或首领取箱');
 return {rank,held,after,has,need,ground,stored,opening,immediate,blocked,verdict};
}
export function offerRoutes(g:Game,c?:Upgrade){
 if(c?.id.startsWith('evo:')){
  const path=routeByKey(c.id.slice(4));
  return path?[path]:[];
 }
 const score=(p:Route)=>{
  const v=project(g,p,c);
  return Number(isTracked(g,p))*100+Number(v.immediate)*50+v.after*3+Number(v.has)*2+
   Number(g.survival.mainSkills.includes(p.id))-Number(!!v.blocked)*100;
 };
 return candidates(g).filter(p=>!c?g.skills.some(s=>s.id===p.id)||isTracked(g,p):
  c.skill?p.id===c.skill:'p:'+p.recipe.charm===c.id).sort((a,b)=>score(b)-score(a));
}
