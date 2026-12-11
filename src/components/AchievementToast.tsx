import { gameStore } from "@/store/gameStore";
import type { Component } from "solid-js";
import { For, Show, createEffect, onCleanup } from "solid-js";

const TOAST_MS = 5_000;

export const AchievementToast: Component = () => {
  let timer: number | undefined;

  const clearTimer = () => {
    if (timer !== undefined) {
      window.clearTimeout(timer);
      timer = undefined;
    }
  };

  createEffect(() => {
    const unlocked = gameStore.lastUnlocked();
    clearTimer();
    if (unlocked.length === 0) return;

    timer = window.setTimeout(() => gameStore.clearLastUnlocked(), TOAST_MS);
  });

  onCleanup(clearTimer);

  return (
    <Show when={gameStore.lastUnlocked().length > 0}>
      <output class="achievement-toast" aria-live="polite">
        <p class="achievement-toast__title">
          {gameStore.t("achievements.toast", { count: gameStore.lastUnlocked().length })}
        </p>
        <ul class="achievement-toast__list">
          <For each={gameStore.lastUnlocked()}>
            {(id) => <li>{gameStore.t(`achievements.${id}.name`)}</li>}
          </For>
        </ul>
      </output>
    </Show>
  );
};
