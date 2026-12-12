import type { QuantityId } from "./quantities";

export type GameModeId = "classic" | "marathon" | "perfectionist";
export type GameLevelId = "casual" | "challenge";
export type RivalId = "bot" | "friend";

export type LossReason = "time" | "move-time" | "mistakes" | "consecutive";

export const GAME_MODE_IDS: readonly GameModeId[] = ["classic", "marathon", "perfectionist"];
export const GAME_LEVEL_IDS: readonly GameLevelId[] = ["casual", "challenge"];
export const RIVAL_IDS: readonly RivalId[] = ["bot", "friend"];

export function isGameModeId(value: unknown): value is GameModeId {
  return value === "classic" || value === "marathon" || value === "perfectionist";
}

export function isGameLevelId(value: unknown): value is GameLevelId {
  return value === "casual" || value === "challenge";
}

export function isRivalId(value: unknown): value is RivalId {
  return value === "bot" || value === "friend";
}

export interface ModeRules {
  /** Overall time limit for the game, in milliseconds. */
  timeLimitMs: number | null;
  /** Time limit for a single move (two flips), in milliseconds. */
  moveTimeLimitMs: number | null;
  /** Total mismatches allowed before losing. */
  mistakeLimit: number | null;
  /** Consecutive mismatches allowed before losing. */
  consecutiveMistakeLimit: number | null;
}

const MARATHON_BASE_MS = 15_000;
const MARATHON_PER_PAIR_MS = 18_000;
const MARATHON_MOVE_MS = 4_000;

const PERFECTIONIST_CHALLENGE_TOTAL: Readonly<Record<number, number>> = {
  3: 4,
  6: 6,
  8: 8,
  10: 10,
};

const PERFECTIONIST_CHALLENGE_CONSECUTIVE: Readonly<Record<number, number>> = {
  3: 3,
  6: 3,
  8: 4,
  10: 4,
};

const NO_RULES: ModeRules = {
  timeLimitMs: null,
  moveTimeLimitMs: null,
  mistakeLimit: null,
  consecutiveMistakeLimit: null,
};

/** Returns the loss rules for a mode and level at a given board size. */
export function getModeRules(mode: GameModeId, level: GameLevelId, pairs: number): ModeRules {
  if (mode === "classic") return NO_RULES;

  if (mode === "marathon") {
    if (level === "casual") {
      return { ...NO_RULES, timeLimitMs: MARATHON_BASE_MS + MARATHON_PER_PAIR_MS * pairs };
    }

    return { ...NO_RULES, moveTimeLimitMs: MARATHON_MOVE_MS };
  }

  if (level === "casual") {
    return { ...NO_RULES, mistakeLimit: 3 + pairs };
  }

  return {
    ...NO_RULES,
    mistakeLimit: PERFECTIONIST_CHALLENGE_TOTAL[pairs] ?? pairs + 1,
    consecutiveMistakeLimit: PERFECTIONIST_CHALLENGE_CONSECUTIVE[pairs] ?? Math.ceil(pairs / 2) + 1,
  };
}

/** Classic never loses; Marathon and Perfectionist can end in a loss. */
export function modeCanLose(mode: GameModeId): boolean {
  return mode !== "classic";
}

/** Multiplayer has no defeat: the friend challenge passes the turn on a slow move. */
export function getMultiplayerRules(rival: RivalId, level: GameLevelId): ModeRules {
  if (rival === "friend" && level === "challenge") {
    return { ...NO_RULES, moveTimeLimitMs: MARATHON_MOVE_MS };
  }

  return NO_RULES;
}

export function statsKey(quantity: QuantityId, mode: GameModeId, level: GameLevelId): string {
  return `${quantity}-${mode}-${level}`;
}
