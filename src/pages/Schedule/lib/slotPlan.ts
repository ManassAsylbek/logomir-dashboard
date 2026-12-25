import type { SlotInterval } from "@/shared/api/timeSlots/types";

import { addDays, countDays, isDay, isoWeekday } from "@/shared/lib/centerTime";

export const MAX_DAYS = 62;
export const MAX_SLOTS = 1000;
export const DURATION = { min: 10, max: 240, default: 45 } as const;
export const BREAK = { min: 0, max: 120, default: 15 } as const;

export interface SlotPlan {
  date_from: string;
  date_to: string;
  /** 1 — Monday … 7 — Sunday. */
  weekdays: number[];
  intervals: SlotInterval[];
  duration: number;
  break_minutes: number;
}

export const toMinutes = (time: string) => {
  const [h, m] = time.split(":").map(Number);

  return h * 60 + m;
};

export const toTime = (minutes: number) =>
  `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;

/** Lessons that fit: the break is needed only between them. */
const perInterval = (
  { start, end }: SlotInterval,
  duration: number,
  pause: number,
) => {
  const length = toMinutes(end) - toMinutes(start);

  return length < duration
    ? 0
    : Math.floor((length - duration) / (duration + pause)) + 1;
};

/** How many slots the plan gives, before the server skips the existing ones. */
export const countPlannedSlots = (plan: SlotPlan) => {
  const perDay = plan.intervals.reduce(
    (sum, item) => sum + perInterval(item, plan.duration, plan.break_minutes),
    0,
  );
  let days = 0;

  for (let i = 0; i < countDays(plan.date_from, plan.date_to); i += 1) {
    if (plan.weekdays.includes(isoWeekday(addDays(plan.date_from, i)))) {
      days += 1;
    }
  }

  return perDay * days;
};

export type PlanErrors = Partial<Record<keyof SlotPlan | "total", string>>;

const inRange = (value: number, { min, max }: { min: number; max: number }) =>
  Number.isInteger(value) && value >= min && value <= max;

/** Problem of a period → key under `schedule.errors`, or null. */
export const checkPeriod = (from: string, to: string) => {
  if (!isDay(from) || !isDay(to)) return "period";
  if (to < from) return "order";
  if (countDays(from, to) > MAX_DAYS) return "tooLong";

  return null;
};

const checkIntervals = (intervals: SlotInterval[]) => {
  if (intervals.some(({ start, end }) => !start || !end)) return "hours";
  if (intervals.some(({ start, end }) => end <= start)) return "hoursOrder";
  const sorted = [...intervals].sort((a, b) => a.start.localeCompare(b.start));

  return sorted.some((item, i) => i > 0 && item.start < sorted[i - 1].end)
    ? "hoursOverlap"
    : null;
};

/** Field → key under `schedule.errors`; empty when the plan can be sent. */
export const validatePlan = (plan: SlotPlan): PlanErrors => {
  const errors: PlanErrors = {};
  const period = checkPeriod(plan.date_from, plan.date_to);
  const hours = checkIntervals(plan.intervals);

  if (period) errors.date_to = period;
  if (!plan.weekdays.length) errors.weekdays = "weekdays";
  if (hours) errors.intervals = hours;
  if (!inRange(plan.duration, DURATION)) errors.duration = "duration";
  if (!inRange(plan.break_minutes, BREAK)) errors.break_minutes = "break";

  if (!Object.keys(errors).length) {
    const total = countPlannedSlots(plan);

    if (!total) errors.total = "noSlots";
    else if (total > MAX_SLOTS) errors.total = "tooMany";
  }

  return errors;
};
