import {
  ACHIEVEMENTS,
  type AchievementContext,
  type AchievementId,
  type AchievementProgress,
  applyAchievements,
  getAchievement,
  isPawBackUnlocked,
} from "@/achievements";
import { type CollectionState, type RewardEvent, exchange, rollReward } from "@/collection";
import {
  type BackgroundPackId,
  CAT_CARDS,
  type CardBackId,
  DEFAULT_BACKGROUND_PACK_ID,
  DEFAULT_CARD_BACK_ID,
  type TimePeriod,
  getBackgroundImage,
  getCardBack,
  getTimePeriod,
  isBackgroundPackId,
  isCardBackId,
  isTimePeriod,
} from "@/content";
import {
  type Card,
  type CardId,
  type GameLevelId,
  type GameModeId,
  type GameState,
  type LossReason,
  MISMATCH_DELAY_MS,
  type PairId,
  QUANTITIES,
  QUANTITY_IDS,
  type QuantityId,
  type RivalId,
  createInitialState,
  getModeRules,
  getMultiplayerRules,
  getPairIdsForQuantity,
  isGameLevelId,
  isGameModeId,
  isQuantityId,
  isRivalId,
  reduce,
  statsKey,
} from "@/game";
import {
  type Language,
  type TranslateKey,
  type TranslationParams,
  detectLanguage,
  isLanguage,
  translate,
} from "@/i18n";
import { recordCompletedGame } from "@/persistence/stats";
import { loadData, saveData } from "@/persistence/storage";
import {
  type AchievementCounters,
  type AchievementState,
  type CompletedGame,
  type PersistedData,
  type PersistedGame,
  STORAGE_VERSION,
  type StatsKey,
} from "@/persistence/types";
import { createSignal } from "solid-js";
import { createStore, reconcile, unwrap } from "solid-js/store";

export type Screen =
  | "menu"
  | "play"
  | "cards"
  | "game"
  | "options"
  | "collection"
  | "stats"
  | "achievements"
  | "credits";

export interface GameResult {
  quantity: QuantityId;
  mode: GameModeId;
  level: GameLevelId;
  outcome: "win" | "loss" | "tie";
  lossReason: LossReason | null;
  moves: number;
  timeMs: number;
  isBestMoves: boolean;
  isBestTime: boolean;
}

function getNavigatorLanguages(): readonly string[] {
  if (typeof navigator === "undefined") return [];
  return navigator.languages?.length ? navigator.languages : [navigator.language];
}

const loaded = loadData(undefined, detectLanguage(getNavigatorLanguages()));
const initialQuantity = loaded.settings.quantity;
const initialActiveGame = loaded.activeGame;
const CATALOG_PAIR_IDS = CAT_CARDS.map((card) => card.pairId);

const [screen, setScreen] = createSignal<Screen>("menu");
const [quantity, setQuantity] = createSignal<QuantityId>(initialQuantity);
const [mode, setMode] = createSignal<GameModeId>(loaded.settings.mode);
const [level, setLevel] = createSignal<GameLevelId>(loaded.settings.level);
const [players, setPlayers] = createSignal<1 | 2>(loaded.settings.players);
const [rival, setRival] = createSignal<RivalId>(loaded.settings.rival);
const [cardBackId, setCardBackId] = createSignal<CardBackId>(
  loaded.settings.cardBackId ?? DEFAULT_CARD_BACK_ID,
);
const [backgroundPackId, setBackgroundPackId] = createSignal<BackgroundPackId>(
  loaded.settings.backgroundPackId ?? DEFAULT_BACKGROUND_PACK_ID,
);
const [language, setLanguage] = createSignal<Language>(loaded.settings.language);
const [hiddenPairIds, setHiddenPairIds] = createSignal<string[]>(loaded.settings.hiddenPairIds);
const [stats, setStats] = createStore(loaded.stats);
const [history, setHistory] = createSignal<CompletedGame[]>(loaded.history);
const [collection, setCollection] = createSignal<CollectionState>(loaded.collection);
const [achievements, setAchievements] = createSignal<AchievementState>(loaded.achievements);
const [counters, setCounters] = createSignal<AchievementCounters>(loaded.counters);
const [lastUnlocked, setLastUnlocked] = createSignal<AchievementId[]>([]);
const [lastReward, setLastReward] = createSignal<RewardEvent | null>(null);
const [lastExchange, setLastExchange] = createSignal<RewardEvent | null>(null);
const [savedGame, setSavedGame] = createSignal<PersistedGame | null>(initialActiveGame);
const initialVisiblePairIds = CATALOG_PAIR_IDS.filter(
  (pairId) => !loaded.settings.hiddenPairIds.includes(pairId),
);
const [game, setGame] = createStore<GameState>(
  initialActiveGame?.state ??
    createInitialState(
      QUANTITIES[initialQuantity].pairs,
      getPairIdsForQuantity(initialQuantity, Math.random, initialVisiblePairIds),
    ),
);
const [elapsedMs, setElapsedMs] = createSignal(initialActiveGame?.elapsedMs ?? 0);
const [lastResult, setLastResult] = createSignal<GameResult | null>(null);

const [currentTimePeriod, setCurrentTimePeriod] = createSignal<TimePeriod>(getTimePeriod());
const [timePeriodOverride, setTimePeriodOverride] = createSignal<TimePeriod | null>(null);

let timerId: number | null = null;
let timerBase = 0;
let timerStartedAt = 0;
let resolveTimer: number | null = null;
let moveTimer: number | null = null;
let botTimer: number | null = null;
let botSecondTimer: number | null = null;

const BOT_DELAY_MS = 700;
const BOT_SECOND_DELAY_MS = 500;
const botMemory = new Map<CardId, PairId>();

function currentQuantityConfig() {
  return QUANTITIES[quantity()];
}

function modeRules() {
  if (players() === 2) return getMultiplayerRules(rival(), level());

  return getModeRules(mode(), level(), game.totalPairs);
}

function t(key: TranslateKey, params?: TranslationParams): string {
  return translate(language(), key, params);
}

function applyDocumentLanguage(next: Language) {
  if (typeof document !== "undefined") {
    document.documentElement.lang = next;
  }
}

function hasSavedGame() {
  return savedGame() !== null;
}

function activeTimePeriod() {
  return timePeriodOverride() ?? currentTimePeriod();
}

function backgroundImage() {
  return getBackgroundImage(backgroundPackId(), activeTimePeriod());
}

function currentCardBack() {
  return getCardBack(cardBackId());
}

function refreshTimePeriod() {
  setCurrentTimePeriod(getTimePeriod());
}

function readElapsed(): number {
  return timerId === null ? elapsedMs() : timerBase + Date.now() - timerStartedAt;
}

function startTimer() {
  if (timerId !== null) return;

  timerBase = elapsedMs();
  timerStartedAt = Date.now();
  timerId = window.setInterval(() => {
    const elapsed = timerBase + Date.now() - timerStartedAt;
    setElapsedMs(elapsed);

    const limit = modeRules().timeLimitMs;
    if (limit !== null && elapsed >= limit && screen() === "game") {
      const current = unwrap(game);
      if (current.phase !== "completed" && current.phase !== "lost") {
        loseGame("time", current);
      }
    }
  }, 250);
}

function stopTimer() {
  if (timerId === null) return;

  window.clearInterval(timerId);
  timerId = null;
  setElapsedMs(timerBase + Date.now() - timerStartedAt);
}

function clearResolveTimer() {
  if (resolveTimer === null) return;

  window.clearTimeout(resolveTimer);
  resolveTimer = null;
}

function clearMoveTimer() {
  if (moveTimer === null) return;

  window.clearTimeout(moveTimer);
  moveTimer = null;
}

function startMoveTimer() {
  clearMoveTimer();

  const limit = modeRules().moveTimeLimitMs;
  if (limit === null) return;

  moveTimer = window.setTimeout(() => {
    moveTimer = null;
    if (screen() !== "game") return;

    const current = unwrap(game);
    if (current.phase === "completed" || current.phase === "lost") return;

    if (current.players === 2) {
      const passed = reduce(current, { type: "PASS_TURN" });
      setGame(reconcile(passed));
      persistActiveGame(passed);
      scheduleBotMove();
      return;
    }

    loseGame("move-time", current);
  }, limit);
}

function clearBotTimers() {
  if (botTimer !== null) {
    window.clearTimeout(botTimer);
    botTimer = null;
  }
  if (botSecondTimer !== null) {
    window.clearTimeout(botSecondTimer);
    botSecondTimer = null;
  }
}

function isBotTurn() {
  return players() === 2 && rival() === "bot" && game.currentPlayer === 2;
}

function scheduleBotMove() {
  clearBotTimers();
  if (!isBotTurn() || screen() !== "game" || game.phase !== "idle") return;

  botTimer = window.setTimeout(() => {
    botTimer = null;
    botPlay();
  }, BOT_DELAY_MS);
}

function pickBotCards(hidden: Card[]): [Card, Card] | null {
  if (hidden.length < 2) return null;

  if (level() === "challenge") {
    const byPair = new Map<PairId, Card[]>();

    for (const card of hidden) {
      if (!botMemory.has(card.id)) continue;
      const list = byPair.get(card.pairId) ?? [];
      list.push(card);
      byPair.set(card.pairId, list);
    }

    for (const list of byPair.values()) {
      if (list.length >= 2) return [list[0], list[1]];
    }
  }

  const firstIndex = Math.floor(Math.random() * hidden.length);
  let secondIndex = Math.floor(Math.random() * (hidden.length - 1));
  if (secondIndex >= firstIndex) secondIndex += 1;

  return [hidden[firstIndex], hidden[secondIndex]];
}

function botPlay() {
  if (!isBotTurn() || screen() !== "game" || game.phase !== "idle") return;

  const hidden = unwrap(game).cards.filter((card) => card.state === "hidden");
  const picks = pickBotCards(hidden);
  if (!picks) return;

  selectCard(picks[0].id);

  botSecondTimer = window.setTimeout(() => {
    botSecondTimer = null;
    if (screen() !== "game" || game.phase !== "oneSelected") return;
    selectCard(picks[1].id);
  }, BOT_SECOND_DELAY_MS);
}

function applyAchievementCheck(context: AchievementContext) {
  const result = applyAchievements(context, achievements());
  if (result.unlocked.length === 0) return;

  setAchievements(result.state);
  setCollection(result.collection);
  setLastUnlocked(result.unlocked);
}

function clearLastUnlocked() {
  setLastUnlocked([]);
}

function achievementProgress(id: AchievementId): AchievementProgress | null {
  const achievement = getAchievement(id);
  if (!achievement) return null;

  return achievement.progress({
    stats: unwrap(stats),
    collection: collection(),
    history: history(),
    counters: counters(),
    catalogPairIds: CATALOG_PAIR_IDS,
  });
}

function isCardBackUnlocked(id: CardBackId): boolean {
  return isPawBackUnlocked(id, achievements().unlockedIds.length, ACHIEVEMENTS.length);
}

const MAX_PAIRS = Math.max(...QUANTITY_IDS.map((id) => QUANTITIES[id].pairs));

function visiblePairIds(): string[] {
  return CATALOG_PAIR_IDS.filter((pairId) => !hiddenPairIds().includes(pairId));
}

function isCardHidden(pairId: string): boolean {
  return hiddenPairIds().includes(pairId);
}

function toggleCardHidden(pairId: string): void {
  if (!CATALOG_PAIR_IDS.includes(pairId)) return;

  const hidden = hiddenPairIds();
  const nextHidden = hidden.includes(pairId)
    ? hidden.filter((id) => id !== pairId)
    : [...hidden, pairId];

  // Keep at least the largest board's worth of cards visible.
  if (CATALOG_PAIR_IDS.length - nextHidden.length < MAX_PAIRS) return;

  setHiddenPairIds(nextHidden);
  persistSettingsAndStats();
}

function currentStatsKey(): StatsKey {
  return statsKey(quantity(), mode(), level()) as StatsKey;
}

function buildData(activeGame: PersistedGame | null): PersistedData {
  return {
    version: STORAGE_VERSION,
    settings: {
      quantity: quantity(),
      mode: mode(),
      level: level(),
      players: players(),
      rival: rival(),
      cardBackId: cardBackId(),
      backgroundPackId: backgroundPackId(),
      language: language(),
      hiddenPairIds: hiddenPairIds(),
    },
    stats: unwrap(stats),
    history: history(),
    collection: collection(),
    achievements: achievements(),
    counters: counters(),
    activeGame,
  };
}

function persistActiveGame(state: GameState, elapsed = readElapsed()) {
  const activeGame: PersistedGame = {
    quantity: quantity(),
    mode: mode(),
    level: level(),
    rival: rival(),
    state,
    elapsedMs: elapsed,
    savedAt: Date.now(),
  };

  saveData(buildData(activeGame));
  setSavedGame(activeGame);
}

function persistCurrentGame() {
  if (screen() !== "game" || game.phase === "completed" || game.phase === "lost") return;

  persistActiveGame(unwrap(game), readElapsed());
}

function persistSettingsAndStats() {
  saveData(buildData(savedGame()));
}

function scheduleMismatchResolution() {
  clearResolveTimer();

  resolveTimer = window.setTimeout(() => {
    resolveTimer = null;

    if (screen() !== "game" || game.phase !== "resolving") return;

    const resolved = reduce(unwrap(game), { type: "RESOLVE_MISMATCH" });
    setGame(reconcile(resolved));
    persistActiveGame(resolved);
    scheduleBotMove();
  }, MISMATCH_DELAY_MS);
}

function completeGame(finalState: GameState) {
  clearResolveTimer();
  clearMoveTimer();
  clearBotTimers();
  stopTimer();

  const finalElapsed = elapsedMs();

  if (finalState.players === 2) {
    const outcome =
      finalState.scores[0] > finalState.scores[1]
        ? "win"
        : finalState.scores[0] < finalState.scores[1]
          ? "loss"
          : "tie";

    setLastReward(null);
    setLastResult({
      quantity: quantity(),
      mode: mode(),
      level: level(),
      outcome,
      lossReason: null,
      moves: finalState.moves,
      timeMs: finalElapsed,
      isBestMoves: false,
      isBestTime: false,
    });
    saveData(buildData(null));
    setSavedGame(null);
    return;
  }

  const record = recordCompletedGame(stats[currentStatsKey()], history(), {
    moves: finalState.moves,
    timeMs: finalElapsed,
    totalPairs: finalState.totalPairs,
    mode: mode(),
    level: level(),
    outcome: "win",
  });
  const reward = rollReward(collection(), CATALOG_PAIR_IDS);

  setStats(currentStatsKey(), record.stats);
  setHistory(record.history);
  setCollection(reward.collection);
  setLastReward(reward);
  setLastResult({
    quantity: quantity(),
    mode: mode(),
    level: level(),
    outcome: "win",
    lossReason: null,
    moves: finalState.moves,
    timeMs: finalElapsed,
    isBestMoves: record.isBestMoves,
    isBestTime: record.isBestTime,
  });

  applyAchievementCheck({
    stats: unwrap(stats),
    collection: collection(),
    history: history(),
    counters: counters(),
    catalogPairIds: CATALOG_PAIR_IDS,
  });

  saveData(buildData(null));
  setSavedGame(null);
}

function checkLoss(state: GameState): LossReason | null {
  const rules = getModeRules(mode(), level(), state.totalPairs);

  if (rules.mistakeLimit !== null && state.mismatches >= rules.mistakeLimit) {
    return "mistakes";
  }

  if (
    rules.consecutiveMistakeLimit !== null &&
    state.consecutiveMismatches >= rules.consecutiveMistakeLimit
  ) {
    return "consecutive";
  }

  return null;
}

function loseGame(reason: LossReason, finalState: GameState) {
  clearResolveTimer();
  clearMoveTimer();
  clearBotTimers();
  stopTimer();

  const finalElapsed = elapsedMs();
  const record = recordCompletedGame(stats[currentStatsKey()], history(), {
    moves: finalState.moves,
    timeMs: finalElapsed,
    totalPairs: finalState.totalPairs,
    mode: mode(),
    level: level(),
    outcome: "loss",
  });

  setStats(currentStatsKey(), record.stats);
  setHistory(record.history);
  setLastReward(null);
  setLastResult({
    quantity: quantity(),
    mode: mode(),
    level: level(),
    outcome: "loss",
    lossReason: reason,
    moves: finalState.moves,
    timeMs: finalElapsed,
    isBestMoves: false,
    isBestTime: false,
  });
  setGame(reconcile({ ...finalState, phase: "lost", selectedIds: [] }));

  applyAchievementCheck({
    stats: unwrap(stats),
    collection: collection(),
    history: history(),
    counters: counters(),
    catalogPairIds: CATALOG_PAIR_IDS,
  });

  saveData(buildData(null));
  setSavedGame(null);
}

function startGame(
  nextQuantity: QuantityId = quantity(),
  nextMode: GameModeId = mode(),
  nextLevel: GameLevelId = level(),
  nextPlayers: 1 | 2 = players(),
  nextRival: RivalId = rival(),
) {
  if (!isQuantityId(nextQuantity) || !isGameModeId(nextMode) || !isGameLevelId(nextLevel)) return;
  if (nextPlayers !== 1 && nextPlayers !== 2) return;
  if (!isRivalId(nextRival)) return;

  clearResolveTimer();
  clearMoveTimer();
  clearBotTimers();
  stopTimer();
  botMemory.clear();

  const nextState = createInitialState(
    QUANTITIES[nextQuantity].pairs,
    getPairIdsForQuantity(nextQuantity, Math.random, visiblePairIds()),
    Math.random,
    nextPlayers,
  );

  setQuantity(nextQuantity);
  setMode(nextMode);
  setLevel(nextLevel);
  setPlayers(nextPlayers);
  setRival(nextRival);
  setGame(reconcile(nextState));
  setElapsedMs(0);
  setLastResult(null);
  setLastReward(null);
  setScreen("game");
  startTimer();
  persistActiveGame(nextState, 0);
}

function continueGame() {
  const saved = savedGame();
  if (!saved) return;

  if (saved.state.phase === "completed" || saved.state.phase === "lost") {
    startGame(saved.quantity, saved.mode, saved.level, saved.state.players, saved.rival);
    return;
  }

  clearResolveTimer();
  clearMoveTimer();
  clearBotTimers();
  stopTimer();
  botMemory.clear();

  setQuantity(saved.quantity);
  setMode(saved.mode);
  setLevel(saved.level);
  setPlayers(saved.state.players);
  setRival(saved.rival);
  setGame(reconcile(saved.state));
  setElapsedMs(saved.elapsedMs);
  setLastResult(null);
  setLastReward(null);
  setScreen("game");
  startTimer();

  if (saved.state.phase === "oneSelected") {
    startMoveTimer();
  }

  if (saved.state.phase === "resolving") {
    scheduleMismatchResolution();
  } else {
    scheduleBotMove();
  }
}

function selectCard(cardId: CardId) {
  if (
    screen() !== "game" ||
    game.phase === "resolving" ||
    game.phase === "completed" ||
    game.phase === "lost"
  ) {
    return;
  }

  const current = unwrap(game);
  const next = reduce(current, { type: "SELECT_CARD", cardId });
  if (next === current) return;

  setGame(reconcile(next));

  const selected = next.cards.find((card) => card.id === cardId);
  if (selected) botMemory.set(selected.id, selected.pairId);

  if (next.phase === "completed") {
    clearMoveTimer();
    completeGame(next);
    return;
  }

  const reason = checkLoss(next);
  if (reason) {
    loseGame(reason, next);
    return;
  }

  persistActiveGame(next);

  if (next.phase === "oneSelected") {
    startMoveTimer();
  } else {
    clearMoveTimer();
  }

  if (next.phase === "resolving") {
    scheduleMismatchResolution();
  } else if (next.phase === "idle") {
    scheduleBotMove();
  }
}

function restartGame() {
  startGame(quantity(), mode(), level(), players(), rival());
}

function exchangePawprints(): RewardEvent | null {
  const reward = exchange(collection(), CATALOG_PAIR_IDS);
  if (!reward) return null;

  setCollection(reward.collection);
  setLastExchange(reward);

  const nextCounters = { exchangesMade: counters().exchangesMade + 1 };
  setCounters(nextCounters);

  applyAchievementCheck({
    stats: unwrap(stats),
    collection: collection(),
    history: history(),
    counters: nextCounters,
    catalogPairIds: CATALOG_PAIR_IDS,
  });

  saveData(buildData(savedGame()));

  return reward;
}

function clearLastExchange() {
  setLastExchange(null);
}

function goToMenu() {
  clearResolveTimer();
  clearLastExchange();

  if (screen() === "game" && game.phase !== "completed") {
    stopTimer();
    persistCurrentGame();
  } else {
    stopTimer();
  }

  setScreen("menu");
}

function goToCollection() {
  setScreen("collection");
}

function goToOptions() {
  setScreen("options");
}

function goToStats() {
  setScreen("stats");
}

function goToPlay() {
  setScreen("play");
}

function goToCards() {
  setScreen("cards");
}

function goToAchievements() {
  setScreen("achievements");
}

function goToCredits() {
  setScreen("credits");
}

function selectQuantity(nextQuantity: QuantityId) {
  if (!isQuantityId(nextQuantity) || nextQuantity === quantity()) return;

  setQuantity(nextQuantity);
  persistSettingsAndStats();
}

function selectMode(nextMode: GameModeId) {
  if (!isGameModeId(nextMode) || nextMode === mode()) return;

  setMode(nextMode);
  persistSettingsAndStats();
}

function selectLevel(nextLevel: GameLevelId) {
  if (!isGameLevelId(nextLevel) || nextLevel === level()) return;

  setLevel(nextLevel);
  persistSettingsAndStats();
}

function selectPlayers(nextPlayers: 1 | 2) {
  if ((nextPlayers !== 1 && nextPlayers !== 2) || nextPlayers === players()) return;

  setPlayers(nextPlayers);
  persistSettingsAndStats();
}

function selectRival(nextRival: RivalId) {
  if (!isRivalId(nextRival) || nextRival === rival()) return;

  setRival(nextRival);
  persistSettingsAndStats();
}

function selectCardBack(nextCardBackId: CardBackId) {
  if (!isCardBackId(nextCardBackId) || nextCardBackId === cardBackId()) return;
  if (!isCardBackUnlocked(nextCardBackId)) return;

  setCardBackId(nextCardBackId);
  persistSettingsAndStats();
}

function selectBackgroundPack(nextPackId: BackgroundPackId) {
  if (!isBackgroundPackId(nextPackId) || nextPackId === backgroundPackId()) return;

  setBackgroundPackId(nextPackId);
  persistSettingsAndStats();
}

function selectLanguage(nextLanguage: Language) {
  if (!isLanguage(nextLanguage) || nextLanguage === language()) return;

  setLanguage(nextLanguage);
  persistSettingsAndStats();
  applyDocumentLanguage(nextLanguage);
}

/**
 * Sets a temporary time-of-day preview. Passing `null` returns to "Auto",
 * which follows the user's clock again.
 */
function selectTimePeriod(nextPeriod: TimePeriod | null) {
  if (nextPeriod !== null && !isTimePeriod(nextPeriod)) return;

  setTimePeriodOverride(nextPeriod);
}

if (typeof window !== "undefined") {
  applyDocumentLanguage(language());
  window.addEventListener("pagehide", persistCurrentGame);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") {
      persistCurrentGame();
    }
  });
}

// Unlock any achievement already satisfied by a loaded save (retroactive).
const initialAchievement = applyAchievements(
  {
    stats: loaded.stats,
    collection: loaded.collection,
    history: loaded.history,
    counters: loaded.counters,
    catalogPairIds: CATALOG_PAIR_IDS,
  },
  loaded.achievements,
);

if (initialAchievement.unlocked.length > 0) {
  setCollection(initialAchievement.collection);
  setAchievements(initialAchievement.state);
  setLastUnlocked(initialAchievement.unlocked);
  saveData(buildData(savedGame()));
}

export const gameStore = {
  screen,
  quantity,
  mode,
  level,
  players,
  rival,
  quantityConfig: currentQuantityConfig,
  modeRules,
  t,
  game,
  stats,
  history,
  collection,
  achievements,
  lastUnlocked,
  achievementProgress,
  isCardBackUnlocked,
  hiddenPairIds,
  isCardHidden,
  toggleCardHidden,
  lastReward,
  lastExchange,
  elapsedMs,
  lastResult,
  savedGame,
  cardBackId,
  cardBack: currentCardBack,
  backgroundPackId,
  language,
  activeTimePeriod,
  backgroundImage,
  timePeriodOverride,
  currentTimePeriod,
  hasSavedGame,
  refreshTimePeriod,
  startGame,
  continueGame,
  selectCard,
  restartGame,
  exchangePawprints,
  clearLastExchange,
  clearLastUnlocked,
  goToMenu,
  goToCollection,
  goToOptions,
  goToStats,
  goToPlay,
  goToCards,
  goToAchievements,
  goToCredits,
  selectQuantity,
  selectMode,
  selectLevel,
  selectPlayers,
  selectRival,
  selectCardBack,
  selectBackgroundPack,
  selectLanguage,
  selectTimePeriod,
};
