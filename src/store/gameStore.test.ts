import { MISMATCH_DELAY_MS } from "@/game";
import { createDefaultData } from "@/persistence/storage";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const STORAGE_KEY = "whisker-match:save";
const CATALOG_IDS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11"];

async function loadStore() {
  const module = await import("./gameStore");
  return module.gameStore;
}

type Store = Awaited<ReturnType<typeof loadStore>>;

function seedCollection(collection: { ownedPairIds: string[]; pawprints: number }) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...createDefaultData(), collection }));
}

function completeCurrentGame(store: Store) {
  const pairIds = [...new Set(store.game.cards.map((card) => card.pairId))];

  for (const pairId of pairIds) {
    const pair = store.game.cards.filter((card) => card.pairId === pairId);
    store.selectCard(pair[0].id);
    store.selectCard(pair[1].id);
  }
}

function findOtherPair(store: Awaited<ReturnType<typeof loadStore>>) {
  const first = store.game.cards[0];
  const other = store.game.cards.find((card) => card.pairId !== first.pairId);

  if (!other) throw new Error("Expected a card from another pair");
  return other;
}

beforeEach(() => {
  localStorage.clear();
  document.documentElement.lang = "en";
  vi.useFakeTimers();
  vi.setSystemTime(new Date(2026, 0, 1, 12, 0, 0));
  vi.resetModules();
});

afterEach(() => {
  vi.clearAllTimers();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe("game store session flow", () => {
  it("starts a game and saves it", async () => {
    const store = await loadStore();
    store.startGame("3");

    expect(store.screen()).toBe("game");
    expect(store.game.totalPairs).toBe(3);
    expect(store.game.phase).toBe("idle");
    expect(store.savedGame()).not.toBeNull();

    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)!);
    expect(saved.activeGame.quantity).toBe("3");
    expect(saved.activeGame.state.totalPairs).toBe(3);
  });

  it("counts a matching move and keeps the pair face-up", async () => {
    const store = await loadStore();
    store.startGame("3");

    const pairId = store.game.cards[0].pairId;
    const pair = store.game.cards.filter((card) => card.pairId === pairId);

    store.selectCard(pair[0].id);
    expect(store.game.phase).toBe("oneSelected");
    store.selectCard(pair[1].id);

    expect(store.game.moves).toBe(1);
    expect(store.game.matchedPairs).toBe(1);
    expect(store.game.phase).toBe("idle");
    expect(store.game.cards.filter((card) => card.state === "matched")).toHaveLength(2);
  });

  it("resolves a mismatch after the delay and blocks extra selections", async () => {
    const store = await loadStore();
    store.startGame("3");

    const first = store.game.cards[0];
    const other = findOtherPair(store);
    const third = store.game.cards.find((card) => card.id !== first.id && card.id !== other.id);

    if (!third) throw new Error("Expected a third card");

    store.selectCard(first.id);
    store.selectCard(other.id);
    expect(store.game.phase).toBe("resolving");

    store.selectCard(third.id);
    expect(store.game.moves).toBe(1);

    vi.advanceTimersByTime(MISMATCH_DELAY_MS);

    expect(store.game.phase).toBe("idle");
    expect(store.game.cards.every((card) => card.state === "hidden")).toBe(true);
  });

  it("records a completed game and clears the active save", async () => {
    const store = await loadStore();
    store.startGame("3");

    const pairIds = [...new Set(store.game.cards.map((card) => card.pairId))];

    for (const pairId of pairIds) {
      const pair = store.game.cards.filter((card) => card.pairId === pairId);
      store.selectCard(pair[0].id);
      store.selectCard(pair[1].id);
    }

    expect(store.game.phase).toBe("completed");
    expect(store.stats["3-classic-casual"].gamesPlayed).toBe(1);
    expect(store.stats["3-classic-casual"].totalMoves).toBe(3);
    expect(store.stats["3-classic-casual"].totalMismatches).toBe(0);
    expect(store.history()).toHaveLength(1);
    expect(store.history()[0]).toMatchObject({ pairs: 3, moves: 3, mismatches: 0 });
    expect(store.lastResult()?.moves).toBe(3);
    expect(store.lastResult()?.isBestMoves).toBe(true);
    expect(store.lastResult()?.isBestTime).toBe(true);
    expect(store.savedGame()).toBeNull();

    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)!);
    expect(saved.activeGame).toBeNull();
    expect(saved.stats["3-classic-casual"].gamesPlayed).toBe(1);
    expect(saved.stats["3-classic-casual"].bestMoves).toBe(3);
    expect(saved.stats["3-classic-casual"].bestTimeMs).not.toBeNull();
    expect(saved.history).toHaveLength(1);
  });

  it("does not resume a resolving game — mismatches are not persisted", async () => {
    const firstStore = await loadStore();
    firstStore.startGame("3");

    const first = firstStore.game.cards[0];
    const other = findOtherPair(firstStore);

    firstStore.selectCard(first.id);
    firstStore.selectCard(other.id);
    expect(firstStore.game.phase).toBe("resolving");
    firstStore.goToMenu();

    vi.resetModules();
    const store = await loadStore();

    expect(store.hasSavedGame()).toBe(false);
    store.continueGame();
    expect(store.game.phase).toBe("idle");
    expect(store.game.moves).toBe(0);
  });

  it("keeps elapsed time when the player leaves and resumes", async () => {
    const store = await loadStore();
    store.startGame("3");

    vi.advanceTimersByTime(5_000);
    store.goToMenu();

    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)!);
    expect(saved.activeGame.elapsedMs).toBeGreaterThanOrEqual(5_000);

    vi.resetModules();
    const resumed = await loadStore();
    resumed.continueGame();

    expect(resumed.elapsedMs()).toBeGreaterThanOrEqual(5_000);
  });

  it("persists personalization choices immediately", async () => {
    const store = await loadStore();

    store.selectCardBack("black");
    store.selectQuantity("8");

    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)!);
    expect(saved.settings.cardBackId).toBe("black");
    expect(saved.settings.quantity).toBe("8");
    expect(saved.activeGame).toBeNull();
  });

  it("rejects locked paw card backs", async () => {
    const store = await loadStore();

    store.selectCardBack("paw-purple");

    expect(store.cardBackId()).toBe("classic");
  });

  it("persists the selected language and updates the document language", async () => {
    const store = await loadStore();

    expect(store.language()).toBe("en");
    expect(document.documentElement.lang).toBe("en");

    store.selectLanguage("es");

    expect(store.language()).toBe("es");
    expect(document.documentElement.lang).toBe("es");

    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)!);
    expect(saved.version).toBe(10);
    expect(saved.settings.language).toBe("es");

    vi.resetModules();
    const reloaded = await loadStore();

    expect(reloaded.language()).toBe("es");
    expect(document.documentElement.lang).toBe("es");
  });

  it("loads the persisted language into the initial state", async () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(createDefaultData("6", "es")));

    const store = await loadStore();

    expect(store.language()).toBe("es");
    expect(document.documentElement.lang).toBe("es");
  });

  it("ignores an unsupported language", async () => {
    const store = await loadStore();

    store.selectLanguage("fr" as never);

    expect(store.language()).toBe("en");
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
  });

  it("translates with the selected language", async () => {
    const store = await loadStore();

    expect(store.t("menu.play")).toBe("Play");

    store.selectLanguage("es");

    expect(store.t("menu.play")).toBe("Jugar");
  });

  it("uses the browser language when there is no save", async () => {
    vi.spyOn(navigator, "languages", "get").mockReturnValue(["es-ES", "en-US"]);

    const store = await loadStore();

    expect(store.language()).toBe("es");
    expect(document.documentElement.lang).toBe("es");
  });

  it("loads the persisted collection into the initial state", async () => {
    seedCollection({ ownedPairIds: ["1", "2"], pawprints: 4 });

    const store = await loadStore();

    expect(store.collection()).toEqual({ ownedPairIds: ["1", "2"], pawprints: 4 });
  });

  it("grants one new card and persists it with the completed game", async () => {
    const store = await loadStore();
    store.startGame("3");
    vi.spyOn(Math, "random").mockReturnValue(0);

    const pairIds = [...new Set(store.game.cards.map((card) => card.pairId))];
    const lastPairId = pairIds[pairIds.length - 1];
    const lastPair = store.game.cards.filter((card) => card.pairId === lastPairId);

    for (const pairId of pairIds.slice(0, -1)) {
      const pair = store.game.cards.filter((card) => card.pairId === pairId);
      store.selectCard(pair[0].id);
      store.selectCard(pair[1].id);
    }

    store.selectCard(lastPair[0].id);

    const setItem = vi.spyOn(Storage.prototype, "setItem");
    store.selectCard(lastPair[1].id);

    expect(setItem).toHaveBeenCalledTimes(1);
    expect(store.collection()).toEqual({ ownedPairIds: ["1"], pawprints: 6 });
    expect(store.achievements().unlockedIds).toEqual(
      expect.arrayContaining(["first-win", "pairs-3-clear", "perfect-run", "speed-run"]),
    );
    expect(store.lastReward()?.kind).toBe("new-card");
    expect(store.lastReward()?.pairId).toBe("1");

    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)!);
    expect(saved.collection).toEqual({ ownedPairIds: ["1"], pawprints: 6 });
    expect(saved.achievements.unlockedIds).toEqual(expect.arrayContaining(["first-win"]));
    expect(saved.activeGame).toBeNull();
    expect(saved.stats["3-classic-casual"].gamesPlayed).toBe(1);
  });

  it("turns a duplicate reward into one Lost Pawprint", async () => {
    seedCollection({ ownedPairIds: CATALOG_IDS, pawprints: 2 });

    const store = await loadStore();
    store.startGame("3");
    vi.spyOn(Math, "random").mockReturnValue(0);
    completeCurrentGame(store);

    expect(store.lastReward()?.kind).toBe("duplicate");
    expect(store.collection()).toEqual({ ownedPairIds: CATALOG_IDS, pawprints: 18 });

    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)!);
    expect(saved.collection).toEqual({ ownedPairIds: CATALOG_IDS, pawprints: 18 });
  });

  it("unlocks achievements on completion and grants their pawprints", async () => {
    const store = await loadStore();
    store.startGame("3");
    vi.spyOn(Math, "random").mockReturnValue(0);
    completeCurrentGame(store);

    expect(store.achievements().unlockedIds).toEqual(
      expect.arrayContaining(["first-win", "pairs-3-clear", "perfect-run", "speed-run"]),
    );
    expect(store.lastUnlocked().length).toBeGreaterThan(0);
    expect(store.collection().pawprints).toBe(6);

    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)!);
    expect(saved.achievements.unlockedIds).toEqual(expect.arrayContaining(["first-win"]));
    expect(saved.counters).toEqual({ exchangesMade: 0 });
  });

  it("unlocks achievements already satisfied by a loaded save", async () => {
    seedCollection({ ownedPairIds: CATALOG_IDS, pawprints: 0 });

    const store = await loadStore();

    expect(store.achievements().unlockedIds).toEqual(
      expect.arrayContaining(["collector", "completionist"]),
    );
    expect(store.collection().pawprints).toBe(7);
  });

  it("does not grant a reward when the player leaves or restarts", async () => {
    const store = await loadStore();
    store.startGame("3");

    store.goToMenu();
    store.restartGame();

    expect(store.collection()).toEqual({ ownedPairIds: [], pawprints: 0 });
    expect(store.lastReward()).toBeNull();
  });

  it("does not grant another card after reloading a completed game", async () => {
    const store = await loadStore();
    store.startGame("3");
    vi.spyOn(Math, "random").mockReturnValue(0);
    completeCurrentGame(store);

    const collectionAfterCompletion = store.collection();

    vi.resetModules();
    const reloaded = await loadStore();

    expect(reloaded.collection()).toEqual(collectionAfterCompletion);
    expect(reloaded.lastReward()).toBeNull();
  });

  it("exchanges three pawprints for a new card and persists it", async () => {
    seedCollection({ ownedPairIds: ["1"], pawprints: 3 });

    const store = await loadStore();
    vi.spyOn(Math, "random").mockReturnValue(0.5);
    const reward = store.exchangePawprints();

    expect(reward?.source).toBe("exchange");
    expect(reward?.kind).toBe("new-card");
    expect(reward?.pairId).toBe("6");
    expect(store.collection()).toEqual({ ownedPairIds: ["1", "6"], pawprints: 1 });
    expect(store.lastExchange()).toEqual(reward);

    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)!);
    expect(saved.collection).toEqual({ ownedPairIds: ["1", "6"], pawprints: 1 });

    store.clearLastExchange();
    expect(store.lastExchange()).toBeNull();
  });

  it("refunds one pawprint when an exchange yields a duplicate", async () => {
    seedCollection({ ownedPairIds: ["1"], pawprints: 3 });

    const store = await loadStore();
    vi.spyOn(Math, "random").mockReturnValue(0);
    const reward = store.exchangePawprints();

    expect(reward?.kind).toBe("duplicate");
    expect(store.collection()).toEqual({ ownedPairIds: ["1"], pawprints: 2 });
  });

  it("blocks exchanges without enough pawprints or with a complete collection", async () => {
    seedCollection({ ownedPairIds: ["1"], pawprints: 2 });

    let store = await loadStore();
    expect(store.exchangePawprints()).toBeNull();
    expect(store.collection()).toEqual({ ownedPairIds: ["1"], pawprints: 2 });

    vi.resetModules();
    seedCollection({ ownedPairIds: CATALOG_IDS, pawprints: 3 });
    store = await loadStore();

    expect(store.exchangePawprints()).toBeNull();
    expect(store.collection()).toEqual({ ownedPairIds: CATALOG_IDS, pawprints: 10 });
  });

  it("loses a perfectionist game at the mistake limit", async () => {
    const store = await loadStore();
    store.startGame("3", "perfectionist", "casual");

    for (let index = 0; index < 6; index++) {
      const hidden = store.game.cards.filter((card) => card.state === "hidden");
      const first = hidden[0];
      const second = hidden.find((card) => card.pairId !== first.pairId);
      if (!second) throw new Error("Expected a mismatching card");
      store.selectCard(first.id);
      store.selectCard(second.id);
      vi.advanceTimersByTime(MISMATCH_DELAY_MS);
    }

    expect(store.game.phase).toBe("lost");
    expect(store.lastResult()?.outcome).toBe("loss");
    expect(store.lastResult()?.lossReason).toBe("mistakes");
    expect(store.stats["3-perfectionist-casual"].losses).toBe(1);
    expect(store.stats["3-perfectionist-casual"].wins).toBe(0);
  });

  it("loses a perfectionist challenge game on a mismatch streak", async () => {
    const store = await loadStore();
    store.startGame("3", "perfectionist", "challenge");

    for (let index = 0; index < 3; index++) {
      const hidden = store.game.cards.filter((card) => card.state === "hidden");
      const first = hidden[0];
      const second = hidden.find((card) => card.pairId !== first.pairId);
      if (!second) throw new Error("Expected a mismatching card");
      store.selectCard(first.id);
      store.selectCard(second.id);
      vi.advanceTimersByTime(MISMATCH_DELAY_MS);
    }

    expect(store.game.phase).toBe("lost");
    expect(store.lastResult()?.lossReason).toBe("consecutive");
  });

  it("loses a marathon game when the overall time limit is reached", async () => {
    const store = await loadStore();
    store.startGame("3", "marathon", "casual");

    vi.advanceTimersByTime(69_000 + 300);

    expect(store.game.phase).toBe("lost");
    expect(store.lastResult()?.lossReason).toBe("time");
    expect(store.stats["3-marathon-casual"].losses).toBe(1);
  });

  it("loses a marathon challenge game when a move takes too long", async () => {
    const store = await loadStore();
    store.startGame("3", "marathon", "challenge");
    const first = store.game.cards.find((card) => card.state === "hidden");
    if (!first) throw new Error("Expected a hidden card");

    store.selectCard(first.id);
    vi.advanceTimersByTime(4_000 + 100);

    expect(store.game.phase).toBe("lost");
    expect(store.lastResult()?.lossReason).toBe("move-time");
  });

  it("persists the selected mode and level", async () => {
    const store = await loadStore();

    store.selectMode("marathon");
    store.selectLevel("challenge");

    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)!);
    expect(saved.settings.mode).toBe("marathon");
    expect(saved.settings.level).toBe("challenge");
  });

  it("unlocks the mode achievement on a marathon win", async () => {
    const store = await loadStore();
    store.startGame("3", "marathon", "casual");
    completeCurrentGame(store);

    expect(store.achievements().unlockedIds).toContain("marathon-clear");
  });

  it("does not keep a lost game as the saved game", async () => {
    const store = await loadStore();
    store.startGame("3", "marathon", "casual");
    vi.advanceTimersByTime(69_000 + 300);

    expect(store.savedGame()).toBeNull();
  });

  it("passes the turn to the bot after a mismatch", async () => {
    const store = await loadStore();
    store.startGame("3", "classic", "casual", 2, "bot");

    const hidden = store.game.cards.filter((card) => card.state === "hidden");
    const first = hidden[0];
    const second = hidden.find((card) => card.pairId !== first.pairId);
    if (!second) throw new Error("Expected a mismatching card");

    store.selectCard(first.id);
    store.selectCard(second.id);
    expect(store.game.currentPlayer).toBe(2);

    vi.advanceTimersByTime(MISMATCH_DELAY_MS + 700 + 500 + 100);
    expect(store.game.moves).toBeGreaterThan(1);
  });

  it("passes the turn on a friend challenge timeout", async () => {
    const store = await loadStore();
    store.startGame("3", "classic", "challenge", 2, "friend");
    const first = store.game.cards.find((card) => card.state === "hidden");
    if (!first) throw new Error("Expected a hidden card");

    store.selectCard(first.id);
    vi.advanceTimersByTime(4_000 + 100);

    expect(store.game.currentPlayer).toBe(2);
  });

  it("records a two-player result without touching the single-player stats", async () => {
    const store = await loadStore();
    store.startGame("3", "classic", "casual", 2, "friend");
    completeCurrentGame(store);

    expect(store.game.phase).toBe("completed");
    expect(store.lastResult()?.outcome).toBe("win");
    expect(store.stats["3-classic-casual"].gamesPlayed).toBe(0);
  });

  it("opens the stats screen and returns to the menu", async () => {
    const store = await loadStore();
    store.goToStats();
    expect(store.screen()).toBe("stats");
    store.goToMenu();
    expect(store.screen()).toBe("menu");
  });

  it("opens the achievements screen and returns to the menu", async () => {
    const store = await loadStore();
    store.goToAchievements();
    expect(store.screen()).toBe("achievements");
    store.goToMenu();
    expect(store.screen()).toBe("menu");
  });

  it("opens the credits screen and returns to the menu", async () => {
    const store = await loadStore();
    store.goToCredits();
    expect(store.screen()).toBe("credits");
    store.goToMenu();
    expect(store.screen()).toBe("menu");
  });

  it("opens the cards screen and toggles hidden cards", async () => {
    const store = await loadStore();
    store.goToCards();
    expect(store.screen()).toBe("cards");

    expect(store.isCardHidden("1")).toBe(false);
    store.toggleCardHidden("1");
    expect(store.isCardHidden("1")).toBe(true);

    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)!);
    expect(saved.settings.hiddenPairIds).toEqual(["1"]);

    store.toggleCardHidden("1");
    expect(store.isCardHidden("1")).toBe(false);
  });

  it("keeps at least ten cards visible", async () => {
    const store = await loadStore();

    store.toggleCardHidden("1");
    store.toggleCardHidden("2");

    expect(store.hiddenPairIds()).toEqual(["1"]);
  });

  it("opens the collection screen and clears the exchange result on exit", async () => {
    seedCollection({ ownedPairIds: ["1"], pawprints: 3 });

    const store = await loadStore();
    store.goToCollection();
    expect(store.screen()).toBe("collection");

    vi.spyOn(Math, "random").mockReturnValue(0.5);
    store.exchangePawprints();
    expect(store.lastExchange()).not.toBeNull();

    store.goToMenu();
    expect(store.screen()).toBe("menu");
    expect(store.lastExchange()).toBeNull();
  });
});
