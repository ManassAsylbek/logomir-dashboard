import type {
  CreateStaffRequest,
  StaffListParams,
  StaffListResponse,
  StaffMember,
  UpdateStaffRequest,
} from "./types";

import { requester } from "../axios";

export * from "./types";

export const getStaff = (params: StaffListParams = {}) =>
  requester.get<StaffListResponse>("/accounts/staff/", { params });

export const createStaff = (data: CreateStaffRequest) =>
  requester.post<StaffMember>("/accounts/staff/", data);

export const updateStaff = (id: number, data: UpdateStaffRequest) =>
  requester.patch<StaffMember>(`/accounts/staff/${id}/`, data);

export const setStaffPassword = (id: number, password: string) =>
  requester.post<{ detail: string }>(`/accounts/staff/${id}/set-password/`, {
    password,
  });
