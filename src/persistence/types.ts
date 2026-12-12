import type { AchievementId } from "@/achievements/ids";
import type { CollectionState } from "@/collection";
import type { BackgroundPackId, CardBackId } from "@/content";
import {
  GAME_LEVEL_IDS,
  GAME_MODE_IDS,
  type GameLevelId,
  type GameModeId,
  type GameState,
  QUANTITY_IDS,
  type QuantityId,
  type RivalId,
  statsKey,
} from "@/game";
import type { Language } from "@/i18n";

export const STORAGE_VERSION = 10 as const;

export type StatsKey = `${QuantityId}-${GameModeId}-${GameLevelId}`;

/** Every quantity + mode + level combination, in a stable order. */
export const STATS_KEYS: readonly StatsKey[] = QUANTITY_IDS.flatMap((quantity) =>
  GAME_MODE_IDS.flatMap((mode) =>
    GAME_LEVEL_IDS.map((level) => statsKey(quantity, mode, level) as StatsKey),
  ),
);

export interface DifficultyStats {
  gamesPlayed: number;
  wins: number;
  losses: number;
  bestMoves: number | null;
  bestTimeMs: number | null;
  totalMoves: number;
  totalMismatches: number;
  totalTimeMs: number;
}

export type StatsByKey = Record<StatsKey, DifficultyStats>;

export type GameOutcome = "win" | "loss";

/**
 * One completed game in the bounded local history. It only stores board,
 * mode, and timing data, never personal information.
 */
export interface CompletedGame {
  pairs: number;
  mode: GameModeId;
  level: GameLevelId;
  outcome: GameOutcome;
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
  mode: GameModeId;
  level: GameLevelId;
  players: 1 | 2;
  rival: RivalId;
  cardBackId: CardBackId;
  backgroundPackId: BackgroundPackId;
  language: Language;
  /** Catalog pair ids the player chose to hide from new boards. */
  hiddenPairIds: string[];
}

export interface PersistedGame {
  quantity: QuantityId;
  mode: GameModeId;
  level: GameLevelId;
  rival: RivalId;
  state: GameState;
  elapsedMs: number;
  savedAt: number;
}

export interface PersistedData {
  version: typeof STORAGE_VERSION;
  settings: GameSettings;
  stats: StatsByKey;
  history: CompletedGame[];
  collection: CollectionState;
  achievements: AchievementState;
  counters: AchievementCounters;
  activeGame: PersistedGame | null;
}
