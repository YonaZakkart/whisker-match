import { CAT_CARDS } from "@/content";
import { QUANTITIES, QUANTITY_IDS } from "@/game";
import { gameStore } from "@/store/gameStore";
import type { Component } from "solid-js";
import { For } from "solid-js";

const MAX_PAIRS = Math.max(...QUANTITY_IDS.map((id) => QUANTITIES[id].pairs));

export const CardsScreen: Component = () => {
  const visibleCount = () => CAT_CARDS.length - gameStore.hiddenPairIds().length;

  return (
    <section class="panel panel--cards" aria-labelledby="cards-title">
      <header class="cards__header">
        <button
          class="pixel-button pixel-button--ghost"
          type="button"
          onClick={() => gameStore.goToOptions()}
        >
          {gameStore.t("common.back")}
        </button>
        <h1 class="cards__title" id="cards-title">
          {gameStore.t("cards.title")}
        </h1>
        <button
          class="pixel-button pixel-button--ghost"
          type="button"
          onClick={() => gameStore.goToOptions()}
        >
          {gameStore.t("common.done")}
        </button>
      </header>

      <p class="cards__intro">{gameStore.t("cards.intro")}</p>
      <p class="cards__hint">{gameStore.t("cards.minVisible", { count: MAX_PAIRS })}</p>
      <p class="cards__count">
        {gameStore.t("cards.visibleCount", {
          visible: visibleCount(),
          total: CAT_CARDS.length,
        })}
      </p>

      <ul class="cards__grid" aria-label={gameStore.t("cards.title")}>
        <For each={CAT_CARDS}>
          {(card) => {
            const hidden = () => gameStore.isCardHidden(card.pairId);

            return (
              <li>
                <button
                  type="button"
                  class="cards-card"
                  classList={{ "cards-card--hidden": hidden() }}
                  aria-pressed={hidden()}
                  aria-label={gameStore.t(hidden() ? "cards.hiddenAria" : "cards.visibleAria", {
                    name: card.name,
                  })}
                  onClick={() => gameStore.toggleCardHidden(card.pairId)}
                >
                  <span class="cards-card__art">
                    <img
                      src={card.image}
                      alt=""
                      draggable={false}
                      loading="lazy"
                      decoding="async"
                    />
                  </span>
                  <span class="cards-card__name">{card.name}</span>
                  <span class="cards-card__state">
                    {gameStore.t(hidden() ? "cards.hidden" : "cards.visible")}
                  </span>
                </button>
              </li>
            );
          }}
        </For>
      </ul>
    </section>
  );
};
