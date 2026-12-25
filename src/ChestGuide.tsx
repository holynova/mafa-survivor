import { game } from "./game";
import { getSkill } from "./spells";
import { compassBearing } from "./encounters";
import { CHARMS } from "./survivor";
import { eligibleEvolutions, evolutionReadiness } from "./survivor-evolutions";
import { EVOLUTION_CHEST_AFTER } from "./survivor-pacing";

export function ChestGuide() {
  const { chests, storedEvolution, legacyPace } = game.survival;
  const ready = eligibleEvolutions(game).length > 0;
  const distance = (c: (typeof chests)[number]) => Math.hypot(c.x - game.player.x, c.y - game.player.y);
  const target = [...chests].sort(
    (a, b) => Number(b.eligible) - Number(a.eligible) || distance(a) - distance(b),
  )[0];
  let stored = "";
  if (storedEvolution) {
    const next = game.skills
      .map((s) => ({ skill: s, state: evolutionReadiness(game, s.id) }))
      .filter((x) => x.state && !x.state.evolved)
      .sort((a, b) => b.skill.rank - a.skill.rank)[0];
    stored = "已存金箱";
    if (next?.state) {
      const { state, skill } = next;
      if (skill.rank < state.requiredRank)
        stored += " · " + getSkill(skill.id).name + " " + skill.rank + "/" + state.requiredRank;
      else if (!state.hasCharm) stored += " · 缺" + CHARMS.find((c) => c.id === state.recipe.charm)?.name;
    }
  }
  if (target) {
    const { arrow, direction } = compassBearing(target.x - game.player.x, target.y - game.player.y);
    const name = target.eligible ? (ready ? "可进化" : stored ? "金箱强化" : "进化金箱") : "强化宝箱";
    return (
      <p className="chest-guide">
        {stored && (
          <>
            {stored}
            <br />
          </>
        )}
        <b>
          {arrow} {direction}
        </b>{" "}
        · {name}
      </p>
    );
  }
  if (stored) return <p className="chest-guide">{stored}</p>;
  if (ready && !legacyPace)
    return (
      <p className="chest-guide">
        {game.clock < EVOLUTION_CHEST_AFTER ? "02:00 起" : "配方已齐"} · 击败精英取金箱
      </p>
    );
  const first = legacyPace ? 120 : 60;
  if (game.clock >= first && game.clock < first + 9 && game.enemies.some((e) => e.elite))
    return <p>{legacyPace ? "每击败两只精英掉落宝箱" : "击败精英必掉宝箱"}</p>;
  return null;
}
