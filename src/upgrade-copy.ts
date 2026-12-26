import type {Game,Upgrade} from './game';
import type {SkillId} from './spells';
import {CHARMS,survivalBonuses} from './survivor';
import {availableRoutes,evolutionReadiness,bankedEvolutionChoices} from './survivor-evolutions';

// Existing inventory illustrations by item type. No boot sprite in this atlas.
export const charmArt:Record<typeof CHARMS[number]['id'],string|null>={
 flame:'蛇眼戒指',edge:'六角戒指',spirit:'白金项链',haste:'金项链',area:'放大镜',
 life:'铁手镯',magnet:'生命项链',eagle:'玻璃戒指',swift:null,recovery:'魅力戒指',
};
const introductions:Partial<Record<SkillId,string>>={
 dash:'向前突围，推开挡路的小怪',cleave:'挥刀扫过正面，优先攻击密集的敌群',
 thrust:'直线贯穿，至少两名敌人排成一线时发动',hellfire:'沿直线喷出火焰，扫清前路',
 repulse:'震开身边的敌人，不造成伤害',teleport:'生命低于 30% 且有敌人靠近时，自动传送脱险',
 explosion:'在目标位置爆炸，打击聚在一起的敌人',beam:'射出一道长距离贯穿光束',
 nova:'至少四名敌人靠近时释放冲击波',ice:'用寒冰打击一片区域',
 trap:'困住范围内可被控制的小怪 4 秒',fireball:'发射火球，远程攻击一名敌人',
 talisman:'掷出灵魂火符，远程攻击一名敌人',lightning:'落雷集中打击一个目标',
 heal:'治疗附近一名受伤的友方或自己',groupHeal:'治疗周围受伤的友方，生命低于 70% 时也能自救',
 groupInvisible:'让自己与附近同伴隐身 5 秒，移动不解除',
 beast:'召唤1只喷火神兽，满级可带4只',
 ghost:'提高附近友方的魔法防御，持续 8 秒',armor:'提高附近友方的物理防御，持续 8 秒',
};
export function choiceEffect(c:Upgrade){
 if(c.skill&&c.name.startsWith('学习 ')&&introductions[c.skill])return introductions[c.skill]!;
 return skillText(c.description);
}
export function skillText(text:string){
 return text.replace('扇角→200°','挥砍更宽，扫到身侧敌人（180° → 200°）')
  .replace('扇角→230°','挥砍角度 200° → 230°')
  .replaceAll('CD','冷却').replaceAll('Boss','首领').replaceAll('合格','')
  .replaceAll('；','，').replaceAll('px','').replaceAll('宝宝','召唤物');
}
export function nextEvolution(g:Game,id:SkillId){
 const r=evolutionReadiness(g,id);
 if(!r||r.evolved)return '';
 const paths=availableRoutes(g,id);
 if(paths.length>1){
  const held=paths.filter(p=>g.survival.charms[p.recipe.charm]);
  if(!held.length){
   const options=paths.map(p=>CHARMS.find(c=>c.id===p.recipe.charm)!.name);
   return (r.rank+1<r.requiredRank?'升至'+r.requiredRank+'级 + ':'')+options.join(' 或 ');
  }
  if(held.length>1)return (r.rank+1<r.requiredRank?'升至'+r.requiredRank+'级':'开箱二选一')+' · '+paths.map(p=>p.recipe.name).join(' / ');
 }
 const missing=[];
 if(r.rank+1<r.requiredRank)missing.push('升至'+r.requiredRank+'级');
 if(!r.hasCharm)missing.push(CHARMS.find(c=>c.id===r.recipe.charm)!.name);
 return r.recipe.name+' · '+(missing.length?missing.join(' + '):r.stored?'选后自动进化':r.eligibleChests?'选后拾取金色宝箱':g.survival.legacyPace?'追猎第8分钟起登场的精英':'02:00 起击败精英或首领');
}

/** Explain the next concrete benefit, never promise a simulated DPS multiplier. */
export function choiceHint(g:Game,c:Upgrade){
 if(g.survival.legacyPace||c.id.startsWith('evo:'))return;
 if(bankedEvolutionChoices(g).includes(c.id))return {priority:'gold',label:'可进化'};
 if(g.player.hp<g.maxHP*.35&&(c.id==='p:life'||c.id==='p:recovery'))
  return {priority:'jade',label:c.id==='p:life'?'立即回血':'持续回血'};
 if(!c.skill)return;
 const s=g.skills.find(s=>s.id===c.skill);
 if(!s||s.rank>=8)return;
 const next=survivalBonuses({id:s.id,rank:s.rank+1});
 if(next.count<=s.count)return;
 const summon=s.id==='skeleton'||s.id==='beast';
 if(!summon&&!['fireball','bigfireball','lightning','talisman','poison','holy','heal','reveal'].includes(s.id))return;
 const pct=Math.round(100*(next.count-s.count)/(1+s.count));
 return {priority:pct>=100?'gold':'bronze',label:(summon?'编制':'目标数')+'+'+pct+'%'};
}
