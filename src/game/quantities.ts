import { selectRandomPairIds } from "@/content/cards";
import type { PairId } from "./types";

/** Board size, independent from the game mode and difficulty. */
export type QuantityId = "3" | "6" | "8" | "10";

export interface QuantityConfig {
  id: QuantityId;
  pairs: number;
  cards: number;
  columns: number;
}

export const QUANTITIES: Record<QuantityId, QuantityConfig> = {
  "3": {
    id: "3",
    pairs: 3,
    cards: 6,
    columns: 3,
  },
  "6": {
    id: "6",
    pairs: 6,
    cards: 12,
    columns: 4,
  },
  "8": {
    id: "8",
    pairs: 8,
    cards: 16,
    columns: 4,
  },
  "10": {
    id: "10",
    pairs: 10,
    cards: 20,
    columns: 4,
  },
};

export const QUANTITY_IDS: readonly QuantityId[] = ["3", "6", "8", "10"];

export function isQuantityId(value: unknown): value is QuantityId {
  return value === "3" || value === "6" || value === "8" || value === "10";
}

export function getPairIdsForQuantity(
  id: QuantityId,
  random: () => number = Math.random,
  pairIds?: readonly PairId[],
): PairId[] {
  return selectRandomPairIds(QUANTITIES[id].pairs, random, pairIds);
}
