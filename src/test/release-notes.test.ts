import { describe, expect, it } from "vitest";
import { CURRENT_RELEASE, releaseStorageKey, shouldShowRelease } from "@/lib/release-notes";

describe("What's changed after an update", () => {
  it("appears when the current release has not been seen", () => {
    expect(shouldShowRelease(null, CURRENT_RELEASE.id)).toBe(true);
    expect(shouldShowRelease("an-older-release", CURRENT_RELEASE.id)).toBe(true);
  });

  it("does not reappear after the current release is dismissed", () => {
    expect(shouldShowRelease(CURRENT_RELEASE.id, CURRENT_RELEASE.id)).toBe(false);
  });

  it("appears again for the next release", () => {
    expect(shouldShowRelease(CURRENT_RELEASE.id, "the-next-release")).toBe(true);
  });

  it("keeps dismissal separate for each signed-in account", () => {
    expect(releaseStorageKey("user-a")).not.toBe(releaseStorageKey("user-b"));
  });
});
