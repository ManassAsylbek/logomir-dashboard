import { describe, expect, it } from "vitest";

import { buildTariffChange } from "./tariffChange";

const week = { tariff: 2, lessons_total: 3 };
const month = { id: 3, lesson_count: 12 };

describe("buildTariffChange", () => {
  it("sends only the tariff when the count is the tariff's own", () => {
    expect(buildTariffChange(week, month, 12)).toEqual({ tariff: 3 });
  });

  it("adds a count typed by hand", () => {
    expect(buildTariffChange(week, month, 10)).toEqual({
      tariff: 3,
      lessons_total: 10,
    });
  });

  it("changes only the count of the same tariff", () => {
    expect(buildTariffChange(week, { id: 2, lesson_count: 4 }, 5)).toEqual({
      lessons_total: 5,
    });
  });

  it("has nothing to save when nothing changed", () => {
    expect(buildTariffChange(week, { id: 2, lesson_count: 4 }, 3)).toBeNull();
  });
});
