export type { Card, CardId, CardState, GameAction, GamePhase, GameState, PairId } from "./types";
export type { QuantityConfig, QuantityId } from "./quantities";
export type { GameLevelId, GameModeId, LossReason, ModeRules } from "./modes";

export { MISMATCH_DELAY_MS } from "./config";
export { createBoard } from "./createBoard";
export {
  QUANTITIES,
  QUANTITY_IDS,
  getPairIdsForQuantity,
  isQuantityId,
} from "./quantities";
export {
  GAME_LEVEL_IDS,
  GAME_MODE_IDS,
  getModeRules,
  isGameLevelId,
  isGameModeId,
  modeCanLose,
  statsKey,
} from "./modes";
export { createInitialState, reduce } from "./gameMachine";
