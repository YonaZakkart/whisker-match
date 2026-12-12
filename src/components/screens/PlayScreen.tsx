import {
  QUANTITIES,
  QUANTITY_IDS,
  type QuantityId,
  getModeRules,
  getMultiplayerRules,
  statsKey,
} from "@/game";
import { winRate } from "@/persistence/stats";
import type { StatsKey } from "@/persistence/types";
import { gameStore } from "@/store/gameStore";
import { formatDuration } from "@/utils/format";
import type { Component } from "solid-js";
import { For, Show } from "solid-js";

const GAME_MODES = ["classic", "marathon", "perfectionist"] as const;
const GAME_LEVELS = ["casual", "challenge"] as const;
const RIVALS = ["bot", "friend"] as const;

const percent = (value: number | null) => (value === null ? "—" : `${Math.round(value * 100)}%`);

export const PlayScreen: Component = () => {
  const selected = () => gameStore.quantity();
  const singlePlayer = () => gameStore.players() === 1;
  const record = () =>
    gameStore.stats[statsKey(selected(), gameStore.mode(), gameStore.level()) as StatsKey];
  const rules = () =>
    singlePlayer()
      ? getModeRules(gameStore.mode(), gameStore.level(), QUANTITIES[selected()].pairs)
      : getMultiplayerRules(gameStore.rival(), gameStore.level());

  const quantityLabel = (id: QuantityId) =>
    gameStore.t("quantity.summary", {
      pairs: QUANTITIES[id].pairs,
      cards: QUANTITIES[id].cards,
    });

  const ruleText = () => {
    const current = rules();

    if (current.timeLimitMs !== null) {
      return gameStore.t("play.timeLimit", { time: formatDuration(current.timeLimitMs) });
    }
    if (current.moveTimeLimitMs !== null) {
      return gameStore.t("play.moveLimit", {
        seconds: Math.round(current.moveTimeLimitMs / 1000),
      });
    }
    if (current.mistakeLimit !== null && current.consecutiveMistakeLimit !== null) {
      return gameStore.t("play.mistakeStreak", {
        count: current.mistakeLimit,
        streak: current.consecutiveMistakeLimit,
      });
    }
    if (current.mistakeLimit !== null) {
      return gameStore.t("play.mistakeLimit", { count: current.mistakeLimit });
    }

    return gameStore.t("play.noLimits");
  };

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

      <section class="play-section" aria-labelledby="players-title">
        <h2 id="players-title">{gameStore.t("play.players")}</h2>
        <div class="play-options">
          <button
            type="button"
            class="play-option"
            classList={{ "play-option--active": singlePlayer() }}
            aria-pressed={singlePlayer()}
            onClick={() => gameStore.selectPlayers(1)}
          >
            <span class="play-option__label">{gameStore.t("play.single")}</span>
          </button>
          <button
            type="button"
            class="play-option"
            classList={{ "play-option--active": !singlePlayer() }}
            aria-pressed={!singlePlayer()}
            onClick={() => gameStore.selectPlayers(2)}
          >
            <span class="play-option__label">{gameStore.t("play.multi")}</span>
          </button>
        </div>
      </section>

      <Show
        when={singlePlayer()}
        fallback={
          <section class="play-section" aria-labelledby="rival-title">
            <h2 id="rival-title">{gameStore.t("play.rival")}</h2>
            <div class="play-options">
              <For each={RIVALS}>
                {(rival) => {
                  const active = () => gameStore.rival() === rival;

                  return (
                    <button
                      type="button"
                      class="play-option"
                      classList={{ "play-option--active": active() }}
                      aria-pressed={active()}
                      onClick={() => gameStore.selectRival(rival)}
                    >
                      <span class="play-option__label">{gameStore.t(`rival.${rival}`)}</span>
                    </button>
                  );
                }}
              </For>
              <button type="button" class="play-option play-option--disabled" aria-disabled="true">
                <span class="play-option__label">{gameStore.t("rival.online")}</span>
                <span class="play-option__meta">{gameStore.t("play.comingSoon")}</span>
              </button>
            </div>
          </section>
        }
      >
        <section class="play-section" aria-labelledby="mode-title">
          <h2 id="mode-title">{gameStore.t("play.mode")}</h2>
          <div class="play-options">
            <For each={GAME_MODES}>
              {(mode) => {
                const active = () => gameStore.mode() === mode;

                return (
                  <button
                    type="button"
                    class="play-option"
                    classList={{ "play-option--active": active() }}
                    aria-pressed={active()}
                    onClick={() => gameStore.selectMode(mode)}
                  >
                    <span class="play-option__label">{gameStore.t(`gameMode.${mode}`)}</span>
                  </button>
                );
              }}
            </For>
          </div>
        </section>
      </Show>

      <section class="play-section" aria-labelledby="level-title">
        <h2 id="level-title">{gameStore.t("play.difficulty")}</h2>
        <div class="play-options">
          <For each={GAME_LEVELS}>
            {(level) => {
              const active = () => gameStore.level() === level;

              return (
                <button
                  type="button"
                  class="play-option"
                  classList={{ "play-option--active": active() }}
                  aria-pressed={active()}
                  onClick={() => gameStore.selectLevel(level)}
                >
                  <span class="play-option__label">{gameStore.t(`gameLevel.${level}`)}</span>
                </button>
              );
            }}
          </For>
        </div>
      </section>

      <section class="play-section" aria-labelledby="rules-title">
        <h2 id="rules-title">{gameStore.t("play.rules")}</h2>
        <p class="play-rules">{ruleText()}</p>
      </section>

      <Show
        when={singlePlayer()}
        fallback={<p class="play-rules">{gameStore.t("play.multiplayerNote")}</p>}
      >
        <article class="play-record">
          <h2>{gameStore.t("play.records")}</h2>
          <dl class="stats-grid">
            <div>
              <dt>{gameStore.t("stats.gamesCompleted")}</dt>
              <dd>{record().gamesPlayed}</dd>
            </div>
            <div>
              <dt>{gameStore.t("stats.wins")}</dt>
              <dd>{record().wins}</dd>
            </div>
            <div>
              <dt>{gameStore.t("stats.losses")}</dt>
              <dd>{record().losses}</dd>
            </div>
            <div>
              <dt>{gameStore.t("stats.winRate")}</dt>
              <dd>{percent(winRate(record()))}</dd>
            </div>
            <div>
              <dt>{gameStore.t("menu.bestMoves")}</dt>
              <dd>{record().bestMoves ?? "—"}</dd>
            </div>
            <div>
              <dt>{gameStore.t("menu.bestTime")}</dt>
              <dd>
                {record().bestTimeMs === null ? "—" : formatDuration(record().bestTimeMs ?? 0)}
              </dd>
            </div>
          </dl>
        </article>
      </Show>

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
