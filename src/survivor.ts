import {effective} from './rules';
import {newPressure,rewardGrace,samplePressure,spawnRate} from './survivor-pressure';
import {newChapterChallenge,tickChapterChallenge,completeChapterChallenge} from './chapter-challenge';
import {chapterMonsterWeight,chapterRangedLimit} from './survivor-director';
import type {EquipmentPreference} from './auto-equipment';
import type {Slot} from './content';
import {awardSupply} from './survivor-supplies';
import {focusedChoices} from './survivor-focus';
import {announceEncounter} from './encounters';
import {directorTime,tenMinuteInterval,PHASE_INTERVAL,FINAL_BOSS_AT,LEGACY_FINAL_AT,LEGACY_DURATION,SURVIVAL_SECONDS,FINAL_OVERTIME_SECONDS,EVOLUTION_CHEST_AFTER,survivorSpawnInterval,survivalThreatScale} from './survivor-pacing';
import {SUMMON_GROWTH,SURVIVAL_LATE_GROWTH} from './survivor-growth';
import {availableRoutes,eligibleEvolutions,evolveSkill,type Fork,type Branch} from './survivor-evolutions';
export {EVOLUTIONS,survivalSplash,evolutionReadiness} from './survivor-evolutions';
import {CLASSES,type ClassId} from './classes';
import type {Game,Enemy,Skill,Upgrade} from './game';
import {getSkill,SKILLS,MAPS,FIELD_ROSTER,NATIVE_ELITES,STATIONARY_MONSTERS,CHAPTER_PRESSURE,EXPANSION_RANGED,isBossKind,type StatKey} from './content';
import type {SkillId} from './spells';
import {canonicalBonuses,SKILL_GROWTH} from './skill-growth';
import {SURVIVOR_POISON_COOLDOWN,SURVIVOR_BEAM_COOLDOWN} from './skill-metrics';
export {SURVIVAL_SECONDS,FINAL_OVERTIME_SECONDS};
export const survivalStarter=(id:ClassId)=>id==='warrior'?'cleave':CLASSES[id].startingSkill;
export const BUILD_GUIDES={wizard:{main:['fireball','lightning'],text:'火球清怪，雷电补足精英伤害；火焰戒指配火球。雷电术配疾风项链追击强敌，配广域护符清群。'},warrior:{main:['cleave','thrust'],text:'半月清理近身怪群，刺杀沿直线贯穿；优先广域护符用于半月进化，烈火可作后续爆发。'},taoist:{main:['talisman','beast'],text:'火符负责前期，神兽形成双核；灵魂项链同时满足两条进化配方。'}} as const;
export const CHARMS=[
 {id:'flame',name:'火焰戒指',stat:'mc_bonus_pct',value:8},
 {id:'edge',name:'锋锐戒指',stat:'dc_bonus_pct',value:8},
 {id:'spirit',name:'灵魂项链',stat:'sc_bonus_pct',value:8},
 {id:'haste',name:'疾风项链',stat:'cooldown_reduction',value:6},
 {id:'area',name:'广域护符',stat:'skill_radius',value:8},
 {id:'life',name:'长生手镯',stat:'hp_max',value:15},
 {id:'magnet',name:'拾取护符',stat:'pickup_radius',value:25},
 {id:'eagle',name:'鹰眼戒指',stat:'detection_range',value:10},
 {id:'swift',name:'疾行靴',stat:'move_speed',value:4},
 {id:'recovery',name:'回春戒指',stat:'hp_regen',value:.5},
] as const;
import {difficultyRules,type Difficulty} from './survivor-difficulty';
export function newSurvival(){return {pressure:newPressure(),difficulty:'normal' as Difficulty,challenge:newChapterChallenge(),spawnAt:0,storedEvolution:false,classicDragon:false,tracked:undefined as SkillId|undefined,bolts:[] as import('./woool').DragonBolt[],branches:{} as Partial<Record<Fork,Branch>>,meteors:[] as import('./woool').Ember[],moonReturn:undefined as {at:number;damage:number;dir:number}|undefined,contactReadyAt:0,manualGear:false,bag:[] as {itemId:string;paid:number}[],legacyPace:false,eliteAt:60,bossAt:PHASE_INTERVAL,finalBossId:0,finalBossDefeated:false,overtimeEndsAt:0,timedOut:false,respecs:2,supplyBosses:[] as number[],suppliesBought:0,equipmentPreference:'offense' as EquipmentPreference,equipmentLocks:[] as Slot[],seenSkills:[] as SkillId[],mainSkills:[] as SkillId[],focusMisses:{} as Partial<Record<SkillId,number>>,eliteDefeats:0,rerolls:3,charms:{} as Record<string,number>,evolved:[] as SkillId[],evoReadyAt:{} as Partial<Record<SkillId,number>>,chests:[] as {id:number;x:number;y:number;eligible:boolean}[],nextChest:1,choiceChest:false,toast:'',end:false};}
/** The three starters unlock a combat effect at rank four in addition to the shared stat growth. */
export const survivalLateGrowth=(id:SkillId)=>SURVIVAL_LATE_GROWTH[id];
export function survivalDescription(id:SkillId){
 const descriptions:Partial<Record<SkillId,string>>={
  beast:'从1只神兽开始，3、5、8级各增加1只，最多4只。每级提升喷火伤害，进化为圣兽后喷火附带灵焰。',
  skeleton:'从1只骷髅开始，每级增加1只并提升伤害，最多8只。阵亡后每次最多补召2只，优先追击视野内的最终首领。',
  poison:`绿毒每秒造成持续伤害，红毒降低防御。基础冷却${SURVIVOR_POISON_COOLDOWN}秒，优先覆盖未中毒目标；同种毒不叠加。`,
  cleave:'向附近敌人挥出半月刀光；一个目标即可触发，优先覆盖敌群。',
  invisible:'生命低于60%且120px内有敌人时隐身；移动和自动攻击不解除。普通怪贴身、精英与首领仍可侦测。',
  groupInvisible:'160px内有敌人时，为自身及范围内宝宝隐身；单人也可施放，移动和自动攻击不解除。精英与首领仍可侦测。',
  groupHeal:'附近至少两名友方受伤，或自身生命低于70%时治疗范围内所有受伤友方；无需召唤物也能自救。',
  teleport:'生命低于30%且90px内有敌人时自动传送到远处空地；无安全落点时等待。',
 };
 return descriptions[id]??getSkill(id).description;
}
export function survivalGrowth(id:SkillId){
 if(id==='skeleton'||id==='beast')return SUMMON_GROWTH[id];
 return [...SKILL_GROWTH[id],...survivalLateGrowth(id)].map((step,index)=>{
 const labels:Partial<Record<SkillId,Record<number,string>>>={
  cleave:{0:'正面180°；半径70px；单个近敌即可触发，优先覆盖敌群',3:'回斩身后敌人，造成一半伤害，冷却缩短10%'},
  fireball:{3:'火星溅射附近一名敌人（45%威力），冷却缩短8%，弹速提高20%'},
  talisman:{3:'火符命中首领时威力提高50%，冷却缩短8%，弹速提高15%'},
  beam:{0:`沿直线贯穿怪群，基础冷却 ${SURVIVOR_BEAM_COOLDOWN} 秒。最多 520 像素，受侦测距离限制。`,3:"冷却缩短 10%，追加一道落雷，优先精英和首领。"},
  poison:{0:`1目标；持续6秒；基础冷却${SURVIVOR_POISON_COOLDOWN}秒；红毒减防15%`},
  invisible:{0:'隐身6秒；生命低于60%且近处有敌触发；移动/自动攻击不解除'},
  groupInvisible:{0:'自身及72px内友方隐身5秒；近敌触发，单人可用，行动不解除'},
  groupHeal:{0:'半径144px群疗；两名友方受伤或自身生命低于70%触发',4:'自身治疗阈值70%→80%'},
  teleport:{0:'生命低于30%且近处有敌时自动传送；最小距离200px'},
 };
 return labels[id]?.[index]?{...step,label:labels[id]![index]}:step;
});}
export function survivalBonuses(s:Pick<Skill,'id'|'rank'>){
 const summon=s.id==='skeleton'||s.id==='beast'?SUMMON_GROWTH[s.id]:undefined;
 const b=canonicalBonuses(s.id,summon?1:Math.min(6,s.rank));
 const steps=summon?summon.slice(0,s.rank):survivalLateGrowth(s.id).slice(0,Math.max(0,s.rank-6));
 for(const step of steps)for(const [key,value] of Object.entries(step.add))
  if(key in b)b[key as keyof typeof b]+=value;
 return b;
}
export function survivalChoicePool(g:Game):Upgrade[]{const pool:Upgrade[]=[];
 for(const s of g.skills.filter(s=>s.rank<8))pool.push({id:'s:'+s.id,kind:'skill',skill:s.id,name:getSkill(s.id).name+` ${s.rank}→${s.rank+1}`,description:survivalGrowth(s.id)[s.rank].label,value:0});
 if(g.skills.length<6)for(const s of SKILLS.filter(s=>s.classId===g.classId&&!g.skills.some(x=>x.id===s.id)))pool.push({id:'s:'+s.id,kind:'skill',skill:s.id,name:'学习 '+s.name,description:survivalGrowth(s.id)[0].label,value:0});
 for(const c of CHARMS){if((c.id==='flame'&&g.classId!=='wizard')||(c.id==='edge'&&g.classId!=='warrior')||(c.id==='spirit'&&g.classId!=='taoist'))continue;const n=g.survival.charms[c.id]??0;if(n>=5||(!n&&Object.keys(g.survival.charms).length>=6))continue;
  const gain=effective(c.stat,(g.rawStats[c.stat]??0)+c.value)-(g.stats[c.stat]??0);
  const recipe=!n&&g.skills.some(s=>availableRoutes(g,s.id).some(r=>r.recipe.charm===c.id)&&!g.survival.evolved.includes(s.id));
  if(!g.survival.legacyPace&&gain<=0&&!recipe)continue;
  const amount=g.survival.legacyPace?c.value:Number(gain.toFixed(2));
  pool.push({id:'p:'+c.id,kind:'stat',stat:c.stat as StatKey,value:c.value,name:`${c.name} ${n}→${n+1}`,description:amount===0?'属性已满，可用于进化':`${c.stat==='detection_range'?'侦测距离':c.stat==='move_speed'?'移动速度':c.stat==='hp_max'?'最大生命':c.stat==='hp_regen'?'每秒生命恢复':c.stat==='cooldown_reduction'?'冷却缩减':c.stat==='skill_radius'?'技能范围':c.stat==='pickup_radius'?'拾取范围':'职业伤害'} +${amount}${['hp_max','hp_regen'].includes(c.stat)?'':'%'}`});}
 return pool;
}
export function survivalChoices(g:Game):Upgrade[]{
 const choices=focusedChoices(g,g.rng.shuffle(survivalChoicePool(g)));
 g.survival.seenSkills=[...new Set([...g.survival.seenSkills,...g.skills.map(s=>s.id),...choices.flatMap(c=>c.skill?[c.skill]:[])])];return choices;
}
export function chooseSurvival(g:Game,id:string){const c=g.choices.find(x=>x.id===id);if(!c)return;
 if(c.id.startsWith('evo:')){if(c.skill&&eligibleEvolutions(g).some(s=>s.id===c.skill&&'evo:'+s.key===id)){g.telemetry.event(g,'choice',{id,level:g.level});evolveSkill(g,id.slice(4));}return;}
 if(c.skill){let s=g.skills.find(x=>x.id===c.skill);if(s){if(s.rank>=8)return;g.telemetry.event(g,'choice',{id,level:g.level});s.rank++;}else{if(g.skills.length>=6)return;g.telemetry.event(g,'choice',{id,level:g.level});s=g.newSkill(c.skill);g.skills.push(s);}const oldCount=s.count;
  Object.assign(s,survivalBonuses(s));
  // Let the new ally enter on this upgrade, without waiting for a previous summon.
  if((s.id==='skeleton'||s.id==='beast')&&s.count>oldCount)s.cd=Math.min(s.cd,.3);
  g.recompute();}
 else{const key=id.slice(2),n=g.survival.charms[key]??0;if(n>=5||(!n&&Object.keys(g.survival.charms).length>=6))return;g.telemetry.event(g,'choice',{id,level:g.level});g.survival.charms[key]=n+1;g.upgrades[c.stat!]=(g.upgrades[c.stat!]??0)+c.value;g.recompute();if(c.stat==='hp_max')g.player.hp=Math.min(g.maxHP,g.player.hp+c.value);}
 rewardGrace(g,g.survival.choiceChest?'chest':'upgrade');
 g.choices=[];g.phase='battle';g.survival.choiceChest=false;g.emit();
}
/** Every chapter starts at level one in this mode; legacy chapter stats assumed prior equipment. */
export function tuneSurvivalEnemy(g:Game,e:Enemy,tier:'normal'|'elite'|'boss'){
 const time=directorTime(g.clock,g.survival.legacyPace);
 const pressure=g.mapId==='bairimen'?2:CHAPTER_PRESSURE[g.mapId];
 // Original chapter HP assumed carried equipment. These two chapters restart at level one.
 const bossHealth = g.mapId === 'shimu' ? .8 : g.mapId === 'bairimen' ? .65 : 1;
 const hp = tier === 'boss'
  ? bossHealth * (.7 + time / LEGACY_DURATION) / Math.sqrt(pressure)
  : (tier === 'normal' ? .65 : 1) / pressure;
 const threat=survivalThreatScale(time,tier);
 // The mine's narrow lanes and charging skeletons arrive before defensive gear.
 const ordinaryHP=g.mapId==='mine' ? .95+.65*Math.min(1,time/360)
   : g.mapId==='biche' ? 2 : 1.05+.95*Math.min(1,time/180);
 e.hp=e.maxHp=Math.max(8,e.maxHp*hp*threat.hp)*(tier==='normal'?ordinaryHP:1);
 const difficulty=difficultyRules[g.survival.difficulty];
 e.hp=e.maxHp=e.maxHp*difficulty.hp;
 e.damage*=difficulty.damage;
 if(!g.survival.legacyPace){
  const ramp=Math.min(1,g.clock/360);
  e.hp=e.maxHp=e.maxHp*(tier==='boss'?.68:tier==='elite'?.78+.14*ramp:.82+.13*ramp);
  e.damage*=.80+.16*ramp;
  // The first two mine encounters arrive in tight lanes before armor is reliable.
  if(g.mapId==='mine'&&tier==='boss')e.damage*=.78+.22*Math.min(1,g.clock/FINAL_BOSS_AT);
 }
 e.speed*=threat.speed;
 e.damage*=(tier==='normal'?.7:1)/Math.sqrt(pressure)*threat.damage;
 e.defense=(e.defense??0)/pressure;e.magicDefense=(e.magicDefense??0)/pressure;
 if(tier==='elite'&&!e.summoned&&!g.survival.legacyPace){
  const ramp=Math.min(1,g.clock/360);
  e.hp=e.maxHp=e.maxHp*(1.25+.4*ramp);
  e.speed=Math.max(98,e.speed*1.5);
  e.damage*=1.12+.2*ramp;
  e.riftReadyAt=g.clock+.65;
 }
 if(tier==='normal')e.exp=Math.max(2,Math.round(e.exp*1.5/Math.sqrt(pressure)));
}
const rangedKinds=new Set(['spider','skeletonArcher','flameWoma','zumaArcher',...EXPANSION_RANGED]);
export const survivalRangedBudget=(seconds:number)=>Math.min(24,6+Math.floor(Math.max(0,seconds)/60));
/** More melee early; ranged units cannot accumulate into an unbounded firing line. */
export function survivalSpawnKind(g:Game){
 const time=directorTime(g.clock,g.survival.legacyPace);
 const ordinary=MAPS[g.mapId].monsterPool.filter(id=>!isBossKind(id)&&!NATIVE_ELITES.includes(id));
 if(!g.survival.legacyPace&&g.clock>=75)ordinary.push(...(FIELD_ROSTER[g.mapId]??[]).filter(id=>!NATIVE_ELITES.includes(id)));
 const rangedCount=g.enemies.filter(e=>e.hp>0&&e.ranged).length;
 const allowed=ordinary.filter(id=>chapterMonsterWeight(g.mapId,time,id)>0&&(!rangedKinds.has(id)||rangedCount<chapterRangedLimit(g.mapId,time,survivalRangedBudget(time))));
 const pool=allowed.length?allowed:ordinary;
 const meleeWeight=time<300?4:2;
 return g.rng.pick(pool.flatMap(id=>Array((rangedKinds.has(id)?1:meleeWeight)*chapterMonsterWeight(g.mapId,time,id)).fill(id) as string[]));
}
export function survivalTick(g:Game,dt=0){
 const state=g.survival,legacy=state.legacyPace;
 const end=legacy?LEGACY_DURATION:SURVIVAL_SECONDS,finalAt=legacy?LEGACY_FINAL_AT:FINAL_BOSS_AT;
 tickChapterChallenge(g,dt);
 g.wave=Math.min(12,1+Math.floor(g.clock/(legacy?100:50)));
 if(g.clock>=end){
  if(!legacy)g.clock=end;
  if(state.finalBossDefeated){g.finish(true);return;}
  if(legacy)state.overtimeEndsAt ||= end+FINAL_OVERTIME_SECONDS;
  if(!legacy||g.clock>=state.overtimeEndsAt){state.timedOut=true;g.finish(false);return;}
 }
 // The final encounter is mandatory and cannot be blocked by the ordinary population cap.
 if(g.clock>=finalAt&&!state.finalBossId){
  const boss=g.spawnEnemy(MAPS[g.mapId].boss);
  if((!legacy||STATIONARY_MONSTERS.includes(boss.kind))&&g.navigation){
   const visiblePoints=(min:number,max:number)=>g.navigation!.reachablePoints(g.player,min,max)
    .filter(p=>g.canStand(p.x,p.y)&&g.attackLineClear(g.player,p));
   const preferred=visiblePoints(160,260);
   // On narrow tiles the preferred ring can be completely behind walls.
   const fallback=preferred.length?undefined:visiblePoints(260,360)[0]??visiblePoints(120,160).at(-1);
   if(preferred.length)Object.assign(boss,g.rng.pick(preferred));
   else if(fallback){
    Object.assign(boss,fallback);
    // An unusually close arrival leaves time to read the encounter banner.
    boss.stompCD=4;
    boss.shockCD=4;
   }
  }
  tuneSurvivalEnemy(g,boss,'boss');
  boss.hp=boss.maxHp=boss.maxHp*(legacy?1.5:g.mapId==='biche'?.92:1.12);
  if(!legacy){
   // The final encounter has a hard 90s limit. Red Moon already has a long kill time.
   boss.hp=boss.maxHp=boss.maxHp*(boss.kind==='redMoon'?1.07:g.mapId==='biche'||g.mapId==='mine'?1.4:1.18);
   if(!STATIONARY_MONSTERS.includes(boss.kind))boss.speed=Math.max(122,boss.speed*1.55);
   boss.damage*=1.3;
   boss.riftReadyAt=g.clock+1;
  }
  state.finalBossId=boss.id;
  state.toast='';
  announceEncounter(g,boss);
 }
 samplePressure(g);
 if(g.clock<end&&g.clock>=state.spawnAt&&g.enemies.length<220){
  const e=g.spawnEnemy(survivalSpawnKind(g));
  tuneSurvivalEnemy(g,e,'normal');
  if(!legacy&&g.clock<finalAt)state.pressure.admitted+=e.maxHp;
  const extraWave=g.clock>=45&&g.clock<finalAt&&g.player.hp>g.maxHP*.35&&
    g.clock>=state.pressure.holdUntil&&state.pressure.rate>=1&&g.clock%PHASE_INTERVAL>=16;
  state.spawnAt=g.clock+(legacy?survivorSpawnInterval(g.clock):tenMinuteInterval(g.clock)/spawnRate(g)/(extraWave?1.13:1));
 }
 if(g.clock>=state.eliteAt&&g.clock<finalAt){
  const native=MAPS[g.mapId].monsterPool.filter(id=>NATIVE_ELITES.includes(id));
  if(!legacy)native.push(...(FIELD_ROSTER[g.mapId]??[]).filter(id=>NATIVE_ELITES.includes(id)));
  const kind=native.length?g.rng.pick(native):legacy?survivalSpawnKind(g):g.mapId==='mine'?'skeletonWarrior':'zumaGuard';
  const e=g.spawnEnemy(kind);
  if(!e.elite){e.elite=true;e.hp=e.maxHp=e.maxHp*4;}
  tuneSurvivalEnemy(g,e,'elite');
  e.exp=Math.max(4,Math.round(e.exp*1.5));
  state.eliteAt=g.clock+(legacy?(g.clock>=600?90:120):(g.clock>=300?45:60));
  announceEncounter(g,e);
 }
 // A missed phase kill must not silently multiply chapter bosses. The next
 // phase opportunity is skipped, not banked for an immediate respawn.
 // The mandatory final boss above remains independent of this phase budget.
 if(g.clock>=state.bossAt&&g.clock<finalAt){
  state.bossAt=g.clock+(legacy?300:PHASE_INTERVAL);
  if(!g.enemies.some(e=>e.hp>0&&isBossKind(e.kind))){const boss=g.spawnEnemy(MAPS[g.mapId].boss);tuneSurvivalEnemy(g,boss,'boss');if(!legacy)boss.riftReadyAt=g.clock+1.6;announceEncounter(g,boss);}
 }
 if(state.storedEvolution && openEvolution(g))return;
 const chest=state.chests.find(c=>Math.hypot(g.player.x-c.x,g.player.y-c.y)<(legacy?55:80));
 if(!chest)return;
 state.chests=state.chests.filter(c=>c.id!==chest.id);
 if(chest.eligible){
  if(openEvolution(g))return;
  // Save the first unspent gold chest. Further ones still give a normal upgrade.
  if(!legacy&&!state.storedEvolution){
   state.storedEvolution=true;
   g.emit();
   return;
  }
 }
 g.choices=survivalChoices(g);
 if(g.choices.length){state.choiceChest=true;g.phase='upgrade';}
 else g.player.hp=g.maxHP;
 state.toast='宝箱强化';
 g.input={x:0,y:0};g.emit();
}

// Consume only when there is a valid recipe. A multi-choice prompt itself
// owns the reward, including after reloading in the middle of the choice.
function openEvolution(g:Game){
 const candidates=eligibleEvolutions(g);
 if(!candidates.length)return false;
 const state=g.survival;
 state.storedEvolution=false;
 if(candidates.length===1)evolveSkill(g,candidates[0].key);
 else{
  state.choiceChest=true;state.toast='选择进化';
  g.choices=candidates.map(s=>({id:'evo:'+s.key,kind:'skill',skill:s.id,name:s.recipe.name,description:s.recipe.description,value:0}));
  g.phase='upgrade';g.input={x:0,y:0};g.touchInput={x:0,y:0};g.emit();
 }
 return true;
}
export function survivalDeath(g:Game,e:Enemy){
 completeChapterChallenge(g,e);
 awardSupply(g,e);
 if(e.id===g.survival.finalBossId)g.survival.finalBossDefeated=true;
 if(e.summoned)return;
 const boss=isBossKind(e.kind);
 if(!boss&&!e.elite)return;
 const state=g.survival;
 if(!boss){
  state.eliteDefeats++;
  if(state.legacyPace&&state.eliteDefeats%2!==0)return;
 }
 const eligible=state.legacyPace?e.born>=480:g.clock>=EVOLUTION_CHEST_AFTER;
 state.chests.push({id:state.nextChest++,x:e.x,y:e.y,eligible});
}
