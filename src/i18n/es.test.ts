import { describe, expect, it } from "vitest";
import { en } from "./en";
import { es } from "./es";
import { translate } from "./index";

function placeholders(value: string): string[] {
  return [...value.matchAll(/\{(\w+)\}/g)].map((match) => match[1]).sort();
}

describe("Spanish catalog", () => {
  it("has exactly the English keys", () => {
    expect(Object.keys(es).sort()).toEqual(Object.keys(en).sort());
  });

  it("has no empty translations", () => {
    for (const value of Object.values(es)) {
      expect(value.trim().length).toBeGreaterThan(0);
    }
  });

  it("keeps the same placeholders as English", () => {
    for (const key of Object.keys(en) as (keyof typeof en)[]) {
      expect(placeholders(es[key])).toEqual(placeholders(en[key]));
    }
  });

  it("translates menu and records text", () => {
    expect(translate("es", "menu.play")).toBe("Jugar");
    expect(translate("es", "menu.recordsTitle", { difficulty: "Clásico" })).toBe(
      "Récords de Clásico",
    );
  });

  it("pluralizes Spanish pawprint hints", () => {
    expect(translate("es", "collection.needMore", { count: 1 })).toBe(
      "Te falta 1 Huella perdida para canjear.",
    );
    expect(translate("es", "collection.needMore", { count: 3 })).toBe(
      "Te faltan 3 Huellas perdidas para canjear.",
    );
  });

  it("pluralizes Spanish game move counts", () => {
    expect(translate("es", "stats.gameMoves", { count: 1 })).toBe("1 movimiento");
    expect(translate("es", "stats.gameMoves", { count: 3 })).toBe("3 movimientos");
  });

  it("pluralizes Spanish achievement messages", () => {
    expect(translate("es", "achievements.toast", { count: 1 })).toBe("¡Logro desbloqueado!");
    expect(translate("es", "achievements.toast", { count: 3 })).toBe("¡3 logros desbloqueados!");
    expect(translate("es", "achievements.reward", { count: 1 })).toBe("+1 huella");
    expect(translate("es", "achievements.reward", { count: 2 })).toBe("+2 huellas");
  });
});
