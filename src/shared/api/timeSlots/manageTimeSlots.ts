import type {
  BulkCreateSlotsRequest,
  BulkCreateSlotsResponse,
  BulkDeleteSlotsRequest,
  BulkDeleteSlotsResponse,
  TimeSlot,
  TimeSlotRequest,
} from "./types";

import { requester } from "../axios";

const URL = "/accounts/logoped_slot/";

export const createTimeSlot = (data: TimeSlotRequest) =>
  requester.post<TimeSlot>(URL, data);

/** On a booked slot this moves the lesson too (2-hour rule, 409). */
export const updateTimeSlot = (
  id: number,
  data: Pick<TimeSlotRequest, "start_time" | "end_time">,
) => requester.patch<TimeSlot>(`${URL}${id}/`, data);

export const deleteTimeSlot = (id: number) =>
  requester.delete<void>(`${URL}${id}/`);

export const createTimeSlotsBulk = (data: BulkCreateSlotsRequest) =>
  requester.post<BulkCreateSlotsResponse>(`${URL}bulk/`, data);

/** Removes free slots only; booked ones come back in `skipped_ids`. */
export const deleteTimeSlotsBulk = (data: BulkDeleteSlotsRequest) =>
  requester.post<BulkDeleteSlotsResponse>(`${URL}bulk-delete/`, data);
