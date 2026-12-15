import { EXCHANGE_COST } from "@/collection";
import { CAT_CARDS, getCatCard } from "@/content";
import { gameStore } from "@/store/gameStore";
import type { Component } from "solid-js";
import { For, Show } from "solid-js";

const TOTAL_CARDS = CAT_CARDS.length;

export const CollectionScreen: Component = () => {
  const ownedIds = () => new Set(gameStore.collection().ownedPairIds);
  const ownedCount = () => CAT_CARDS.filter((card) => ownedIds().has(card.pairId)).length;
  const isComplete = () => ownedCount() === TOTAL_CARDS;
  const pawprints = () => gameStore.collection().pawprints;
  const canExchange = () => pawprints() >= EXCHANGE_COST && !isComplete();

  const exchangeHint = () => {
    if (isComplete()) {
      return gameStore.t("collection.complete");
    }

    if (pawprints() < EXCHANGE_COST) {
      const missing = EXCHANGE_COST - pawprints();
      return gameStore.t("collection.needMore", { count: missing });
    }

    return gameStore.t("collection.exchangeHint");
  };

  const exchangeResult = () => {
    const event = gameStore.lastExchange();
    if (!event) return "";

    const name = getCatCard(event.pairId)?.name ?? gameStore.t("common.mysteryCat");

    return event.kind === "new-card"
      ? gameStore.t("collection.resultNew", { name })
      : gameStore.t("collection.resultDuplicate", { name });
  };

  return (
    <section class="panel panel--collection" aria-labelledby="collection-title">
      <header class="collection__header">
        <button
          class="pixel-button pixel-button--ghost"
          type="button"
          onClick={() => gameStore.goToMenu()}
        >
          {gameStore.t("common.backToMenu")}
        </button>
        <h1 class="collection__title" id="collection-title">
          {gameStore.t("collection.title")}
        </h1>
        <button
          class="pixel-button pixel-button--ghost"
          type="button"
          onClick={() => gameStore.goToMenu()}
        >
          {gameStore.t("common.done")}
        </button>
      </header>

      <p class="collection__intro">{gameStore.t("collection.intro")}</p>

      <div class="collection__summary">
        <div class="collection__summary-item">
          <span class="collection__summary-label">{gameStore.t("collection.catsCollected")}</span>
          <strong>
            {ownedCount()} / {TOTAL_CARDS}
          </strong>
        </div>
        <div class="collection__summary-item">
          <span class="collection__summary-label">{gameStore.t("collection.lostPawprints")}</span>
          <strong>{pawprints()}</strong>
        </div>
      </div>

      <ul class="collection__grid" aria-label={gameStore.t("collection.gridLabel")}>
        <For each={CAT_CARDS}>
          {(card) => {
            const owned = () => ownedIds().has(card.pairId);

            return (
              <li
                class="collection-card"
                classList={{ "collection-card--owned": owned() }}
                tabindex={!owned() ? 0 : -1}
                aria-label={gameStore.t(
                  owned() ? "collection.ownedAria" : "collection.notOwnedAria",
                  { name: card.name },
                )}
              >
                <div class="collection-card__art">
                  <img src={card.image} alt="" draggable={false} loading="lazy" decoding="async" />
                  <Show when={!owned()}>
                    <span class="collection-card__lock" aria-hidden="true">
                      ?
                    </span>
                  </Show>
                </div>
                <p class="collection-card__name">{card.name}</p>
                <p class="collection-card__status">
                  {gameStore.t(owned() ? "collection.collected" : "collection.notCollected")}
                </p>
              </li>
            );
          }}
        </For>
      </ul>

      <section class="collection__exchange" aria-labelledby="exchange-title">
        <div class="collection__exchange-copy">
          <h2 id="exchange-title">{gameStore.t("collection.exchangeTitle")}</h2>
          <p class="collection__hint" id="exchange-hint">
            {exchangeHint()}
          </p>
        </div>

        <button
          class="pixel-button pixel-button--primary"
          type="button"
          disabled={!canExchange()}
          aria-describedby="exchange-hint"
          onClick={() => gameStore.exchangePawprints()}
        >
          {gameStore.t("collection.exchangeButton")}
        </button>

        <p class="collection__result" aria-live="polite" aria-atomic="true">
          {exchangeResult()}
        </p>
      </section>
    </section>
  );
};
