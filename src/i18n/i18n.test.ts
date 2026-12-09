import { describe, expect, it } from "vitest";
import { en } from "./en";
import { DEFAULT_LANGUAGE, detectLanguage, isLanguage, translate } from "./index";

describe("i18n", () => {
  it("validates supported languages", () => {
    expect(isLanguage("en")).toBe(true);
    expect(isLanguage("es")).toBe(true);
    expect(isLanguage("fr")).toBe(false);
    expect(isLanguage(undefined)).toBe(false);
  });

  it("detects Spanish from the browser languages", () => {
    expect(detectLanguage(["es-MX", "en-US"])).toBe("es");
    expect(detectLanguage(["ES-es"])).toBe("es");
    expect(detectLanguage(["en-US"])).toBe("en");
    expect(detectLanguage([])).toBe("en");
  });
  it("returns a non-empty string for every English key", () => {
    for (const key of Object.keys(en) as (keyof typeof en)[]) {
      expect(translate("en", key).length).toBeGreaterThan(0);
    }
  });

  it("interpolates named parameters", () => {
    expect(translate("en", "menu.recordsTitle", { difficulty: "Classic" })).toBe("Classic records");
    expect(translate("en", "card.faceDown", { position: 3, total: 12 })).toBe(
      "Face-down card 3 of 12",
    );
  });

  it("pluralizes with Intl.PluralRules", () => {
    expect(translate("en", "collection.needMore", { count: 1 })).toBe(
      "Need 1 more Lost Pawprint to exchange.",
    );
    expect(translate("en", "collection.needMore", { count: 3 })).toBe(
      "Need 3 more Lost Pawprints to exchange.",
    );
  });

  it("falls back to English when a language catalog is missing", () => {
    expect(translate("fr" as never, "menu.play")).toBe("Play");
  });

  it("returns the key when it does not exist", () => {
    expect(translate(DEFAULT_LANGUAGE, "missing.key" as never)).toBe("missing.key");
  });
});
