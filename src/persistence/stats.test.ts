import { describe, expect, it } from "vitest";
import { MAX_HISTORY, createEmptyStats, recordCompletedGame, winRate } from "./stats";
import type { CompletedGame } from "./types";

function run(moves: number, timeMs: number, totalPairs = 6, outcome: "win" | "loss" = "win") {
  return {
    moves,
    timeMs,
    totalPairs,
    mode: "classic" as const,
    level: "casual" as const,
    outcome,
  };
}

describe("recordCompletedGame", () => {
  it("stores the first completed run as both records and accumulates totals", () => {
    const result = recordCompletedGame(createEmptyStats(), [], run(12, 45_000, 6));

    expect(result.stats).toEqual({
      gamesPlayed: 1,
      wins: 1,
      losses: 0,
      bestMoves: 12,
      bestTimeMs: 45_000,
      totalMoves: 12,
      totalMismatches: 6,
      totalTimeMs: 45_000,
    });
    expect(result.history).toHaveLength(1);
    expect(result.history[0]).toMatchObject({
      pairs: 6,
      mode: "classic",
      level: "casual",
      outcome: "win",
      moves: 12,
      mismatches: 6,
      timeMs: 45_000,
    });
    expect(result.isBestMoves).toBe(true);
    expect(result.isBestTime).toBe(true);
  });

  it("counts every completed game without replacing worse records", () => {
    const first = recordCompletedGame(createEmptyStats(), [], run(12, 45_000, 6));
    const second = recordCompletedGame(first.stats, first.history, run(18, 60_000, 6));

    expect(second.stats).toEqual({
      gamesPlayed: 2,
      wins: 2,
      losses: 0,
      bestMoves: 12,
      bestTimeMs: 45_000,
      totalMoves: 30,
      totalMismatches: 18,
      totalTimeMs: 105_000,
    });
    expect(second.isBestMoves).toBe(false);
    expect(second.isBestTime).toBe(false);
  });

  it("replaces records independently when a new run is better", () => {
    const first = recordCompletedGame(createEmptyStats(), [], run(12, 45_000, 6));
    const faster = recordCompletedGame(first.stats, first.history, run(12, 30_000, 6));

    expect(faster.stats.bestMoves).toBe(12);
    expect(faster.stats.bestTimeMs).toBe(30_000);
    expect(faster.isBestMoves).toBe(false);
    expect(faster.isBestTime).toBe(true);

    const fewerMoves = recordCompletedGame(faster.stats, faster.history, run(10, 40_000, 6));

    expect(fewerMoves.stats.bestMoves).toBe(10);
    expect(fewerMoves.stats.bestTimeMs).toBe(30_000);
    expect(fewerMoves.isBestMoves).toBe(true);
    expect(fewerMoves.isBestTime).toBe(false);
  });

  it("keeps the newest entries first and caps the history", () => {
    let stats = createEmptyStats();
    let history: CompletedGame[] = [];

    for (let index = 1; index <= MAX_HISTORY + 5; index++) {
      const result = recordCompletedGame(stats, history, run(index + 5, index * 1000, 3));
      stats = result.stats;
      history = result.history;
    }

    expect(history).toHaveLength(MAX_HISTORY);
    expect(history[0].moves).toBe(MAX_HISTORY + 10);
    expect(history[history.length - 1].moves).toBe(11);
  });

  it("does not mutate the previous stats or history", () => {
    const previous = createEmptyStats();
    const history: CompletedGame[] = [];

    recordCompletedGame(previous, history, run(8, 20_000, 3));

    expect(previous).toEqual({
      gamesPlayed: 0,
      wins: 0,
      losses: 0,
      bestMoves: null,
      bestTimeMs: null,
      totalMoves: 0,
      totalMismatches: 0,
      totalTimeMs: 0,
    });
    expect(history).toHaveLength(0);
  });

  it("never records negative mismatches", () => {
    const result = recordCompletedGame(createEmptyStats(), [], run(3, 1000, 6));

    expect(result.stats.totalMismatches).toBe(0);
    expect(result.history[0].mismatches).toBe(0);
  });

  it("counts a loss without setting personal bests", () => {
    const result = recordCompletedGame(createEmptyStats(), [], run(8, 10_000, 6, "loss"));

    expect(result.stats).toMatchObject({
      gamesPlayed: 1,
      wins: 0,
      losses: 1,
      bestMoves: null,
      bestTimeMs: null,
      totalMismatches: 2,
    });
    expect(result.isBestMoves).toBe(false);
    expect(result.isBestTime).toBe(false);
    expect(result.history[0].outcome).toBe("loss");
  });

  it("computes the win rate", () => {
    expect(winRate({ ...createEmptyStats(), wins: 3, losses: 1 })).toBe(0.75);
    expect(winRate(createEmptyStats())).toBeNull();
  });
});
