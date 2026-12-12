import { describe, expect, it } from "vitest";
import { isPawBackUnlocked, pawBackUnlockRatio } from "./unlocks";

describe("paw back unlocks", () => {
  it("keeps the regular backs always unlocked", () => {
    expect(isPawBackUnlocked("classic", 0, 12)).toBe(true);
    expect(isPawBackUnlocked("black", 0, 12)).toBe(true);
  });

  it("unlocks the paw backs at their achievement ratios", () => {
    expect(pawBackUnlockRatio("paw-purple")).toBe(0.3);
    expect(pawBackUnlockRatio("paw-blue")).toBe(0.6);
    expect(pawBackUnlockRatio("paw-black")).toBe(0.9);
    expect(pawBackUnlockRatio("classic")).toBeNull();
  });

  it("applies the ratio thresholds", () => {
    expect(isPawBackUnlocked("paw-purple", 3, 12)).toBe(false);
    expect(isPawBackUnlocked("paw-purple", 4, 12)).toBe(true);
    expect(isPawBackUnlocked("paw-blue", 7, 12)).toBe(false);
    expect(isPawBackUnlocked("paw-blue", 8, 12)).toBe(true);
    expect(isPawBackUnlocked("paw-black", 10, 12)).toBe(false);
    expect(isPawBackUnlocked("paw-black", 11, 12)).toBe(true);
  });

  it("does not unlock anything when there are no achievements", () => {
    expect(isPawBackUnlocked("paw-purple", 0, 0)).toBe(false);
  });
});
