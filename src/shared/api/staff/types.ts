/** Exact DB role of a staff account (`roles`). */
export type StaffDbRole = "admin" | "manager" | "employee";

/** Speech therapist profile bound to the account (lessons are booked on it). */
export interface StaffSpecialist {
  id: number;
  full_name: string | null;
  branch: number | null;
  branch_name: string | null;
}

/** GET /accounts/staff/ item (admin / manager only). */
export interface StaffMember {
  id: number;
  username: string;
  full_name: string | null;
  phone_number: string | null;
  roles: StaffDbRole | string | null;
  /** Server-computed: "admin" (admin, manager, superuser) or "therapist". */
  role: "admin" | "therapist" | string | null;
  is_active: boolean;
  is_superuser: boolean;
  has_password: boolean;
  specialist: StaffSpecialist | null;
  /** Gets support questions from clients; absent on the old backend. */
  support_agent?: boolean;
  created_at: string | null;
}

export interface StaffListResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: StaffMember[];
}

export interface StaffListParams {
  page?: number;
  page_size?: number;
  search?: string;
  /** Front role: admins + managers, or everyone else. */
  role?: "admin" | "therapist";
  roles?: StaffDbRole;
  is_active?: boolean;
  ordering?: string;
}

export interface CreateStaffRequest {
  /** Phone number or text login; a phone also enables SMS password reset. */
  username: string;
  full_name: string;
  password: string;
  roles: StaffDbRole;
  support_agent?: boolean;
}

export interface UpdateStaffRequest {
  username?: string;
  full_name?: string;
  roles?: StaffDbRole;
  /** false = blocked: login refused, issued tokens stop working. */
  is_active?: boolean;
  support_agent?: boolean;
}
