import type {SkillId} from './spells';
import type {GrowthStep} from './skill-growth';
// Both packs have independent slots. Keep count and attack gains on the
// same steps the upgrade cards show. Haste and breath angle follow classic ranks.
const skeleton:GrowthStep[]=[
 {label:'召唤1只骷髅，基础生命110',add:{}},
 {label:'骷髅 1→2只，伤害+6%，生命+15%',add:{count:1,summonPower:6,summonHP:15}},
 {label:'骷髅 2→3只，伤害+6%',add:{count:1,summonPower:6}},
 {label:'骷髅 3→4只，伤害+6%',add:{count:1,summonPower:6}},
 {label:'骷髅 4→5只，伤害+6%，补召冷却−10%',add:{count:1,summonPower:6,localCDR:10}},
 {label:'骷髅 5→6只，伤害+6%，生命+20%，攻击间隔−10%',add:{count:1,summonPower:6,summonHP:20,petHaste:10}},
 {label:'骷髅 6→7只，伤害+6%，生命+25%',add:{count:1,summonPower:6,summonHP:25}},
 {label:'骷髅 7→8只，伤害+9%',add:{count:1,summonPower:9}},
];
const beast:GrowthStep[]=[
 {label:'召唤1只神兽，生命270，喷火长140px、张角72°',add:{}},
 {label:'喷火伤害+6%，生命+15%',add:{summonPower:6,summonHP:15}},
 {label:'神兽 1→2只，伤害+6%，喷火张角+15%',add:{count:1,summonPower:6,flameAngle:15}},
 {label:'喷火伤害+8%，喷火长度+15%',add:{summonPower:8,radius:15}},
 {label:'神兽 2→3只，伤害+8%，生命+20%',add:{count:1,summonPower:8,summonHP:20}},
 {label:'喷火伤害+10%，张角+15%，攻击间隔−10%',add:{summonPower:10,flameAngle:15,petHaste:10}},
 {label:'喷火伤害+10%，喷火长度+20%，生命+20%',add:{summonPower:10,radius:20,summonHP:20}},
 {label:'神兽 3→4只，伤害+12%，补召冷却−15%',add:{count:1,summonPower:12,localCDR:15}},
];
export const SUMMON_GROWTH={skeleton,beast};
/** New-mode ranks 7/8. Keep increments explicit so preview and combat share one track. */
export const SURVIVAL_LATE_GROWTH:Record<SkillId,readonly [GrowthStep,GrowthStep]>={
 fireball:[{label:'弹速+20%；威力+10%',add:{speed:20,power:10}},{label:'最多4发；冷却−5%',add:{count:1,localCDR:5}}],
 lightning:[{label:'威力+20%',add:{power:20}},{label:'最多4个目标；冷却−5%',add:{count:1,localCDR:5}}],
 firewall:[{label:'半径+15%；持续→9秒',add:{radius:15,duration:100/6}},{label:'每次最多4片；同存5片',add:{count:1}}],
 shield:[{label:'持续→8秒',add:{duration:100/6}},{label:'减伤→40%；冷却−10%',add:{shieldReduction:5,localCDR:10}}],
 repulse:[{label:'击退距离+20%；半径+10%',add:{knockback:20,radius:10}},{label:'冷却−15%',add:{localCDR:15}}],
 hellfire:[{label:'长度→336px（受侦测距离限制）',add:{range:48}},{label:'宽度+20%；威力+15%',add:{radius:20,power:15}}],
 bigfireball:[{label:'弹速+25%；威力+15%',add:{speed:25,power:15}},{label:'最多3发',add:{count:1}}],
 teleport:[{label:'落点优选→90%；冷却−5%',add:{chance:5,localCDR:5}},{label:'最小距离→280px；冷却−10%',add:{range:40,localCDR:10}}],
 explosion:[{label:'半径+20%',add:{radius:20}},{label:'威力+25%；冷却−5%',add:{power:25,localCDR:5}}],
 beam:[{label:'贯通宽度+25%',add:{radius:25}},{label:'威力+25%；冷却−5%',add:{power:25,localCDR:5}}],
 nova:[{label:'半径+20%',add:{radius:20}},{label:'威力+25%；冷却−10%',add:{power:25,localCDR:10}}],
 holy:[{label:'成功率+10个百分点',add:{chance:10}},{label:'最多4个目标；冷却−5%',add:{count:1,localCDR:5}}],
 ice:[{label:'半径+20%；威力+10%',add:{radius:20,power:10}},{label:'冷却−15%',add:{localCDR:15}}],
 charm:[{label:'成功率+10个百分点；宝宝生命+20%',add:{chance:10,summonHP:20}},{label:'宝宝伤害+30%；补充冷却−10%',add:{summonPower:30,localCDR:10}}],
 swordsmanship:[{label:'准确+5；普攻威力+10%',add:{accuracy:5,power:10}},{label:'普攻威力+25%',add:{power:25}}],
 powerstrike:[{label:'准确+5；附加伤害+15%',add:{accuracy:5,power:15}},{label:'蓄力冷却−15%；附加伤害+10%',add:{localCDR:15,power:10}}],
 thrust:[{label:'长度→240px',add:{range:48}},{label:'威力+25%；冷却−10%',add:{power:25,localCDR:10}}],
 cleave:[{label:'扇角→270°',add:{angle:40}},{label:'半径+20%；威力+15%',add:{radius:20,power:15}}],
 dash:[{label:'距离→288px；击退宽度+10%',add:{range:36,radius:10}},{label:'冷却−15%',add:{localCDR:15}}],
 firesword:[{label:'烈火刀近战距离+8px；附加伤害+10%',add:{range:8,power:10}},{label:'附加伤害+25%；蓄力冷却−10%',add:{power:25,localCDR:10}}],
 heal:[{label:'治疗量+20%',add:{power:20}},{label:'最多治疗4个目标；冷却−10%',add:{count:1,localCDR:10}}],
 spirit:[{label:'准确+5；普攻威力+15%',add:{accuracy:5,power:15}},{label:'普攻威力+25%',add:{power:25}}],
 poison:[{label:'持续→12秒',add:{duration:100/3}},{label:'最多4个目标；冷却−10%',add:{count:1,localCDR:10}}],
 talisman:[{label:'弹速+25%；威力+10%',add:{speed:25,power:10}},{label:'最多4张；冷却−5%',add:{count:1,localCDR:5}}],
 skeleton:[skeleton[6],skeleton[7]],
 invisible:[{label:'发现距离→14px；冷却−5%',add:{chance:4,localCDR:5}},{label:'持续→9秒；冷却−10%',add:{duration:100/6,localCDR:10}}],
 groupInvisible:[{label:'半径→168px；发现距离→16px',add:{range:24,chance:4}},{label:'持续→9秒；冷却−10%',add:{duration:20,localCDR:10}}],
 ghost:[{label:'魔御加成值+20%；半径+15%',add:{power:20,radius:15}},{label:'持续→14秒；冷却−10%',add:{duration:25,localCDR:10}}],
 armor:[{label:'物防加成值+20%；半径+15%',add:{power:20,radius:15}},{label:'持续→14秒；冷却−10%',add:{duration:25,localCDR:10}}],
 reveal:[{label:'最多显示4个目标',add:{count:1}},{label:'显示持续→15秒；冷却−15%',add:{duration:50,localCDR:15}}],
 trap:[{label:'困敌半径+20%',add:{radius:20}},{label:'持续→8秒；冷却−10%',add:{duration:25,localCDR:10}}],
 groupHeal:[{label:'半径+20%；治疗量+10%',add:{radius:20,power:10}},{label:'治疗量+20%；冷却−10%',add:{power:20,localCDR:10}}],
 beast:[beast[6],beast[7]],
};
