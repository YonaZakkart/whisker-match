import type { PairId } from "@/game/types";
import { pickIndex } from "@/utils/random";

export interface CatCard {
  pairId: PairId;
  name: string;
  image: string;
}

const CAT_ART_PATH = "/cards/cats";

/**
 * Playable cat cards. Pair ids are stable, opaque strings so saved games keep
 * working when artwork or display names change.
 */
export const CAT_CARDS: readonly CatCard[] = [
  {
    pairId: "1",
    name: "A poco si muy brga",
    image: `${CAT_ART_PATH}/A_poco_si_muy_brga.png`,
  },
  {
    pairId: "2",
    name: "Cat Bow Tie Stare",
    image: `${CAT_ART_PATH}/Cat_Bow_Tie_Stare.png`,
  },
  {
    pairId: "3",
    name: "Dosecat",
    image: `${CAT_ART_PATH}/Dosecat.png`,
  },
  {
    pairId: "4",
    name: "Erm what the flip",
    image: `${CAT_ART_PATH}/Erm_what_the_flip.png`,
  },
  {
    pairId: "5",
    name: "Kotaro",
    image: `${CAT_ART_PATH}/Kotaro.png`,
  },
  {
    pairId: "6",
    name: "Ramirez",
    image: `${CAT_ART_PATH}/Ramirez.png`,
  },
  {
    pairId: "7",
    name: "Tabby Cat Holding Mug",
    image: `${CAT_ART_PATH}/Tabby_Cat_Holding_Mug.png`,
  },
  {
    pairId: "8",
    name: "Tole Tole",
    image: `${CAT_ART_PATH}/Tole_Tole.png`,
  },
  {
    pairId: "9",
    name: "Mei Mei",
    image: `${CAT_ART_PATH}/Mei_Mei.png`,
  },
  {
    pairId: "10",
    name: "Cool Cat",
    image: `${CAT_ART_PATH}/Cool_cat.png`,
  },
  {
    pairId: "11",
    name: "Chinese Cat",
    image: `${CAT_ART_PATH}/Chinese_cat.png`,
  },
];

export function getCatCard(pairId: PairId): CatCard | undefined {
  return CAT_CARDS.find((card) => card.pairId === pairId);
}

/**
 * Picks a fresh random subset of cards for a board. `random` is injectable so
 * tests can use a deterministic source of randomness. `pairIds` limits the
 * pool (for example, to hide some cards from the board).
 */
export function selectRandomPairIds(
  pairCount: number,
  random: () => number = Math.random,
  pairIds: readonly PairId[] = CAT_CARDS.map((card) => card.pairId),
): PairId[] {
  if (!Number.isInteger(pairCount) || pairCount < 1) {
    throw new Error("pairCount must be a positive integer");
  }

  if (pairCount > pairIds.length) {
    throw new Error(`The card catalog only contains ${pairIds.length} pairs`);
  }

  const pool = [...pairIds];

  // Partial Fisher-Yates shuffle: only the first `pairCount` slots matter.
  for (let i = 0; i < pairCount; i++) {
    const j = i + pickIndex(random, pool.length - i);
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }

  return pool.slice(0, pairCount);
}
