import { expect, it } from "vitest";
import { Game } from "../src/game";
import { survivalDeath, survivalTick, survivalChoices, survivalBonuses } from "../src/survivor";
import { evolutionReadiness } from "../src/survivor-evolutions";
import { compassBearing } from "../src/encounters";

function arena() {
  const g = new Game();
  g.survivorMode = true;
  g.start("normal", 176, "wizard");
  g.survival.spawnAt = g.survival.eliteAt = g.survival.bossAt = 999;
  return g;
}

function chest(g: Game) {
  const e = g.spawnEnemy("orc");
  Object.assign(e, { elite: true, x: g.player.x + 76, y: g.player.y, hp: 0 });
  survivalDeath(g, e);
  g.enemies = [];
}

it("gives a chest per elite, starting gold at 02:00, without a summon loophole", () => {
  const g = arena();
  g.clock = 119.99;
  chest(g);
  g.clock = 120;
  chest(g);
  chest(g);
  survivalDeath(g, g.spawnEnemy("boss"));
  survivalDeath(g, g.spawnEnemy("boss", true));
  expect(g.survival.chests.map((c) => c.eligible)).toEqual([false, true, true, true]);
  expect(g.survival.eliteDefeats).toBe(3);
});

it("keeps an early gold chest through reload and spends it exactly once when the recipe is ready", () => {
  const g = arena();
  g.clock = 121;
  chest(g);
  survivalTick(g);
  expect(g.survival.chests).toHaveLength(0);
  expect(g.survival.storedEvolution).toBe(true);
  expect(g.phase).toBe("battle");
  const h = new Game();
  expect(h.resumeSurvival(g.snapshotSurvival())).toBe(true);
  h.pause();
  const s = h.skills[0];
  s.rank = evolutionReadiness(h, s.id)!.requiredRank;
  Object.assign(s, survivalBonuses(s));
  survivalTick(h);
  expect(h.survival.storedEvolution).toBe(true);
  h.phase = "upgrade";
  h.choices = survivalChoices(h);
  h.choose("p:flame");
  h.step(0.01);
  expect(h.survival.evolved).toEqual(["fireball"]);
  expect(h.survival.storedEvolution).toBe(false);
  expect(h.phase).toBe("paused");
  expect(new Game().resumeSurvival(h.snapshotSurvival())).toBe(true);
  h.pause();
  h.step(0.01);
  expect(h.phase).toBe("battle");
});

it("uses spare gold for normal choices without losing the saved chest", () => {
  const g = arena();
  g.clock = 130;
  chest(g);
  chest(g);
  survivalTick(g);
  survivalTick(g);
  expect(g.survival.storedEvolution).toBe(true);
  expect(g.phase).toBe("upgrade");
  expect(g.choices).toHaveLength(3);
  expect(g.choices.every((c) => !c.id.startsWith("evo:"))).toBe(true);
});

it("consumes a stored chest once even across a saved multi-recipe prompt", () => {
  const g = arena();
  g.survival.storedEvolution = true;
  g.skills.push(g.newSkill("lightning"));
  for (const s of g.skills) {
    s.rank = 8;
    Object.assign(s, survivalBonuses(s));
  }
  g.survival.charms = { flame: 1, area: 1 };
  survivalTick(g);
  expect(g.choices.map((c) => c.id)).toEqual(["evo:fireball", "evo:lightning"]);
  const h = new Game();
  expect(h.resumeSurvival(g.snapshotSurvival())).toBe(true);
  h.choose("evo:lightning");
  h.pause();
  survivalTick(h);
  expect(h.survival.evolved).toEqual(["lightning"]);
  expect(h.phase).toBe("battle");
});

it("offers a main attack and surfaces the matching charm from rank four", () => {
  const g = arena();
  g.skills.push(g.newSkill("ice"));
  for (let i = 1; i <= 5; i++) {
    g.skills[0].rank = i;
    const ids = survivalChoices(g).map((c) => c.id);
    expect(ids).toContain("s:fireball");
    if (i >= 4) expect(ids).toContain("p:flame");
  }
});

it("keeps the old spawn-time cutoff and no reserve for a twenty-minute save", () => {
  const g = arena();
  g.survival.legacyPace = true;
  const e = g.spawnEnemy("boss");
  e.born = 479;
  g.clock = 490;
  survivalDeath(g, e);
  expect(g.survival.chests[0].eligible).toBe(false);
  const save = JSON.parse(JSON.stringify(g.snapshotSurvival()));
  delete save.state.survival.storedEvolution;
  const h = new Game();
  expect(h.resumeSurvival(save)).toBe(true);
  expect(h.survival.storedEvolution).toBe(false);
});

it("reports the direction toward the drop in screen coordinates", () => {
  expect(compassBearing(1, -1)).toEqual({ arrow: "↗", direction: "东北" });
  expect(compassBearing(-10, 0)).toEqual({ arrow: "←", direction: "西" });
});
