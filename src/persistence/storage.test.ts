import { createInitialState, reduce } from "@/game";
import { beforeEach, describe, expect, it } from "vitest";
import { MAX_HISTORY } from "./stats";
import { STORAGE_KEY, createDefaultData, loadData, saveData } from "./storage";
import { type PersistedData, STORAGE_VERSION } from "./types";

beforeEach(() => {
  localStorage.clear();
});

function writeActiveGame(activeGame: unknown) {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({
      ...createDefaultData("3"),
      activeGame,
    }),
  );
}

describe("local persistence", () => {
  it("returns safe defaults when nothing has been saved", () => {
    const data = loadData();

    expect(data.version).toBe(STORAGE_VERSION);
    expect(data.settings).toEqual({
      quantity: "6",
      mode: "classic",
      level: "casual",
      players: 1,
      rival: "bot",
      cardBackId: "classic",
      backgroundPackId: "whisker-den",
      language: "en",
      hiddenPairIds: [],
    });
    expect(data.activeGame).toBeNull();
    expect(data.collection).toEqual({ ownedPairIds: [], pawprints: 0 });
    expect(data.stats["3-classic-casual"]).toEqual({
      gamesPlayed: 0,
      wins: 0,
      losses: 0,
      bestMoves: null,
      bestTimeMs: null,
      totalMoves: 0,
      totalMismatches: 0,
      totalTimeMs: 0,
    });
    expect(data.stats["8-classic-casual"]).toEqual({
      gamesPlayed: 0,
      wins: 0,
      losses: 0,
      bestMoves: null,
      bestTimeMs: null,
      totalMoves: 0,
      totalMismatches: 0,
      totalTimeMs: 0,
    });
    expect(data.history).toEqual([]);
  });

  it("round-trips settings, stats, history, and an active game", () => {
    const base = createDefaultData("3");
    const state = createInitialState(3, ["1", "2", "3"]);
    const data: PersistedData = {
      ...base,
      settings: { ...base.settings, cardBackId: "black" },
      stats: {
        ...base.stats,
        "3-classic-casual": {
          gamesPlayed: 3,
          wins: 3,
          losses: 0,
          bestMoves: 8,
          bestTimeMs: 21_000,
          totalMoves: 30,
          totalMismatches: 12,
          totalTimeMs: 90_000,
        },
        "6-classic-casual": {
          gamesPlayed: 1,
          wins: 1,
          losses: 0,
          bestMoves: 4,
          bestTimeMs: 9_500,
          totalMoves: 4,
          totalMismatches: 0,
          totalTimeMs: 9_500,
        },
        "8-classic-casual": {
          gamesPlayed: 2,
          wins: 1,
          losses: 1,
          bestMoves: 16,
          bestTimeMs: 64_000,
          totalMoves: 34,
          totalMismatches: 18,
          totalTimeMs: 140_000,
        },
      },
      history: [
        {
          pairs: 3,
          mode: "classic",
          level: "casual",
          outcome: "win",
          moves: 3,
          mismatches: 0,
          timeMs: 21_000,
          completedAt: 1_700_000_000_000,
        },
      ],
      collection: { ownedPairIds: ["1", "3"], pawprints: 7 },
      achievements: { unlockedIds: ["first-win", "collector"] },
      counters: { exchangesMade: 2 },
      activeGame: {
        quantity: "3",
        mode: "classic",
        level: "casual",
        rival: "bot",
        state,
        elapsedMs: 12_345,
        savedAt: 1_700_000_000_000,
      },
    };

    expect(saveData(data)).toBe(true);
    expect(loadData()).toEqual(data);
  });

  it("falls back to defaults for invalid JSON", () => {
    localStorage.setItem(STORAGE_KEY, "{not valid json");

    expect(loadData()).toEqual(createDefaultData());
  });

  it("falls back to defaults for an unsupported schema version", () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 99 }));

    expect(loadData()).toEqual(createDefaultData());
  });

  it("uses the provided default language when there is no save", () => {
    expect(loadData(null, "es").settings.language).toBe("es");
    expect(loadData(null, "es").version).toBe(STORAGE_VERSION);
  });

  it("keeps a valid language from a version 4 save", () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(createDefaultData("6", "es")));

    expect(loadData().settings.language).toBe("es");
  });

  it("falls back to English for an invalid version 4 language", () => {
    const base = createDefaultData();
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ ...base, settings: { ...base.settings, language: "fr" } }),
    );

    expect(loadData().settings.language).toBe("en");
  });

  it("migrates a version 3 save with the canonical language", () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        version: 3,
        settings: {
          difficulty: "classic",
          cardBackId: "midnight",
          backgroundPackId: "whisker-den",
          language: "es",
        },
        stats: {},
        collection: { ownedPairIds: ["1"], pawprints: 2 },
        activeGame: null,
      }),
    );

    const data = loadData();

    expect(data.version).toBe(STORAGE_VERSION);
    expect(data.settings.language).toBe("en");
    expect(data.settings.cardBackId).toBe("black");
    expect(data.collection).toEqual({ ownedPairIds: ["1"], pawprints: 2 });
  });

  it("maps the removed green back to the classic default", () => {
    const base = createDefaultData();
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ ...base, settings: { ...base.settings, cardBackId: "forest" } }),
    );

    expect(loadData().settings.cardBackId).toBe("classic");
  });

  it("migrates a version 4 save to v5 preserving language and records", () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        version: 4,
        settings: {
          difficulty: "classic",
          cardBackId: "black",
          backgroundPackId: "whisker-den",
          language: "es",
        },
        stats: {
          relaxed: { gamesPlayed: 2, bestMoves: 10, bestTimeMs: 30_000 },
          classic: { gamesPlayed: 0, bestMoves: null, bestTimeMs: null },
          marathon: { gamesPlayed: 1, bestMoves: 16, bestTimeMs: 60_000 },
        },
        collection: { ownedPairIds: ["1"], pawprints: 2 },
        activeGame: null,
      }),
    );

    const data = loadData();

    expect(data.version).toBe(STORAGE_VERSION);
    expect(data.settings.language).toBe("es");
    expect(data.stats["3-classic-casual"]).toEqual({
      gamesPlayed: 2,
      wins: 2,
      losses: 0,
      bestMoves: 10,
      bestTimeMs: 30_000,
      totalMoves: 0,
      totalMismatches: 0,
      totalTimeMs: 0,
    });
    expect(data.stats["8-classic-casual"].bestMoves).toBe(16);
    expect(data.history).toEqual([]);
    expect(data.collection).toEqual({ ownedPairIds: ["1"], pawprints: 2 });
    expect(data.achievements).toEqual({ unlockedIds: [] });
    expect(data.counters).toEqual({ exchangesMade: 0 });
  });

  it("migrates a version 5 save to v7 with empty achievements", () => {
    const base = createDefaultData("6", "es");
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        version: 5,
        settings: base.settings,
        stats: base.stats,
        history: [{ difficulty: "relaxed", moves: 3, mismatches: 0, timeMs: 1000, completedAt: 1 }],
        collection: { ownedPairIds: ["1"], pawprints: 2 },
        activeGame: null,
      }),
    );

    const data = loadData();

    expect(data.version).toBe(STORAGE_VERSION);
    expect(data.settings.language).toBe("es");
    expect(data.history).toHaveLength(1);
    expect(data.collection).toEqual({ ownedPairIds: ["1"], pawprints: 2 });
    expect(data.achievements).toEqual({ unlockedIds: [] });
    expect(data.counters).toEqual({ exchangesMade: 0 });
  });

  it("skips invalid achievement ids and counters", () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        ...createDefaultData(),
        achievements: { unlockedIds: ["first-win", "bogus", "first-win", 3] },
        counters: { exchangesMade: -1 },
      }),
    );

    const data = loadData();

    expect(data.achievements).toEqual({ unlockedIds: ["first-win"] });
    expect(data.counters).toEqual({ exchangesMade: 0 });
  });

  it("skips invalid history entries", () => {
    const valid = { difficulty: "relaxed", moves: 3, mismatches: 0, timeMs: 1000, completedAt: 1 };
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        ...createDefaultData(),
        history: [
          valid,
          { ...valid, difficulty: "bogus" },
          { ...valid, moves: 0 },
          { ...valid, mismatches: -1 },
          { difficulty: "classic", moves: 6, mismatches: 2, timeMs: 2000 },
        ],
      }),
    );

    const data = loadData();

    expect(data.history).toHaveLength(2);
    expect(data.history[0]).toMatchObject({ pairs: 3, moves: 3 });
    expect(data.history[1]).toMatchObject({ pairs: 6, moves: 6, completedAt: 0 });
  });

  it("caps the stored history at MAX_HISTORY", () => {
    const many = Array.from({ length: MAX_HISTORY + 5 }, (_, index) => ({
      difficulty: "relaxed",
      moves: index + 1,
      mismatches: 0,
      timeMs: 1000,
      completedAt: index,
    }));
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...createDefaultData(), history: many }));

    expect(loadData().history).toHaveLength(MAX_HISTORY);
  });

  it("migrates version 1 saves without losing records", () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        version: 1,
        settings: { difficulty: "relaxed" },
        stats: {
          relaxed: { gamesPlayed: 2, bestMoves: 10, bestTimeMs: 30_000 },
          classic: { gamesPlayed: 1, bestMoves: 12, bestTimeMs: 50_000 },
        },
        activeGame: null,
      }),
    );

    const data = loadData();

    expect(data.version).toBe(STORAGE_VERSION);
    expect(data.settings).toEqual({
      quantity: "3",
      mode: "classic",
      level: "casual",
      players: 1,
      rival: "bot",
      cardBackId: "classic",
      backgroundPackId: "whisker-den",
      language: "en",
      hiddenPairIds: [],
    });
    expect(data.stats["3-classic-casual"].gamesPlayed).toBe(2);
    expect(data.stats["6-classic-casual"].bestMoves).toBe(12);
    expect(data.stats["8-classic-casual"].gamesPlayed).toBe(0);
    expect(data.collection).toEqual({ ownedPairIds: [], pawprints: 0 });
  });

  it("migrates a version 2 save with records and an active game", () => {
    const base = createDefaultData("3");
    const state = createInitialState(3, ["1", "2", "3"]);

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        version: 2,
        settings: base.settings,
        stats: base.stats,
        activeGame: {
          difficulty: "relaxed",
          state,
          elapsedMs: 1_500,
          savedAt: 10,
        },
      }),
    );

    const data = loadData();

    expect(data.version).toBe(STORAGE_VERSION);
    expect(data.settings).toEqual(base.settings);
    expect(data.stats).toEqual(base.stats);
    expect(data.collection).toEqual({ ownedPairIds: [], pawprints: 0 });
    expect(data.activeGame?.state).toEqual(state);
  });

  it("migrates a version 2 save with a resolving active game", () => {
    const base = createDefaultData("3");
    const state = createInitialState(3, ["1", "2", "3"]);
    const first = state.cards[0];
    const second = state.cards.find((card) => card.pairId !== first.pairId)!;
    const afterFirst = reduce(state, { type: "SELECT_CARD", cardId: first.id });
    const resolving = reduce(afterFirst, { type: "SELECT_CARD", cardId: second.id });

    expect(resolving.phase).toBe("resolving");

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        version: 2,
        settings: base.settings,
        stats: base.stats,
        activeGame: {
          difficulty: "relaxed",
          state: resolving,
          elapsedMs: 2_000,
          savedAt: 10,
        },
      }),
    );

    const data = loadData();

    expect(data.version).toBe(STORAGE_VERSION);
    expect(data.activeGame).toBeNull();
    expect(data.collection).toEqual({ ownedPairIds: [], pawprints: 0 });
  });

  it("preserves unknown owned ids and round-trips the collection", () => {
    const collection = { ownedPairIds: ["1", "99"], pawprints: 4 };
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...createDefaultData(), collection }));

    expect(loadData().collection).toEqual(collection);
  });

  it("falls back to an empty collection when the field is malformed", () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        ...createDefaultData("3"),
        collection: { ownedPairIds: "1,2", pawprints: 4 },
        stats: {
          relaxed: { gamesPlayed: 2, bestMoves: 10, bestTimeMs: 30_000 },
          classic: { gamesPlayed: 0, bestMoves: null, bestTimeMs: null },
          marathon: { gamesPlayed: 0, bestMoves: null, bestTimeMs: null },
        },
      }),
    );

    const data = loadData();

    expect(data.collection).toEqual({ ownedPairIds: [], pawprints: 0 });
    expect(data.settings.quantity).toBe("3");
    expect(data.stats["3-classic-casual"].gamesPlayed).toBe(2);
  });

  it("rejects duplicate or empty owned ids", () => {
    for (const ownedPairIds of [["1", "1"], [""], ["1", 2]]) {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ ...createDefaultData(), collection: { ownedPairIds, pawprints: 4 } }),
      );

      expect(loadData().collection).toEqual({ ownedPairIds: [], pawprints: 0 });
    }
  });

  it("caps the collection at 128 ids", () => {
    const atLimit = Array.from({ length: 128 }, (_, index) => String(index + 1));

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        ...createDefaultData(),
        collection: { ownedPairIds: atLimit, pawprints: 0 },
      }),
    );
    expect(loadData().collection.ownedPairIds).toHaveLength(128);

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        ...createDefaultData(),
        collection: { ownedPairIds: [...atLimit, "129"], pawprints: 0 },
      }),
    );
    expect(loadData().collection).toEqual({ ownedPairIds: [], pawprints: 0 });
  });

  it("validates the pawprint range and type", () => {
    for (const pawprints of [-1, 1.5, 1_000_000, "3"]) {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          ...createDefaultData(),
          collection: { ownedPairIds: ["1"], pawprints },
        }),
      );

      expect(loadData().collection).toEqual({ ownedPairIds: ["1"], pawprints: 0 });
    }

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        ...createDefaultData(),
        collection: { ownedPairIds: ["1"], pawprints: 999_999 },
      }),
    );
    expect(loadData().collection.pawprints).toBe(999_999);
  });

  it("replaces unknown personalization ids with defaults", () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        ...createDefaultData("6"),
        settings: {
          difficulty: "classic",
          cardBackId: "neon",
          backgroundPackId: "missing-pack",
        },
      }),
    );

    expect(loadData().settings).toEqual({
      quantity: "6",
      mode: "classic",
      level: "casual",
      players: 1,
      rival: "bot",
      cardBackId: "classic",
      backgroundPackId: "whisker-den",
      language: "en",
      hiddenPairIds: [],
    });
  });

  it("drops an invalid active game without losing valid stats", () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        ...createDefaultData("3"),
        stats: {
          relaxed: { gamesPlayed: 2, bestMoves: 10, bestTimeMs: 30_000 },
          classic: { gamesPlayed: 0, bestMoves: null, bestTimeMs: null },
          marathon: { gamesPlayed: 0, bestMoves: null, bestTimeMs: null },
        },
        activeGame: {
          difficulty: "relaxed",
          elapsedMs: 0,
          savedAt: 0,
          state: { cards: [], phase: "idle" },
        },
      }),
    );

    const data = loadData();

    expect(data.activeGame).toBeNull();
    expect(data.stats["3-classic-casual"].gamesPlayed).toBe(2);
    expect(data.stats["3-classic-casual"].bestMoves).toBe(10);
  });

  it("replaces malformed nested stats with safe values", () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        ...createDefaultData(),
        stats: {
          relaxed: { gamesPlayed: -2, bestMoves: "many", bestTimeMs: null },
          classic: { gamesPlayed: 0, bestMoves: null, bestTimeMs: null },
          marathon: { gamesPlayed: 0, bestMoves: null, bestTimeMs: null },
        },
      }),
    );

    expect(loadData().stats["3-classic-casual"]).toEqual({
      gamesPlayed: 0,
      wins: 0,
      losses: 0,
      bestMoves: null,
      bestTimeMs: null,
      totalMoves: 0,
      totalMismatches: 0,
      totalTimeMs: 0,
    });
  });

  it("keeps a valid mid-move save", () => {
    const state = createInitialState(3, ["1", "2", "3"]);
    const first = state.cards[0];
    const next = reduce(state, { type: "SELECT_CARD", cardId: first.id });

    writeActiveGame({ difficulty: "relaxed", state: next, elapsedMs: 1_500, savedAt: 10 });

    const loaded = loadData().activeGame;

    expect(loaded?.state).toEqual(next);
    expect(loaded?.elapsedMs).toBe(1_500);
  });

  it("rejects a resolving save", () => {
    const state = createInitialState(3, ["1", "2", "3"]);
    const first = state.cards[0];
    const second = state.cards.find((card) => card.pairId !== first.pairId)!;
    const afterFirst = reduce(state, { type: "SELECT_CARD", cardId: first.id });
    const resolving = reduce(afterFirst, { type: "SELECT_CARD", cardId: second.id });

    expect(resolving.phase).toBe("resolving");
    writeActiveGame({ difficulty: "relaxed", state: resolving, elapsedMs: 2_000, savedAt: 10 });

    expect(loadData().activeGame).toBeNull();
  });

  it("rejects active games with unpaired cards", () => {
    const state = createInitialState(3, ["1", "2", "3"]);
    const first = state.cards[0];
    const other = state.cards.find((card) => card.pairId !== first.pairId)!;
    const cards = state.cards.map((card) =>
      card.id === first.id ? { ...card, pairId: other.pairId } : card,
    );

    writeActiveGame({
      difficulty: "relaxed",
      state: { ...state, cards },
      elapsedMs: 0,
      savedAt: 0,
    });

    expect(loadData().activeGame).toBeNull();
  });

  it("rejects active games whose phase does not match the selection", () => {
    const state = createInitialState(3, ["1", "2", "3"]);

    writeActiveGame({
      difficulty: "relaxed",
      state: { ...state, phase: "resolving" },
      elapsedMs: 0,
      savedAt: 0,
    });

    expect(loadData().activeGame).toBeNull();
  });

  it("rejects active games with face-up cards outside the selection", () => {
    const state = createInitialState(3, ["1", "2", "3"]);
    const first = state.cards[0];
    const other = state.cards.find((card) => card.id !== first.id)!;
    const afterFirst = reduce(state, { type: "SELECT_CARD", cardId: first.id });
    const cards = afterFirst.cards.map((card) => {
      if (card.id === first.id) return { ...card, state: "hidden" as const };
      if (card.id === other.id) return { ...card, state: "revealed" as const };
      return card;
    });

    writeActiveGame({
      difficulty: "relaxed",
      state: { ...afterFirst, cards },
      elapsedMs: 0,
      savedAt: 0,
    });

    expect(loadData().activeGame).toBeNull();
  });

  it("rejects a resolving save whose selected cards are a matching pair", () => {
    const state = createInitialState(3, ["1", "2", "3"]);
    const pair = state.cards.filter((card) => card.pairId === "1");
    const first = reduce(state, { type: "SELECT_CARD", cardId: pair[0].id });
    const cards = first.cards.map((card) =>
      card.id === pair[1].id ? { ...card, state: "revealed" as const } : card,
    );

    writeActiveGame({
      difficulty: "relaxed",
      state: {
        ...first,
        phase: "resolving",
        selectedIds: [pair[0].id, pair[1].id],
        cards,
        moves: 1,
      },
      elapsedMs: 0,
      savedAt: 0,
    });

    expect(loadData().activeGame).toBeNull();
  });

  it("rejects active games whose matched count disagrees with the board", () => {
    const state = createInitialState(3, ["1", "2", "3"]);

    writeActiveGame({
      difficulty: "relaxed",
      state: { ...state, matchedPairs: 1, moves: 1 },
      elapsedMs: 0,
      savedAt: 0,
    });

    expect(loadData().activeGame).toBeNull();
  });

  it("rejects active games with fewer moves than matched pairs", () => {
    const state = createInitialState(3, ["1", "2", "3"]);
    const pair = state.cards.filter((card) => card.pairId === "1");
    const afterFirst = reduce(state, { type: "SELECT_CARD", cardId: pair[0].id });
    const afterMatch = reduce(afterFirst, { type: "SELECT_CARD", cardId: pair[1].id });

    writeActiveGame({
      difficulty: "relaxed",
      state: { ...afterMatch, moves: 0 },
      elapsedMs: 0,
      savedAt: 0,
    });

    expect(loadData().activeGame).toBeNull();
  });

  it("rejects active games whose board size does not match the difficulty", () => {
    const state = createInitialState(6, ["1", "2", "3", "4", "5", "6"]);

    writeActiveGame({ difficulty: "relaxed", state, elapsedMs: 0, savedAt: 0 });

    expect(loadData().activeGame).toBeNull();
  });

  it("drops a completed game from the active save slot", () => {
    let state = createInitialState(3, ["1", "2", "3"]);

    for (const pairId of ["1", "2", "3"]) {
      const pair = state.cards.filter((card) => card.pairId === pairId);
      state = reduce(state, { type: "SELECT_CARD", cardId: pair[0].id });
      state = reduce(state, { type: "SELECT_CARD", cardId: pair[1].id });
    }

    expect(state.phase).toBe("completed");
    writeActiveGame({ difficulty: "relaxed", state, elapsedMs: 1_000, savedAt: 0 });

    expect(loadData().activeGame).toBeNull();
  });
});

describe("saveData error handling", () => {
  const createMockStorage = (setItemImpl: () => void): Storage => ({
    length: 0,
    clear: () => {},
    getItem: () => null,
    key: () => null,
    removeItem: () => {},
    setItem: setItemImpl,
  });

  it("returns false on QuotaExceededError", () => {
    const mockStorage = createMockStorage(() => {
      throw new DOMException("Quota exceeded", "QuotaExceededError");
    });

    expect(saveData(createDefaultData(), mockStorage)).toBe(false);
  });

  it("returns false on generic storage error", () => {
    const mockStorage = createMockStorage(() => {
      throw new Error("Storage unavailable");
    });

    expect(saveData(createDefaultData(), mockStorage)).toBe(false);
  });
});
