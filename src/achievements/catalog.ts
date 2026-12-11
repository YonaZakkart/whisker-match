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
  return (
    context.stats.relaxed.gamesPlayed +
    context.stats.classic.gamesPlayed +
    context.stats.marathon.gamesPlayed
  );
}

function ownedCount(context: AchievementContext): number {
  return context.catalogPairIds.filter((pairId) => context.collection.ownedPairIds.includes(pairId))
    .length;
}

function hasPerfectGame(context: AchievementContext): boolean {
  return context.history.some((game) => game.mismatches === 0);
}

function hasFastGame(context: AchievementContext, ms: number): boolean {
  return [context.stats.relaxed, context.stats.classic, context.stats.marathon].some(
    (stats) => stats.bestTimeMs !== null && stats.bestTimeMs < ms,
  );
}

export const ACHIEVEMENTS: readonly AchievementDefinition[] = [
  {
    id: "first-win",
    reward: 1,
    isUnlocked: (context) => totalGames(context) >= 1,
    progress: (context) => numeric(totalGames(context), 1),
  },
  {
    id: "relaxed-clear",
    reward: 1,
    isUnlocked: (context) => context.stats.relaxed.gamesPlayed >= 1,
    progress: (context) => numeric(context.stats.relaxed.gamesPlayed, 1),
  },
  {
    id: "classic-clear",
    reward: 1,
    isUnlocked: (context) => context.stats.classic.gamesPlayed >= 1,
    progress: (context) => numeric(context.stats.classic.gamesPlayed, 1),
  },
  {
    id: "marathon-clear",
    reward: 2,
    isUnlocked: (context) => context.stats.marathon.gamesPlayed >= 1,
    progress: (context) => numeric(context.stats.marathon.gamesPlayed, 1),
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
