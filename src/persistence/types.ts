import type { AchievementId } from "@/achievements/ids";
import type { CollectionState } from "@/collection";
import type { BackgroundPackId, CardBackId } from "@/content";
import type { DifficultyId, GameState } from "@/game";
import type { Language } from "@/i18n";

export const STORAGE_VERSION = 6 as const;

export interface DifficultyStats {
  gamesPlayed: number;
  bestMoves: number | null;
  bestTimeMs: number | null;
  totalMoves: number;
  totalMismatches: number;
  totalTimeMs: number;
}

export type StatsByDifficulty = Record<DifficultyId, DifficultyStats>;

/**
 * One completed game in the bounded local history. It only stores board and
 * timing data, never personal information.
 */
export interface CompletedGame {
  difficulty: DifficultyId;
  moves: number;
  mismatches: number;
  timeMs: number;
  completedAt: number;
}

export interface GameSettings {
  difficulty: DifficultyId;
  cardBackId: CardBackId;
  backgroundPackId: BackgroundPackId;
  language: Language;
}

export interface PersistedGame {
  difficulty: DifficultyId;
  state: GameState;
  elapsedMs: number;
  savedAt: number;
}

export interface AchievementCounters {
  exchangesMade: number;
}

export interface AchievementState {
  unlockedIds: AchievementId[];
}

export interface PersistedData {
  version: typeof STORAGE_VERSION;
  settings: GameSettings;
  stats: StatsByDifficulty;
  history: CompletedGame[];
  collection: CollectionState;
  achievements: AchievementState;
  counters: AchievementCounters;
  activeGame: PersistedGame | null;
}
