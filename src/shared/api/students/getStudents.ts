import { AxiosResponse } from "axios";

import { requester } from "../axios";

import { ChildHistoryResponse, Student, StudentsListResponse } from "./types";

/**
 * `search` needs `SearchFilter` (full_name, username, phone_number) on the
 * backend — see docs/BACKEND_PROMPT.md. Without it the param is ignored and
 * the page also filters locally.
 */
export const getStudents = (
  page?: number,
  search?: string,
  extra: { phone?: string; page_size?: number } = {},
): Promise<AxiosResponse<StudentsListResponse>> => {
  return requester.get<StudentsListResponse>(`/accounts/children/`, {
    params: { page, ...(search ? { search } : {}), ...extra },
  });
};

export const getStudent = (id: number): Promise<AxiosResponse<Student>> => {
  return requester.get<Student>(`/accounts/children/${id}/`);
};

export const getStudentHistory = (
  id: number,
  page = 1,
): Promise<AxiosResponse<ChildHistoryResponse>> => {
  return requester.get<ChildHistoryResponse>(`/accounts/children/${id}/history/`, {
    params: { page },
  });
};
