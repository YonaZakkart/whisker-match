import { selectRandomPairIds } from "@/content/cards";
import type { PairId } from "./types";

export type DifficultyId = "relaxed" | "classic" | "marathon";

export interface DifficultyConfig {
  id: DifficultyId;
  pairs: number;
  columns: number;
}

export const DIFFICULTIES: Record<DifficultyId, DifficultyConfig> = {
  relaxed: {
    id: "relaxed",
    pairs: 3,
    columns: 3,
  },
  classic: {
    id: "classic",
    pairs: 6,
    columns: 4,
  },
  marathon: {
    id: "marathon",
    pairs: 8,
    columns: 4,
  },
};

export const DIFFICULTY_IDS: readonly DifficultyId[] = ["relaxed", "classic", "marathon"];

export function isDifficultyId(value: unknown): value is DifficultyId {
  return value === "relaxed" || value === "classic" || value === "marathon";
}

export function getPairIdsForDifficulty(
  id: DifficultyId,
  random: () => number = Math.random,
): PairId[] {
  return selectRandomPairIds(DIFFICULTIES[id].pairs, random);
}
