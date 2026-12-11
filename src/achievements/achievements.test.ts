import type { CompletedGame, DifficultyStats, StatsByDifficulty } from "@/persistence/types";
import { describe, expect, it } from "vitest";
import {
  achievementRewardTotal,
  applyAchievements,
  createEmptyAchievementState,
  evaluateAchievements,
  getAchievement,
} from "./achievements";
import type { AchievementContext } from "./types";

const CATALOG = ["1", "2", "3", "4", "5", "6", "7", "8"];

function emptyStats(): DifficultyStats {
  return {
    gamesPlayed: 0,
    bestMoves: null,
    bestTimeMs: null,
    totalMoves: 0,
    totalMismatches: 0,
    totalTimeMs: 0,
  };
}

function statsWith(
  overrides: Partial<Record<"relaxed" | "classic" | "marathon", Partial<DifficultyStats>>>,
): StatsByDifficulty {
  return {
    relaxed: { ...emptyStats(), ...overrides.relaxed },
    classic: { ...emptyStats(), ...overrides.classic },
    marathon: { ...emptyStats(), ...overrides.marathon },
  };
}

function context(overrides: Partial<AchievementContext> = {}): AchievementContext {
  return {
    stats: statsWith({}),
    collection: { ownedPairIds: [], pawprints: 0 },
    history: [],
    counters: { exchangesMade: 0 },
    catalogPairIds: CATALOG,
    ...overrides,
  };
}

describe("evaluateAchievements", () => {
  it("starts with nothing unlocked", () => {
    expect(evaluateAchievements(context(), [])).toEqual([]);
  });

  it("unlocks the first win and the matching difficulty", () => {
    const unlocked = evaluateAchievements(
      context({ stats: statsWith({ relaxed: { gamesPlayed: 1 } }) }),
      [],
    );

    expect(unlocked).toContain("first-win");
    expect(unlocked).toContain("relaxed-clear");
    expect(unlocked).not.toContain("classic-clear");
  });

  it("does not repeat already unlocked achievements", () => {
    const ctx = context({ stats: statsWith({ relaxed: { gamesPlayed: 1 } }) });

    expect(evaluateAchievements(ctx, ["first-win", "relaxed-clear"])).toEqual([]);
  });

  it("unlocks perfect and speed runs from history and bests", () => {
    const history: CompletedGame[] = [
      { difficulty: "classic", moves: 6, mismatches: 0, timeMs: 5_000, completedAt: 1 },
    ];
    const unlocked = evaluateAchievements(
      context({ stats: statsWith({ classic: { bestTimeMs: 5_000 } }), history }),
      [],
    );

    expect(unlocked).toContain("perfect-run");
    expect(unlocked).toContain("speed-run");
  });

  it("unlocks collector and completionist from the catalog", () => {
    const four = context({ collection: { ownedPairIds: ["1", "2", "3", "4"], pawprints: 0 } });
    expect(evaluateAchievements(four, [])).toContain("collector");
    expect(evaluateAchievements(four, [])).not.toContain("completionist");

    const all = context({ collection: { ownedPairIds: CATALOG, pawprints: 0 } });
    expect(evaluateAchievements(all, [])).toContain("completionist");
  });

  it("unlocks cumulative achievements at their thresholds", () => {
    const ten = context({ stats: statsWith({ relaxed: { gamesPlayed: 10 } }) });
    expect(evaluateAchievements(ten, [])).toContain("dedicated");
    expect(evaluateAchievements(ten, [])).not.toContain("veteran");

    const twentyFive = context({ stats: statsWith({ relaxed: { gamesPlayed: 25 } }) });
    expect(evaluateAchievements(twentyFive, [])).toContain("veteran");
  });

  it("unlocks exchange and pawprint achievements", () => {
    const unlocked = evaluateAchievements(
      context({ collection: { ownedPairIds: [], pawprints: 10 }, counters: { exchangesMade: 1 } }),
      [],
    );

    expect(unlocked).toContain("generous");
    expect(unlocked).toContain("pawprint-pile");
  });

  it("reports progress toward the goal", () => {
    const ctx = context({ stats: statsWith({ relaxed: { gamesPlayed: 3 } }) });

    expect(getAchievement("dedicated")?.progress(ctx)).toEqual({ current: 3, target: 10 });
    expect(getAchievement("first-win")?.progress(ctx)).toEqual({ current: 1, target: 1 });
  });
});

describe("applyAchievements", () => {
  it("grants the combined pawprint reward exactly once", () => {
    const ctx = context({ stats: statsWith({ relaxed: { gamesPlayed: 1 } }) });
    const first = applyAchievements(ctx, createEmptyAchievementState());

    expect(first.unlocked).toEqual(expect.arrayContaining(["first-win", "relaxed-clear"]));
    const reward = achievementRewardTotal(first.unlocked);
    expect(first.collection.pawprints).toBe(reward);

    const second = applyAchievements({ ...ctx, collection: first.collection }, first.state);
    expect(second.unlocked).toEqual([]);
    expect(second.collection.pawprints).toBe(reward);
  });

  it("sums the reward from the catalog", () => {
    expect(achievementRewardTotal(["first-win", "marathon-clear"])).toBe(3);
    expect(achievementRewardTotal([])).toBe(0);
  });
});
