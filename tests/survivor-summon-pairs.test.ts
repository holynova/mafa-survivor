import { expect, it } from "vitest";
import { Game } from "../src/game";
import { skillMetrics } from "../src/skill-metrics";
import { survivalBonuses, survivalGrowth } from "../src/survivor";
import { summonCapacity } from "../src/taoist";

function setup(rank = 1) {
  const g = new Game();
  g.survivorMode = true;
  g.start("normal", 176, "taoist", false, "biche", "skeleton");
  g.survival.spawnAt = 999;
  const s = g.skills[0],
    beast = g.newSkill("beast");
  g.skills.push(beast);
  s.rank = rank;
  Object.assign(s, survivalBonuses(s));
  s.cd = beast.cd = 0;
  return { g, s, beast };
}

it.each([
  [1, 2],
  [3, 2],
  [4, 4],
  [7, 4],
  [8, 6],
])("rank %i grants %i skeleton slots in pairs", (rank, cap) => {
  const { g, s } = setup(rank);
  expect(summonCapacity(g, s).cap).toBe(cap);
  expect(skillMetrics(g, s)).toContain("上限" + cap + "只");
  for (let count = 2; count <= cap; count += 2) {
    g.cast(s);
    expect(g.pets).toHaveLength(count);
    expect(s.cd).toBeGreaterThan(0);
    g.cast(s);
    expect(g.pets).toHaveLength(count);
    s.cd = 0;
  }
  g.cast(s);
  expect(g.pets).toHaveLength(cap);
  expect(s.cd).toBe(0);
});

it("only replaces the missing beast when the cooldown expires", () => {
  const { g, beast } = setup();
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

it("reserves space for both types and restores all eight allies and cooldowns", () => {
  const { g, s, beast } = setup(8);
  g.cast(beast);
  for (let i = 0; i < 3; i++) {
    s.cd = 0;
    g.cast(s);
  }
  expect(new Set(g.pets.map((p) => p.id)).size).toBe(8);
  for (const p of g.pets)
    for (const q of g.pets) if (p !== q) expect(Math.hypot(p.x - q.x, p.y - q.y)).toBeGreaterThan(28);
  const h = new Game();
  expect(h.resumeSurvival(g.snapshotSurvival())).toBe(true);
  expect(h.pets.map((p) => p.id)).toEqual(g.pets.map((p) => p.id));
  expect(h.skills.map((s) => s.cd)).toEqual(g.skills.map((s) => s.cd));
  expect(h.skills.every((s) => summonCapacity(h, s).full)).toBe(true);
});

it("supports a partial pair on tight terrain and does not charge cooldown for a failed cast", () => {
  const { g, s } = setup();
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
  expect(survivalGrowth("skeleton")[3].label).toContain("2→4");
  expect(survivalGrowth("skeleton")[7].label).toContain("4→6");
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
