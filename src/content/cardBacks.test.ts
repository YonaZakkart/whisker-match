import { describe, expect, it } from "vitest";
import {
  CARD_BACKS,
  DEFAULT_CARD_BACK_ID,
  PAW_CARD_BACK_IDS,
  getCardBack,
  isCardBackId,
  isPawCardBackId,
} from "./cardBacks";

describe("card back catalog", () => {
  it("exposes the selectable backs and the locked paw backs", () => {
    expect(CARD_BACKS.map((back) => back.id)).toEqual([
      "classic",
      "black",
      "paw-purple",
      "paw-blue",
      "paw-black",
    ]);
    expect(PAW_CARD_BACK_IDS).toEqual(["paw-purple", "paw-blue", "paw-black"]);

    for (const back of CARD_BACKS) {
      expect(back.image).toMatch(/^\/cards\/backs\/.+\.png$/);
    }
  });

  it("identifies the paw backs", () => {
    expect(isPawCardBackId("paw-blue")).toBe(true);
    expect(isPawCardBackId("classic")).toBe(false);
    expect(isPawCardBackId("black")).toBe(false);
  });

  it("falls back to the default back for unknown ids", () => {
    expect(getCardBack(DEFAULT_CARD_BACK_ID).id).toBe("classic");
    expect(isCardBackId("black")).toBe(true);
    expect(isCardBackId("neon")).toBe(false);
  });
});
