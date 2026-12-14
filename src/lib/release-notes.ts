export const CURRENT_RELEASE = {
  id: "2026-12-14-creations",
  eyebrow: "14 December 2026",
  title: "Create more with Mera",
  changes: [
    "Ask Assistant mode to generate an image, then download it directly from chat.",
    "Ask for an app or game and try it instantly in Mera — no API keys or local setup.",
    "Download the complete source project as a ZIP, with free build instructions when you want an installable version.",
  ],
} as const;

export function releaseStorageKey(userId: string) {
  return `mera-release-seen-${userId}`;
}

export function shouldShowRelease(seenRelease: string | null, currentRelease: string = CURRENT_RELEASE.id) {
  return seenRelease !== currentRelease;
}
