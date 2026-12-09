/**
 * Canonical English catalog. It is the source of truth for message keys:
 * every other catalog is typed against `MessageKey`.
 */
export const en = {
  "common.menu": "Menu",
  "common.done": "Done",
  "common.backToMenu": "← Menu",
  "common.mysteryCat": "Mystery cat",

  "language.en": "English",
  "language.es": "Español",

  "menu.eyebrow": "A pixel cat memory game",
  "menu.tagline": "Flip the cards, find every pair, and chase your best run.",
  "menu.continue": "Continue saved game",
  "menu.boardSize": "Board size",
  "menu.play": "Play",
  "menu.startNew": "Start new game",
  "menu.collection": "Collection",
  "menu.options": "Options",
  "menu.replaceWarning": "Starting a new board replaces your saved game.",
  "menu.recordsTitle": "{difficulty} records",
  "menu.gamesWon": "Games won",
  "menu.bestMoves": "Best moves",
  "menu.bestTime": "Best time",
  "menu.howToPlay": "How to play",
  "menu.howToPlayMove": "One move is exactly two card flips.",
  "menu.howToPlayMatched": "Matched cats stay face-up on the board.",
  "menu.howToPlayRecord": "Fewer moves and a faster time make a better record.",
  "menu.savedNote": "Your records and unfinished game are saved in this browser.",

  "difficulty.relaxed.label": "Relaxed",
  "difficulty.classic.label": "Classic",
  "difficulty.marathon.label": "Marathon",
  "difficulty.summary": "{pairs} pairs · {cards} cards",

  "game.title": "{difficulty} board",
  "game.restart": "Restart",
  "game.statsLabel": "Game statistics",
  "game.moves": "Moves",
  "game.pairs": "Pairs",
  "game.time": "Time",
  "game.status.firstMove": "Pick two cards to make your first move.",
  "game.status.nextMove": "Pick a card to start the next move.",
  "game.status.findOne": "Now find its match.",
  "game.status.resolving": "No match. Watch closely…",
  "game.status.completed": "All pairs found!",

  "result.eyebrow": "Board cleared",
  "result.title": "Pawsome!",
  "result.summaryStart": "You found all {total} pairs in",
  "result.summaryMiddle": "moves and",
  "result.summaryEnd": ".",
  "result.bestBoth": "New personal best — moves & time!",
  "result.bestMoves": "New best: fewest moves!",
  "result.bestTime": "New best: fastest time!",
  "result.saved": "Game saved to records.",
  "result.rewardNew": "New cat added!",
  "result.rewardDuplicate": "Duplicate → +1 Lost Pawprint",
  "result.rewardAltNew": "{name}, new cat",
  "result.rewardAltDuplicate": "{name}, duplicate",
  "result.playAgain": "Play again",

  "options.title": "Options",
  "options.intro": "Make the table yours. These choices are saved on this device.",
  "options.language": "Language",
  "options.languageHelp": "Choose the language for the interface.",
  "options.personalization": "Personalization",
  "options.cardBack": "Card back",
  "options.scenery": "Scenery",
  "options.backgroundPack": "Background pack",
  "options.morePacks": "More background packs are planned for a future update.",
  "options.timeOfDay": "Time of day",
  "options.autoHelp":
    "Auto follows your clock. Manual choices are a preview and return to the current time when you reopen the game.",
  "options.auto": "Auto",
  "options.now": "Now: {period}",
  "options.currentTime": "Current time",

  "time.morning": "Morning",
  "time.afternoon": "Afternoon",
  "time.evening": "Evening",
  "time.midnight": "Midnight",

  "collection.title": "Collection",
  "collection.intro":
    "Complete a board to earn a random cat. New cats join your collection; duplicates become Lost Pawprints.",
  "collection.catsCollected": "Cats collected",
  "collection.lostPawprints": "Lost Pawprints",
  "collection.gridLabel": "Cat collection",
  "collection.ownedAria": "{name}, collected",
  "collection.notOwnedAria": "{name}, not collected",
  "collection.collected": "Collected",
  "collection.notCollected": "Not collected",
  "collection.exchangeTitle": "Lost Pawprint exchange",
  "collection.complete": "Collection complete — nothing left to exchange.",
  "collection.needMore_one": "Need {count} more Lost Pawprint to exchange.",
  "collection.needMore_other": "Need {count} more Lost Pawprints to exchange.",
  "collection.exchangeHint": "Exchange 3 Lost Pawprints for a random cat.",
  "collection.exchangeButton": "Exchange 3 pawprints",
  "collection.resultNew": "New cat added: {name}!",
  "collection.resultDuplicate": "Duplicate ({name}) → +1 Lost Pawprint.",

  "card.faceDown": "Face-down card {position} of {total}",
  "card.matched": "{name}, matched",
  "card.label": "{name} card",
} as const;

export type MessageKey = keyof typeof en;

/** Base key for messages that have plural variants (`_one`, `_other`, ...). */
export type PluralBaseKey = "collection.needMore";
