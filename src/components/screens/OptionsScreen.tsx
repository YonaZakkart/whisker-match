import { pawBackUnlockRatio } from "@/achievements";
import {
  BACKGROUND_PACKS,
  CARD_BACKS,
  TIME_PERIOD_OPTIONS,
  getBackgroundPack,
  getCardBack,
  isPawCardBackId,
} from "@/content";
import { LANGUAGES } from "@/i18n";
import { gameStore } from "@/store/gameStore";
import type { Component } from "solid-js";
import { For, Show } from "solid-js";

export const OptionsScreen: Component = () => {
  const selectedBack = () => gameStore.cardBackId();
  const selectedPack = () => gameStore.backgroundPackId();
  const isAutoTime = () => gameStore.timePeriodOverride() === null;

  const regularBacks = () => CARD_BACKS.filter((back) => !isPawCardBackId(back.id));
  const pawBacks = () => CARD_BACKS.filter((back) => isPawCardBackId(back.id));

  const currentPeriodLabel = () => gameStore.t(`time.${gameStore.currentTimePeriod()}`);

  return (
    <section class="panel panel--options" aria-labelledby="options-title">
      <header class="options__header">
        <button
          class="pixel-button pixel-button--ghost"
          type="button"
          onClick={() => gameStore.goToMenu()}
        >
          {gameStore.t("common.backToMenu")}
        </button>
        <h1 class="options__title" id="options-title">
          {gameStore.t("options.title")}
        </h1>
        <button
          class="pixel-button pixel-button--ghost"
          type="button"
          onClick={() => gameStore.goToMenu()}
        >
          {gameStore.t("common.done")}
        </button>
      </header>

      <p class="options__intro">{gameStore.t("options.intro")}</p>

      <section class="options__section" aria-labelledby="language-title">
        <header class="options__section-header">
          <div>
            <p class="options__eyebrow">{gameStore.t("options.personalization")}</p>
            <h2 id="language-title">{gameStore.t("options.language")}</h2>
          </div>
          <span class="options__current" lang={gameStore.language()}>
            {gameStore.t(`language.${gameStore.language()}`)}
          </span>
        </header>

        <p class="options__help">{gameStore.t("options.languageHelp")}</p>

        <div class="time-grid">
          <For each={LANGUAGES}>
            {(language) => {
              const isActive = () => gameStore.language() === language;

              return (
                <button
                  type="button"
                  class="time-card"
                  classList={{ "time-card--active": isActive() }}
                  aria-pressed={isActive()}
                  onClick={() => gameStore.selectLanguage(language)}
                >
                  <span class="time-card__label" lang={language}>
                    {gameStore.t(`language.${language}`)}
                  </span>
                  <span class="time-card__meta">{language}</span>
                </button>
              );
            }}
          </For>
        </div>
      </section>

      <section class="options__section" aria-labelledby="card-back-title">
        <header class="options__section-header">
          <div>
            <p class="options__eyebrow">{gameStore.t("options.personalization")}</p>
            <h2 id="card-back-title">{gameStore.t("options.cardBack")}</h2>
          </div>
          <span class="options__current">{getCardBack(selectedBack()).name}</span>
        </header>

        <div class="option-grid option-grid--backs">
          <For each={regularBacks()}>
            {(back) => {
              const isActive = () => selectedBack() === back.id;

              return (
                <button
                  type="button"
                  class="option-tile"
                  classList={{ "option-tile--active": isActive() }}
                  aria-pressed={isActive()}
                  onClick={() => gameStore.selectCardBack(back.id)}
                >
                  <span class="option-tile__art option-tile__art--card">
                    <img
                      src={back.image}
                      alt=""
                      draggable={false}
                      loading="lazy"
                      decoding="async"
                    />
                  </span>
                  <span class="option-tile__label">{back.name}</span>
                </button>
              );
            }}
          </For>
        </div>
      </section>

      <section class="options__section" aria-labelledby="paws-title">
        <header class="options__section-header">
          <div>
            <p class="options__eyebrow">{gameStore.t("options.personalization")}</p>
            <h2 id="paws-title">{gameStore.t("options.pawsCollection")}</h2>
          </div>
        </header>

        <p class="options__help">{gameStore.t("options.pawsHelp")}</p>

        <div class="option-grid option-grid--backs">
          <For each={pawBacks()}>
            {(back) => {
              const isActive = () => selectedBack() === back.id;
              const unlocked = () => gameStore.isCardBackUnlocked(back.id);
              const percent = () => Math.round((pawBackUnlockRatio(back.id) ?? 0) * 100);

              return (
                <button
                  type="button"
                  class="option-tile"
                  classList={{
                    "option-tile--active": isActive(),
                    "option-tile--locked": !unlocked(),
                  }}
                  aria-pressed={isActive()}
                  aria-disabled={!unlocked()}
                  onClick={() => {
                    if (unlocked()) gameStore.selectCardBack(back.id);
                  }}
                >
                  <span class="option-tile__art option-tile__art--card">
                    <img
                      src={back.image}
                      alt=""
                      draggable={false}
                      loading="lazy"
                      decoding="async"
                    />
                    <Show when={!unlocked()}>
                      <span class="option-tile__lock" aria-hidden="true">
                        ?
                      </span>
                    </Show>
                  </span>
                  <span class="option-tile__label">{back.name}</span>
                  <span class="option-tile__meta">
                    {unlocked()
                      ? gameStore.t("achievements.unlocked")
                      : gameStore.t("options.unlockAt", { percent: percent() })}
                  </span>
                </button>
              );
            }}
          </For>
        </div>
      </section>

      <section class="options__section" aria-labelledby="cards-title">
        <header class="options__section-header">
          <div>
            <p class="options__eyebrow">{gameStore.t("options.personalization")}</p>
            <h2 id="cards-title">{gameStore.t("options.cards")}</h2>
          </div>
        </header>

        <p class="options__help">{gameStore.t("options.cardsHelp")}</p>

        <button
          class="pixel-button pixel-button--ghost"
          type="button"
          onClick={() => gameStore.goToCards()}
        >
          {gameStore.t("options.cards")}
        </button>
      </section>

      <section class="options__section" aria-labelledby="background-title">
        <header class="options__section-header">
          <div>
            <p class="options__eyebrow">{gameStore.t("options.scenery")}</p>
            <h2 id="background-title">{gameStore.t("options.backgroundPack")}</h2>
          </div>
          <span class="options__current">{getBackgroundPack(selectedPack()).name}</span>
        </header>

        <div class="option-grid option-grid--packs">
          <For each={BACKGROUND_PACKS}>
            {(pack) => {
              const isActive = () => selectedPack() === pack.id;

              return (
                <button
                  type="button"
                  class="option-tile option-tile--pack"
                  classList={{ "option-tile--active": isActive() }}
                  aria-pressed={isActive()}
                  onClick={() => gameStore.selectBackgroundPack(pack.id)}
                >
                  <span class="option-tile__art option-tile__art--background">
                    <img
                      src={pack.images[gameStore.activeTimePeriod()]}
                      alt=""
                      draggable={false}
                      loading="lazy"
                      decoding="async"
                    />
                  </span>
                  <span class="option-tile__label">{pack.name}</span>
                  <span class="option-tile__meta">{pack.description}</span>
                </button>
              );
            }}
          </For>
        </div>

        <Show when={BACKGROUND_PACKS.length === 1}>
          <p class="options__hint">{gameStore.t("options.morePacks")}</p>
        </Show>

        <h3 class="options__subtitle">{gameStore.t("options.timeOfDay")}</h3>
        <p class="options__help">{gameStore.t("options.autoHelp")}</p>

        <div class="time-grid">
          <button
            type="button"
            class="time-card"
            classList={{ "time-card--active": isAutoTime() }}
            aria-pressed={isAutoTime()}
            onClick={() => gameStore.selectTimePeriod(null)}
          >
            <span class="time-card__label">{gameStore.t("options.auto")}</span>
            <span class="time-card__meta">
              {gameStore.t("options.now", { period: currentPeriodLabel() })}
            </span>
          </button>

          <For each={TIME_PERIOD_OPTIONS}>
            {(option) => {
              const isActive = () => gameStore.timePeriodOverride() === option.id;

              return (
                <button
                  type="button"
                  class="time-card"
                  classList={{ "time-card--active": isActive() }}
                  aria-pressed={isActive()}
                  onClick={() => gameStore.selectTimePeriod(option.id)}
                >
                  <span class="time-card__label">{gameStore.t(`time.${option.id}`)}</span>
                  <span class="time-card__meta">{option.hours}</span>
                </button>
              );
            }}
          </For>
        </div>
      </section>
    </section>
  );
};
