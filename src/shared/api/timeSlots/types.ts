export interface TimeSlot {
  id: number;
  specialist: number | null;
  start_time: string | null;
  end_time: string | null;
  is_booked: boolean | null;
  created_at?: string | null;
  updated_at?: string | null;
}

export interface TimeSlotsListParams {
  page?: number;
  specialist?: number;
  is_booked?: boolean;
  start_time__gte?: string;
  start_time__lte?: string;
  ordering?: string;
  /** 15 by default, 100 at most. */
  page_size?: number;
}

export interface TimeSlotsListResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: TimeSlot[];
}

export interface TimeSlotRequest {
  specialist: number;
  start_time: string;
  end_time: string;
}

/** Working hours, Bishkek time "HH:MM"; lunch is the gap between intervals. */
export interface SlotInterval {
  start: string;
  end: string;
}

export interface BulkCreateSlotsRequest {
  specialist: number;
  /** YYYY-MM-DD, both ends included, 62 days at most. */
  date_from: string;
  date_to: string;
  /** 1 — Monday … 7 — Sunday. */
  weekdays: number[];
  intervals: SlotInterval[];
  /** Minutes, 10–240. */
  duration: number;
  /** Minutes, 0–120. */
  break_minutes: number;
}

export interface BulkCreateSlotsResponse {
  created: number;
  skipped: number;
  slots: TimeSlot[];
  skipped_slots: {
    start_time: string;
    end_time: string;
    reason: "overlap" | "past" | string;
  }[];
}

export interface BulkDeleteSlotsRequest {
  specialist: number;
  date_from: string;
  date_to: string;
  weekdays?: number[];
}

export interface BulkDeleteSlotsResponse {
  deleted: number;
  /** Booked slots, they stay. */
  skipped: number;
  deleted_ids: number[];
  skipped_ids: number[];
}
