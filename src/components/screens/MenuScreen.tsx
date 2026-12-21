import { gameStore } from "@/store/gameStore";
import type { Component } from "solid-js";
import { Show } from "solid-js";

export const MenuScreen: Component = () => {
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

        <button
          class="pixel-button pixel-button--wide"
          classList={{ "pixel-button--primary": !gameStore.hasSavedGame() }}
          type="button"
          onClick={() => gameStore.goToPlay()}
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

        <div class="menu__grid">
          <button
            class="pixel-button pixel-button--ghost"
            type="button"
            onClick={() => gameStore.goToStats()}
          >
            {gameStore.t("menu.stats")}
          </button>

          <button
            class="pixel-button pixel-button--ghost"
            type="button"
            onClick={() => gameStore.goToAchievements()}
          >
            {gameStore.t("menu.achievements")}
          </button>

          <button
            class="pixel-button pixel-button--ghost"
            type="button"
            onClick={() => gameStore.goToCredits()}
          >
            {gameStore.t("menu.credits")}
          </button>

          <button
            class="pixel-button pixel-button--ghost"
            type="button"
            onClick={() => gameStore.goToOptions()}
          >
            {gameStore.t("menu.options")}
          </button>
        </div>

        <Show when={gameStore.hasSavedGame()}>
          <p class="menu__warning">{gameStore.t("menu.replaceWarning")}</p>
        </Show>
      </div>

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
