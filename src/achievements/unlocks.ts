import type { CardBackId } from "@/content";

/** Fraction of achievements required to unlock each Paw card back. */
export const PAW_BACK_UNLOCK_RATIO: Readonly<Partial<Record<CardBackId, number>>> = {
  "paw-purple": 0.3,
  "paw-blue": 0.6,
  "paw-black": 0.9,
};

export function pawBackUnlockRatio(id: CardBackId): number | null {
  return PAW_BACK_UNLOCK_RATIO[id] ?? null;
}

/** Non-Paw backs are always unlocked; Paw backs depend on achievement progress. */
export function isPawBackUnlocked(id: CardBackId, unlocked: number, total: number): boolean {
  const ratio = pawBackUnlockRatio(id);
  if (ratio === null) return true;
  if (total <= 0) return false;

  return unlocked / total >= ratio;
}
