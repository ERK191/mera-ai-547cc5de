import { describe, expect, it } from "vitest";
import { ageFromBirthDate } from "@/lib/safety";

const today = new Date("2026-12-17T12:00:00Z");

describe("age-based access", () => {
  it("requires parental setup for an account under 13", () => {
    expect(ageFromBirthDate("2013-12-18", today)).toBe("parent_required");
  });

  it("allows safe chat once the account is 13", () => {
    expect(ageFromBirthDate("2013-12-17", today)).toBe("safe");
  });

  it("marks an account adult on its 18th birthday", () => {
    expect(ageFromBirthDate("2008-12-17", today)).toBe("adult");
  });

  it("rejects a future birth date", () => {
    expect(ageFromBirthDate("2026-12-18", today)).toBe("unconfirmed");
  });
});
