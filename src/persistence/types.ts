import type { AchievementId } from "@/achievements/ids";
import type { CollectionState } from "@/collection";
import type { BackgroundPackId, CardBackId } from "@/content";
import type { GameState, QuantityId } from "@/game";
import type { Language } from "@/i18n";

export const STORAGE_VERSION = 8 as const;

export interface DifficultyStats {
  gamesPlayed: number;
  bestMoves: number | null;
  bestTimeMs: number | null;
  totalMoves: number;
  totalMismatches: number;
  totalTimeMs: number;
}

export type StatsByQuantity = Record<QuantityId, DifficultyStats>;

/**
 * One completed game in the bounded local history. It only stores board and
 * timing data, never personal information.
 */
export interface CompletedGame {
  pairs: number;
  moves: number;
  mismatches: number;
  timeMs: number;
  completedAt: number;
}

export interface AchievementCounters {
  exchangesMade: number;
}

export interface AchievementState {
  unlockedIds: AchievementId[];
}

export interface GameSettings {
  quantity: QuantityId;
  cardBackId: CardBackId;
  backgroundPackId: BackgroundPackId;
  language: Language;
  /** Catalog pair ids the player chose to hide from new boards. */
  hiddenPairIds: string[];
}

export interface PersistedGame {
  quantity: QuantityId;
  state: GameState;
  elapsedMs: number;
  savedAt: number;
}

export interface PersistedData {
  version: typeof STORAGE_VERSION;
  settings: GameSettings;
  stats: StatsByQuantity;
  history: CompletedGame[];
  collection: CollectionState;
  achievements: AchievementState;
  counters: AchievementCounters;
  activeGame: PersistedGame | null;
}
