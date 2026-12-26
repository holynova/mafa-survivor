import {newPressure} from './survivor-pressure';
import {evolutionRank} from './survivor-evolutions';
import {WARD_SECONDS} from './chapter-challenge';
import {BAG_SIZE,EQUIPMENT_PREFERENCES} from './auto-equipment';
import {z} from 'zod';
import {wooolEffects} from './woool';
import type {Game} from './game';
import {checkpointSchema} from './checkpoint';
import {ITEMS,MONSTERS,STAT_NAMES,SLOT_KEYS} from './content';
import {SKILL_IDS} from './spells';
import {CHARMS,EVOLUTIONS} from './survivor';
export const SURVIVOR_SAVE_KEY='mafa-survival-run-v1';
const n=z.number().finite().min(-1e9).max(1e9),id=z.number().int().min(1).max(1e9);
const point=z.object({x:n,y:n}),entity=point.extend({id});
const skillId=z.enum(SKILL_IDS);
const monster=z.string().refine(v=>MONSTERS.some(m=>m.id===v));
const item=z.string().refine(v=>ITEMS.some(i=>i.id===v));
const enemy=entity.extend({kind:monster,hp:n,maxHp:n,speed:n,damage:n,exp:n,dir:n,windup:n,attackCD:n,hitAt:n,burnAt:n,elite:z.boolean(),born:n,
 ...Object.fromEntries(['level','meleeAim','attackTarget','agility','defense','magicDefense','trapUntil','roarUntil','revealUntil','bossPhase','bossJumpUntil','bossSummonCD','bossJumpCD','bossJumpWindupUntil','rangedCD','chargeUntil','chargeWindupUntil','chargeCD','stompAt','stompCD','staggerUntil','awakenAt','rangedFireAt','shockCD'].map(k=>[k,n.optional()])),
 ...Object.fromEntries(['revealTags','revealDetails','ranged','dormant','summoned'].map(k=>[k,z.boolean().optional()])),
 ...Object.fromEntries(['bossJumpTarget','bossJumpOrigin','chargeTarget','stompOrigin','rangedTarget'].map(k=>[k,point.optional()])),
 greenPoison:z.object({until:n,tickAt:n,damage:n,origin:z.literal('evolution:poison').optional()}).optional(),redPoison:z.object({until:n,reduction:n}).optional(),
 riftReadyAt:n.optional(),counterUntil:n.optional(),
 rift:z.object({center:point,blasts:z.array(point.extend({radius:n.positive().max(140)})).max(2).optional(),lanes:z.array(z.object({origin:point,target:point})).min(1).max(3),
  width:n.positive().max(176),angle:n,at:n,duration:n.positive().max(2),followUp:z.boolean()}).strict().optional(),
 lastSeen:point.extend({id:n,until:n}).optional(),shock:z.object({origin:point,target:point,at:n,remaining:n}).optional(),
}).strict();
const projectile=entity.extend({vx:n,vy:n,damage:n,life:n,dir:n,skill:skillId.optional(),targetId:n.optional(),hitChance:n.optional(),enemyKind:monster.optional(),majorSource:id.optional(),homing:z.boolean().optional(),faction:z.literal('enemy').optional(),visual:z.enum(['poison','arrow','womaFlame']).optional(),damageKind:z.enum(['physical','magic']).optional(),height:n.optional()}).strict();
const effect=entity.extend({kind:z.enum([...SKILL_IDS,...wooolEffects,'hit','cast','beastflame','talismanHit','womaShock','overlordBlade','overlordDeath']),life:n,total:n,radius:n,dir:n.optional(),targetId:n.optional(),width:n.optional(),spread:n.optional(),aimAngle:n.optional(),ground:z.boolean().optional(),alpha:z.number().min(0).max(1).optional()}).strict();
const charmId=z.string().refine(v=>CHARMS.some(c=>c.id===v));
const challenge=z.object({status:z.enum(['idle','active','won','expired']),enemyId:z.number().int().nonnegative(),endsAt:z.number().finite().nonnegative(),ward:z.object({x:n,y:n,held:z.number().finite().min(0).max(WARD_SECONDS)}).strict().optional()}).strict().default(()=>({status:'idle' as const,enemyId:0,endsAt:0}));
import {DIFFICULTIES} from './survivor-difficulty';
const survival=z.object({
 pressure:z.object({
  sampleAt:n.nonnegative(),admitted:n.nonnegative(),cleared:n.nonnegative(),taken:n.nonnegative(),
  clearance:n.min(0).max(1.41),rate:n.min(.8).max(1.3),holdUntil:n.nonnegative(),
  bestTier:n.int().nonnegative(),lastPotion:n.nonnegative(),rescued:z.boolean(),
 }).strict().default(newPressure),
 classicDragon:z.boolean().default(true),
 tracked:skillId.optional(),
 bolts:z.array(z.object({at:n.nonnegative(),targetId:id,damage:n.nonnegative()}).strict()).max(3).default([]),
 branches:z.object({lightning:z.enum(['main','alt']).optional(),cleave:z.enum(['main','alt']).optional(),skeleton:z.enum(['main','alt']).optional()}).strict().default({}),
 moonReturn:z.object({at:n,damage:n.nonnegative(),dir:z.number().int().min(0).max(7)}).strict().optional(),
 meteors:z.array(point.extend({at:n,radius:n.positive().max(500),damage:n.nonnegative(),stage:z.enum(['drop','hit','burn'])}).strict()).max(40).default([]),
 storedEvolution:z.boolean().default(false),
 contactReadyAt:n.nonnegative().default(0),
 manualGear:z.boolean().default(false),
 bag:z.array(z.object({itemId:item.refine(v=>ITEMS.some(i=>i.id===v&&i.kind==='equipment')),paid:n.nonnegative()}).strict()).max(BAG_SIZE).default(()=>[]),
 legacyPace:z.boolean().default(true),difficulty:z.enum(DIFFICULTIES).default('normal'),challenge,spawnAt:n,eliteAt:n,bossAt:n,finalBossId:z.number().int().nonnegative().default(0),finalBossDefeated:z.boolean().default(false),overtimeEndsAt:z.number().finite().nonnegative().default(0),timedOut:z.boolean().default(false),respecs:z.number().int().min(0).max(2).default(2),seenSkills:z.array(skillId).max(SKILL_IDS.length).refine(v=>new Set(v).size===v.length).default(()=>[]),supplyBosses:z.array(id).max(3).refine(v=>new Set(v).size===v.length).default(()=>[]),suppliesBought:z.number().int().min(0).max(3).default(0),equipmentPreference:z.enum(EQUIPMENT_PREFERENCES).default('offense'),equipmentLocks:z.array(z.enum(SLOT_KEYS)).max(SLOT_KEYS.length).refine(v=>new Set(v).size===v.length).default(()=>[]),mainSkills:z.array(skillId).max(2).refine(v=>new Set(v).size===v.length).default(()=>[]),focusMisses:z.partialRecord(skillId,z.number().int().min(0).max(2)).default(()=>({})),eliteDefeats:z.number().int().nonnegative().default(0),rerolls:z.number().int().min(0).max(3),charms:z.record(charmId,z.number().int().min(1).max(5)).refine(v=>Object.keys(v).length<=6),evolved:z.array(skillId).max(6).refine(v=>new Set(v).size===v.length&&v.every(id=>!!EVOLUTIONS[id])),evoReadyAt:z.partialRecord(skillId,n).default(()=>({})),chests:z.array(entity.extend({eligible:z.boolean()})).max(1000),nextChest:id,choiceChest:z.boolean(),toast:z.string().max(200),end:z.boolean()}).strict();
const c=checkpointSchema.shape;
const stateSchema=z.object({
 classId:c.classId,mapId:c.mapId,runId:c.runId,seed:c.seed,phase:z.enum(['battle','upgrade','paused']),clock:z.number().finite().min(0).max(86400),wave:c.wave,waveTime:n,kills:c.kills,gold:c.gold,totalGold:c.totalGold,level:c.level,exp:c.exp,damageDealt:c.damageDealt,purchases:c.purchases,potions:c.potions,combatRecovery:c.combatRecovery,damageTaken:c.damageTaken,player:c.player,
 skills:z.array(c.skills.element.extend({rank:z.number().int().min(1).max(8),duration:z.number().finite().min(0).max(150)})).min(1).max(6),
 pets:z.array(c.pets.element.extend({hitUntil:n.optional(),hitDamage:n.optional()})).max(30),
 equipment:z.partialRecord(z.enum(SLOT_KEYS),z.object({itemId:item,paid:n})),
 passives:z.record(item,n),upgrades:z.record(z.string().refine(k=>k in STAT_NAMES),n),
 choices:z.array(c.choices.element.extend({skill:skillId.optional(),stat:z.string().refine(k=>k in STAT_NAMES).optional()})).max(8),charges:c.charges,basicCD:n,automaticTeleport:z.boolean(),automaticDash:z.boolean(),
 enemies:z.array(enemy).max(1000),projectiles:z.array(projectile).max(2000),drops:z.array(entity.extend({exp:n,gold:n,born:n,itemId:item.optional(),heal:n.optional(),level:n.optional(),count:n.optional()})).max(10000),effects:z.array(effect).max(2000),
 tao:z.object({poisonMode:z.enum(['green','red']),healPriority:z.enum(['self','pet']),healing:z.record(z.string(),n),buffs:z.record(z.string(),z.object({invisibleUntil:n,visibleUntil:n,invisibleSource:skillId.optional(),detectionRadius:n,armorUntil:n,armorPower:n,ghostUntil:n,ghostPower:n}).strict())}).strict(),survival,
}).strict();
export const survivorSaveSchema=z.object({version:z.literal(1),savedAt:z.number().finite(),nextId:id,rngState:z.number().int(),state:stateSchema}).strict().refine(v=>{
 const actors=[...v.state.enemies,...v.state.pets,...v.state.projectiles,...v.state.drops,...v.state.effects];
 const {branches,legacyPace,evolved,charms,meteors}=v.state.survival;
 if(legacyPace&&Object.values(branches).includes('alt'))return false;
 if(v.state.survival.moonReturn&&(!evolved.includes('cleave')||branches.cleave!=='alt'))return false;
 if(meteors.length&&!evolved.includes('explosion'))return false;
 const s=v.state.survival;
 if(s.tracked&&(s.evolved.includes(s.tracked)||!EVOLUTIONS[s.tracked]))return false;
 if(branches.lightning==='alt'&&(s.classicDragon||evolved.includes('lightning')&&!charms.haste))return false;
 if(s.bolts.length&&(branches.lightning!=='alt'||!evolved.includes('lightning')))return false;
 if(branches.cleave==='alt'&&evolved.includes('cleave')&&!charms.haste)return false;
 if(branches.skeleton==='alt'&&evolved.includes('skeleton')&&!charms.life)return false;
 const challenge=v.state.survival.challenge;
 if(challenge.ward){
  if(challenge.status==='idle'||challenge.enemyId!==0)return false;
  if((challenge.status==='won')!==(challenge.ward.held===WARD_SECONDS))return false;
 }else{
  if(challenge.status!=='idle'&&(challenge.enemyId<1||challenge.enemyId>=v.nextId))return false;
  if(challenge.status==='active'&&!v.state.enemies.some(e=>e.id===challenge.enemyId&&e.hp>0))return false;
 }
 return v.state.survival.suppliesBought<=v.state.survival.supplyBosses.length&&actors.every(a=>a.id<v.nextId)&&v.state.projectiles.every(p=>p.majorSource===undefined||p.majorSource<v.nextId)&&new Set(actors.map(a=>a.id)).size===actors.length&&new Set(v.state.skills.map(s=>s.id)).size===v.state.skills.length&&v.state.survival.evolved.every(id=>v.state.skills.some(s=>s.id===id&&s.rank>=evolutionRank(v.state.survival.legacyPace)));
});
export type SurvivorSave=z.infer<typeof survivorSaveSchema>;
export function snapshotSurvival(g:Game,nextId:number):SurvivorSave|null{
 if(!g.survivorMode||g.mode!=='normal'||!['battle','upgrade','paused'].includes(g.phase)||g.result)return null;
 const state=Object.fromEntries(Object.keys(stateSchema.shape).map(k=>[k,g[k as keyof Game]]));
 return survivorSaveSchema.parse({version:1,savedAt:Date.now(),nextId,rngState:g.rng.seed,state});
}
export function parseSurvivalSave(raw:unknown):SurvivorSave|null{const r=survivorSaveSchema.safeParse(raw);return r.success?r.data:null;}
export function readSurvivalSave(storage:Pick<Storage,'getItem'>):SurvivorSave|null{
 try{
  const raw=JSON.parse(storage.getItem(SURVIVOR_SAVE_KEY)??'null');
  return raw?.version===2?parseSurvivalSave(raw.current)??parseSurvivalSave(raw.reserve):parseSurvivalSave(raw);
 }catch{return null;}
}
