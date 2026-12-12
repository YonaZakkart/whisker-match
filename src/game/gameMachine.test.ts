import { getCatCard } from "@/content";
import { describe, expect, it } from "vitest";
import { createInitialState, reduce } from "./gameMachine";
import type { Card, CardId, GameState, PairId } from "./types";

function cardByPair(cards: Card[], pairId: PairId, index = 0): Card {
  const pair = cards.filter((card) => card.pairId === pairId);
  const card = pair[index];

  if (!card) {
    throw new Error(`Card ${index} for pair ${pairId} not found`);
  }

  return card;
}

function firstHiddenCard(cards: Card[], excludedIds: CardId[] = []): Card {
  const card = cards.find(
    (candidate) => candidate.state === "hidden" && !excludedIds.includes(candidate.id),
  );

  if (!card) {
    throw new Error("No hidden card available");
  }

  return card;
}

describe("memory game rules", () => {
  it("starts idle with every card hidden", () => {
    const state = createInitialState(2, ["1", "2"]);

    expect(state.phase).toBe("idle");
    expect(state.moves).toBe(0);
    expect(state.matchedPairs).toBe(0);
    expect(state.mismatches).toBe(0);
    expect(state.consecutiveMismatches).toBe(0);
    expect(state.cards).toHaveLength(4);
    expect(state.cards.every((card) => card.state === "hidden")).toBe(true);
  });

  it("creates a random board from the card catalog by default", () => {
    const state = createInitialState(3, undefined, () => 0.5);
    const pairIds = new Set(state.cards.map((card) => card.pairId));

    expect(state.cards).toHaveLength(6);
    expect(pairIds.size).toBe(3);
    expect([...pairIds].every((pairId) => getCatCard(pairId) !== undefined)).toBe(true);
  });

  it("completes a matching move and keeps the pair face-up", () => {
    const state = createInitialState(2, ["1", "2"]);
    const first = cardByPair(state.cards, "1", 0);
    const second = cardByPair(state.cards, "1", 1);

    const afterFirst = reduce(state, { type: "SELECT_CARD", cardId: first.id });
    expect(afterFirst.phase).toBe("oneSelected");
    expect(afterFirst.selectedIds).toEqual([first.id]);

    const afterSecond = reduce(afterFirst, { type: "SELECT_CARD", cardId: second.id });

    expect(afterSecond.moves).toBe(1);
    expect(afterSecond.matchedPairs).toBe(1);
    expect(afterSecond.phase).toBe("idle");
    expect(afterSecond.cards.filter((card) => card.state === "matched")).toHaveLength(2);
  });

  it("keeps a mismatch visible and blocks further selections until it resolves", () => {
    const state = createInitialState(2, ["1", "2"]);
    const first = cardByPair(state.cards, "1", 0);
    const second = cardByPair(state.cards, "2", 0);

    const afterFirst = reduce(state, { type: "SELECT_CARD", cardId: first.id });
    const afterSecond = reduce(afterFirst, { type: "SELECT_CARD", cardId: second.id });

    expect(afterSecond.phase).toBe("resolving");
    expect(afterSecond.selectedIds).toEqual([first.id, second.id]);
    expect(afterSecond.moves).toBe(1);
    expect(afterSecond.mismatches).toBe(1);
    expect(afterSecond.consecutiveMismatches).toBe(1);
    expect(afterSecond.cards.filter((card) => card.state === "revealed")).toHaveLength(2);

    const third = firstHiddenCard(afterSecond.cards);
    expect(reduce(afterSecond, { type: "SELECT_CARD", cardId: third.id })).toBe(afterSecond);

    const resolved = reduce(afterSecond, { type: "RESOLVE_MISMATCH" });

    expect(resolved.phase).toBe("idle");
    expect(resolved.selectedIds).toEqual([]);
    expect(resolved.cards.every((card) => card.state === "hidden")).toBe(true);
  });

  it("does not allow the same card twice in one move", () => {
    const state = createInitialState(2, ["1", "2"]);
    const first = cardByPair(state.cards, "1", 0);
    const afterFirst = reduce(state, { type: "SELECT_CARD", cardId: first.id });

    expect(reduce(afterFirst, { type: "SELECT_CARD", cardId: first.id })).toBe(afterFirst);
  });

  it("recovers when the selected card is missing from an inconsistent state", () => {
    const state = createInitialState(2, ["1", "2"]);
    const broken: GameState = {
      ...state,
      phase: "oneSelected",
      selectedIds: ["missing-card"],
    };
    const target = firstHiddenCard(broken.cards);

    const recovered = reduce(broken, { type: "SELECT_CARD", cardId: target.id });

    expect(recovered.phase).toBe("oneSelected");
    expect(recovered.selectedIds).toEqual([target.id]);
    expect(recovered.moves).toBe(0);
    expect(recovered.cards.find((card) => card.id === target.id)?.state).toBe("revealed");
  });

  it("recovers when the selected card is not face-up", () => {
    const state = createInitialState(2, ["1", "2"]);
    const stale = state.cards[0];
    const broken: GameState = {
      ...state,
      phase: "oneSelected",
      selectedIds: [stale.id],
    };
    const target = firstHiddenCard(broken.cards, [stale.id]);

    const recovered = reduce(broken, { type: "SELECT_CARD", cardId: target.id });

    expect(recovered.phase).toBe("oneSelected");
    expect(recovered.selectedIds).toEqual([target.id]);
    expect(recovered.moves).toBe(0);
  });

  it("does not allow an already matched card to be selected", () => {
    const state = createInitialState(2, ["1", "2"]);
    const first = cardByPair(state.cards, "1", 0);
    const second = cardByPair(state.cards, "1", 1);
    const afterMatch = reduce(reduce(state, { type: "SELECT_CARD", cardId: first.id }), {
      type: "SELECT_CARD",
      cardId: second.id,
    });

    expect(reduce(afterMatch, { type: "SELECT_CARD", cardId: first.id })).toBe(afterMatch);
  });

  it("completes the game when the final pair is matched", () => {
    const state = createInitialState(1, ["1"]);
    const first = cardByPair(state.cards, "1", 0);
    const second = cardByPair(state.cards, "1", 1);

    const afterMatch = reduce(reduce(state, { type: "SELECT_CARD", cardId: first.id }), {
      type: "SELECT_CARD",
      cardId: second.id,
    });

    expect(afterMatch.phase).toBe("completed");
    expect(afterMatch.matchedPairs).toBe(1);
    expect(afterMatch.moves).toBe(1);
  });

  it("resets the board while preserving its size and pairs", () => {
    const state = createInitialState(2, ["1", "2"]);
    const first = cardByPair(state.cards, "1", 0);
    const second = cardByPair(state.cards, "1", 1);
    const afterMatch = reduce(reduce(state, { type: "SELECT_CARD", cardId: first.id }), {
      type: "SELECT_CARD",
      cardId: second.id,
    });

    const reset = reduce(afterMatch, { type: "RESET" });

    expect(reset.phase).toBe("idle");
    expect(reset.moves).toBe(0);
    expect(reset.matchedPairs).toBe(0);
    expect(reset.totalPairs).toBe(2);
    expect(reset.cards).toHaveLength(4);
    expect(reset.cards.every((card) => card.state === "hidden")).toBe(true);
    expect(new Set(reset.cards.map((card) => card.pairId))).toEqual(new Set(["1", "2"]));
  });

  it("ignores a mismatch resolution outside the resolving phase", () => {
    const state = createInitialState(2, ["1", "2"]);

    expect(reduce(state, { type: "RESOLVE_MISMATCH" })).toBe(state);
  });

  it("counts mismatches and resets the streak on a match", () => {
    const state = createInitialState(2, ["1", "2"]);
    const a = cardByPair(state.cards, "1", 0);
    const b = cardByPair(state.cards, "2", 0);
    const mismatch = reduce(reduce(state, { type: "SELECT_CARD", cardId: a.id }), {
      type: "SELECT_CARD",
      cardId: b.id,
    });

    expect(mismatch.mismatches).toBe(1);
    expect(mismatch.consecutiveMismatches).toBe(1);

    const resolved = reduce(mismatch, { type: "RESOLVE_MISMATCH" });
    const c = cardByPair(resolved.cards, "1", 0);
    const d = cardByPair(resolved.cards, "1", 1);
    const match = reduce(reduce(resolved, { type: "SELECT_CARD", cardId: c.id }), {
      type: "SELECT_CARD",
      cardId: d.id,
    });

    expect(match.mismatches).toBe(1);
    expect(match.consecutiveMismatches).toBe(0);
  });

  it("blocks selections after a loss", () => {
    const state = createInitialState(2, ["1", "2"]);
    const lost: GameState = { ...state, phase: "lost" };
    const target = firstHiddenCard(lost.cards);

    expect(reduce(lost, { type: "SELECT_CARD", cardId: target.id })).toBe(lost);
  });

  it("keeps the turn on a match and switches it on a mismatch", () => {
    const state = createInitialState(3, ["1", "2", "3"], Math.random, 2);
    const a = cardByPair(state.cards, "1", 0);
    const b = cardByPair(state.cards, "1", 1);
    const match = reduce(reduce(state, { type: "SELECT_CARD", cardId: a.id }), {
      type: "SELECT_CARD",
      cardId: b.id,
    });

    expect(match.currentPlayer).toBe(1);
    expect(match.scores).toEqual([1, 0]);

    const c = cardByPair(match.cards, "2", 0);
    const d = cardByPair(match.cards, "3", 0);
    const mismatch = reduce(reduce(match, { type: "SELECT_CARD", cardId: c.id }), {
      type: "SELECT_CARD",
      cardId: d.id,
    });

    expect(mismatch.currentPlayer).toBe(2);
    expect(mismatch.scores).toEqual([1, 0]);

    const resolved = reduce(mismatch, { type: "RESOLVE_MISMATCH" });
    const e = cardByPair(resolved.cards, "2", 0);
    const f = cardByPair(resolved.cards, "2", 1);
    const match2 = reduce(reduce(resolved, { type: "SELECT_CARD", cardId: e.id }), {
      type: "SELECT_CARD",
      cardId: f.id,
    });

    expect(match2.currentPlayer).toBe(2);
    expect(match2.scores).toEqual([1, 1]);
  });

  it("keeps a single player on their turn after a mismatch", () => {
    const state = createInitialState(3, ["1", "2", "3"], Math.random, 1);
    const c = cardByPair(state.cards, "2", 0);
    const d = cardByPair(state.cards, "3", 0);
    const mismatch = reduce(reduce(state, { type: "SELECT_CARD", cardId: c.id }), {
      type: "SELECT_CARD",
      cardId: d.id,
    });

    expect(mismatch.currentPlayer).toBe(1);
  });
});
