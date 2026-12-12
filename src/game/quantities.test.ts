import { describe, expect, it } from "vitest";
import { QUANTITIES, QUANTITY_IDS, getPairIdsForQuantity, isQuantityId } from "./quantities";

describe("board quantities", () => {
  it("exposes the four board sizes", () => {
    expect(QUANTITY_IDS).toEqual(["3", "6", "8", "10"]);
    expect(QUANTITIES["3"]).toMatchObject({ pairs: 3, cards: 6, columns: 3 });
    expect(QUANTITIES["6"]).toMatchObject({ pairs: 6, cards: 12, columns: 4 });
    expect(QUANTITIES["8"]).toMatchObject({ pairs: 8, cards: 16, columns: 4 });
    expect(QUANTITIES["10"]).toMatchObject({ pairs: 10, cards: 20, columns: 4 });
  });

  it("validates quantity ids", () => {
    expect(isQuantityId("10")).toBe(true);
    expect(isQuantityId("4")).toBe(false);
    expect(isQuantityId(undefined)).toBe(false);
  });

  it("picks a unique set of pair ids for the quantity", () => {
    const ids = getPairIdsForQuantity("10", () => 0.5);

    expect(ids).toHaveLength(10);
    expect(new Set(ids).size).toBe(10);
  });
});
