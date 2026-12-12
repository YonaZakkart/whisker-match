export type CardBackId = "classic" | "black" | "paw-purple" | "paw-blue" | "paw-black";

export interface CardBack {
  id: CardBackId;
  name: string;
  image: string;
}

export const CARD_BACKS: readonly CardBack[] = [
  {
    id: "classic",
    name: "Classic",
    image: "/cards/backs/Clasic_card.png",
  },
  {
    id: "black",
    name: "Black",
    image: "/cards/backs/Back_Card_Black.png",
  },
  {
    id: "paw-purple",
    name: "Paw Purple",
    image: "/cards/backs/Paw_purple_card.png",
  },
  {
    id: "paw-blue",
    name: "Paw Blue",
    image: "/cards/backs/Paw_blue_card.png",
  },
  {
    id: "paw-black",
    name: "Paw Black",
    image: "/cards/backs/Paw_black_card.png",
  },
];

/** Paw backs are locked until enough achievements are unlocked. */
export const PAW_CARD_BACK_IDS: readonly CardBackId[] = ["paw-purple", "paw-blue", "paw-black"];

export const DEFAULT_CARD_BACK_ID: CardBackId = "classic";

/** Card back ids used by older saves, mapped to the current ids. */
export const LEGACY_CARD_BACK_IDS: Readonly<Record<string, CardBackId>> = {
  midnight: "black",
  forest: "classic",
};

export function isCardBackId(value: unknown): value is CardBackId {
  return typeof value === "string" && CARD_BACKS.some((back) => back.id === value);
}

export function isPawCardBackId(id: CardBackId): boolean {
  return PAW_CARD_BACK_IDS.includes(id);
}

export function getCardBack(id: CardBackId): CardBack {
  return CARD_BACKS.find((back) => back.id === id) ?? CARD_BACKS[0];
}
