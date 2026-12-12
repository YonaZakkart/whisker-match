import { QUANTITIES, QUANTITY_IDS, type QuantityId, statsKey } from "@/game";
import type { StatsKey } from "@/persistence/types";
import { gameStore } from "@/store/gameStore";
import { formatDuration } from "@/utils/format";
import type { Component } from "solid-js";
import { For, Show } from "solid-js";

const GAME_MODES = ["classic", "marathon", "perfectionist"] as const;
const GAME_LEVELS = ["casual", "challenge"] as const;

export const PlayScreen: Component = () => {
  const selected = () => gameStore.quantity();
  const record = () =>
    gameStore.stats[statsKey(selected(), gameStore.mode(), gameStore.level()) as StatsKey];

  const quantityLabel = (id: QuantityId) =>
    gameStore.t("quantity.summary", {
      pairs: QUANTITIES[id].pairs,
      cards: QUANTITIES[id].cards,
    });

  return (
    <section class="panel panel--play" aria-labelledby="play-title">
      <header class="play__header">
        <button
          class="pixel-button pixel-button--ghost"
          type="button"
          onClick={() => gameStore.goToMenu()}
        >
          {gameStore.t("common.backToMenu")}
        </button>
        <h1 class="play__title" id="play-title">
          {gameStore.t("play.title")}
        </h1>
        <button
          class="pixel-button pixel-button--ghost"
          type="button"
          onClick={() => gameStore.goToMenu()}
        >
          {gameStore.t("common.done")}
        </button>
      </header>

      <p class="play__intro">{gameStore.t("play.intro")}</p>

      <section class="play-section" aria-labelledby="quantity-title">
        <h2 id="quantity-title">{gameStore.t("play.quantity")}</h2>
        <div class="play-options">
          <For each={QUANTITY_IDS}>
            {(id) => {
              const active = () => selected() === id;

              return (
                <button
                  type="button"
                  class="play-option"
                  classList={{ "play-option--active": active() }}
                  aria-pressed={active()}
                  onClick={() => gameStore.selectQuantity(id)}
                >
                  <span class="play-option__label">{quantityLabel(id)}</span>
                </button>
              );
            }}
          </For>
        </div>
      </section>

      <section class="play-section" aria-labelledby="mode-title">
        <h2 id="mode-title">{gameStore.t("play.mode")}</h2>
        <div class="play-options">
          <For each={GAME_MODES}>
            {(mode) => {
              const active = () => mode === "classic";
              const disabled = mode !== "classic";

              return (
                <button
                  type="button"
                  class="play-option"
                  classList={{
                    "play-option--active": active(),
                    "play-option--disabled": disabled,
                  }}
                  aria-pressed={active()}
                  aria-disabled={disabled}
                >
                  <span class="play-option__label">{gameStore.t(`gameMode.${mode}`)}</span>
                  <span class="play-option__meta">
                    {disabled ? gameStore.t("play.comingSoon") : ""}
                  </span>
                </button>
              );
            }}
          </For>
        </div>
      </section>

      <section class="play-section" aria-labelledby="level-title">
        <h2 id="level-title">{gameStore.t("play.difficulty")}</h2>
        <div class="play-options">
          <For each={GAME_LEVELS}>
            {(level) => {
              const active = () => level === "casual";
              const disabled = level !== "casual";

              return (
                <button
                  type="button"
                  class="play-option"
                  classList={{
                    "play-option--active": active(),
                    "play-option--disabled": disabled,
                  }}
                  aria-pressed={active()}
                  aria-disabled={disabled}
                >
                  <span class="play-option__label">{gameStore.t(`gameLevel.${level}`)}</span>
                  <span class="play-option__meta">
                    {disabled ? gameStore.t("play.comingSoon") : ""}
                  </span>
                </button>
              );
            }}
          </For>
        </div>
      </section>

      <article class="play-record">
        <h2>{gameStore.t("play.records")}</h2>
        <dl class="stats-grid">
          <div>
            <dt>{gameStore.t("stats.gamesCompleted")}</dt>
            <dd>{record().gamesPlayed}</dd>
          </div>
          <div>
            <dt>{gameStore.t("menu.bestMoves")}</dt>
            <dd>{record().bestMoves ?? "—"}</dd>
          </div>
          <div>
            <dt>{gameStore.t("menu.bestTime")}</dt>
            <dd>{record().bestTimeMs === null ? "—" : formatDuration(record().bestTimeMs ?? 0)}</dd>
          </div>
        </dl>
      </article>

      <Show when={gameStore.hasSavedGame()}>
        <p class="menu__warning">{gameStore.t("menu.replaceWarning")}</p>
      </Show>

      <button
        class="pixel-button pixel-button--primary pixel-button--wide"
        type="button"
        onClick={() => gameStore.startGame()}
      >
        {gameStore.t("play.start")}
      </button>
    </section>
  );
};
