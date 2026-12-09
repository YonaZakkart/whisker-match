import { type MessageKey, type PluralBaseKey, en } from "./en";
import { es } from "./es";
import { DEFAULT_LANGUAGE, type Language, type TranslationParams, isLanguage } from "./types";

export type { Language, MessageKey, PluralBaseKey, TranslationParams };
export { DEFAULT_LANGUAGE, isLanguage };

export type TranslateKey = MessageKey | PluralBaseKey;

export const LANGUAGES: readonly Language[] = ["en", "es"];

export function detectLanguage(navigatorLanguages: readonly string[]): Language {
  return navigatorLanguages.some((language) => language.toLowerCase().startsWith("es"))
    ? "es"
    : DEFAULT_LANGUAGE;
}

const catalogs: Partial<Record<Language, Partial<Record<MessageKey, string>>>> = { en, es };

function lookup(language: Language, key: MessageKey): string | undefined {
  return catalogs[language]?.[key] ?? en[key];
}

function resolveKey(language: Language, key: TranslateKey, params?: TranslationParams): MessageKey {
  if (typeof params?.count !== "number") {
    return key as MessageKey;
  }

  const category = new Intl.PluralRules(language).select(params.count);
  const primary = catalogs[language];
  const candidates = [`${key}_${category}`, `${key}_other`] as MessageKey[];

  for (const candidate of candidates) {
    if (primary?.[candidate] !== undefined) return candidate;
  }

  for (const candidate of candidates) {
    if (en[candidate] !== undefined) return candidate;
  }

  return key as MessageKey;
}

/**
 * Translates a message key for a language. Missing keys fall back to the
 * canonical English catalog, then to the key itself. Parameters are
 * interpolated as `{name}` and never interpreted as HTML.
 */
export function translate(
  language: Language,
  key: TranslateKey,
  params?: TranslationParams,
): string {
  const template = lookup(language, resolveKey(language, key, params)) ?? key;

  return template.replace(/\{(\w+)\}/g, (_, name: string) => String(params?.[name] ?? ""));
}
