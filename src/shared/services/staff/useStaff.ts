import type {
  CreateStaffRequest,
  StaffListParams,
  UpdateStaffRequest,
} from "@/shared/api/staff";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { KEYS_SPECIALISTS, KEYS_STAFF } from "../keys";

import {
  createStaff,
  getStaff,
  setStaffPassword,
  updateStaff,
} from "@/shared/api/staff";

/** The backend hasn't shipped /accounts/staff/ yet (404) — not an outage. */
export const isStaffApiMissing = (error: unknown) => {
  const status = (error as { response?: { status?: number } })?.response
    ?.status;

  return status === 404 || status === 405;
};

export const useStaffList = (
  params: StaffListParams = {},
  options: { enabled?: boolean } = {},
) =>
  useQuery({
    queryKey: [KEYS_STAFF.staff, params],
    queryFn: async () => (await getStaff(params)).data,
    placeholderData: keepPreviousData,
    enabled: options.enabled ?? true,
    // A missing endpoint won't appear on retry.
    retry: (count, error) => !isStaffApiMissing(error) && count < 2,
    staleTime: 60_000,
  });

const useInvalidateStaff = () => {
  const queryClient = useQueryClient();

  return () => {
    queryClient.invalidateQueries({ queryKey: [KEYS_STAFF.staff] });
    // The therapists page shows which account a profile is bound to.
    queryClient.invalidateQueries({ queryKey: [KEYS_SPECIALISTS.specialists] });
  };
};

export const useCreateStaff = () => {
  const invalidate = useInvalidateStaff();

  return useMutation({
    mutationFn: async (data: CreateStaffRequest) =>
      (await createStaff(data)).data,
    onSuccess: invalidate,
  });
};

export const useUpdateStaff = () => {
  const invalidate = useInvalidateStaff();

  return useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: number;
      data: UpdateStaffRequest;
    }) => (await updateStaff(id, data)).data,
    onSuccess: invalidate,
  });
};

export const useSetStaffPassword = () =>
  useMutation({
    mutationFn: async ({ id, password }: { id: number; password: string }) =>
      (await setStaffPassword(id, password)).data,
  });
