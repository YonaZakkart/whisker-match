import { describe, expect, it } from "vitest";
import { getModeRules, modeCanLose, statsKey } from "./modes";

describe("mode rules", () => {
  it("classic never loses", () => {
    expect(modeCanLose("classic")).toBe(false);
    expect(getModeRules("classic", "casual", 6)).toEqual({
      timeLimitMs: null,
      moveTimeLimitMs: null,
      mistakeLimit: null,
      consecutiveMistakeLimit: null,
    });
  });

  it("marathon casual sets an overall time limit", () => {
    expect(getModeRules("marathon", "casual", 3).timeLimitMs).toBe(69_000);
    expect(getModeRules("marathon", "casual", 6).timeLimitMs).toBe(123_000);
    expect(getModeRules("marathon", "casual", 8).timeLimitMs).toBe(159_000);
    expect(getModeRules("marathon", "casual", 10).timeLimitMs).toBe(195_000);
  });

  it("marathon challenge limits each move", () => {
    expect(getModeRules("marathon", "challenge", 10).moveTimeLimitMs).toBe(4_000);
    expect(getModeRules("marathon", "challenge", 10).timeLimitMs).toBeNull();
  });

  it("perfectionist casual allows 3 + pairs mistakes", () => {
    expect(getModeRules("perfectionist", "casual", 3).mistakeLimit).toBe(6);
    expect(getModeRules("perfectionist", "casual", 6).mistakeLimit).toBe(9);
    expect(getModeRules("perfectionist", "casual", 10).mistakeLimit).toBe(13);
  });

  it("perfectionist challenge reduces the total and adds a streak limit", () => {
    expect(getModeRules("perfectionist", "challenge", 3)).toMatchObject({
      mistakeLimit: 4,
      consecutiveMistakeLimit: 3,
    });
    expect(getModeRules("perfectionist", "challenge", 10)).toMatchObject({
      mistakeLimit: 10,
      consecutiveMistakeLimit: 4,
    });
  });

  it("builds the composite stats key", () => {
    expect(statsKey("6", "marathon", "casual")).toBe("6-marathon-casual");
    expect(statsKey("10", "perfectionist", "challenge")).toBe("10-perfectionist-challenge");
  });
});
