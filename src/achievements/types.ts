import type { CollectionState } from "@/collection";
import type { AchievementCounters, CompletedGame, StatsByQuantity } from "@/persistence/types";
import type { AchievementId } from "./ids";

export interface AchievementContext {
  stats: StatsByQuantity;
  collection: CollectionState;
  history: CompletedGame[];
  counters: AchievementCounters;
  catalogPairIds: readonly string[];
}

export interface AchievementProgress {
  current: number;
  target: number;
}

export interface AchievementDefinition {
  id: AchievementId;
  reward: number;
  isUnlocked: (context: AchievementContext) => boolean;
  progress: (context: AchievementContext) => AchievementProgress;
}
