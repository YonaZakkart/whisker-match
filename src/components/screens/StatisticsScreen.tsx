import { type GameLevelId, type GameModeId, QUANTITIES, QUANTITY_IDS, statsKey } from "@/game";
import { winRate } from "@/persistence/stats";
import type { StatsKey } from "@/persistence/types";
import { gameStore } from "@/store/gameStore";
import { formatDuration } from "@/utils/format";
import type { Component } from "solid-js";
import { For, Show } from "solid-js";

const ACTIVE_COMBOS: readonly { mode: GameModeId; level: GameLevelId }[] = [
  { mode: "classic", level: "casual" },
  { mode: "marathon", level: "casual" },
  { mode: "marathon", level: "challenge" },
  { mode: "perfectionist", level: "casual" },
  { mode: "perfectionist", level: "challenge" },
];

const LOSS_COMBOS = ACTIVE_COMBOS.filter((combo) => combo.mode !== "classic");

const pairsLabel = (pairs: number) => gameStore.t("quantity.pairs", { count: pairs });
const percent = (value: number | null) => (value === null ? "—" : `${Math.round(value * 100)}%`);

export const StatisticsScreen: Component = () => {
  const history = () => gameStore.history();

  const globalWinRate = () => {
    let wins = 0;
    let losses = 0;

    for (const quantity of QUANTITY_IDS) {
      for (const combo of LOSS_COMBOS) {
        const entry = gameStore.stats[statsKey(quantity, combo.mode, combo.level) as StatsKey];
        wins += entry.wins;
        losses += entry.losses;
      }
    }

    const total = wins + losses;
    return total === 0 ? null : wins / total;
  };

  return (
    <section class="panel panel--stats" aria-labelledby="stats-title">
      <header class="stats__header">
        <button
          class="pixel-button pixel-button--ghost"
          type="button"
          onClick={() => gameStore.goToMenu()}
        >
          {gameStore.t("common.backToMenu")}
        </button>
        <h1 class="stats__title" id="stats-title">
          {gameStore.t("stats.title")}
        </h1>
        <button
          class="pixel-button pixel-button--ghost"
          type="button"
          onClick={() => gameStore.goToMenu()}
        >
          {gameStore.t("common.done")}
        </button>
      </header>

      <p class="stats__intro">{gameStore.t("stats.intro")}</p>

      <article class="stats-global">
        <h2>{gameStore.t("stats.globalWinRate")}</h2>
        <p class="stats-global__value">{percent(globalWinRate())}</p>
        <p class="stats-global__hint">{gameStore.t("stats.globalWinRateHelp")}</p>
      </article>

      <For each={QUANTITY_IDS}>
        {(id) => (
          <section class="stats-section" aria-labelledby={`stats-${id}`}>
            <header class="stats-section__header">
              <h2 id={`stats-${id}`}>{pairsLabel(QUANTITIES[id].pairs)}</h2>
              <span>{gameStore.t("quantity.cards", { count: QUANTITIES[id].cards })}</span>
            </header>

            <div class="stats-table-wrap">
              <table class="stats-table">
                <thead>
                  <tr>
                    <th scope="col">{gameStore.t("stats.mode")}</th>
                    <th scope="col">{gameStore.t("stats.played")}</th>
                    <th scope="col">{gameStore.t("stats.wins")}</th>
                    <th scope="col">{gameStore.t("stats.losses")}</th>
                    <th scope="col">{gameStore.t("stats.winRate")}</th>
                    <th scope="col">{gameStore.t("menu.bestMoves")}</th>
                    <th scope="col">{gameStore.t("menu.bestTime")}</th>
                  </tr>
                </thead>
                <tbody>
                  <For each={ACTIVE_COMBOS}>
                    {(combo) => {
                      const entry = () =>
                        gameStore.stats[statsKey(id, combo.mode, combo.level) as StatsKey];

                      return (
                        <tr>
                          <th scope="row">
                            {gameStore.t(`gameMode.${combo.mode}`)} ·{" "}
                            {gameStore.t(`gameLevel.${combo.level}`)}
                          </th>
                          <td>{entry().gamesPlayed}</td>
                          <td>{entry().wins}</td>
                          <td>{entry().losses}</td>
                          <td>{percent(winRate(entry()))}</td>
                          <td>{entry().bestMoves ?? "—"}</td>
                          <td>
                            {entry().bestTimeMs === null
                              ? "—"
                              : formatDuration(entry().bestTimeMs ?? 0)}
                          </td>
                        </tr>
                      );
                    }}
                  </For>
                </tbody>
              </table>
            </div>
          </section>
        )}
      </For>

      <section class="stats-recent" aria-labelledby="stats-recent-title">
        <h2 id="stats-recent-title">{gameStore.t("stats.recent")}</h2>
        <Show
          when={history().length > 0}
          fallback={<p class="stats-recent__empty">{gameStore.t("stats.recentEmpty")}</p>}
        >
          <ol class="stats-recent__list">
            <For each={history()}>
              {(game) => (
                <li class="stats-recent__item">
                  <span class="stats-recent__difficulty">{pairsLabel(game.pairs)}</span>
                  <span class="stats-recent__mode">
                    {gameStore.t(`gameMode.${game.mode}`)} ·{" "}
                    {gameStore.t(`gameLevel.${game.level}`)}
                  </span>
                  <span class="stats-recent__moves">
                    {gameStore.t("stats.gameMoves", { count: game.moves })}
                  </span>
                  <span class="stats-recent__time">{formatDuration(game.timeMs)}</span>
                  <span
                    class="stats-recent__outcome"
                    classList={{
                      "stats-recent__outcome--loss": game.outcome === "loss",
                    }}
                  >
                    {gameStore.t(game.outcome === "win" ? "stats.win" : "stats.loss")}
                  </span>
                </li>
              )}
            </For>
          </ol>
        </Show>
      </section>
    </section>
  );
};
