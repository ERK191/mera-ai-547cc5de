import { describe, expect, it } from "vitest";
import { canCommentOnScreen, screenSize } from "@/lib/screen-share";

describe("Screen commentary consent and lifecycle", () => {
  it("never comments without an active share", () => {
    expect(canCommentOnScreen(false, false, true)).toBe(false);
    expect(canCommentOnScreen(true, false, true)).toBe(true);
  });
  it("waits while Mera is busy", () => {
    expect(canCommentOnScreen(true, true, true)).toBe(false);
  });
  it("does not capture while the app is hidden", () => {
    expect(canCommentOnScreen(true, false, false)).toBe(false);
  });
  it("keeps screen proportions and limits image size", () => {
    expect(screenSize(3840, 2160)).toEqual({ width: 1280, height: 720 });
    expect(screenSize(600, 400)).toEqual({ width: 600, height: 400 });
  });
});