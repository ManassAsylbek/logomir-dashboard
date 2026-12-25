import { useQuery } from "@tanstack/react-query";

import { KEYS_LESSONS, KEYS_TIME_SLOTS } from "../keys";

import { getLessons } from "@/shared/api/lessons/getLessons";
import { getTimeSlots } from "@/shared/api/timeSlots/getTimeSlots";
import { fetchAllPages } from "@/shared/helpers/fetchAllPages";
import { addDays, toCenterIso } from "@/shared/lib/centerTime";

/** Slots and lessons of one therapist for the week that starts on `monday`. */
export const useWeekSchedule = (specialist: number | null, monday: string) => {
  const range = {
    specialist: specialist ?? undefined,
    start_time__gte: toCenterIso(monday, "00:00"),
    start_time__lte: toCenterIso(addDays(monday, 6), "23:59:59"),
    ordering: "start_time",
    page_size: 100,
  };
  const enabled = Boolean(specialist);

  const slots = useQuery({
    queryKey: [KEYS_TIME_SLOTS.timeSlots, "week", specialist, monday],
    enabled,
    queryFn: () =>
      fetchAllPages((page) =>
        getTimeSlots({ ...range, page }).then((r) => r.data),
      ),
  });

  // Who is booked: matched to the slots by `lesson.time_slot`.
  const lessons = useQuery({
    queryKey: [KEYS_LESSONS.lessons, "week", specialist, monday],
    enabled,
    queryFn: () =>
      fetchAllPages((page) =>
        getLessons({ ...range, page }).then((r) => r.data),
      ),
  });

  return { slots, lessons };
};
