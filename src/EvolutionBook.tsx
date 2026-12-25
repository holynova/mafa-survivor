import { game } from "./game";
import { getSkill } from "./content";
import type { SkillId } from "./spells";
import { CHARMS, EVOLUTIONS, evolutionReadiness } from "./survivor";
export function EvolutionBook() {
  return (
    <details className="survivor-evolution-book">
      <summary>进化图鉴 · {game.classInfo.name}</summary>
      {(Object.keys(EVOLUTIONS) as SkillId[])
        .filter((id) => getSkill(id).classId === game.classId)
        .map((id) => {
          const state = evolutionReadiness(game, id)!;
          return (
            <article className="survivor-rule" key={id}>
              <b>
                {getSkill(id).name} → {state.recipe.name}
              </b>
              <p>{state.recipe.description}</p>
              {state.evolved ? (
                <p className="survivor-met">已完成进化</p>
              ) : (
                <>
                  <p className={state.rank >= state.requiredRank ? "survivor-met" : ""}>
                    {state.rank >= state.requiredRank ? "✓" : "○"} 技能 {state.rank} 级 · 需{" "}
                    {state.requiredRank} 级{state.rank === 0 ? " · 尚未学习" : ""}
                  </p>
                  <p className={state.hasCharm ? "survivor-met" : ""}>
                    {state.hasCharm ? "✓" : "○"} {CHARMS.find((c) => c.id === state.recipe.charm)?.name} ·{" "}
                    {state.hasCharm ? "已持有" : "未持有"}
                  </p>
                  <p className={state.stored || state.eligibleChests ? "survivor-met" : ""}>
                    {state.stored
                      ? "✓ 已存金箱 · 配方齐全后自动开启"
                      : state.eligibleChests
                        ? "✓ 地上金箱 " + state.eligibleChests + " 个"
                        : "○ 尚未获得金箱"}
                  </p>
                </>
              )}
            </article>
          );
        })}
      <p className="survivor-note">
        {game.survival.legacyPace
          ? "8 分钟后出生的精英或首领可掉进化宝箱，每两只精英掉一箱，阶段首领必掉。"
          : "02:00 起击败精英或首领必掉金箱。配方未齐可存一箱，多出的金箱用于强化。进化后仍可升级至8级。"}
        多个技能满足条件时可以自行选择；其他合格配方留待下一只宝箱。
      </p>
    </details>
  );
}
