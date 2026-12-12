import type { GameLevelId, GameModeId } from "@/game";
import type { CompletedGame, DifficultyStats, GameOutcome } from "./types";

/** Maximum number of completed games kept in the local history. */
export const MAX_HISTORY = 20;

export interface CompletedGameInput {
  moves: number;
  timeMs: number;
  totalPairs: number;
  mode: GameModeId;
  level: GameLevelId;
  outcome: GameOutcome;
  completedAt?: number;
}

export interface CompletedGameRecord {
  stats: DifficultyStats;
  history: CompletedGame[];
  isBestMoves: boolean;
  isBestTime: boolean;
}

export function createEmptyStats(): DifficultyStats {
  return {
    gamesPlayed: 0,
    wins: 0,
    losses: 0,
    bestMoves: null,
    bestTimeMs: null,
    totalMoves: 0,
    totalMismatches: 0,
    totalTimeMs: 0,
  };
}

export function recordCompletedGame(
  stats: DifficultyStats,
  history: CompletedGame[],
  input: CompletedGameInput,
): CompletedGameRecord {
  const safePairs = Math.max(1, Math.floor(input.totalPairs));
  const safeMoves = Math.max(1, Math.floor(input.moves));
  const safeTime = Math.max(0, input.timeMs);
  const safeMismatches = Math.max(0, safeMoves - safePairs);
  const isWin = input.outcome === "win";

  // A lost game never sets a personal best; it only counts toward the totals.
  const isBestMoves = isWin && (stats.bestMoves === null || safeMoves < stats.bestMoves);
  const isBestTime = isWin && (stats.bestTimeMs === null || safeTime < stats.bestTimeMs);

  const nextStats: DifficultyStats = {
    gamesPlayed: stats.gamesPlayed + 1,
    wins: stats.wins + (isWin ? 1 : 0),
    losses: stats.losses + (isWin ? 0 : 1),
    bestMoves: isBestMoves ? safeMoves : stats.bestMoves,
    bestTimeMs: isBestTime ? safeTime : stats.bestTimeMs,
    totalMoves: stats.totalMoves + safeMoves,
    totalMismatches: stats.totalMismatches + safeMismatches,
    totalTimeMs: stats.totalTimeMs + safeTime,
  };

  const entry: CompletedGame = {
    pairs: safePairs,
    mode: input.mode,
    level: input.level,
    outcome: input.outcome,
    moves: safeMoves,
    mismatches: safeMismatches,
    timeMs: safeTime,
    completedAt: input.completedAt ?? Date.now(),
  };

  const nextHistory = [entry, ...history].slice(0, MAX_HISTORY);

  return { stats: nextStats, history: nextHistory, isBestMoves, isBestTime };
}

/** Wins / (wins + losses), or null when the combination cannot lose yet. */
export function winRate(stats: DifficultyStats): number | null {
  const total = stats.wins + stats.losses;

  return total === 0 ? null : stats.wins / total;
}
