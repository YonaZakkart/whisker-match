export const ACHIEVEMENT_IDS = [
  "first-win",
  "relaxed-clear",
  "classic-clear",
  "marathon-clear",
  "perfect-run",
  "speed-run",
  "collector",
  "completionist",
  "dedicated",
  "veteran",
  "generous",
  "pawprint-pile",
] as const;

export type AchievementId = (typeof ACHIEVEMENT_IDS)[number];

export function isAchievementId(value: unknown): value is AchievementId {
  return typeof value === "string" && (ACHIEVEMENT_IDS as readonly string[]).includes(value);
}
