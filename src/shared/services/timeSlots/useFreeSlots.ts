import type { TimeSlot } from "@/shared/api/timeSlots/types";

import { useMemo } from "react";

import { useTimeSlots } from "./useTimeSlots";

import { toDayValue } from "@/shared/lib/date";

const STEP = 5 * 60 * 1000;

/** Rounded, so that two components opened together share one request. */
const nowIso = () =>
  new Date(Math.floor(Date.now() / STEP) * STEP).toISOString();

const isAhead = (slot: TimeSlot) =>
  Boolean(slot.start_time) && Date.parse(slot.start_time!) > Date.now();

/**
 * Free slots of one day ("YYYY-MM-DD", browser time), past ones excluded. A
 * month has more than the 100 slots the server gives per page, a day doesn't.
 */
export const useDaySlots = (
  specialist: number | null | undefined,
  day: string | null,
  enabled = true,
) => {
  const params = useMemo(() => {
    if (!day) return {};
    const from = new Date(`${day}T00:00:00`).toISOString();
    const now = nowIso();

    return {
      specialist: specialist ?? undefined,
      is_booked: false,
      start_time__gte: from > now ? from : now,
      start_time__lte: new Date(`${day}T23:59:59`).toISOString(),
      ordering: "start_time",
      page_size: 100,
    };
  }, [specialist, day]);

  const query = useTimeSlots(
    params,
    enabled && Boolean(specialist) && Boolean(day) && day! >= toDayValue(),
  );
  const slots = useMemo(
    () => (query.data?.results ?? []).filter(isAhead),
    [query.data],
  );

  return { ...query, slots };
};

/** The first free slot after the end of `day` (from now when null). */
export const useNextFreeSlot = (
  specialist: number | null | undefined,
  day: string | null,
  enabled = true,
) => {
  const params = useMemo(() => {
    const after = day ? new Date(`${day}T23:59:59`).toISOString() : "";
    const now = nowIso();

    return {
      specialist: specialist ?? undefined,
      is_booked: false,
      start_time__gte: after > now ? after : now,
      ordering: "start_time",
      page_size: 1,
    };
  }, [specialist, day]);

  const query = useTimeSlots(params, enabled && Boolean(specialist));

  return { ...query, slot: query.data?.results?.[0] ?? null };
};
