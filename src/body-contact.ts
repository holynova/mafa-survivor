import { isBossKind } from "./content";
import type { Enemy, Game } from "./game";
import { MOVEMENT_BOUNDS as bounds } from "./world";

// Anchors are the actors' feet. A warrior can still reach every body with a basic swing.
const HERO_RADIUS = 12;
const BOSS_RADIUS = 22;
const EPS = 0.001;
const MAX_RANGE = HERO_RADIUS + BOSS_RADIUS + EPS;
export const contactRange = (e: Enemy) =>
  HERO_RADIUS + (isBossKind(e.kind) ? BOSS_RADIUS : e.elite ? 17 : 12);
export const CONTACT_INTERVAL = 1.5;
const airborne = (e: Enemy, clock: number) =>
  !!e.bossJumpTarget && clock >= (e.bossJumpWindupUntil ?? Infinity) && clock < (e.bossJumpUntil ?? 0);
const solid = (e: Enemy, clock: number) => e.hp > 0 && !airborne(e, clock);

/** Earliest intersection in [0,1]. Separating and tangential motion is always legal. */
function sweep(x: number, y: number, dx: number, dy: number, r: number) {
  const dot = x * dx + y * dy;
  if (dot >= -1e-9) return Infinity;
  const c = x * x + y * y - r * r;
  if (c <= 0) return 0;
  const discriminant = dot * dot - (dx * dx + dy * dy) * c;
  if (discriminant <= 0) return Infinity;
  return c / (-dot + Math.sqrt(discriminant));
}

export function walkable(g: Game, x: number, y: number) {
  return (
    x >= bounds.left &&
    x <= bounds.right &&
    y >= bounds.top &&
    y <= bounds.bottom &&
    g.canStand(x, y) &&
    g.obstacles.every((o) => Math.hypot(x - o.x, y - o.y) > o.r + HERO_RADIUS)
  );
}

/** Sweep against nearby actors, then project the remaining motion onto the tangent.
 * Sweep again after sliding so touching two enemies cannot open a gap between them. */
export function walkPlayer(g: Game, x: number, y: number) {
  const p = g.player,
    distance = Math.hypot(x - p.x, y - p.y),
    reach = distance + MAX_RANGE;
  const nearby = g.enemies.filter(
    (e) =>
      Math.abs(e.x - p.x) <= reach &&
      Math.abs(e.y - p.y) <= reach &&
      solid(e, g.clock) &&
      g.attackLineClear(p, e),
  );
  const steps = Math.max(1, Math.ceil(distance / 6));
  const sx = (x - p.x) / steps,
    sy = (y - p.y) / steps;
  let touched: Enemy | undefined;
  for (let step = 0; step < steps; step++) {
    let dx = walkable(g, p.x + sx, p.y) ? sx : 0;
    let dy = walkable(g, p.x + dx, p.y + sy) ? sy : 0;
    for (let pass = 0; pass < 3 && dx * dx + dy * dy > 1e-10; pass++) {
      let t = 1,
        obstacle: Enemy | undefined;
      for (const e of nearby) {
        const hit = sweep(p.x - e.x, p.y - e.y, dx, dy, contactRange(e));
        if (hit <= t) {
          t = hit;
          obstacle = e;
        }
      }
      const nx = p.x + dx * t,
        ny = p.y + dy * t;
      if (!walkable(g, nx, ny)) break;
      p.x = nx;
      p.y = ny;
      if (!obstacle) break;
      touched = obstacle;
      const ox = nx - obstacle.x,
        oy = ny - obstacle.y;
      const inward = (dx * ox + dy * oy) / Math.max(EPS, ox * ox + oy * oy);
      dx = (dx - ox * inward) * (1 - t);
      dy = (dy - oy * inward) * (1 - t);
    }
  }
  return touched;
}

export function overlapsPlayer(g: Game, e: Enemy) {
  const p = g.player;
  return (
    solid(e, g.clock) && Math.hypot(p.x - e.x, p.y - e.y) < contactRange(e) - EPS && g.attackLineClear(p, e)
  );
}

/** Check a straight path without moving the actor (dash). */
export function blocksStep(g: Game, e: Enemy, x: number, y: number) {
  const p = g.player;
  return (
    solid(e, g.clock) &&
    sweep(p.x - e.x, p.y - e.y, x - p.x, y - p.y, contactRange(e)) < 1 &&
    g.attackLineClear(p, e)
  );
}

/** Enemies cannot cross the player even when rushing, retreating or chasing a pet. */
export function clipEnemyStep(g: Game, e: Enemy, fromX: number, fromY: number) {
  if (!g.survivorMode) return;
  const p = g.player,
    dx = e.x - fromX,
    dy = e.y - fromY;
  if (Math.abs(fromX - p.x) > MAX_RANGE + Math.abs(dx) || Math.abs(fromY - p.y) > MAX_RANGE + Math.abs(dy))
    return;
  const t = sweep(fromX - p.x, fromY - p.y, dx, dy, contactRange(e));
  if (t >= 1 || !g.attackLineClear(p, { x: fromX, y: fromY })) return;
  e.x = fromX + dx * t;
  e.y = fromY + dy * t;
  if (!walkable(g, e.x, e.y)) {
    e.x = fromX;
    e.y = fromY;
  }
}

// Old saves, new spawns and jump landings may start with intersecting feet.
// Move the enemy to the nearest clear side without shoving the player through terrain.
function separate(g: Game, e: Enemy, r: number) {
  const p = g.player,
    angle = Math.atan2(e.y - p.y, e.x - p.x);
  for (let i = 0; i < 16; i++) {
    const a = angle + ((i % 2 ? 1 : -1) * Math.ceil(i / 2) * Math.PI) / 8;
    const x = p.x + r * Math.cos(a),
      y = p.y + r * Math.sin(a);
    if (
      g.freePoint(x, y, 0, HERO_RADIUS) &&
      g.attackLineClear(p, { x, y }) &&
      g.attackLineClear(e, { x, y })
    ) {
      e.x = x;
      e.y = y;
      return;
    }
  }
}

export function resolveBodyContact(g: Game, touched?: Enemy) {
  const p = g.player;
  let source: Enemy | undefined,
    damage = 0;
  for (const e of g.enemies) {
    const dx = e.x - p.x,
      dy = e.y - p.y;
    if (e !== touched && (Math.abs(dx) > MAX_RANGE || Math.abs(dy) > MAX_RANGE)) continue;
    if (!solid(e, g.clock)) continue;
    const r = contactRange(e),
      d = Math.hypot(dx, dy);
    if ((e !== touched && d > r + EPS) || !g.attackLineClear(p, e)) continue;
    if (d < r - EPS) separate(g, e, r);
    // A special attack owns its impact. Contact must not mask a charge or jump.
    if (
      e.dormant ||
      (e.awakenAt ?? 0) > g.clock ||
      (e.trapUntil ?? 0) > g.clock ||
      (e.roarUntil ?? 0) > g.clock ||
      e.rift ||
      e.bossJumpTarget ||
      e.chargeTarget ||
      (e.staggerUntil ?? 0) > g.clock
    )
      continue;
    const raw = Math.min(e.damage * 0.2, isBossKind(e.kind) ? 3 : e.elite ? 2 : 1);
    if (raw > damage) {
      source = e;
      damage = raw;
    }
  }
  if (!source || g.clock < g.survival.contactReadyAt || g.clock < p.hitUntil) return;
  // One roll for the crowd, even on a dodge. Share normal armor, shield and hurt feedback.
  g.survival.contactReadyAt = g.clock + CONTACT_INTERVAL;
  g.hurt(damage, "physical", false, source.kind + ":contact");
}

// When boxed in, give melee fighters time to reposition before the next swing.
// Distant attacks and wall recoil retain the original recovery window.
export function hitRecovery(g: Game, force: boolean) {
  if (!g.survivorMode || force) return 0.45;
  const p = g.player;
  const close = g.enemies.some(
    (e) => solid(e, g.clock) && Math.hypot(e.x - p.x, e.y - p.y) < 46 && g.attackLineClear(p, e),
  );
  return close ? (g.classId === "warrior" ? 1 : 0.75) : 0.45;
}
