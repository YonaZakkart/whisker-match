import { Board } from "@/components/game/Board";
import { getCatCard } from "@/content";
import { gameStore } from "@/store/gameStore";
import { formatDuration } from "@/utils/format";
import type { Component } from "solid-js";
import { Show, createEffect } from "solid-js";

export const GameScreen: Component = () => {
  const state = gameStore.game;
  const config = gameStore.quantityConfig;
  let playAgainButton: HTMLButtonElement | undefined;

  createEffect(() => {
    if (state.phase !== "completed" && state.phase !== "lost") return;

    requestAnimationFrame(() => playAgainButton?.focus());
  });

  const botTurn = () =>
    state.players === 2 && gameStore.rival() === "bot" && state.currentPlayer === 2;

  const statusText = () => {
    if (botTurn()) return gameStore.t("game.status.botTurn");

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
      case "lost":
        return gameStore.t("game.status.lost");
    }
  };

  const hasLimit = () => {
    const rules = gameStore.modeRules();

    return (
      rules.timeLimitMs !== null || rules.moveTimeLimitMs !== null || rules.mistakeLimit !== null
    );
  };

  const limitValue = () => {
    const rules = gameStore.modeRules();

    if (rules.timeLimitMs !== null) {
      return formatDuration(Math.max(0, rules.timeLimitMs - gameStore.elapsedMs()));
    }
    if (rules.moveTimeLimitMs !== null) {
      return gameStore.t("game.moveLimit", { seconds: Math.round(rules.moveTimeLimitMs / 1000) });
    }
    if (rules.mistakeLimit !== null) {
      return `${state.mismatches}/${rules.mistakeLimit}`;
    }

    return "—";
  };

  const lossReason = () => gameStore.lastResult()?.lossReason ?? "time";
  const multiOutcome = () => gameStore.lastResult()?.outcome ?? "tie";

  const turnLabel = () => {
    if (state.players === 1) return "";
    if (gameStore.rival() === "bot") {
      return state.currentPlayer === 1 ? gameStore.t("game.you") : gameStore.t("rival.bot");
    }

    return state.currentPlayer === 1 ? gameStore.t("game.player1") : gameStore.t("game.player2");
  };

  const resultEyebrow = () => {
    if (state.players === 2) return gameStore.t("result.multiEyebrow");

    return gameStore.t(state.phase === "lost" ? "result.lossEyebrow" : "result.eyebrow");
  };

  const resultTitle = () => {
    if (state.players === 2) {
      if (multiOutcome() === "tie") return gameStore.t("result.multiTie");
      if (gameStore.rival() === "friend") {
        return gameStore.t(
          state.scores[0] > state.scores[1] ? "result.multiPlayer1" : "result.multiPlayer2",
        );
      }

      return gameStore.t(multiOutcome() === "win" ? "result.multiWin" : "result.multiLoss");
    }

    return gameStore.t(state.phase === "lost" ? "result.lossTitle" : "result.title");
  };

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
          {gameStore.t("game.title", { pairs: config().pairs })}
        </h1>
        <button
          class="pixel-button pixel-button--ghost"
          type="button"
          onClick={() => gameStore.restartGame()}
        >
          {gameStore.t("game.restart")}
        </button>
      </header>

      <fieldset class="hud">
        <legend class="visually-hidden">{gameStore.t("game.statsLabel")}</legend>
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
        <Show when={state.players === 2}>
          <div class="hud__item">
            <span class="hud__label">{gameStore.t("game.turn")}</span>
            <strong>{turnLabel()}</strong>
          </div>
          <div class="hud__item">
            <span class="hud__label">{gameStore.t("game.score")}</span>
            <strong>
              {state.scores[0]}–{state.scores[1]}
            </strong>
          </div>
        </Show>
        <Show when={hasLimit()}>
          <div class="hud__item">
            <span class="hud__label">{gameStore.t("game.limit")}</span>
            <strong>{limitValue()}</strong>
          </div>
        </Show>
        <Show when={gameStore.modeRules().consecutiveMistakeLimit !== null}>
          <div class="hud__item">
            <span class="hud__label">{gameStore.t("game.streak")}</span>
            <strong>
              {state.consecutiveMismatches}/{gameStore.modeRules().consecutiveMistakeLimit}
            </strong>
          </div>
        </Show>
      </fieldset>

      <div class="board-frame">
        <Board
          cards={state.cards}
          columns={config().columns}
          cardBackImage={gameStore.cardBack().image}
          interactive={
            state.phase !== "resolving" &&
            state.phase !== "completed" &&
            state.phase !== "lost" &&
            !botTurn()
          }
          resolving={state.phase === "resolving"}
          onSelect={gameStore.selectCard}
        />

        <Show when={state.phase === "completed" || state.phase === "lost"}>
          <dialog
            class="result"
            classList={{
              "result--loss":
                state.phase === "lost" || (state.players === 2 && multiOutcome() === "loss"),
            }}
            open
            aria-labelledby="result-title"
          >
            <div class="result__inner">
              <p class="result__eyebrow">{resultEyebrow()}</p>
              <h2 id="result-title">{resultTitle()}</h2>

              <Show
                when={state.players === 2}
                fallback={
                  <Show
                    when={state.phase === "lost"}
                    fallback={
                      <p class="result__summary">
                        {gameStore.t("result.summaryStart", { total: state.totalPairs })}{" "}
                        <strong>{state.moves}</strong> {gameStore.t("result.summaryMiddle")}{" "}
                        <strong>{formatDuration(gameStore.elapsedMs())}</strong>
                        {gameStore.t("result.summaryEnd")}
                      </p>
                    }
                  >
                    <p class="result__summary">
                      {gameStore.t(`result.loss.${lossReason()}` as const)}
                    </p>
                  </Show>
                }
              >
                <p class="result__summary">
                  {gameStore.t("result.score", {
                    first: state.scores[0],
                    second: state.scores[1],
                  })}
                </p>
              </Show>

              <Show
                when={state.phase === "completed" && state.players === 1 && gameStore.lastResult()}
              >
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

              <Show
                when={state.phase === "completed" && state.players === 1 && gameStore.lastReward()}
              >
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
                        decoding="async"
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
          "game__status--danger": state.phase === "lost",
        }}
        aria-live="polite"
      >
        {statusText()}
      </p>
    </section>
  );
};
