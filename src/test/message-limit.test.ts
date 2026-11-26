import { describe, it, expect } from "vitest";
import { remainingMessages, weekStart } from "@/lib/message-limit";

describe("300 weekly messages per account", () => {
  it("grants exactly 300 messages and blocks message 301", () => {
    expect(remainingMessages(0)).toBe(300);
    expect(remainingMessages(299)).toBe(1);
    expect(remainingMessages(300)).toBe(0);
    expect(remainingMessages(301)).toBe(0);
  });
  it("resets on Monday at midnight UTC, not the user's timezone", () => {
    expect(weekStart(new Date("2026-11-29T23:59:59Z"))).toBe("2026-11-23");
    expect(weekStart(new Date("2026-11-30T00:00:00Z"))).toBe("2026-11-30");
    expect(weekStart(new Date("2026-11-30T01:00:00+02:00"))).toBe("2026-11-23");
  });
});