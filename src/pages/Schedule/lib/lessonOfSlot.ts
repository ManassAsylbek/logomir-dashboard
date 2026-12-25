import type { Lesson } from "@/shared/api/lessons/types";

/** time_slot → lesson. A cancelled lesson never hides the current one. */
export const mapLessonsBySlot = (lessons: Lesson[]) => {
  const map = new Map<number, Lesson>();

  lessons.forEach((lesson) => {
    if (lesson.time_slot == null) return;
    const known = map.get(lesson.time_slot);

    if (!known || known.lesson_status === "cancelled") {
      map.set(lesson.time_slot, lesson);
    }
  });

  return map;
};
