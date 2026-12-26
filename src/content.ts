import { z } from "zod";
import draft from "../docs/design-data-V0.9.json";

export { SKILLS, skillSchema, getSkill } from "./spells";
export type { SkillId } from "./spells";
export type StatKey =
  | "dc_min"
  | "dc_max"
  | "mc_min"
  | "mc_max"
  | "sc_min"
  | "sc_max"
  | "def_min"
  | "def_max"
  | "mdef_min"
  | "mdef_max"
  | "accuracy"
  | "agility"
  | "luck"
  | "dc_bonus_pct"
  | "sc_bonus_pct"
  | "all_damage_pct"
  | "summon_hp"
  | "summon_damage"
  | "healing_received"
  | "hp_max"
  | "hp_regen"
  | "hp_on_kill"
  | "lifesteal"
  | "mc_flat"
  | "mc_bonus_pct"
  | "def_flat"
  | "mdef_flat"
  | "move_speed"
  | "pickup_radius"
  | "cooldown_reduction"
  | "skill_radius"
  | "duration"
  | "exp_gain"
  | "gold_gain"
  | "crit_chance"
  | "crit_mult"
  | "dodge"
  | "projectile_speed"
  | "detection_range";
// Acquisition range is separate from projectile travel and area radius.
export type Bonuses = Partial<Record<StatKey, number>>;
export const STAT_NAMES: Record<StatKey, string> = {
  dc_min: "攻击下限",
  dc_max: "攻击上限",
  mc_min: "魔法下限",
  mc_max: "魔法上限",
  sc_min: "道术下限",
  sc_max: "道术上限",
  def_min: "防御下限",
  def_max: "防御上限",
  mdef_min: "魔御下限",
  mdef_max: "魔御上限",
  accuracy: "准确",
  agility: "敏捷",
  luck: "幸运",
  dc_bonus_pct: "物理伤害",
  sc_bonus_pct: "道术伤害",
  all_damage_pct: "全部伤害",
  summon_hp: "召唤生命",
  summon_damage: "召唤伤害",
  healing_received: "治疗加成",
  hp_max: "生命",
  hp_regen: "生命回复",
  hp_on_kill: "击杀回复",
  lifesteal: "生命偷取",
  mc_flat: "魔法",
  mc_bonus_pct: "魔法伤害",
  def_flat: "防御",
  mdef_flat: "魔御",
  move_speed: "移动速度",
  pickup_radius: "拾取范围",
  cooldown_reduction: "冷却缩减",
  skill_radius: "技能范围",
  duration: "持续时间",
  exp_gain: "经验获取",
  gold_gain: "金币获取",
  crit_chance: "暴击",
  crit_mult: "暴击倍率",
  dodge: "闪避",
  projectile_speed: "弹速",
  detection_range: "侦测距离",
};
export const itemSchema = z.object({
  id: z.string(),
  name: z.string(),
  kind: z.enum(["equipment", "passive", "heal"]),
  price: z.number().int().positive(),
  tier: z.number().int().min(1).max(4),
  stats: z.record(z.string(), z.number()),
  classId: z.enum(["wizard", "warrior", "taoist"]).optional(),
  slot: z.string().optional(),
  maxCount: z.number().positive().nullable(),
  icon: z.string().optional(),
  description: z.string(),
});
export type Item = z.infer<typeof itemSchema> & { stats: Bonuses };
export const SLOT_KEYS = [
  "weapon",
  "armor",
  "helmet",
  "necklace",
  "braceletL",
  "braceletR",
  "ringL",
  "ringR",
] as const;
export type Slot = (typeof SLOT_KEYS)[number];
export const SLOT_NAMES: Record<Slot, string> = {
  weapon: "武器",
  armor: "衣服",
  helmet: "头盔",
  necklace: "项链",
  braceletL: "左手镯",
  braceletR: "右手镯",
  ringL: "左戒指",
  ringR: "右戒指",
};
const slotMap: Record<string, string> = {
  武器: "weapon",
  衣服: "armor",
  头盔: "helmet",
  项链: "necklace",
  手镯: "bracelet",
  戒指: "ring",
};
const equipmentNames = [
  "海魂",
  "偃月",
  "魔杖",
  "骨玉权杖",
  "乌木剑",
  "布衣",
  "魔法长袍",
  "恶魔长袍",
  "魔法头盔",
  "青铜头盔",
  "玻璃戒指",
  "六角戒指",
  "金项链",
  "白金项链",
  "铁手镯",
  "黑檀手镯",
  "骷髅头盔",
  "蛇眼戒指",
  "魅力戒指",
  "紫碧螺",
  "思贝儿手镯",
  "放大镜",
  "生命项链",
];
// Preserve previously shipped item identities; append new equipment by name.
const originalEquipment = draft.equipmentProposals.filter((x) =>
  equipmentNames.includes(x.name),
);
const extraNames = [
  "木剑",
  "匕首",
  "青铜剑",
  "短剑",
  "铁剑",
  "青铜斧",
  "罗刹",
  "八荒",
  "凌风",
  "破魂",
  "斩马刀",
  "修罗",
  "凝霜",
  "炼狱",
  "井中月",
  "裁决之杖",
  "屠龙",
  "怒斩",
  "重盔甲",
  "战神盔甲",
  "天魔神甲",
  "圣战宝甲",
  ...draft.equipmentProposals
    .filter((x) => x.class === "道士")
    .map((x) => x.name),
];
const equipment: Item[] = [
  ...originalEquipment,
  ...draft.equipmentProposals.filter((x) => extraNames.includes(x.name)),
].map((x, i) => {
  const stats: Bonuses = {};
  const prefixes = {
    DC: "dc",
    MC: "mc",
    SC: "sc",
    DEF: "def",
    MDEF: "mdef",
  } as const;
  for (const m of x.stats.matchAll(/\b(DC|MC|SC|DEF|MDEF) (\d+)–(\d+)/g)) {
    const prefix = prefixes[m[1] as keyof typeof prefixes];
    stats[`${prefix}_min`] = Number(m[2]);
    stats[`${prefix}_max`] = Number(m[3]);
  }
  for (const [label, key] of [
    ["幸运", "luck"],
    ["准确", "accuracy"],
    ["敏捷", "agility"],
  ] as const) {
    const match = x.stats.match(new RegExp(label + " *\\+?(\\d+)"));
    if (match) stats[key] = Number(match[1]);
  }
  const clothes = x.slot === "衣服";
  return itemSchema.parse({
    id: i < originalEquipment.length ? `equip-${i}` : `equip-extra-${x.name}`,
    name: x.name,
    kind: "equipment",
    price: x.price,
    tier: x.tier,
    classId: (
      { 法师: "wizard", 战士: "warrior", 道士: "taoist" } as Record<
        string,
        string
      >
    )[x.class],
    slot: slotMap[x.slot],
    stats,
    maxCount: null,
    icon: "item/" + x.name + (clothes ? "（男）" : ""),
    description: x.stats + " · 本项目设计值",
  }) as Item;
});
const passiveKeys: StatKey[] = [
  "pickup_radius",
  "move_speed",
  "hp_max",
  "hp_regen",
  "mc_bonus_pct",
  "cooldown_reduction",
  "skill_radius",
  "duration",
  "projectile_speed",
  "exp_gain",
  "gold_gain",
  "def_flat",
  "mdef_flat",
  "crit_chance",
  "crit_mult",
  "dodge",
];
const passiveDrafts = [
  ...draft.passiveItemProposals.filter((x) =>
    passiveKeys.includes(x[1] as StatKey),
  ),
  ...draft.passiveItemProposals.filter((x) =>
    ["dc_bonus_pct", "all_damage_pct"].includes(String(x[1])),
  ),
  ...draft.passiveItemProposals.filter((x) =>
    ["sc_bonus_pct", "summon_damage", "summon_hp", "healing_received"].includes(
      String(x[1]),
    ),
  ),
  // Append to preserve the IDs already stored in historical runs.
  ...draft.passiveItemProposals.filter(x=>["hp_on_kill","lifesteal"].includes(String(x[1]))),
  ["洞察强化","detection_range",20,125,3,"普通"],
];
const passives: Item[] = passiveDrafts.map(
  (x, i) =>
    itemSchema.parse({
      id: `passive-${i}`,
      name: x[0],
      kind: "passive",
      price: x[3],
      tier: x[5] === "史诗" ? 3 : x[5] === "稀有" ? 2 : 1,
      stats: { [String(x[1])]: Number(x[2]) },
      maxCount: Number(x[4]) === 99 ? null : Number(x[4]),
      description: x[1]==="hp_on_kill" ? "击杀回复 +0.2点 · 共享0.1秒冷却、每秒上限5点 · 最多5件" :
        x[1]==="lifesteal" ? "自身有效伤害的1%转为生命，法术按1/3计；宝宝与处决不吸血 · 最多3件" :
        `${STAT_NAMES[x[1] as StatKey]} +${x[2]}${["hp_max", "def_flat", "mdef_flat"].includes(String(x[1])) ? "" : x[1] === "hp_regen" ? "/秒" : x[1] === "crit_mult" ? "倍" : "%"} · ${Number(x[4]) === 99 ? "可重复叠加" : `最多 ${x[4]} 件`}`,
    }) as Item,
);
export const ITEMS: Item[] = [
  ...equipment,
  ...passives,
  {
    id: "heal",
    name: "金创药",
    kind: "heal",
    price: 45,
    tier: 1,
    stats: {},
    maxCount: null,
    description: "立刻恢复 35 点生命。",
  },
];
export const WAVE_BUDGET = [
  35, 48, 69, 95, 125, 158, 194, 233, 273, 316, 361, 408,
];
// Later chapters spend their threat budget on fewer, tougher enemies. Rewards
// compensate for that lower count without changing the GDD monster HP/damage.
export const CHAPTER_PRESSURE = { biche:1, mine:1.7, woma:2.8, zuma:3.8, mengzhong:3.2,centipede:3.5,stone:3.8,redmoon:4.2,bairimen:3.5,shimu:4 };
export const FIELD_ROSTER:Partial<Record<MapId,string[]>>={
 mine:['black_maggot'],stone:['black_maggot'],centipede:['black_maggot'],
 woma:['moth'],zuma:['moth','boss_ox'],shimu:['moth'],
 redmoon:['boss_kong','boss_blood'],bairimen:['boss_blood','boss_kong'],mengzhong:['boss_ox'],
};
export const NATIVE_ELITES = ["boss_kong","boss_blood","boss_ox","orcBrave","womaBrave","giantBug","evilPincer","evilSnake","oneEyeSpider"];
export function waveSpawnBudget(mapId:MapId,wave:number,trial=false) {
  return Math.max(1,Math.ceil(WAVE_BUDGET[wave-1]/CHAPTER_PRESSURE[mapId]*(trial ? 0.7 : 1)));
}
export const MONSTERS = [
  {id:"black_maggot",name:"黑色恶蛆",hp:65,damage:7,speed:85,exp:5},
  {id:"moth",name:"楔蛾",hp:86,damage:9,speed:54,exp:7},
  {id:"boss_kong",name:"血金刚",hp:610,damage:24,speed:62,exp:36},
  {id:"boss_blood",name:"灰血恶魔",hp:580,damage:23,speed:52,exp:35},
  {id:"boss_ox",name:"潘夜牛魔王",hp:550,damage:22,speed:56,exp:34},
  { id: "scarecrow", name: "稻草人", hp: 18, damage: 1, speed: 32, exp: 2 },
  { id: "cat", name: "多钩猫", hp: 22, damage: 2, speed: 54, exp: 2 },
  { id: "rakecat", name: "钉耙猫", hp: 26, damage: 3, speed: 48, exp: 3 },
  { id: "orc", name: "半兽人", hp: 42, damage: 4, speed: 40, exp: 4 },
  { id: "orcWarrior", name: "半兽战士", hp: 65, damage: 6, speed: 42, exp: 6 },
  { id: "spider", name: "毒蜘蛛", hp: 34, damage: 4, speed: 33, exp: 4 },
  { id: "orcBrave", name: "半兽勇士", hp: 280, damage: 14, speed: 55, exp: 20 },
  { id: "zombie", name: "僵尸", hp: 110, damage: 10, speed: 26, exp: 5 },
  { id: "skeleton", name: "骷髅", hp: 50, damage: 6, speed: 44, exp: 3 },
  { id: "skeletonWarrior", name: "骷髅战士", hp: 70, damage: 8, speed: 44, exp: 5 },
  { id: "skeletonArcher", name: "骷髅弓箭手", hp: 60, damage: 7, speed: 30, exp: 5 },
  { id: "caveMaggot", name: "洞蛆", hp: 26, damage: 3, speed: 65, exp: 3 },
  { id: "corpseKing", name: "尸王", hp: 1250, damage: 22, speed: 45, exp: 80 },
  { id: "boss", name: "骷髅精灵", hp: 950, damage: 18, speed: 58, exp: 60 },
  { id: "womaWarrior", name: "沃玛战士", hp: 95, damage: 9, speed: 46, exp: 6 },
  { id: "womaBrave", name: "沃玛勇士", hp: 140, damage: 13, speed: 48, exp: 12 },
  { id: "flameWoma", name: "火焰沃玛", hp: 90, damage: 12, speed: 35, exp: 7 },
  { id: "womaLord", name: "沃玛教主", hp: 1800, damage: 25, speed: 50, exp: 100 },
  { id: "zumaGuard", name: "祖玛卫士", hp: 165, damage: 14, speed: 42, exp: 8 },
  { id: "zumaArcher", name: "祖玛弓箭手", hp: 85, damage: 10, speed: 30, exp: 7 },
  { id: "zumaStatue", name: "祖玛雕像", hp: 120, damage: 10, speed: 45, exp: 8 },
  { id: "zumaLord", name: "祖玛教主", hp: 2500, damage: 30, speed: 52, exp: 130 },
  {id:"giantBug",name:"巨型多角虫",hp:360,damage:16,speed:43,exp:24},
  {id:"centipede",name:"洞穴蜈蚣",hp:85,damage:8,speed:48,exp:6},
  {id:"pincer",name:"钳虫",hp:125,damage:12,speed:39,exp:7},
  {id:"evilPincer",name:"邪恶钳虫",hp:600,damage:21,speed:43,exp:35},
  {id:"chulong",name:"触龙神",hp:2600,damage:29,speed:0,exp:135},
  {id:"redBoar",name:"红野猪",hp:110,damage:12,speed:41,exp:7},
  {id:"blackBoar",name:"黑野猪",hp:145,damage:14,speed:38,exp:8},
  {id:"whiteBoar",name:"白野猪",hp:2300,damage:28,speed:45,exp:120},
  {id:"scorpionSnake",name:"蝎蛇",hp:105,damage:12,speed:47,exp:7},
  {id:"evilSnake",name:"邪恶毒蛇",hp:550,damage:22,speed:50,exp:33},
  {id:"moonSpider",name:"月魔蜘蛛",hp:120,damage:13,speed:65,exp:8},
  {id:"oneEyeSpider",name:"独眼蜘蛛",hp:650,damage:25,speed:34,exp:40},
  {id:"tianlangSpider",name:"天狼蜘蛛",hp:150,damage:15,speed:46,exp:9},
  {id:"redMoon",name:"赤月恶魔",hp:3000,damage:32,speed:0,exp:150},
  {id:"overlord",name:"霸王教主",hp:2300,damage:27,speed:48,exp:120},
];
export const STATIONARY_MONSTERS=["chulong","redMoon"];
export const isBossKind = (kind: string) => ["boss", "corpseKing", "womaLord", "zumaLord","chulong","whiteBoar","redMoon","overlord"].includes(kind);
export const EXPANSION_RANGED=["moth","moonSpider","evilSnake","oneEyeSpider"];
export const getItem = (id: string) => {
  const item = ITEMS.find((x) => x.id === id);
  if (!item) throw new Error("Unknown item: " + id);
  return item;
};
// Original map objects, placed as a small arena rather than the historical map layout.
export const SCENERY = [
  { id: "deadwood", x: 780, y: 580, r: 15 },
  { id: "deadwood", x: 1460, y: 920, r: 15 },
  { id: "deadwood", x: 1740, y: 420, r: 15 },
  { id: "deadwood", x: 360, y: 1100, r: 15 },
  { id: "sign", x: 1180, y: 470, r: 12 },
  { id: "sign", x: 680, y: 1140, r: 12 },
  { id: "shrub", x: 1350, y: 620, r: 10 },
  { id: "shrub", x: 930, y: 1040, r: 10 },
  { id: "shrub", x: 1840, y: 1050, r: 10 },
  { id: "shrub", x: 380, y: 650, r: 10 },
  { id: "shrub", x: 1520, y: 350, r: 10 },
  { id: "shrub", x: 780, y: 300, r: 10 },
];

// ---------------------------------------------------------------------------
// Chapter map data (GDD §11). Each chapter has its own scenery obstacle set
// and monster pool; chapters are unlocked out-of-run with Mafa Crystals.
// ---------------------------------------------------------------------------
export type MapId = "biche" | "mine" | "woma" | "zuma" | "mengzhong" | "centipede" | "stone" | "redmoon" | "bairimen" | "shimu";

export const MAP_IDS: MapId[] = ["biche", "mine", "woma", "zuma","mengzhong","centipede","stone","redmoon","bairimen","shimu"];
export const PLAYABLE_MAP_IDS: MapId[] = [...MAP_IDS];

export const MAP_SCENERY: Record<MapId, typeof SCENERY> = {
  biche: SCENERY,
  mine: [
    // 矿洞：更多岩石障碍，狭窄通道
    { id: "rock", x: 500, y: 500, r: 22 },
    { id: "rock", x: 1700, y: 500, r: 22 },
    { id: "rock", x: 500, y: 1100, r: 22 },
    { id: "rock", x: 1700, y: 1100, r: 22 },
    { id: "rock", x: 1104, y: 800, r: 28 },
    { id: "rock", x: 1104, y: 280, r: 28 },
    { id: "rock", x: 300, y: 768, r: 20 },
    { id: "rock", x: 1908, y: 768, r: 20 },
  ],
  zuma: [
    // 沃玛/祖玛：祭坛墙体与断桥，房间边缘
    { id: "altar", x: 500, y: 500, r: 20 },
    { id: "altar", x: 1700, y: 500, r: 20 },
    { id: "altar", x: 500, y: 1100, r: 20 },
    { id: "altar", x: 1700, y: 1100, r: 20 },
    { id: "altar", x: 1104, y: 300, r: 30 },
    { id: "altar", x: 1104, y: 1236, r: 30 },
    { id: "pillar", x: 300, y: 500, r: 18 },
    { id: "pillar", x: 1908, y: 500, r: 18 },
    { id: "pillar", x: 300, y: 1036, r: 18 },
    { id: "pillar", x: 1908, y: 1036, r: 18 },
  ],
  woma: [
    { id: "pillar", x: 700, y: 500, r: 20 },
    { id: "pillar", x: 1500, y: 1000, r: 20 },
  ],
  mengzhong:[],centipede:[],stone:[],redmoon:[],bairimen:[],shimu:[],
};

export const MAPS: Record<MapId, { id: MapId; name: string; theme: string; monsterPool: string[]; boss: string; unlockCost: number }> = {
  biche: {
    id: "biche",
    name: "比奇郊外",
    theme: "草地、林地、村口；开阔通道，适合新手走位",
    monsterPool: ["scarecrow", "cat", "rakecat", "orc", "orcWarrior", "spider", "orcBrave"],
    boss: "boss",
    unlockCost: 0,
  },
  mine: {
    id: "mine",
    name: "矿洞与骷髅洞",
    theme: "狭窄走廊、坍塌岩石、转角；远程压制与圣言克制",
    monsterPool: ["skeleton", "caveMaggot", "zombie", "skeletonWarrior", "skeletonArcher"],
    boss: "corpseKing",
    unlockCost: 3,
  },
  woma: {
    id: "woma",
    name: "沃玛神殿",
    theme: "神殿石柱与祭坛；火焰弹、冲锋与教主连续冲击",
    monsterPool: ["womaWarrior", "flameWoma", "womaBrave"],
    boss: "womaLord",
    unlockCost: 6,
  },
  zuma: {
    id: "zuma",
    name: "祖玛神殿",
    theme: "祭坛墙体、断桥、房间边缘；混合远近，高压Boss",
    monsterPool: ["zumaGuard", "zumaArcher", "zumaStatue"],
    boss: "zumaLord",
    unlockCost: 9,
  },
  mengzhong:{id:"mengzhong",name:"盟重土城",theme:"沙漠土城原图：黄沙、城墙与石路；巨型多角虫与霸王教主来袭",monsterPool:["centipede","pincer","scorpionSnake","giantBug"],boss:"overlord",unlockCost:12},
  centipede:{id:"centipede",name:"蜈蚣洞",theme:"原版虫洞的曲折石壁与窄道；邪恶钳虫突进，触龙神驻地喷毒",monsterPool:["centipede","pincer","scorpionSnake","evilPincer"],boss:"chulong",unlockCost:15},
  stone:{id:"stone",name:"石阁地宫",theme:"原版石阁一层：砌石房间、甬道与台阶；红黑野猪与白野猪首领",monsterPool:["redBoar","blackBoar","scorpionSnake","evilSnake"],boss:"whiteBoar",unlockCost:18},
  redmoon:{id:"redmoon",name:"赤月山谷",theme:"原版赤月一层的岩窟、碎石与交错通道；月魔／天狼蜘蛛与赤月恶魔",monsterPool:["moonSpider","tianlangSpider","spider","oneEyeSpider"],boss:"redMoon",unlockCost:21},
  bairimen:{id:"bairimen",name:"白日门",theme:"白日门原生地图的城墙、庭院与密林；半兽勇士与蛛群来袭，迎战赤月恶魔。怪潮与首领编排为幸存者玩法改编。",monsterPool:["orc","orcWarrior","spider","moonSpider","orcBrave"],boss:"redMoon",unlockCost:24},
  shimu:{id:"shimu",name:"石墓一层",theme:"原生石墓一层的岩壁、石柱与交错古道；红黑野猪、蝎蛇与邪恶毒蛇，白野猪守住深处。",monsterPool:["redBoar","blackBoar","scorpionSnake","evilSnake"],boss:"whiteBoar",unlockCost:27},
} as const;
