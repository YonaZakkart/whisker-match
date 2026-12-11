import { gameStore } from "@/store/gameStore";
import type { Component } from "solid-js";
import { Show, createEffect, onCleanup } from "solid-js";

const TOAST_MS = 5_000;

export const AchievementToast: Component = () => {
  let timer: number | undefined;

  const clearTimer = () => {
    if (timer !== undefined) {
      window.clearTimeout(timer);
      timer = undefined;
    }
  };

  const names = () =>
    gameStore
      .lastUnlocked()
      .map((id) => gameStore.t(`achievements.${id}.name`))
      .join(", ");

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
        <span class="achievement-toast__title">
          {gameStore.t("achievements.toast", { count: gameStore.lastUnlocked().length })}
        </span>
        <span class="achievement-toast__list">{names()}</span>
      </output>
    </Show>
  );
};
