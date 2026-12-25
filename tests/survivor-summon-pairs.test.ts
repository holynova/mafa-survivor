import { expect, it } from "vitest";
import { Game } from "../src/game";
import { skillMetrics } from "../src/skill-metrics";
import { chooseSurvival, survivalChoicePool, survivalBonuses, survivalGrowth } from "../src/survivor";
import { summonCapacity } from "../src/taoist";

function setup(rank = 1) {
  const g = new Game();
  g.survivorMode = true;
  g.start("normal", 176, "taoist", false, "biche", "skeleton");
  g.survival.spawnAt = 999;
  const s = g.skills[0],
    beast = g.newSkill("beast",rank);
  g.skills.push(beast);
  s.rank = rank;
  Object.assign(s, survivalBonuses(s));
  s.cd = beast.cd = 0;
  return { g, s, beast };
}

it.each([1,2,3,4,5,6,7,8])("rank %i grows both packs and increases damage",rank=>{
 for(const id of ['skeleton','beast'] as const){
  const {g,s,beast}=setup(rank);
  const skill=id==='skeleton'?s:beast;
  const cap=id==='skeleton'?rank:[1,1,2,2,3,3,3,4][rank-1];
  expect(summonCapacity(g,skill).cap).toBe(cap);
  expect(skillMetrics(g,skill)).toContain('上限'+cap+'只');
  if(rank>1)expect(skill.summonPower).toBeGreaterThan(g.newSkill(id,rank-1).summonPower);
  for(let count=0;count<cap;count+=2){
   g.cast(skill);
   expect(g.pets).toHaveLength(Math.min(cap,count+2));
   expect(skill.cd).toBeGreaterThan(0);
   g.cast(skill);
   expect(g.pets).toHaveLength(Math.min(cap,count+2));
   skill.cd=0;
  }
  g.cast(skill);
  expect(g.pets).toHaveLength(cap);
  expect(skill.cd).toBe(0);
 }
});

it('brings the newly unlocked summon in immediately after a level-up',()=>{
 const {g,s}=setup();
 g.cast(s);
 expect(s.cd).toBeGreaterThan(1);
 g.choices=survivalChoicePool(g);
 g.phase='upgrade';
 chooseSurvival(g,'s:skeleton');
 expect(s.rank).toBe(2);
 expect(s.cd).toBeLessThanOrEqual(.3);
 for(let i=0;i<8;i++)g.step(.05);
 expect(summonCapacity(g,s).owned).toBe(2);
});

it("only replaces the missing beast when the cooldown expires", () => {
  const { g, beast } = setup(3);
  g.cast(beast);
  const survivor = g.pets[1];
  g.pets[0].hp = 0;
  beast.cd = 0.09;
  g.step(0.05);
  expect(summonCapacity(g, beast).owned).toBe(1);
  g.step(0.05);
  expect(summonCapacity(g, beast).owned).toBe(2);
  expect(g.pets).toContain(survivor);
  expect(beast.cd).toBeGreaterThan(0);
});

it("reserves space for both types and restores all twelve allies and cooldowns", () => {
  const { g, s, beast } = setup(8);
  g.cast(beast);
  beast.cd=0;g.cast(beast);
  for (let i = 0; i < 4; i++) {
    s.cd = 0;
    g.cast(s);
  }
  expect(new Set(g.pets.map((p) => p.id)).size).toBe(12);
  for (const p of g.pets)
    for (const q of g.pets) if (p !== q) expect(Math.hypot(p.x - q.x, p.y - q.y)).toBeGreaterThan(28);
  const h = new Game();
  expect(h.resumeSurvival(g.snapshotSurvival())).toBe(true);
  expect(h.pets.map((p) => p.id)).toEqual(g.pets.map((p) => p.id));
  expect(h.skills.map((s) => s.cd)).toEqual(g.skills.map((s) => s.cd));
  expect(h.skills.every((s) => summonCapacity(h, s).full)).toBe(true);
});

it("supports a partial pair on tight terrain and does not charge cooldown for a failed cast", () => {
  const { g, s } = setup(2);
  g.freePoint = () => false;
  g.cast(s);
  expect(s.cd).toBe(0);
  g.freePoint = (x, y) => x === g.player.x + 65 && y === g.player.y;
  g.cast(s);
  expect(g.pets).toHaveLength(1);
  expect(s.cd).toBeGreaterThan(0);
  g.freePoint = () => true;
  s.cd = 0;
  g.cast(s);
  expect(g.pets).toHaveLength(2);
});

it("matches the visible upgrade milestones and keeps classic mode at 2 + 1", () => {
  expect(survivalGrowth("skeleton")[3].label).toContain("3→4");
  expect(survivalGrowth("skeleton")[7].label).toContain("7→8");
  const g = new Game();
  g.start("normal", 176, "taoist");
  const s = g.newSkill("skeleton", 4),
    b = g.newSkill("beast");
  for (const skill of [s, s, s, b, b]) {
    skill.cd = 0;
    g.cast(skill);
  }
  expect(g.pets.map((p) => p.source)).toEqual(["skeleton", "skeleton", "beast"]);
});

it("reconciles old rank-one pairs without healing or respawning them",()=>{
  const {g,s,beast}=setup(3);
  g.cast(s);g.cast(beast);
  g.pets[0].hp=1;
  g.pets[2].hp=1;
  const ids=[g.pets[1].id,g.pets[3].id];
  const cp=g.snapshotSurvival()!;
  for(const skill of cp.state.skills){
    skill.rank=1;
    skill.count=0;
    skill.summonHP=0;
    skill.summonPower=0;
  }
  const h=new Game();
  expect(h.resumeSurvival(cp)).toBe(true);
  expect(h.pets.map(p=>p.id)).toEqual(ids);
  expect(h.skills.map(s=>s.cd)).toEqual(g.skills.map(s=>s.cd));
  expect(h.skills.map(s=>summonCapacity(h,s).cap)).toEqual([1,1]);
});
