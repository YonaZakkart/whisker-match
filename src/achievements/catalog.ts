import {
  GAME_LEVEL_IDS,
  GAME_MODE_IDS,
  type GameLevelId,
  type GameModeId,
  QUANTITY_IDS,
  type QuantityId,
  statsKey,
} from "@/game";
import { STATS_KEYS, type StatsKey } from "@/persistence/types";
import type { AchievementContext, AchievementDefinition, AchievementProgress } from "./types";

/** A board finished faster than this grants the speed achievement. */
export const SPEED_RUN_MS = 90_000;

function numeric(value: number, target: number): AchievementProgress {
  const safeTarget = Math.max(1, target);
  return { current: Math.min(Math.max(0, value), safeTarget), target: safeTarget };
}

function binary(condition: boolean): AchievementProgress {
  return { current: condition ? 1 : 0, target: 1 };
}

function totalGames(context: AchievementContext): number {
  return STATS_KEYS.reduce((total, key) => total + context.stats[key].gamesPlayed, 0);
}

function totalWins(context: AchievementContext): number {
  return STATS_KEYS.reduce((total, key) => total + context.stats[key].wins, 0);
}

function ownedCount(context: AchievementContext): number {
  return context.catalogPairIds.filter((pairId) => context.collection.ownedPairIds.includes(pairId))
    .length;
}

function hasPerfectGame(context: AchievementContext): boolean {
  return context.history.some((game) => game.outcome === "win" && game.mismatches === 0);
}

function hasFastGame(context: AchievementContext, ms: number): boolean {
  return STATS_KEYS.some((key) => {
    const stats = context.stats[key];
    return stats.bestTimeMs !== null && stats.bestTimeMs < ms;
  });
}

function cleared(context: AchievementContext, quantity: QuantityId): boolean {
  return GAME_MODE_IDS.some((mode) =>
    GAME_LEVEL_IDS.some(
      (level) => context.stats[statsKey(quantity, mode, level) as StatsKey].wins >= 1,
    ),
  );
}

function modeWins(context: AchievementContext, mode: GameModeId, level?: GameLevelId): number {
  return QUANTITY_IDS.reduce((total, quantity) => {
    if (level) {
      return total + context.stats[statsKey(quantity, mode, level) as StatsKey].wins;
    }

    return (
      total +
      GAME_LEVEL_IDS.reduce(
        (sum, currentLevel) =>
          sum + context.stats[statsKey(quantity, mode, currentLevel) as StatsKey].wins,
        0,
      )
    );
  }, 0);
}

export const ACHIEVEMENTS: readonly AchievementDefinition[] = [
  {
    id: "first-win",
    reward: 1,
    isUnlocked: (context) => totalWins(context) >= 1,
    progress: (context) => numeric(totalWins(context), 1),
  },
  {
    id: "pairs-3-clear",
    reward: 1,
    isUnlocked: (context) => cleared(context, "3"),
    progress: (context) => numeric(cleared(context, "3") ? 1 : 0, 1),
  },
  {
    id: "pairs-6-clear",
    reward: 1,
    isUnlocked: (context) => cleared(context, "6"),
    progress: (context) => numeric(cleared(context, "6") ? 1 : 0, 1),
  },
  {
    id: "pairs-8-clear",
    reward: 2,
    isUnlocked: (context) => cleared(context, "8"),
    progress: (context) => numeric(cleared(context, "8") ? 1 : 0, 1),
  },
  {
    id: "pairs-10-clear",
    reward: 3,
    isUnlocked: (context) => cleared(context, "10"),
    progress: (context) => numeric(cleared(context, "10") ? 1 : 0, 1),
  },
  {
    id: "marathon-clear",
    reward: 2,
    isUnlocked: (context) => modeWins(context, "marathon") >= 1,
    progress: (context) => numeric(modeWins(context, "marathon"), 1),
  },
  {
    id: "perfectionist-clear",
    reward: 2,
    isUnlocked: (context) => modeWins(context, "perfectionist") >= 1,
    progress: (context) => numeric(modeWins(context, "perfectionist"), 1),
  },
  {
    id: "marathon-challenge",
    reward: 3,
    isUnlocked: (context) => modeWins(context, "marathon", "challenge") >= 1,
    progress: (context) => numeric(modeWins(context, "marathon", "challenge"), 1),
  },
  {
    id: "perfectionist-challenge",
    reward: 3,
    isUnlocked: (context) => modeWins(context, "perfectionist", "challenge") >= 1,
    progress: (context) => numeric(modeWins(context, "perfectionist", "challenge"), 1),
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
