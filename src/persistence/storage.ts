import { isAchievementId } from "@/achievements/ids";
import { type CollectionState, createEmptyCollection } from "@/collection";
import {
  type CardBackId,
  DEFAULT_BACKGROUND_PACK_ID,
  DEFAULT_CARD_BACK_ID,
  LEGACY_CARD_BACK_IDS,
  isBackgroundPackId,
  isCardBackId,
} from "@/content";
import {
  type CardState,
  type GameLevelId,
  type GameModeId,
  type GamePhase,
  type GameState,
  QUANTITIES,
  QUANTITY_IDS,
  type QuantityId,
  type RivalId,
  isGameLevelId,
  isGameModeId,
  isQuantityId,
  isRivalId,
} from "@/game";
import { DEFAULT_LANGUAGE, type Language, isLanguage } from "@/i18n";
import { MAX_HISTORY, createEmptyStats } from "./stats";
import {
  type AchievementCounters,
  type AchievementState,
  type CompletedGame,
  type DifficultyStats,
  type PersistedData,
  type PersistedGame,
  STATS_KEYS,
  STORAGE_VERSION,
  type StatsByKey,
  type StatsKey,
} from "./types";

export const STORAGE_KEY = "whisker-match:save";

const MAX_OWNED_PAIR_IDS = 128;
const MAX_PAWPRINTS = 999_999;

const LEGACY_QUANTITY_IDS: Record<string, QuantityId> = {
  relaxed: "3",
  classic: "6",
  marathon: "8",
};

const LEGACY_QUANTITY_KEYS: Record<QuantityId, string | null> = {
  "3": "relaxed",
  "6": "classic",
  "8": "marathon",
  "10": null,
};

const LEGACY_HISTORY_PAIRS: Record<string, number> = {
  relaxed: 3,
  classic: 6,
  marathon: 8,
};

const LEGACY_ACHIEVEMENT_IDS: Record<string, string> = {
  "relaxed-clear": "pairs-3-clear",
  "classic-clear": "pairs-6-clear",
  "marathon-clear": "pairs-8-clear",
};

function parseQuantityOrNull(value: unknown): QuantityId | null {
  if (isQuantityId(value)) return value;
  if (typeof value === "string") {
    return LEGACY_QUANTITY_IDS[value] ?? null;
  }

  return null;
}

function parseQuantity(value: unknown): QuantityId {
  return parseQuantityOrNull(value) ?? "6";
}

function parseMode(value: unknown): GameModeId {
  return isGameModeId(value) ? value : "classic";
}

function parseLevel(value: unknown): GameLevelId {
  return isGameLevelId(value) ? value : "casual";
}

function parseRival(value: unknown): RivalId {
  return isRivalId(value) ? value : "bot";
}

export function createDefaultData(
  quantity: QuantityId = "6",
  language: Language = DEFAULT_LANGUAGE,
): PersistedData {
  const stats = Object.fromEntries(
    STATS_KEYS.map((key) => [key, createEmptyStats()]),
  ) as StatsByKey;

  return {
    version: STORAGE_VERSION,
    settings: {
      quantity,
      mode: "classic",
      level: "casual",
      players: 1,
      rival: "bot",
      cardBackId: DEFAULT_CARD_BACK_ID,
      backgroundPackId: DEFAULT_BACKGROUND_PACK_ID,
      language,
      hiddenPairIds: [],
    },
    stats,
    history: [],
    collection: createEmptyCollection(),
    achievements: { unlockedIds: [] },
    counters: { exchangesMade: 0 },
    activeGame: null,
  };
}

export function loadData(
  storage: Storage | null = getStorage(),
  defaultLanguage: Language = DEFAULT_LANGUAGE,
): PersistedData {
  const fallback = createDefaultData("6", defaultLanguage);
  if (!storage) return fallback;

  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return fallback;

    return parsePersistedData(JSON.parse(raw), defaultLanguage) ?? fallback;
  } catch {
    // Corrupt JSON, blocked storage, or a shape we cannot understand.
    return fallback;
  }
}

export function saveData(data: PersistedData, storage: Storage | null = getStorage()): boolean {
  if (!storage) return false;

  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

export function clearData(storage: Storage | null = getStorage()): boolean {
  if (!storage) return false;

  try {
    storage.removeItem(STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}

function getStorage(): Storage | null {
  if (typeof window === "undefined") return null;

  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function parsePersistedData(value: unknown, defaultLanguage: Language): PersistedData | null {
  // Older saves only stored part of the record. Migrate them in place instead
  // of throwing away the player's records; the output is always the current
  // schema version.
  if (
    !isRecord(value) ||
    (value.version !== 1 &&
      value.version !== 2 &&
      value.version !== 3 &&
      value.version !== 4 &&
      value.version !== 5 &&
      value.version !== 6 &&
      value.version !== 7 &&
      value.version !== 8 &&
      value.version !== 9 &&
      value.version !== STORAGE_VERSION)
  ) {
    return null;
  }

  const defaults = createDefaultData("6", defaultLanguage);
  const settings = isRecord(value.settings) ? value.settings : {};
  // v1-v3 did not store a language; only v4+ preserves a valid preference.
  const languageAware =
    value.version === 4 ||
    value.version === 5 ||
    value.version === 6 ||
    value.version === 7 ||
    value.version === 8 ||
    value.version === 9 ||
    value.version === STORAGE_VERSION;

  return {
    version: STORAGE_VERSION,
    settings: {
      quantity: parseQuantity(settings.quantity ?? settings.difficulty),
      mode: parseMode(settings.mode),
      level: parseLevel(settings.level),
      players: settings.players === 2 ? 2 : 1,
      rival: parseRival(settings.rival),
      cardBackId: parseCardBackId(settings.cardBackId),
      backgroundPackId: isBackgroundPackId(settings.backgroundPackId)
        ? settings.backgroundPackId
        : defaults.settings.backgroundPackId,
      // v1-v3 did not store a language; migrate them to the canonical one.
      language:
        languageAware && isLanguage(settings.language) ? settings.language : DEFAULT_LANGUAGE,
      hiddenPairIds: parseHiddenPairIds(settings.hiddenPairIds),
    },
    stats: parseStats(value.stats, defaults.stats),
    history: parseHistory(value.history),
    collection: parseCollection(value.collection),
    achievements: parseAchievements(value.achievements),
    counters: parseCounters(value.counters),
    activeGame: parseActiveGame(value.activeGame),
  };
}

/**
 * Validates the collection field without filtering ids against the catalog.
 * Unknown ids are kept so a temporarily retired card does not erase progress.
 */
function parseCollection(value: unknown): CollectionState {
  if (!isRecord(value)) {
    return createEmptyCollection();
  }

  const ownedPairIds = parseOwnedPairIds(value.ownedPairIds);
  if (ownedPairIds === null) {
    return createEmptyCollection();
  }

  return {
    ownedPairIds,
    pawprints: isIntegerInRange(value.pawprints, 0, MAX_PAWPRINTS) ? value.pawprints : 0,
  };
}

function parseOwnedPairIds(value: unknown): string[] | null {
  if (value === undefined) {
    return [];
  }

  if (!Array.isArray(value) || value.length > MAX_OWNED_PAIR_IDS) {
    return null;
  }

  const ownedPairIds: string[] = [];
  const seen = new Set<string>();

  for (const pairId of value) {
    if (typeof pairId !== "string" || pairId.length === 0 || seen.has(pairId)) {
      return null;
    }

    seen.add(pairId);
    ownedPairIds.push(pairId);
  }

  return ownedPairIds;
}

function parseCardBackId(value: unknown): CardBackId {
  if (isCardBackId(value)) return value;
  if (typeof value === "string") {
    const legacy = LEGACY_CARD_BACK_IDS[value];
    if (legacy) return legacy;
  }

  return DEFAULT_CARD_BACK_ID;
}

function parseHiddenPairIds(value: unknown): string[] {
  if (!Array.isArray(value)) return [];

  const result: string[] = [];
  const seen = new Set<string>();

  for (const id of value) {
    if (typeof id !== "string" || id.length === 0 || seen.has(id)) continue;

    seen.add(id);
    result.push(id);
  }

  return result;
}

function parseStats(value: unknown, fallback: StatsByKey): StatsByKey {
  const result = cloneStats(fallback);
  if (!isRecord(value)) return result;

  for (const key of STATS_KEYS) {
    const rawStats = value[key];
    if (isRecord(rawStats)) {
      result[key] = parseDifficultyStats(rawStats, fallback[key]);
    }
  }

  // v8 stored stats per quantity; migrate them to classic/casual as wins.
  for (const quantity of QUANTITY_IDS) {
    const key = `${quantity}-classic-casual` as StatsKey;
    if (isRecord(value[key])) continue;

    const legacyKey = LEGACY_QUANTITY_KEYS[quantity];
    const legacy = isRecord(value[quantity])
      ? value[quantity]
      : legacyKey && isRecord(value[legacyKey])
        ? value[legacyKey]
        : undefined;
    if (!isRecord(legacy)) continue;

    const parsed = parseDifficultyStats(legacy, fallback[key]);
    result[key] = {
      ...parsed,
      wins: isNonNegativeInteger(legacy.wins) ? legacy.wins : parsed.gamesPlayed,
      losses: isNonNegativeInteger(legacy.losses) ? legacy.losses : 0,
    };
  }

  return result;
}

function parseDifficultyStats(
  value: Record<string, unknown>,
  fallback: DifficultyStats,
): DifficultyStats {
  const bestMoves =
    value.bestMoves === undefined
      ? fallback.bestMoves
      : value.bestMoves === null
        ? null
        : isPositiveInteger(value.bestMoves)
          ? value.bestMoves
          : fallback.bestMoves;

  const bestTimeMs =
    value.bestTimeMs === undefined
      ? fallback.bestTimeMs
      : value.bestTimeMs === null
        ? null
        : isNonNegativeNumber(value.bestTimeMs)
          ? value.bestTimeMs
          : fallback.bestTimeMs;

  return {
    gamesPlayed: isNonNegativeInteger(value.gamesPlayed) ? value.gamesPlayed : fallback.gamesPlayed,
    wins: isNonNegativeInteger(value.wins) ? value.wins : fallback.wins,
    losses: isNonNegativeInteger(value.losses) ? value.losses : fallback.losses,
    bestMoves,
    bestTimeMs,
    totalMoves: isNonNegativeInteger(value.totalMoves) ? value.totalMoves : fallback.totalMoves,
    totalMismatches: isNonNegativeInteger(value.totalMismatches)
      ? value.totalMismatches
      : fallback.totalMismatches,
    totalTimeMs: isNonNegativeNumber(value.totalTimeMs) ? value.totalTimeMs : fallback.totalTimeMs,
  };
}

function parseHistory(value: unknown): CompletedGame[] {
  if (!Array.isArray(value)) return [];

  const history: CompletedGame[] = [];

  for (const entry of value) {
    if (!isRecord(entry)) continue;
    const pairs = parseHistoryPairs(entry);
    if (pairs === null) continue;
    if (!isPositiveInteger(entry.moves)) continue;
    if (!isNonNegativeInteger(entry.mismatches)) continue;
    if (!isNonNegativeNumber(entry.timeMs)) continue;

    history.push({
      pairs,
      mode: isGameModeId(entry.mode) ? entry.mode : "classic",
      level: isGameLevelId(entry.level) ? entry.level : "casual",
      outcome: entry.outcome === "loss" ? "loss" : "win",
      moves: entry.moves,
      mismatches: entry.mismatches,
      timeMs: entry.timeMs,
      completedAt: isNonNegativeNumber(entry.completedAt) ? entry.completedAt : 0,
    });

    if (history.length >= MAX_HISTORY) break;
  }

  return history;
}

function parseHistoryPairs(entry: Record<string, unknown>): number | null {
  if (isPositiveInteger(entry.pairs)) return entry.pairs;
  if (typeof entry.difficulty === "string") {
    return LEGACY_HISTORY_PAIRS[entry.difficulty] ?? null;
  }

  return null;
}

function parseAchievements(value: unknown): AchievementState {
  if (!isRecord(value) || !Array.isArray(value.unlockedIds)) {
    return { unlockedIds: [] };
  }

  const unlockedIds: AchievementState["unlockedIds"] = [];
  const seen = new Set<string>();

  for (const rawId of value.unlockedIds) {
    if (typeof rawId !== "string") continue;
    const id = LEGACY_ACHIEVEMENT_IDS[rawId] ?? rawId;
    if (!isAchievementId(id) || seen.has(id)) continue;

    seen.add(id);
    unlockedIds.push(id);
  }

  return { unlockedIds };
}

function parseCounters(value: unknown): AchievementCounters {
  if (!isRecord(value)) {
    return { exchangesMade: 0 };
  }

  return {
    exchangesMade: isNonNegativeInteger(value.exchangesMade) ? value.exchangesMade : 0,
  };
}

function parseActiveGame(value: unknown): PersistedGame | null {
  if (!isRecord(value)) return null;

  const quantity = parseQuantityOrNull(value.quantity ?? value.difficulty);
  if (quantity === null) return null;

  const state = parseGameState(value.state);

  // A finished or mid-mismatch board is never persisted; a saved one is corrupt or stale.
  if (
    !state ||
    state.phase === "completed" ||
    state.phase === "resolving" ||
    state.phase === "lost"
  ) {
    return null;
  }

  if (state.totalPairs !== QUANTITIES[quantity].pairs) {
    return null;
  }

  return {
    quantity,
    mode: parseMode(value.mode),
    level: parseLevel(value.level),
    rival: parseRival(value.rival),
    state,
    elapsedMs: isNonNegativeNumber(value.elapsedMs) ? value.elapsedMs : 0,
    savedAt: isNonNegativeNumber(value.savedAt) ? value.savedAt : Date.now(),
  };
}

function parseGameState(value: unknown): GameState | null {
  if (!isRecord(value) || !Array.isArray(value.cards) || !isGamePhase(value.phase)) {
    return null;
  }

  if (!isPositiveInteger(value.totalPairs) || !isNonNegativeInteger(value.moves)) {
    return null;
  }

  if (
    !isNonNegativeInteger(value.matchedPairs) ||
    value.matchedPairs > value.totalPairs ||
    value.moves < value.matchedPairs
  ) {
    return null;
  }

  if (!Array.isArray(value.selectedIds) || value.selectedIds.length > 2) {
    return null;
  }

  if (!value.selectedIds.every((id) => typeof id === "string")) {
    return null;
  }

  if (value.cards.length !== value.totalPairs * 2) {
    return null;
  }

  const cards: GameState["cards"] = [];
  const cardIds = new Set<string>();
  const pairCounts = new Map<string, number>();
  let matchedCards = 0;
  let revealedCards = 0;

  for (const rawCard of value.cards) {
    if (
      !isRecord(rawCard) ||
      typeof rawCard.id !== "string" ||
      typeof rawCard.pairId !== "string" ||
      !isCardState(rawCard.state) ||
      cardIds.has(rawCard.id)
    ) {
      return null;
    }

    cardIds.add(rawCard.id);
    pairCounts.set(rawCard.pairId, (pairCounts.get(rawCard.pairId) ?? 0) + 1);

    if (rawCard.state === "matched") matchedCards++;
    if (rawCard.state === "revealed") revealedCards++;

    cards.push({
      id: rawCard.id,
      pairId: rawCard.pairId,
      state: rawCard.state,
    });
  }

  // Every pair must own exactly two cards, or the board can never be cleared.
  if (pairCounts.size !== value.totalPairs) {
    return null;
  }

  for (const count of pairCounts.values()) {
    if (count !== 2) return null;
  }

  if (matchedCards !== value.matchedPairs * 2) {
    return null;
  }

  const selectedIds = [...value.selectedIds];

  if (new Set(selectedIds).size !== selectedIds.length) {
    return null;
  }

  if (!selectedIds.every((id) => cardIds.has(id))) {
    return null;
  }

  // The phase, the selection, and the face-up cards must agree.
  const expectedSelected = value.phase === "oneSelected" ? 1 : value.phase === "resolving" ? 2 : 0;

  if (selectedIds.length !== expectedSelected || revealedCards !== expectedSelected) {
    return null;
  }

  const revealedIds = new Set(
    cards.filter((card) => card.state === "revealed").map((card) => card.id),
  );

  if (selectedIds.length !== revealedIds.size || !selectedIds.every((id) => revealedIds.has(id))) {
    return null;
  }

  // A resolving state is a visible mismatch; two cards of one pair would have
  // matched immediately and cannot be resolved.
  if (value.phase === "resolving") {
    const selectedPairIds = new Set(
      cards.filter((card) => selectedIds.includes(card.id)).map((card) => card.pairId),
    );

    if (selectedPairIds.size !== 2) {
      return null;
    }
  }

  if (value.phase === "completed" && value.matchedPairs !== value.totalPairs) {
    return null;
  }

  return {
    cards,
    phase: value.phase,
    selectedIds,
    moves: value.moves,
    matchedPairs: value.matchedPairs,
    totalPairs: value.totalPairs,
    mismatches: isNonNegativeInteger(value.mismatches) ? value.mismatches : 0,
    consecutiveMismatches: isNonNegativeInteger(value.consecutiveMismatches)
      ? value.consecutiveMismatches
      : 0,
    players: value.players === 2 ? 2 : 1,
    currentPlayer: value.currentPlayer === 2 ? 2 : 1,
    scores: parseScores(value.scores),
  };
}

function parseScores(value: unknown): [number, number] {
  if (!Array.isArray(value) || value.length < 2) return [0, 0];

  return [
    isNonNegativeInteger(value[0]) ? value[0] : 0,
    isNonNegativeInteger(value[1]) ? value[1] : 0,
  ];
}

function cloneStats(stats: StatsByKey): StatsByKey {
  return Object.fromEntries(STATS_KEYS.map((key) => [key, { ...stats[key] }])) as StatsByKey;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isGamePhase(value: unknown): value is GamePhase {
  return (
    value === "idle" ||
    value === "oneSelected" ||
    value === "resolving" ||
    value === "completed" ||
    value === "lost"
  );
}

function isCardState(value: unknown): value is CardState {
  return value === "hidden" || value === "revealed" || value === "matched";
}

function isNonNegativeInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 0;
}

function isPositiveInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value > 0;
}

function isNonNegativeNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0;
}

function isIntegerInRange(value: unknown, min: number, max: number): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= min && value <= max;
}
