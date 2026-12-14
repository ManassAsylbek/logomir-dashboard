import type { Student } from "@/shared/api/students/types";

import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { KEYS_STUDENTS } from "../keys";

import {
  getStudent,
  getStudentHistory,
  getStudents,
} from "@/shared/api/students/getStudents";

export const useStudents = (page?: number, search?: string) => {
  return useQuery({
    queryKey: [KEYS_STUDENTS.students, page, search ?? ""],
    placeholderData: keepPreviousData,
    queryFn: async () => {
      const response = await getStudents(page, search);

      return response.data;
    },
    staleTime: 1000 * 60 * 5,
  });
};

/** `initial` — the row the user clicked in the list, shown while loading. */
export const useStudent = (id: number, initial?: Student | null) => {
  return useQuery({
    queryKey: [KEYS_STUDENTS.student(id)],
    enabled: Number.isFinite(id) && id > 0,
    initialData: initial ?? undefined,
    // The list row may lack detail fields; refetch right away.
    initialDataUpdatedAt: 0,
    retry: false,
    queryFn: async () => {
      const response = await getStudent(id);

      // ChildDetail has no username/gender — keep them from the list row.
      return { ...(initial ?? {}), ...response.data } as Student;
    },
  });
};

export const useStudentHistory = (
  id: number,
  page = 1,
  options: { enabled?: boolean } = {},
) => {
  return useQuery({
    queryKey: [KEYS_STUDENTS.student(id), "history", page],
    enabled: (options.enabled ?? true) && Number.isFinite(id) && id > 0,
    placeholderData: keepPreviousData,
    queryFn: async () => {
      const response = await getStudentHistory(id, page);

      return response.data;
    },
  });
};
