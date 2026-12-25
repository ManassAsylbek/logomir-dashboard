import { AxiosResponse } from "axios";

import { requester } from "../axios";

export interface Tariff {
  id: number;
  name: string;
  price: number;
  description: string;
  time: "one_time" | string;
  image: string;
  lesson_count: number;
  created_at: string;
  updated_at: string;
}

export interface UserProfile {
  id: number;
  username: string;
  full_name: string;
  phone_number: string;
  age: number;
  gender: "Male" | "Female" | string;
  avatar: string;
  is_child: boolean;
  tariff: Tariff;
  /** Backend RolesEnum: admin | manager | employee | child. */
  roles?: "admin" | "manager" | "employee" | "child" | string | null;
  /** Updated backend: normalised role. */
  role?: "student" | "therapist" | "admin" | string | null;
  date_joined?: string | null;
  /**
   * New backend: "all" — admin/manager see the whole centre and money;
   * "own" — a speech therapist (or a student) sees only their own data.
   * Absent on the old backend: fall back to the role (see getSeesAll).
   */
  scope?: "all" | "own" | null;
  /** New backend: the user's speech therapist profile id (lessons, slots). */
  specialist_id?: number | null;
  /**
   * May answer clients in the "Поддержка" section: admin, manager and staff
   * with `support_agent`. Absent on the old backend = no section.
   */
  can_answer_support?: boolean;
}

export const getMe = (): Promise<AxiosResponse<UserProfile>> => {
  return requester.get<UserProfile>(`/accounts/me/`);
};
