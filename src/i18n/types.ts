export type Language = "en" | "es";

export type TranslationParams = Record<string, string | number>;

export const DEFAULT_LANGUAGE: Language = "en";

export function isLanguage(value: unknown): value is Language {
  return value === "en" || value === "es";
}
