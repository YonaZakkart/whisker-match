export type { Card, CardId, CardState, GameAction, GamePhase, GameState, PairId } from "./types";
export type { QuantityConfig, QuantityId } from "./quantities";

export { MISMATCH_DELAY_MS } from "./config";
export { createBoard } from "./createBoard";
export {
  QUANTITIES,
  QUANTITY_IDS,
  getPairIdsForQuantity,
  isQuantityId,
} from "./quantities";
export { createInitialState, reduce } from "./gameMachine";
