import { expect, it } from "vitest";
import { Game } from "../src/game";
import { clipEnemyStep, contactRange, resolveBodyContact, walkPlayer } from "../src/body-contact";
import { damageSourceName } from "../src/damage-taken";

function arena(distance = 42) {
  const g = new Game();
  g.survivorMode = true;
  g.start("normal", 176, "warrior");
  g.survival.spawnAt = 1000;
  g.skills[0].cd = g.basicCD = 100;
  const p = g.player,
    x = p.x,
    y = p.y;
  const e = g.spawnEnemy("orc");
  Object.assign(e, { x: x + distance, y, hp: 999, maxHp: 999, speed: 0, attackCD: 100, damage: 12 });
  g.rng.next = () => 0.99;
  return { g, p, x, y, e };
}

it("stops sustained forward input and deals contact damage before any attack is ready", () => {
  const { g, p, e } = arena(),
    hp = p.hp;
  g.input = { x: 1, y: 0 };
  for (let i = 0; i < 16; i++) g.step(0.05);
  expect(e.x - p.x).toBeCloseTo(24);
  expect(hp - p.hp).toBe(1);
  expect(g.damageTaken.sources["orc:contact"]).toBe(1);
  for (let i = 0; i < 19; i++) g.step(0.05);
  expect(hp - p.hp).toBe(2);
  g.input.x = -1;
  g.step(0.05);
  expect(e.x - p.x).toBeGreaterThan(24);
});

it("cannot tunnel in either direction, even over a long step", () => {
  const { g, p, x, y, e } = arena();
  walkPlayer(g, x + 180, y);
  expect(p.x).toBeCloseTo(e.x - 24);
  const from = e.x;
  e.x = x - 100;
  clipEnemyStep(g, e, from, y);
  expect(e.x).toBeCloseTo(p.x + 24);
  walkPlayer(g, x + 26, y + 16);
  expect(p.y).toBeGreaterThan(y + 12);
  expect(Math.hypot(e.x - p.x, e.y - p.y)).toBeGreaterThanOrEqual(24 - 1e-6);
});

it("blocks a narrow gap, but allows retreat along a wall and passage after kills", () => {
  const { g, p, x, y, e } = arena(35);
  e.y -= 16;
  const other = g.spawnEnemy("orc");
  Object.assign(other, { x: e.x, y: y + 16 });
  g.canStand = (_, py) => py >= y;
  walkPlayer(g, x + 100, y);
  expect(p.x).toBeLessThan(e.x);
  expect(p.y).toBeGreaterThanOrEqual(y);
  walkPlayer(g, x, y - 10);
  expect(p.x).toBeCloseTo(x);
  e.hp = other.hp = 0;
  walkPlayer(g, x + 100, y);
  expect(p.x).toBeCloseTo(x + 100);
});

it("separates overlapping spawns, respects walls, and rolls only once per crowd on dodge", () => {
  const { g, p, e } = arena(0),
    hp = p.hp;
  g.attackLineClear = () => false;
  resolveBodyContact(g);
  expect(p.hp).toBe(hp);
  g.attackLineClear = () => true;
  const boss = g.spawnEnemy("boss");
  Object.assign(boss, { x: p.x, y: p.y + 34, damage: 50 });
  g.rng.next = () => 0;
  resolveBodyContact(g);
  expect(Math.hypot(p.x - e.x, p.y - e.y)).toBeCloseTo(24);
  g.rng.next = () => 0.99;
  resolveBodyContact(g);
  expect(p.hp).toBe(hp);
  g.clock = 1.6;
  resolveBodyContact(g);
  expect(g.damageTaken.sources).toEqual({ "boss:contact": 3 });
});

it("keeps trapped enemies solid but harmless and skips airborne enemies", () => {
  const { g, p, e, x, y } = arena(24),
    hp = p.hp;
  e.trapUntil = 10;
  walkPlayer(g, x + 70, y);
  resolveBodyContact(g);
  expect(p.x).toBeCloseTo(x);
  expect(p.hp).toBe(hp);
  Object.assign(e, { bossJumpTarget: { x, y }, bossJumpWindupUntil: 0, bossJumpUntil: 1 });
  walkPlayer(g, x + 70, y);
  expect(p.x).toBeCloseTo(x + 70);
});

it("preserves contact protection on resume and accepts saves without the new timer", () => {
  const { g } = arena(24);
  g.step(0.05);
  const save = JSON.parse(JSON.stringify(g.snapshotSurvival()));
  const restored = new Game();
  expect(restored.resumeSurvival(save)).toBe(true);
  expect(restored.survival.contactReadyAt).toBe(g.survival.contactReadyAt);
  restored.phase = "battle";
  restored.player.hitUntil = 0;
  restored.rng.next = () => 0.99;
  const hp = restored.player.hp;
  restored.step(0.05);
  expect(restored.player.hp).toBe(hp);
  delete save.state.survival.contactReadyAt;
  expect(restored.resumeSurvival(save)).toBe(true);
  expect(restored.survival.contactReadyAt).toBe(0);
});

it("retains the charge hit and stops at the body instead of doubling contact damage", () => {
  const { g, p, e, x, y } = arena(48);
  Object.assign(e, {
    elite: true,
    speed: 500,
    chargeTarget: { x: x - 100, y },
    chargeWindupUntil: 0,
    chargeUntil: 1,
  });
  g.step(0.05);
  expect(e.x - p.x).toBeCloseTo(contactRange(e));
  expect(Object.keys(g.damageTaken.sources)).toEqual(["orc:charge"]);
});

it("reports a lethal collision by name", () => {
  const { g, p } = arena(24);
  p.hp = 1;
  g.step(0.05);
  expect(g.phase).toBe("dead");
  expect(g.damageTaken.sources["orc:contact"]).toBe(1);
  expect(damageSourceName("orc:contact")).toContain("碰撞");
});

it("allows a deliberate dash to push an ordinary monster, but stops at the boss", () => {
  const { g, p, e, x, y } = arena(60);
  const boss = g.spawnEnemy("boss");
  Object.assign(boss, { x: x + 126, y });
  p.dir = 2;
  const dash = g.newSkill("dash");
  dash.cd = 0;
  g.skills.push(dash);
  g.cast(dash, true);
  expect(e.x).toBeGreaterThan(x + 60);
  expect(p.x).toBeGreaterThan(x + 60);
  expect(boss.x - p.x).toBeGreaterThanOrEqual(contactRange(boss));
  expect(p.hp).toBe(g.maxHP);
});

it("extends recovery only at close range and keeps recoil unmodified", () => {
  const { g, e, p } = arena(24);
  g.hurt(5);
  expect(p.hitUntil).toBe(1);
  g.clock = 1;
  e.x += 100;
  g.hurt(5);
  expect(p.hitUntil).toBeCloseTo(1.45);
  g.clock = 2;
  e.x -= 100;
  g.hurt(5, "physical", true);
  expect(p.hitUntil).toBeCloseTo(2.45);
});

it("does not re-roll a dodged charge as an immediate collision", () => {
  const { g, e, p, x, y } = arena(48),
    hp = p.hp;
  Object.assign(e, {
    elite: true,
    speed: 500,
    chargeTarget: { x: x - 100, y },
    chargeWindupUntil: 0,
    chargeUntil: 1,
  });
  let rolls = 0;
  g.rng.next = () => (rolls++ === 0 ? 0 : 0.99);
  g.step(0.05);
  expect(p.hp).toBe(hp);
  expect(rolls).toBe(1);
});

it("keeps a sliding player inside the arena at the top edge", () => {
  const { g, e, p, x } = arena(22);
  p.y = 55;
  e.y = 65;
  walkPlayer(g, x + 20, 55);
  expect(p.y).toBeGreaterThanOrEqual(55);
  expect(p.x).toBeLessThan(e.x);
});
