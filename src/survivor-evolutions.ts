import {castWoool,wooolSkills} from './woool';
import {rewardGrace} from './survivor-pressure';
import type {Game,Enemy} from './game';
import {isBossKind} from './content';
import {getSkill,type SkillId} from './spells';
export type RecipeData={name:string;charm:string;description:string};
export const EVOLUTIONS:Partial<Record<SkillId,RecipeData>>={
 explosion:{name:'流星火雨',charm:'flame',description:'爆裂火焰后，陨石连续轰击敌群并留下余火。每轮 3 颗，8 级增至 4 颗。'},
 shield:{name:'风影盾',charm:'swift',description:'魔法盾持续时移速提高 12%，受击时以风浪震退身边的普通怪。每 2 秒一次，8 级间隔缩至 1.5 秒。'},
 dash:{name:'突斩',charm:'edge',description:'冲撞沿途斩击，落地再斩一圈。主动朝移动方向突围，8 级扩大落地范围。'},
 swordsmanship:{name:'金刚护体',charm:'life',description:'受击开启 3 秒金身，减伤 30% 并反震近敌。结束后冷却 5 秒，8 级金身持续 4 秒。'},
 trap:{name:'狮子吼',charm:'area',description:'被围时震伤周围敌人，击退普通怪并震晕 1.4 秒，8 级延长至 1.8 秒。精英和首领只受伤害。'},
 beam:{name:'狂龙紫电',charm:'haste',description:'疾光命中后引雷，首击追加 125% 魔法伤害，逐跳衰减 20%。最多击中 3 个目标，8 级增至 4 个。每 1.4 秒一次。'},
 thrust:{name:'雷霆剑法',charm:'edge',description:'刺杀命中处爆发雷霆剑气，范围内最多 10 个目标追加 95% 物理伤害。8 级扩大范围。每 1.2 秒一次。'},
 skeleton:{name:'幽冥火咒',charm:'spirit',description:'骷髅近战命中后，冥火优先追击附近首领和精英。对 2 个目标各追加 160% 魔法伤害，8 级增至 3 个。全队每 1.5 秒一次。'},
 fireball:{name:'爆裂火球',charm:'flame',description:'命中时爆炸，对附近敌人造成50%溅射伤害。'},
 lightning:{name:'雷霆连锁',charm:'area',description:'命中后向附近最多4个敌人跳跃，每跳伤害递减20%。'},
 cleave:{name:'环月刀阵',charm:'area',description:'命中后围绕自身释放刀气，覆盖半径140px。'},
 firesword:{name:'烈焰斩',charm:'edge',description:'烈火刀命中产生半径120px的高强度爆发。'},
 talisman:{name:'灵符阵',charm:'spirit',description:'火符命中扩散灵力，对周围敌人造成额外伤害。'},
 firewall:{name:'焚天火域',charm:'area',description:'火墙命中时每1.2秒引发一次炎爆，对140px内其他敌人追加本次伤害的100%。'},
 powerstrike:{name:'开山斩',charm:'edge',description:'攻杀命中释放110px冲击，对其他敌人追加65%伤害，并束缚普通怪0.3秒（再受伤解除）；每1.2秒至多一次。'},
 poison:{name:'瘟疫毒雾',charm:'haste',description:'绿毒跳伤每秒最多感染附近3只未中毒敌人：60%毒伤，持续4秒。传播毒不再传染；红毒保持减防。'},
 beast:{name:'圣兽',charm:'spirit',description:'喷火引发额外灵焰，扩大灼烧覆盖范围。'},
};

const ALTERNATES={
 lightning:{name:'狂龙紫电',charm:'haste',description:'雷电术化为紫电，优先锁定首领、精英，再每隔 0.2 秒追击一名近敌。首击 225% 威力，逐跳衰减 20%，最多 3 名，8 级 4 名。'},
 cleave:{name:'抱月刀',charm:'haste',description:'每次半月后旋斩一周并推开普通怪。8 级追加第二轮旋斩，适合贴身清群。'},
 skeleton:{name:'强化骷髅术',charm:'life',description:'在场及后续骷髅生命上限提高 45%，攻击间隔缩短 20%，伤害提高 30%。8 级最多 8 只。'}
} satisfies Partial<Record<SkillId,RecipeData>>;
export type Fork=keyof typeof ALTERNATES;
export type Branch='main'|'alt';
export const isFork=(id:SkillId):id is Fork=>id==='cleave'||id==='skeleton'||id==='lightning';
export const evolutionRank=(legacy:boolean)=>legacy?8:7;
export type Route={id:SkillId;key:SkillId|`${Fork}:alt`;recipe:RecipeData;branch:Branch;icon?:string};
function compileRoutes(id:SkillId):Route[]{
 const primary=EVOLUTIONS[id];
 if(!primary)return [];
 const first:Route={id,key:id,recipe:primary,branch:'main',icon:wooolSkills[id]};
 if(!isFork(id))return [first];
 return [first,{id,key:`${id}:alt`,recipe:ALTERNATES[id],branch:'alt' as const,icon:id==='cleave'?'moon':id==='lightning'?'dragon':'legion'}];
}
// Chest detection runs every simulation tick. Build the static catalog only once.
const catalog=new Map((Object.keys(EVOLUTIONS) as SkillId[]).map(id=>[id,compileRoutes(id)]));
// v1.5 and earlier runs keep their original beam recipe, even in a saved chest prompt.
const oldBeam=catalog.get('beam')![0];
export const allRoutes=[...catalog.values()].flat().filter(r=>r!==oldBeam);
export function routeByKey(key:string){return key==='beam'?oldBeam:allRoutes.find(r=>r.key===key)}
export function runRoutes(g:Game,id:SkillId){
 if(id==='beam')return g.survival.classicDragon||g.survival.legacyPace?[oldBeam]:[];
 const paths=routes(id,g.survival.legacyPace);
 return id==='lightning'&&g.survival.classicDragon?paths.slice(0,1):paths;
}
export function routes(id:SkillId,legacy=false){
 if(id==='beam')return [];
 const paths=catalog.get(id)??[];
 return legacy&&paths.length>1?paths.slice(0,1):paths;
}
// An old save with an evolved base skill and no branch always means the original path.
export function availableRoutes(g:Game,id:SkillId){
 const selected=isFork(id)?g.survival.branches[id]:undefined;
 const branch=selected??(g.survival.evolved.includes(id)?'main':undefined);
 const paths=runRoutes(g,id);
 return branch&&paths.length>1?paths.filter(r=>r.branch===branch):paths;
}
export function routeFor(g:Game,id:SkillId){
 const options=availableRoutes(g,id);
 return options.find(r=>g.survival.charms[r.recipe.charm])??options[0];
}
export function collectedKeys(g:Game){
 return g.survival.evolved.map(id=>id==='beam'?'lightning:alt' as const:routeFor(g,id)?.key??id);
}
export function planBranch(g:Game,id:SkillId,branch:Branch){
 if(!g.survivorMode||g.phase!=='paused'||runRoutes(g,id).length<2||g.survival.legacyPace||!isFork(id)||getSkill(id).classId!==g.classId||g.survival.evolved.includes(id))return false;
 const plan=g.survival.branches;
 if(plan[id]===branch){delete plan[id];if(g.survival.tracked===id)g.survival.tracked=undefined;}
 else {
  const target=routes(id).find(r=>r.branch===branch)!;
  if(!g.survival.charms[target.recipe.charm]&&Object.keys(g.survival.charms).length>=6)return false;
  plan[id]=branch;
 }
 g.emit();return true;
}
// Tracking is independent of the two main-skill slots. It only adds a preference.
export function trackRoute(g:Game,path:Route){
 const {id,branch,recipe}=path,s=g.survival;
 if(!g.survivorMode||g.phase!=='paused'||getSkill(id).classId!==g.classId||
   s.evolved.includes(id)||!runRoutes(g,id).includes(path))return false;
 if(s.tracked===id&&routeFor(g,id)===path){s.tracked=undefined;}
 else{
  if(!s.charms[recipe.charm]&&Object.keys(s.charms).length>=6)return false;
  if(!g.skills.some(skill=>skill.id===id)&&g.skills.length>=6)return false;
  if(isFork(id)&&runRoutes(g,id).length>1)s.branches[id]=branch;
  s.tracked=id;
 }
 g.emit();return true;
}
export function bankedEvolutionChoices(g:Game){
 if(g.survival.legacyPace||!g.survival.storedEvolution)return [];
 const ids=new Set<string>();
 for(const s of g.skills){
  if(g.survival.evolved.includes(s.id))continue;
  for(const {recipe} of availableRoutes(g,s.id)){
   const rank=evolutionRank(false),has=g.survival.charms[recipe.charm];
   if(has&&s.rank===rank-1)ids.add('s:'+s.id);
   if(!has&&s.rank>=rank)ids.add('p:'+recipe.charm);
  }
 }
 return [...ids];
}
export function evolutionReadiness(g:Game,id:SkillId){
 const recipe=routeFor(g,id)?.recipe;
 if(!recipe)return null;
 return {recipe,requiredRank:evolutionRank(g.survival.legacyPace),stored:g.survival.storedEvolution,
  rank:g.skills.find(s=>s.id===id)?.rank??0,hasCharm:!!g.survival.charms[recipe.charm],
  evolved:g.survival.evolved.includes(id),eligibleChests:g.survival.chests.filter(c=>c.eligible).length};
}
export function eligibleEvolutions(g:Game){
 return g.skills.flatMap(s=>s.rank<evolutionRank(g.survival.legacyPace)||g.survival.evolved.includes(s.id)
  ?[]:availableRoutes(g,s.id).filter(r=>g.survival.charms[r.recipe.charm]));
}
export function evolveSkill(g:Game,key:string){
 const route=eligibleEvolutions(g).find(r=>r.key===key);
 if(!route)return;
 const {id,branch,recipe}=route;
 if(isFork(id))g.survival.branches[id]=branch;
 g.survival.evolved.push(id);
 if(g.survival.tracked===id)g.survival.tracked=undefined;
 if(id==='skeleton'&&branch==='alt'){
  g.recompute();
  for(const p of g.pets)if(p.source==='skeleton')g.effect('legion',p.x,p.y,0,.75).targetId=p.id;
 }
 rewardGrace(g,'evolution');
 g.survival.toast='进化完成：'+recipe.name;
 g.survival.choiceChest=false;g.choices=[];
 if(g.phase==='battle')g.pause();else g.phase='paused';
 g.input={x:0,y:0};g.touchInput={x:0,y:0};g.emit();
}
function ready(g:Game,id:SkillId,seconds:number){if(g.clock<(g.survival.evoReadyAt[id]??0))return false;g.survival.evoReadyAt[id]=g.clock+seconds;return true;}
export function survivalSplash(g:Game,e:Enemy,damage:number,id:string){if(!g.survival.evolved.includes(id as SkillId))return;
 // These paths fire once per cast or on a defensive trigger, never once per victim.
 if(['explosion','shield','dash','trap','swordsmanship'].includes(id)||
    ((id==='skeleton'||id==='cleave')&&g.survival.branches[id]==='alt'))return;
 if(id==='beam'||id==='thrust'||id==='skeleton'){
   if(ready(g,id,id==='beam'?1.4:id==='thrust'?1.2:1.5))castWoool(g,id,e,damage);
   return;
 }
 if(id==='poison'){
   if(!ready(g,'poison',1))return;
   const source=e.greenPoison;if(!source)return;
   const targets=g.enemies.filter(o=>o.id!==e.id&&o.hp>0&&!(o.greenPoison&&o.greenPoison.until>g.clock)&&Math.hypot(o.x-e.x,o.y-e.y)<120&&Math.hypot(o.x-g.player.x,o.y-g.player.y)<=g.detectionRange&&g.attackLineClear(e,o)).slice(0,3);
   for(const o of targets){o.greenPoison={until:g.clock+4,tickAt:g.clock+1,damage:Math.max(1,Math.round(source.damage*.6)),origin:'evolution:poison'};g.effect('poison',o.x,o.y,0,.7);}return;
 }
 if(id==='firewall'||id==='powerstrike'){
   if(!ready(g,id,1.2))return;
   const radius=id==='firewall'?140:110;const pulse=g.effect(id==='firewall'?'explosion':'powerstrike',e.x,e.y,radius,.45);if(id==='firewall')pulse.alpha=.5;
   const targets=g.enemies.filter(o=>o.hp>0&&Math.hypot(o.x-e.x,o.y-e.y)<radius&&g.attackLineClear(e,o)).slice(0,12);
   for(const o of targets){if(o.id!==e.id)g.hit(o,damage*(id==='firewall'?1:.65),'evolution:'+id,id==='firewall'?'magic':'physical');if(id==='powerstrike'&&o.hp>0&&!o.elite&&!isBossKind(o.kind))o.trapUntil=Math.max(o.trapUntil??0,g.clock+.3);}return;
 }
 if(id==='lightning'){
   if(g.survival.branches.lightning==='alt')return;
   let from=e,amount=damage*.65;const visited=new Set([e.id]);
   for(let i=0;i<4;i++){const origin=from;const next=g.enemies.filter(o=>!visited.has(o.id)&&o.hp>0&&Math.hypot(o.x-origin.x,o.y-origin.y)<170&&g.attackLineClear(origin,o)).sort((a,b)=>Math.hypot(a.x-origin.x,a.y-origin.y)-Math.hypot(b.x-origin.x,b.y-origin.y))[0];if(!next)break;visited.add(next.id);g.effect('lightning',next.x,next.y,20,.3);g.hit(next,amount,'evolution:'+id,'magic');amount*=.8;from=next;}return;
 }
 const origin=id==='cleave'?g.player:e;
 const radius=id==='cleave'?140:id==='firesword'?120:id==='beast'?110:90;
 const factor=id==='firesword'?.85:id==='beast'?.35:.5;
 g.effect(id==='cleave'?'cleave':id==='talisman'?'talismanHit':'explosion',origin.x,origin.y,radius,.35);
 for(const other of g.enemies.filter(o=>o.id!==e.id&&o.hp>0&&Math.hypot(o.x-origin.x,o.y-origin.y)<radius&&g.attackLineClear(origin,o)).slice(0,12))g.hit(other,damage*factor,'evolution:'+id,id==='cleave'?'physical':'magic');
}
