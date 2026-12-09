import { Board } from "@/components/game/Board";
import { getCatCard } from "@/content";
import { gameStore } from "@/store/gameStore";
import { formatDuration } from "@/utils/format";
import type { Component } from "solid-js";
import { Show, createEffect } from "solid-js";

export const GameScreen: Component = () => {
  const state = gameStore.game;
  const config = gameStore.difficultyConfig;
  let playAgainButton: HTMLButtonElement | undefined;

  createEffect(() => {
    if (state.phase !== "completed") return;

    requestAnimationFrame(() => playAgainButton?.focus());
  });

  const statusText = () => {
    switch (state.phase) {
      case "idle":
        return state.moves === 0
          ? gameStore.t("game.status.firstMove")
          : gameStore.t("game.status.nextMove");
      case "oneSelected":
        return gameStore.t("game.status.findOne");
      case "resolving":
        return gameStore.t("game.status.resolving");
      case "completed":
        return gameStore.t("game.status.completed");
    }
  };

  const difficultyLabel = () => gameStore.t(`difficulty.${gameStore.difficulty()}.label`);

  return (
    <section class="panel panel--game" aria-labelledby="game-title">
      <header class="game__topbar">
        <button
          class="pixel-button pixel-button--ghost"
          type="button"
          onClick={() => gameStore.goToMenu()}
        >
          {gameStore.t("common.backToMenu")}
        </button>
        <h1 class="game__title" id="game-title">
          {gameStore.t("game.title", { difficulty: difficultyLabel() })}
        </h1>
        <button
          class="pixel-button pixel-button--ghost"
          type="button"
          onClick={() => gameStore.restartGame()}
        >
          {gameStore.t("game.restart")}
        </button>
      </header>

      <div class="hud" aria-label={gameStore.t("game.statsLabel")}>
        <div class="hud__item">
          <span class="hud__label">{gameStore.t("game.moves")}</span>
          <strong>{state.moves}</strong>
        </div>
        <div class="hud__item">
          <span class="hud__label">{gameStore.t("game.pairs")}</span>
          <strong>
            {state.matchedPairs}/{state.totalPairs}
          </strong>
        </div>
        <div class="hud__item">
          <span class="hud__label">{gameStore.t("game.time")}</span>
          <strong>{formatDuration(gameStore.elapsedMs())}</strong>
        </div>
      </div>

      <div class="board-frame">
        <Board
          cards={state.cards}
          columns={config().columns}
          cardBackImage={gameStore.cardBack().image}
          interactive={state.phase !== "resolving" && state.phase !== "completed"}
          resolving={state.phase === "resolving"}
          onSelect={gameStore.selectCard}
        />

        <Show when={state.phase === "completed"}>
          <dialog class="result" open aria-labelledby="result-title">
            <div class="result__inner">
              <p class="result__eyebrow">{gameStore.t("result.eyebrow")}</p>
              <h2 id="result-title">{gameStore.t("result.title")}</h2>
              <p class="result__summary">
                {gameStore.t("result.summaryStart", { total: state.totalPairs })}{" "}
                <strong>{state.moves}</strong> {gameStore.t("result.summaryMiddle")}{" "}
                <strong>{formatDuration(gameStore.elapsedMs())}</strong>
                {gameStore.t("result.summaryEnd")}
              </p>

              <Show when={gameStore.lastResult()}>
                {(result) => (
                  <p class="result__badge">
                    {result().isBestMoves && result().isBestTime
                      ? gameStore.t("result.bestBoth")
                      : result().isBestMoves
                        ? gameStore.t("result.bestMoves")
                        : result().isBestTime
                          ? gameStore.t("result.bestTime")
                          : gameStore.t("result.saved")}
                  </p>
                )}
              </Show>

              <Show when={gameStore.lastReward()}>
                {(reward) => {
                  const card = getCatCard(reward().pairId);
                  const isNew = reward().kind === "new-card";
                  return (
                    <div class="result__reward" aria-live="polite">
                      <img
                        class="result__reward-art"
                        src={card?.image ?? ""}
                        alt={
                          card
                            ? gameStore.t(
                                isNew ? "result.rewardAltNew" : "result.rewardAltDuplicate",
                                { name: card.name },
                              )
                            : ""
                        }
                        draggable={false}
                      />
                      <p class="result__reward-text">
                        {gameStore.t(isNew ? "result.rewardNew" : "result.rewardDuplicate")}
                      </p>
                      <p class="result__reward-name">{card?.name}</p>
                    </div>
                  );
                }}
              </Show>

              <div class="result__actions">
                <button
                  ref={(element) => {
                    playAgainButton = element;
                  }}
                  class="pixel-button pixel-button--primary"
                  type="button"
                  onClick={() => gameStore.restartGame()}
                >
                  {gameStore.t("result.playAgain")}
                </button>
                <button class="pixel-button" type="button" onClick={() => gameStore.goToMenu()}>
                  {gameStore.t("common.menu")}
                </button>
              </div>
            </div>
          </dialog>
        </Show>
      </div>

      <p
        class="game__status"
        classList={{
          "game__status--alert": state.phase === "resolving",
          "game__status--success": state.phase === "completed",
        }}
        aria-live="polite"
      >
        {statusText()}
      </p>
    </section>
  );
};
