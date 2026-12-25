import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-hot-toast";

import { KEYS_LESSONS, KEYS_TIME_SLOTS } from "../keys";

import { parseSlotError } from "./slotError";

import {
  createTimeSlot,
  createTimeSlotsBulk,
  deleteTimeSlot,
  deleteTimeSlotsBulk,
  updateTimeSlot,
} from "@/shared/api/timeSlots/manageTimeSlots";
import {
  BulkCreateSlotsRequest,
  BulkCreateSlotsResponse,
  BulkDeleteSlotsRequest,
  TimeSlotRequest,
} from "@/shared/api/timeSlots/types";
import i18n from "@/shared/config/i18n";

const statusOf = (error: unknown) =>
  (error as { response?: { status?: number } } | null)?.response?.status;

/** "Создано 180, пропущено 4 (уже есть в расписании)". */
export const describeBulkCreate = (result: BulkCreateSlotsResponse) => {
  const { created, skipped, skipped_slots: rows = [] } = result;

  if (!skipped) return i18n.t("schedule.bulk.done", { created });

  const past = rows.filter((row) => row.reason === "past").length;
  const overlap = rows.filter((row) => row.reason === "overlap").length;
  const reason =
    past && overlap
      ? i18n.t("schedule.bulk.reasonBoth", { past, overlap })
      : past
        ? i18n.t("schedule.bulk.reasonPast")
        : i18n.t("schedule.bulk.reasonOverlap");

  return i18n.t("schedule.bulk.doneSkipped", { created, skipped, reason });
};

const useSlotMutation = <Data, Variables>(
  mutationFn: (variables: Variables) => Promise<{ data: Data }>,
  {
    success,
    fallback,
    isBulk = false,
  }: {
    success: (data: Data) => string;
    fallback: string;
    isBulk?: boolean;
  },
) => {
  const queryClient = useQueryClient();
  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: [KEYS_TIME_SLOTS.timeSlots] });
    // Someone may have been booked meanwhile, or a lesson moved with its slot.
    queryClient.invalidateQueries({ queryKey: [KEYS_LESSONS.lessons] });
  };

  return useMutation<Data, unknown, Variables>({
    mutationFn: async (variables) => (await mutationFn(variables)).data,
    onSuccess: (data) => {
      refresh();
      toast.success(success(data));
    },
    onError: (error) => {
      const status = statusOf(error);

      // Booked or already deleted: the grid on the screen is out of date.
      if (status === 409 || status === 404) refresh();
      // The old backend has no bulk endpoints and answers "method not allowed".
      if (isBulk && (status === 404 || status === 405)) {
        toast.error(i18n.t("schedule.notSupported"));

        return;
      }
      toast.error(parseSlotError(error, i18n.t(fallback)).message);
    },
  });
};

export const useCreateTimeSlot = () =>
  useSlotMutation((data: TimeSlotRequest) => createTimeSlot(data), {
    success: () => i18n.t("schedule.slot.created"),
    fallback: "schedule.slot.saveError",
  });

export const useUpdateTimeSlot = () =>
  useSlotMutation(
    ({
      id,
      ...data
    }: { id: number } & Pick<TimeSlotRequest, "start_time" | "end_time">) =>
      updateTimeSlot(id, data),
    {
      success: () => i18n.t("schedule.slot.updated"),
      fallback: "schedule.slot.saveError",
    },
  );

export const useDeleteTimeSlot = () =>
  useSlotMutation((id: number) => deleteTimeSlot(id), {
    success: () => i18n.t("schedule.slot.deleted"),
    fallback: "schedule.slot.deleteError",
  });

export const useCreateTimeSlotsBulk = () =>
  useSlotMutation((data: BulkCreateSlotsRequest) => createTimeSlotsBulk(data), {
    success: describeBulkCreate,
    fallback: "schedule.bulk.error",
    isBulk: true,
  });

export const useDeleteTimeSlotsBulk = () =>
  useSlotMutation((data: BulkDeleteSlotsRequest) => deleteTimeSlotsBulk(data), {
    success: ({ deleted, skipped }) =>
      i18n.t(skipped ? "schedule.clear.doneSkipped" : "schedule.clear.done", {
        deleted,
        skipped,
      }),
    fallback: "schedule.clear.error",
    isBulk: true,
  });
