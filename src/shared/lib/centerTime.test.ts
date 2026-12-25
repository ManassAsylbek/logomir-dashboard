import { describe, expect, it } from "vitest";

import {
  addDays,
  centerDay,
  centerTime,
  countDays,
  isDay,
  isoWeekday,
  monthEnd,
  toCenterIso,
  weekStart,
} from "./centerTime";

describe("centerTime", () => {
  it("reads Bishkek day and time whatever the offset of the value", () => {
    expect(centerDay("2026-12-28T20:30:00Z")).toBe("2026-12-29");
    expect(centerTime("2026-12-28T20:30:00Z")).toBe("02:30");
    expect(centerTime("2026-12-28T09:00:00+06:00")).toBe("09:00");
  });

  it("builds an ISO time with the Bishkek offset", () => {
    expect(toCenterIso("2026-12-28", "09:00")).toBe(
      "2026-12-28T09:00:00+06:00",
    );
    expect(toCenterIso("2027-01-03", "23:59:59")).toBe(
      "2027-01-03T23:59:59+06:00",
    );
  });

  it("counts Sunday as 7 and starts the week on Monday", () => {
    expect(isoWeekday("2026-12-28")).toBe(1);
    expect(isoWeekday("2027-01-03")).toBe(7);
    expect(weekStart("2027-01-03")).toBe("2026-12-28");
    expect(weekStart("2026-12-28")).toBe("2026-12-28");
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
  });

  it("takes a month without its last day, short months included", () => {
    expect(monthEnd("2026-12-28")).toBe("2027-01-27");
    expect(monthEnd("2027-01-31")).toBe("2027-02-27");
    expect(monthEnd("2027-03-01")).toBe("2027-03-31");
    expect(countDays("2026-12-28", "2027-01-27")).toBe(31);
  });

  it("rejects dates that don't exist", () => {
    expect(isDay("2027-02-30")).toBe(false);
    expect(isDay("")).toBe(false);
    expect(isDay(null)).toBe(false);
    expect(isDay("2027-02-28")).toBe(true);
  });
});
