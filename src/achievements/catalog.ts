import type { QuantityId } from "@/game";
import type { AchievementContext, AchievementDefinition, AchievementProgress } from "./types";

/** A board finished faster than this grants the speed achievement. */
export const SPEED_RUN_MS = 90_000;

const QUANTITY_KEYS: readonly QuantityId[] = ["3", "6", "8", "10"];

function numeric(value: number, target: number): AchievementProgress {
  const safeTarget = Math.max(1, target);
  return { current: Math.min(Math.max(0, value), safeTarget), target: safeTarget };
}

function binary(condition: boolean): AchievementProgress {
  return { current: condition ? 1 : 0, target: 1 };
}

function totalGames(context: AchievementContext): number {
  return QUANTITY_KEYS.reduce((total, id) => total + context.stats[id].gamesPlayed, 0);
}

function ownedCount(context: AchievementContext): number {
  return context.catalogPairIds.filter((pairId) => context.collection.ownedPairIds.includes(pairId))
    .length;
}

function hasPerfectGame(context: AchievementContext): boolean {
  return context.history.some((game) => game.mismatches === 0);
}

function hasFastGame(context: AchievementContext, ms: number): boolean {
  return QUANTITY_KEYS.some((id) => {
    const stats = context.stats[id];
    return stats.bestTimeMs !== null && stats.bestTimeMs < ms;
  });
}

function cleared(context: AchievementContext, id: QuantityId): boolean {
  return context.stats[id].gamesPlayed >= 1;
}

export const ACHIEVEMENTS: readonly AchievementDefinition[] = [
  {
    id: "first-win",
    reward: 1,
    isUnlocked: (context) => totalGames(context) >= 1,
    progress: (context) => numeric(totalGames(context), 1),
  },
  {
    id: "pairs-3-clear",
    reward: 1,
    isUnlocked: (context) => cleared(context, "3"),
    progress: (context) => numeric(context.stats["3"].gamesPlayed, 1),
  },
  {
    id: "pairs-6-clear",
    reward: 1,
    isUnlocked: (context) => cleared(context, "6"),
    progress: (context) => numeric(context.stats["6"].gamesPlayed, 1),
  },
  {
    id: "pairs-8-clear",
    reward: 2,
    isUnlocked: (context) => cleared(context, "8"),
    progress: (context) => numeric(context.stats["8"].gamesPlayed, 1),
  },
  {
    id: "pairs-10-clear",
    reward: 3,
    isUnlocked: (context) => cleared(context, "10"),
    progress: (context) => numeric(context.stats["10"].gamesPlayed, 1),
  },
  {
    id: "perfect-run",
    reward: 2,
    isUnlocked: (context) => hasPerfectGame(context),
    progress: (context) => binary(hasPerfectGame(context)),
  },
  {
    id: "speed-run",
    reward: 2,
    isUnlocked: (context) => hasFastGame(context, SPEED_RUN_MS),
    progress: (context) => binary(hasFastGame(context, SPEED_RUN_MS)),
  },
  {
    id: "collector",
    reward: 2,
    isUnlocked: (context) => ownedCount(context) >= 4,
    progress: (context) => numeric(ownedCount(context), 4),
  },
  {
    id: "completionist",
    reward: 5,
    isUnlocked: (context) =>
      context.catalogPairIds.length > 0 && ownedCount(context) >= context.catalogPairIds.length,
    progress: (context) => numeric(ownedCount(context), context.catalogPairIds.length),
  },
  {
    id: "dedicated",
    reward: 3,
    isUnlocked: (context) => totalGames(context) >= 10,
    progress: (context) => numeric(totalGames(context), 10),
  },
  {
    id: "veteran",
    reward: 5,
    isUnlocked: (context) => totalGames(context) >= 25,
    progress: (context) => numeric(totalGames(context), 25),
  },
  {
    id: "generous",
    reward: 1,
    isUnlocked: (context) => context.counters.exchangesMade >= 1,
    progress: (context) => numeric(context.counters.exchangesMade, 1),
  },
  {
    id: "pawprint-pile",
    reward: 2,
    isUnlocked: (context) => context.collection.pawprints >= 10,
    progress: (context) => numeric(context.collection.pawprints, 10),
  },
];
