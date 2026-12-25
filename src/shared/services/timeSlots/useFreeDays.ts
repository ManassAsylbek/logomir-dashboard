import { useQuery } from "@tanstack/react-query";

import { KEYS_TIME_SLOTS } from "../keys";

import { getTimeSlots } from "@/shared/api/timeSlots/getTimeSlots";
import { fetchAllPages } from "@/shared/helpers/fetchAllPages";
import { toDayValue } from "@/shared/lib/date";

/**
 * Days of a month ("YYYY-MM", browser time) on which the therapist has free
 * time ahead. Asked only while the calendar is open (`month` isn't null).
 */
export const useFreeDays = (
  specialist: number | null | undefined,
  month: string | null,
) =>
  useQuery({
    queryKey: [KEYS_TIME_SLOTS.timeSlots, "freeDays", specialist, month],
    enabled:
      Boolean(specialist) &&
      Boolean(month) &&
      month! >= toDayValue().slice(0, 7),
    queryFn: async () => {
      const [year, number] = month!.split("-").map(Number);
      const from = Math.max(
        Date.now(),
        new Date(year, number - 1, 1).getTime(),
      );
      const to = new Date(year, number, 1).getTime() - 1000;

      const slots = await fetchAllPages((page) =>
        getTimeSlots({
          specialist: specialist!,
          is_booked: false,
          start_time__gte: new Date(from).toISOString(),
          start_time__lte: new Date(to).toISOString(),
          ordering: "start_time",
          page_size: 100,
          page,
        }).then((r) => r.data),
      );

      return [
        ...new Set(
          slots.flatMap((s) => (s.start_time ? toDayValue(s.start_time) : [])),
        ),
      ];
    },
  });
