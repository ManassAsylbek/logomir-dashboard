export type LessonType = "online" | "offline";

export type LessonStatus = "scheduled" | "completed" | "cancelled" | string;

export interface Lesson {
  id: number;
  name: string | null;
  user: number | null;
  lesson_type: LessonType | string | null;
  lesson_status?: LessonStatus | null;
  description: string | null;
  record_file: string | null;
  user_tariff: number | null;
  time_slot: number | null;
  branch: number | null;
  branch_name: string | null;
  specialist_id: number | null;
  /** Expected from the backend (see docs/BACKEND_PROMPT.md); optional until then. */
  user_name?: string | null;
  specialist_name?: string | null;
  user_phone?: string | null;
  lessons_used?: number | null;
  lessons_total?: number | null;
  meet_link?: string | null;
  start_time: string | null;
  end_time: string | null;
  /**
   * Rescheduling is still allowed (2 hours before the start at the latest).
   * Absent on the old backend, which is not a refusal.
   */
  can_reschedule?: boolean;
  reschedule_deadline?: string | null;
  created_at: string | null;
  updated_at: string | null;
}

export interface CreateLessonRequest {
  name: string;
  user: number;
  lesson_type: LessonType;
  description?: string;
  user_tariff?: number;
  time_slot?: number;
  branch?: number;
}

export interface RescheduleLessonRequest {
  time_slot: number;
  /** Past the deadline; works for admin / manager only. */
  force?: true;
}

export interface ChangeLessonTypeRequest {
  lesson_type: LessonType;
  branch?: number;
}

export interface ChangeLessonBranchRequest {
  branch: number;
}

export interface BulkCreateLessonsRequest {
  user: number;
  user_tariff?: number;
  lesson_type: LessonType;
  branch?: number | null;
  time_slots: number[];
  name: string;
}

export interface BulkCreateLessonsResponse {
  created: number;
  lessons: Lesson[];
}

export interface LessonsListParams {
  page?: number;
  user?: number;
  lesson_type?: LessonType;
  lesson_status?: LessonStatus;
  branch?: number;
  page_size?: number;
  specialist?: number;
  start_time__gte?: string;
  start_time__lte?: string;
  time_slot__specialist?: number;
  time_slot__start_time__gte?: string;
  time_slot__start_time__lte?: string;
  ordering?: string;
  search?: string;
}

export interface LessonsListResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: Lesson[];
}
