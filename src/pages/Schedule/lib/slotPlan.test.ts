import type { Lesson } from "@/shared/api/lessons/types";

import { describe, expect, it } from "vitest";

import { mapLessonsBySlot } from "./lessonOfSlot";
import {
  countPlannedSlots,
  type SlotPlan,
  toMinutes,
  toTime,
  validatePlan,
} from "./slotPlan";

const plan = (patch: Partial<SlotPlan> = {}): SlotPlan => ({
  date_from: "2026-12-28",
  date_to: "2027-01-27",
  weekdays: [1, 2, 3, 4, 5],
  intervals: [
    { start: "09:00", end: "13:00" },
    { start: "14:00", end: "18:00" },
  ],
  duration: 45,
  break_minutes: 15,
  ...patch,
});

describe("countPlannedSlots", () => {
  it("matches the backend example: 180 created + 4 skipped", () => {
    expect(countPlannedSlots(plan())).toBe(184);
  });

  it("needs no break after the last lesson", () => {
    const day = { date_to: "2026-12-28" };
    const intervals = [{ start: "09:00", end: "10:45" }];

    expect(countPlannedSlots(plan({ ...day, intervals }))).toBe(2);
    expect(
      countPlannedSlots(
        plan({ ...day, intervals: [{ start: "09:00", end: "10:44" }] }),
      ),
    ).toBe(1);
  });

  it("treats 7 as Sunday", () => {
    expect(
      countPlannedSlots(plan({ date_to: "2027-01-03", weekdays: [7] })),
    ).toBe(8);
  });
});

describe("validatePlan", () => {
  it("accepts the default plan and the limits", () => {
    expect(validatePlan(plan())).toEqual({});
    // 62 days with both ends.
    expect(validatePlan(plan({ date_to: "2027-02-27" }))).toEqual({});
  });

  it.each([
    [{ date_to: "2027-02-28" }, { date_to: "tooLong" }],
    [{ date_to: "2026-12-27" }, { date_to: "order" }],
    [{ date_from: "" }, { date_to: "period" }],
    [{ weekdays: [] }, { weekdays: "weekdays" }],
    [
      { intervals: [{ start: "13:00", end: "09:00" }] },
      { intervals: "hoursOrder" },
    ],
    [{ intervals: [{ start: "", end: "" }] }, { intervals: "hours" }],
    [
      {
        intervals: [
          { start: "12:00", end: "15:00" },
          { start: "09:00", end: "13:00" },
        ],
      },
      { intervals: "hoursOverlap" },
    ],
    [{ duration: 9 }, { duration: "duration" }],
    [{ duration: NaN }, { duration: "duration" }],
    [{ break_minutes: 121 }, { break_minutes: "break" }],
    [{ intervals: [{ start: "09:00", end: "09:30" }] }, { total: "noSlots" }],
    [{ duration: 10, break_minutes: 0 }, { total: "tooMany" }],
  ])("%j → %j", (patch, errors) => {
    expect(validatePlan(plan(patch))).toEqual(errors);
  });
});

describe("helpers", () => {
  it("converts time both ways", () => {
    expect(toMinutes("09:45")).toBe(585);
    expect(toTime(585)).toBe("09:45");
  });

  it("prefers the current lesson to a cancelled one on the same slot", () => {
    const lesson = (id: number, status: string, time_slot: number | null = 5) =>
      ({ id, lesson_status: status, time_slot }) as Lesson;

    expect(
      mapLessonsBySlot([lesson(1, "cancelled"), lesson(2, "scheduled")]).get(5)
        ?.id,
    ).toBe(2);
    expect(
      mapLessonsBySlot([lesson(2, "scheduled"), lesson(1, "cancelled")]).get(5)
        ?.id,
    ).toBe(2);
    expect(mapLessonsBySlot([lesson(3, "scheduled", null)]).size).toBe(0);
  });
});
