export const ACHIEVEMENT_IDS = [
  "first-win",
  "pairs-3-clear",
  "pairs-6-clear",
  "pairs-8-clear",
  "pairs-10-clear",
  "marathon-clear",
  "perfectionist-clear",
  "marathon-challenge",
  "perfectionist-challenge",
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
