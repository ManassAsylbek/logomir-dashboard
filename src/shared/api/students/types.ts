export interface StudentAttendance {
  attended: number;
  total: number;
  percent: number;
}

/** "3/10 · 30%" for the object form, the raw text for the string form. */
export const formatAttendance = (a: Student["attendance"]): string => {
  if (!a) return "—";
  if (typeof a === "string") return a;
  if (typeof a === "object" && "total" in a) {
    return `${a.attended ?? 0}/${a.total ?? 0} · ${Math.round(a.percent ?? 0)}%`;
  }

  return "—";
};

/** API sends "male"/"female" although the schema says "Male"/"Female". */
export const normalizeGender = (g?: string | null): "Male" | "Female" | null => {
  const v = (g ?? "").toLowerCase();

  return v === "male" ? "Male" : v === "female" ? "Female" : null;
};

export interface Student {
  id: number;
  username: string;
  full_name: string;
  phone_number: string;
  avatar: string | null;
  age: number;
  gender: "Male" | "Female" | string | null;
  tariff: number;
  is_child: boolean;
  roles: string;
  /** From GET /accounts/children/{id}/ (ChildDetail). */
  joined_at?: string | null;
  /** Updated backend name for the same date. */
  date_joined?: string | null;
  is_active?: boolean | null;
  /** Real API returns an object (the schema says string) — handle both. */
  attendance?: StudentAttendance | string | null;
  /** Expected from the backend (see docs/BACKEND_PROMPT.md); optional until then. */
  lessons_left?: number | null;
  next_lesson_at?: string | null;
}

/** GET /accounts/children/{id}/history/ — one purchase in the child's history. */
export interface ChildHistoryItem {
  id: number;
  date: string;
  lessons_count: string | number;
  amount_som: string | number;
}

export interface ChildHistoryResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: ChildHistoryItem[];
}

export interface StudentsListResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: Student[];
}
