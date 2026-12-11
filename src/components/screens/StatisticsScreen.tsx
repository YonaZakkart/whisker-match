import { DIFFICULTIES, DIFFICULTY_IDS, type DifficultyId } from "@/game";
import { gameStore } from "@/store/gameStore";
import { formatDuration } from "@/utils/format";
import type { Component } from "solid-js";
import { For, Show } from "solid-js";

const difficultyLabel = (id: DifficultyId) => gameStore.t(`difficulty.${id}.label`);
const difficultySummary = (id: DifficultyId) =>
  gameStore.t("difficulty.summary", {
    pairs: DIFFICULTIES[id].pairs,
    cards: DIFFICULTIES[id].pairs * 2,
  });

export const StatisticsScreen: Component = () => {
  const history = () => gameStore.history();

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

      <For each={DIFFICULTY_IDS}>
        {(id) => {
          const entry = () => gameStore.stats[id];

          return (
            <section class="stats-section" aria-labelledby={`stats-${id}`}>
              <header class="stats-section__header">
                <h2 id={`stats-${id}`}>{difficultyLabel(id)}</h2>
                <span>{difficultySummary(id)}</span>
              </header>
              <dl class="stats-section__grid">
                <div>
                  <dt>{gameStore.t("stats.gamesCompleted")}</dt>
                  <dd>{entry().gamesPlayed}</dd>
                </div>
                <div>
                  <dt>{gameStore.t("menu.bestMoves")}</dt>
                  <dd>{entry().bestMoves ?? "—"}</dd>
                </div>
                <div>
                  <dt>{gameStore.t("menu.bestTime")}</dt>
                  <dd>
                    {entry().bestTimeMs === null ? "—" : formatDuration(entry().bestTimeMs ?? 0)}
                  </dd>
                </div>
                <div>
                  <dt>{gameStore.t("stats.totalMoves")}</dt>
                  <dd>{entry().totalMoves}</dd>
                </div>
                <div>
                  <dt>{gameStore.t("stats.totalMismatches")}</dt>
                  <dd>{entry().totalMismatches}</dd>
                </div>
                <div>
                  <dt>{gameStore.t("stats.totalTime")}</dt>
                  <dd>{formatDuration(entry().totalTimeMs)}</dd>
                </div>
              </dl>
            </section>
          );
        }}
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
                  <span class="stats-recent__difficulty">{difficultyLabel(game.difficulty)}</span>
                  <span class="stats-recent__moves">
                    {gameStore.t("stats.gameMoves", { count: game.moves })}
                  </span>
                  <span class="stats-recent__time">{formatDuration(game.timeMs)}</span>
                </li>
              )}
            </For>
          </ol>
        </Show>
      </section>
    </section>
  );
};
