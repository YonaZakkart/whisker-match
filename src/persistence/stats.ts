import type { DifficultyId } from "@/game";
import type { CompletedGame, DifficultyStats } from "./types";

/** Maximum number of completed games kept in the local history. */
export const MAX_HISTORY = 20;

export interface CompletedGameInput {
  difficulty: DifficultyId;
  moves: number;
  timeMs: number;
  totalPairs: number;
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
    bestMoves: null,
    bestTimeMs: null,
    totalMoves: 0,
    totalMismatches: 0,
    totalTimeMs: 0,
  };
}

/**
 * Records a completed game without mutating the previous stats or history.
 * Records are only replaced when the new run is strictly better, and the
 * bounded history keeps the newest entries first.
 */
export function recordCompletedGame(
  stats: DifficultyStats,
  history: CompletedGame[],
  input: CompletedGameInput,
): CompletedGameRecord {
  const safeMoves = Math.max(1, Math.round(input.moves));
  const safeTime = Math.max(0, Math.round(input.timeMs));
  const safePairs = Math.max(1, Math.round(input.totalPairs));
  // A completed game has one successful move per pair; the rest are mismatches.
  const safeMismatches = Math.max(0, safeMoves - safePairs);

  const isBestMoves = stats.bestMoves === null || safeMoves < stats.bestMoves;
  const isBestTime = stats.bestTimeMs === null || safeTime < stats.bestTimeMs;

  const nextStats: DifficultyStats = {
    gamesPlayed: stats.gamesPlayed + 1,
    bestMoves: isBestMoves ? safeMoves : stats.bestMoves,
    bestTimeMs: isBestTime ? safeTime : stats.bestTimeMs,
    totalMoves: stats.totalMoves + safeMoves,
    totalMismatches: stats.totalMismatches + safeMismatches,
    totalTimeMs: stats.totalTimeMs + safeTime,
  };

  const entry: CompletedGame = {
    difficulty: input.difficulty,
    moves: safeMoves,
    mismatches: safeMismatches,
    timeMs: safeTime,
    completedAt: input.completedAt ?? Date.now(),
  };

  const nextHistory = [entry, ...history].slice(0, MAX_HISTORY);

  return { stats: nextStats, history: nextHistory, isBestMoves, isBestTime };
}
