import { type CollectionState, addPawprints } from "@/collection";
import type { AchievementCounters, AchievementState } from "@/persistence/types";
import { ACHIEVEMENTS } from "./catalog";
import type { AchievementId } from "./ids";
import type { AchievementContext, AchievementDefinition } from "./types";

export function createEmptyAchievementState(): AchievementState {
  return { unlockedIds: [] };
}

export function createEmptyCounters(): AchievementCounters {
  return { exchangesMade: 0 };
}

export function getAchievement(id: AchievementId): AchievementDefinition | undefined {
  return ACHIEVEMENTS.find((achievement) => achievement.id === id);
}

export function evaluateAchievements(
  context: AchievementContext,
  unlockedIds: readonly AchievementId[],
): AchievementId[] {
  const unlocked = new Set(unlockedIds);

  return ACHIEVEMENTS.filter(
    (achievement) => !unlocked.has(achievement.id) && achievement.isUnlocked(context),
  ).map((achievement) => achievement.id);
}

export function achievementRewardTotal(ids: readonly AchievementId[]): number {
  return ids.reduce((total, id) => total + (getAchievement(id)?.reward ?? 0), 0);
}

export interface AchievementApplication {
  state: AchievementState;
  collection: CollectionState;
  unlocked: AchievementId[];
}

/**
 * Unlocks every satisfied achievement that is not already unlocked and grants
 * their combined pawprint reward once. Pure: returns the next state.
 */
export function applyAchievements(
  context: AchievementContext,
  state: AchievementState,
): AchievementApplication {
  const unlocked = evaluateAchievements(context, state.unlockedIds);

  if (unlocked.length === 0) {
    return { state, collection: context.collection, unlocked: [] };
  }

  return {
    state: { unlockedIds: [...state.unlockedIds, ...unlocked] },
    collection: addPawprints(context.collection, achievementRewardTotal(unlocked)),
    unlocked,
  };
}
