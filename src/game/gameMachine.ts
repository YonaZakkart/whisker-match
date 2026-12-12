import { selectRandomPairIds } from "@/content/cards";
import { createBoard } from "./createBoard";
import type { Card, CardId, GameAction, GameState, PairId } from "./types";

export function createInitialState(
  pairCount = 6,
  pairIds?: PairId[],
  random: () => number = Math.random,
  players: 1 | 2 = 1,
): GameState {
  const ids = pairIds ?? selectRandomPairIds(pairCount, random);
  const cards = createBoard(pairCount, ids, random);

  return {
    cards,
    phase: "idle",
    selectedIds: [],
    moves: 0,
    matchedPairs: 0,
    totalPairs: pairCount,
    mismatches: 0,
    consecutiveMismatches: 0,
    players,
    currentPlayer: 1,
    scores: [0, 0],
  };
}

export function reduce(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case "SELECT_CARD":
      return selectCard(state, action.cardId);
    case "RESOLVE_MISMATCH":
      return resolveMismatch(state);
    case "PASS_TURN":
      return passTurn(state);
    case "RESET":
      return createInitialState(state.totalPairs, getPairIds(state), Math.random, state.players);
    default:
      return state;
  }
}

function getPairIds(state: GameState): PairId[] {
  return [...new Set(state.cards.map((card) => card.pairId))];
}

function selectCard(state: GameState, cardId: CardId): GameState {
  if (state.phase === "resolving" || state.phase === "completed" || state.phase === "lost") {
    return state;
  }

  const card = state.cards.find((c) => c.id === cardId);
  if (!card || card.state !== "hidden") {
    return state;
  }

  if (state.selectedIds.includes(cardId)) {
    return state;
  }

  if (state.phase === "idle") {
    return {
      ...state,
      cards: revealCard(state.cards, cardId),
      phase: "oneSelected",
      selectedIds: [cardId],
    };
  }

  // phase === "oneSelected" → second card
  const firstId = state.selectedIds[0];
  const firstCard = state.cards.find((c) => c.id === firstId);

  // Recover from an inconsistent saved state instead of getting stuck: treat
  // this click as the new first selection.
  if (!firstCard || firstCard.state !== "revealed") {
    return {
      ...state,
      cards: revealCard(state.cards, cardId),
      phase: "oneSelected",
      selectedIds: [cardId],
    };
  }

  const updatedCards = revealCard(state.cards, cardId);
  const secondCard = updatedCards.find((c) => c.id === cardId)!;
  const isMatch = firstCard.pairId === secondCard.pairId;
  const newMoves = state.moves + 1;

  if (isMatch) {
    const matchedCards = markMatched(updatedCards, [firstId, cardId]);
    const matchedPairs = state.matchedPairs + 1;
    const completed = matchedPairs === state.totalPairs;
    const scores: [number, number] = [...state.scores] as [number, number];
    scores[state.currentPlayer - 1] += 1;

    return {
      ...state,
      cards: matchedCards,
      phase: completed ? "completed" : "idle",
      selectedIds: [],
      moves: newMoves,
      matchedPairs,
      consecutiveMismatches: 0,
      scores,
    };
  }

  // mismatch
  const nextPlayer: 1 | 2 =
    state.players === 2 ? (state.currentPlayer === 1 ? 2 : 1) : state.currentPlayer;

  return {
    ...state,
    cards: updatedCards,
    phase: "resolving",
    selectedIds: [firstId, cardId],
    moves: newMoves,
    mismatches: state.mismatches + 1,
    consecutiveMismatches: state.consecutiveMismatches + 1,
    currentPlayer: nextPlayer,
  };
}

function resolveMismatch(state: GameState): GameState {
  if (state.phase !== "resolving") return state;

  const hiddenCards = state.cards.map((card) =>
    state.selectedIds.includes(card.id) ? { ...card, state: "hidden" as const } : card,
  );

  return {
    ...state,
    cards: hiddenCards,
    phase: "idle",
    selectedIds: [],
  };
}

function passTurn(state: GameState): GameState {
  if (state.players !== 2 || (state.phase !== "idle" && state.phase !== "oneSelected")) {
    return state;
  }

  const hiddenCards = state.cards.map((card) =>
    state.selectedIds.includes(card.id) ? { ...card, state: "hidden" as const } : card,
  );

  return {
    ...state,
    cards: hiddenCards,
    phase: "idle",
    selectedIds: [],
    currentPlayer: state.currentPlayer === 1 ? 2 : 1,
  };
}

function revealCard(cards: Card[], cardId: CardId): Card[] {
  return cards.map((card) => (card.id === cardId ? { ...card, state: "revealed" as const } : card));
}

function markMatched(cards: Card[], ids: CardId[]): Card[] {
  return cards.map((card) =>
    ids.includes(card.id) ? { ...card, state: "matched" as const } : card,
  );
}
