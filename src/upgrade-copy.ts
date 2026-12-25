import type {Game,Upgrade} from './game';
import type {SkillId} from './spells';
import {CHARMS} from './survivor';
import {evolutionReadiness} from './survivor-evolutions';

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
 beast:'召唤2只喷火神兽，每只初始生命 270',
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
 const missing=[];
 if(r.rank+1<r.requiredRank)missing.push('升至'+r.requiredRank+'级');
 if(!r.hasCharm)missing.push(CHARMS.find(c=>c.id===r.recipe.charm)!.name);
 return r.recipe.name+' · '+(missing.length?missing.join(' + '):r.stored?'选后自动进化':r.eligibleChests?'选后拾取金色宝箱':g.survival.legacyPace?'追猎第8分钟起登场的精英':'02:00 起击败精英或首领');
}
