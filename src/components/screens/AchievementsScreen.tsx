import { ACHIEVEMENTS } from "@/achievements";
import { gameStore } from "@/store/gameStore";
import type { Component } from "solid-js";
import { For } from "solid-js";

export const AchievementsScreen: Component = () => {
  const unlocked = () => new Set(gameStore.achievements().unlockedIds);

  return (
    <section class="panel panel--achievements" aria-labelledby="achievements-title">
      <header class="achievements__header">
        <button
          class="pixel-button pixel-button--ghost"
          type="button"
          onClick={() => gameStore.goToMenu()}
        >
          {gameStore.t("common.backToMenu")}
        </button>
        <h1 class="achievements__title" id="achievements-title">
          {gameStore.t("achievements.title")}
        </h1>
        <button
          class="pixel-button pixel-button--ghost"
          type="button"
          onClick={() => gameStore.goToMenu()}
        >
          {gameStore.t("common.done")}
        </button>
      </header>

      <p class="achievements__intro">{gameStore.t("achievements.intro")}</p>

      <ul class="achievements__list" aria-label={gameStore.t("achievements.title")}>
        <For each={ACHIEVEMENTS}>
          {(achievement) => {
            const isUnlocked = () => unlocked().has(achievement.id);
            const progressText = () => {
              const progress = gameStore.achievementProgress(achievement.id);
              return progress
                ? gameStore.t("achievements.progress", {
                    current: progress.current,
                    target: progress.target,
                  })
                : "";
            };

            return (
              <li class="achievement" classList={{ "achievement--unlocked": isUnlocked() }}>
                <div class="achievement__badge" aria-hidden="true">
                  {isUnlocked() ? "★" : "?"}
                </div>
                <div class="achievement__body">
                  <h2 class="achievement__name">
                    {gameStore.t(`achievements.${achievement.id}.name`)}
                  </h2>
                  <p class="achievement__desc">
                    {gameStore.t(`achievements.${achievement.id}.desc`)}
                  </p>
                  <p class="achievement__progress">
                    {progressText() ? `${progressText()} · ` : ""}
                    {gameStore.t("achievements.reward", { count: achievement.reward })}
                  </p>
                  <p class="achievement__state">
                    {gameStore.t(isUnlocked() ? "achievements.unlocked" : "achievements.locked")}
                  </p>
                </div>
              </li>
            );
          }}
        </For>
      </ul>
    </section>
  );
};
