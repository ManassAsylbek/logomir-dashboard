import type { Student } from "@/shared/api/students/types";

import {
  keepPreviousData,
  useInfiniteQuery,
  useQuery,
} from "@tanstack/react-query";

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

/** Students to choose from, page after page; a therapist gets only their own. */
export const useStudentOptions = (search: string) => {
  return useInfiniteQuery({
    queryKey: [KEYS_STUDENTS.students, "options", search],
    queryFn: async ({ pageParam }) =>
      (await getStudents(pageParam, search, { page_size: 30 })).data,
    initialPageParam: 1,
    getNextPageParam: (last, pages) =>
      last.next ? pages.length + 1 : undefined,
    placeholderData: keepPreviousData,
    staleTime: 1000 * 60,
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
