import { gameStore } from "@/store/gameStore";
import type { Component } from "solid-js";

const SOURCE_URL = "https://github.com/YonaZakkart/whisker-match";
const ISSUES_URL = "https://github.com/YonaZakkart/whisker-match/issues";
const AUTHOR_URL = "https://yona-zakkart.vercel.app/";

export const CreditsScreen: Component = () => {
  return (
    <section class="panel panel--credits" aria-labelledby="credits-title">
      <header class="credits__header">
        <button
          class="pixel-button pixel-button--ghost"
          type="button"
          onClick={() => gameStore.goToMenu()}
        >
          {gameStore.t("common.backToMenu")}
        </button>
        <h1 class="credits__title" id="credits-title">
          {gameStore.t("credits.title")}
        </h1>
        <button
          class="pixel-button pixel-button--ghost"
          type="button"
          onClick={() => gameStore.goToMenu()}
        >
          {gameStore.t("common.done")}
        </button>
      </header>

      <p class="credits__intro">{gameStore.t("credits.intro")}</p>

      <section class="credits__section" aria-labelledby="credits-code-title">
        <h2 id="credits-code-title">{gameStore.t("credits.codeTitle")}</h2>
        <ul class="credits__links">
          <li>
            <a
              class="pixel-button pixel-button--ghost credits__link"
              href={SOURCE_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={gameStore.t("credits.sourceAria")}
            >
              {gameStore.t("credits.source")}
            </a>
          </li>
          <li class="credits__byline">
            <span>{gameStore.t("credits.by")}</span>{" "}
            <a
              class="credits__inline-link"
              href={AUTHOR_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={gameStore.t("credits.authorAria")}
            >
              YonaZakkart
            </a>
          </li>
        </ul>
      </section>

      <section class="credits__section" aria-labelledby="credits-art-title">
        <h2 id="credits-art-title">{gameStore.t("credits.artTitle")}</h2>
        <p>{gameStore.t("credits.artOrigin")}</p>
        <p>{gameStore.t("credits.artStyle")}</p>
      </section>

      <section class="credits__section" aria-labelledby="credits-licenses-title">
        <h2 id="credits-licenses-title">{gameStore.t("credits.licensesTitle")}</h2>
        <p>{gameStore.t("credits.codeLicense")}</p>
        <p>{gameStore.t("credits.artLicense")}</p>
        <p>
          {gameStore.t("credits.takedownBefore")}{" "}
          <a
            class="credits__inline-link"
            href={ISSUES_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={gameStore.t("credits.takedownAria")}
          >
            GitHub
          </a>{" "}
          {gameStore.t("credits.takedownAfter")}
        </p>
      </section>
    </section>
  );
};
