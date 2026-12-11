import { DIFFICULTIES, DIFFICULTY_IDS } from "@/game";
import { gameStore } from "@/store/gameStore";
import { formatDuration } from "@/utils/format";
import type { Component } from "solid-js";
import { For, Show } from "solid-js";

export const MenuScreen: Component = () => {
  const selectedConfig = () => gameStore.difficultyConfig();
  const selectedId = () => gameStore.difficulty();
  const selectedStats = () => gameStore.stats[gameStore.difficulty()];
  const difficultyLabel = (id = selectedId()) => gameStore.t(`difficulty.${id}.label`);
  const difficultySummary = (config = selectedConfig()) =>
    gameStore.t("difficulty.summary", { pairs: config.pairs, cards: config.pairs * 2 });

  return (
    <section class="panel panel--menu" aria-labelledby="menu-title">
      <header class="brand">
        <p class="brand__eyebrow">{gameStore.t("menu.eyebrow")}</p>
        <h1 class="brand__title" id="menu-title" aria-label="Whisker Match">
          <span>Whisker</span>
          <span>Match</span>
        </h1>
        <p class="brand__tagline">{gameStore.t("menu.tagline")}</p>
      </header>

      <div class="menu__actions">
        <Show when={gameStore.hasSavedGame()}>
          <button
            class="pixel-button pixel-button--primary pixel-button--wide"
            type="button"
            onClick={() => gameStore.continueGame()}
          >
            {gameStore.t("menu.continue")}
          </button>
        </Show>

        <fieldset class="difficulty">
          <legend class="visually-hidden">{gameStore.t("menu.boardSize")}</legend>
          <For each={DIFFICULTY_IDS}>
            {(id) => {
              const config = DIFFICULTIES[id];
              const isActive = () => gameStore.difficulty() === id;

              return (
                <button
                  type="button"
                  aria-pressed={isActive()}
                  class="difficulty__option"
                  classList={{ "difficulty__option--active": isActive() }}
                  onClick={() => gameStore.selectDifficulty(id)}
                >
                  <span class="difficulty__label">{difficultyLabel(id)}</span>
                  <span class="difficulty__meta">{difficultySummary(config)}</span>
                </button>
              );
            }}
          </For>
        </fieldset>

        <button
          class="pixel-button pixel-button--wide"
          classList={{
            "pixel-button--primary": !gameStore.hasSavedGame(),
            "pixel-button--ghost": gameStore.hasSavedGame(),
          }}
          type="button"
          onClick={() => gameStore.startGame()}
        >
          {gameStore.t(gameStore.hasSavedGame() ? "menu.startNew" : "menu.play")}
        </button>

        <button
          class="pixel-button pixel-button--ghost pixel-button--wide"
          type="button"
          onClick={() => gameStore.goToCollection()}
        >
          {gameStore.t("menu.collection")}
        </button>

        <button
          class="pixel-button pixel-button--ghost pixel-button--wide"
          type="button"
          onClick={() => gameStore.goToStats()}
        >
          {gameStore.t("menu.stats")}
        </button>

        <button
          class="pixel-button pixel-button--ghost pixel-button--wide"
          type="button"
          onClick={() => gameStore.goToAchievements()}
        >
          {gameStore.t("menu.achievements")}
        </button>

        <button
          class="pixel-button pixel-button--ghost pixel-button--wide"
          type="button"
          onClick={() => gameStore.goToOptions()}
        >
          {gameStore.t("menu.options")}
        </button>

        <Show when={gameStore.hasSavedGame()}>
          <p class="menu__warning">{gameStore.t("menu.replaceWarning")}</p>
        </Show>
      </div>

      <article class="stats-card">
        <header class="stats-card__header">
          <h2>{gameStore.t("menu.recordsTitle", { difficulty: difficultyLabel() })}</h2>
          <span>{difficultySummary()}</span>
        </header>

        <dl class="stats-grid">
          <div>
            <dt>{gameStore.t("menu.gamesWon")}</dt>
            <dd>{selectedStats().gamesPlayed}</dd>
          </div>
          <div>
            <dt>{gameStore.t("menu.bestMoves")}</dt>
            <dd>{selectedStats().bestMoves ?? "—"}</dd>
          </div>
          <div>
            <dt>{gameStore.t("menu.bestTime")}</dt>
            <dd>
              {selectedStats().bestTimeMs === null
                ? "—"
                : formatDuration(selectedStats().bestTimeMs ?? 0)}
            </dd>
          </div>
        </dl>
      </article>

      <details class="how-to">
        <summary>{gameStore.t("menu.howToPlay")}</summary>
        <ul>
          <li>{gameStore.t("menu.howToPlayMove")}</li>
          <li>{gameStore.t("menu.howToPlayMatched")}</li>
          <li>{gameStore.t("menu.howToPlayRecord")}</li>
        </ul>
      </details>

      <p class="menu__note">{gameStore.t("menu.savedNote")}</p>
    </section>
  );
};
