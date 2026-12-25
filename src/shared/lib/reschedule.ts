import type { Lesson } from "@/shared/api/lessons/types";

/** 409 of reschedule, lesson PATCH with a new slot and moving a booked slot. */
export const isRescheduleTooLate = (error: unknown) => {
  const res = (
    error as { response?: { status?: number; data?: { code?: unknown } } }
  )?.response;

  return res?.status === 409 && res.data?.code === "reschedule_too_late";
};

/**
 * The deadline has passed: the server said so, or it passed while the page
 * was open. An old backend sends neither field, and that is not a refusal.
 */
export const isRescheduleClosed = (
  lesson: Pick<Lesson, "can_reschedule" | "reschedule_deadline">,
  now: number = Date.now(),
) => {
  if (lesson.can_reschedule === false) return true;
  const deadline = lesson.reschedule_deadline
    ? Date.parse(lesson.reschedule_deadline)
    : NaN;

  return deadline < now;
};
