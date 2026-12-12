export type CardId = string;
export type PairId = string;

export type CardState = "hidden" | "revealed" | "matched";

export interface Card {
  id: CardId;
  pairId: PairId;
  state: CardState;
}

export type GamePhase = "idle" | "oneSelected" | "resolving" | "completed" | "lost";

export interface GameState {
  cards: Card[];
  phase: GamePhase;
  selectedIds: CardId[];
  moves: number;
  matchedPairs: number;
  totalPairs: number;
  mismatches: number;
  consecutiveMismatches: number;
  players: 1 | 2;
  currentPlayer: 1 | 2;
  scores: [number, number];
}

export type GameAction =
  | { type: "SELECT_CARD"; cardId: CardId }
  | { type: "RESOLVE_MISMATCH" }
  | { type: "PASS_TURN" }
  | { type: "RESET" };
