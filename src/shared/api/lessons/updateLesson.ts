import { AxiosResponse } from "axios";

import { requester } from "../axios";

import { Lesson } from "./types";

export interface UpdateLessonRequest {
  description?: string;
  /** Another slot = reschedule: 409 reschedule_too_late past the deadline. */
  time_slot?: number;
}

export const updateLesson = (
  id: number,
  data: UpdateLessonRequest,
): Promise<AxiosResponse<Lesson>> => {
  return requester.patch<Lesson>(`/activity/lessons/${id}/`, data);
};
