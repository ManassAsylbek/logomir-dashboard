import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-hot-toast";

import { KEYS_CONSULTATIONS, KEYS_TIME_SLOTS } from "../keys";

import { updateConsultation } from "@/shared/api/consultations/updateConsultation";
import {
  ConsultationRequest,
  UpdateConsultationRequest,
} from "@/shared/api/consultations/types";
import { getApiErrorMessage } from "@/shared/helpers/formatDjangoError";

interface Variables extends UpdateConsultationRequest {
  id: number;
}

export const useUpdateConsultation = () => {
  const queryClient = useQueryClient();

  return useMutation<ConsultationRequest, any, Variables>({
    mutationFn: async ({ id, ...data }) => {
      const response = await updateConsultation(id, data);

      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [KEYS_CONSULTATIONS.list] });
      // A scheduled consultation books its slot, a rejected one frees it.
      queryClient.invalidateQueries({ queryKey: [KEYS_TIME_SLOTS.timeSlots] });
    },
    onError: (error: any) => {
      // Somebody else took the slot meanwhile: show the ones that are left.
      if (error?.response?.status === 409) {
        queryClient.invalidateQueries({
          queryKey: [KEYS_TIME_SLOTS.timeSlots],
        });
      }
      toast.error(getApiErrorMessage(error, "Не удалось обновить заявку"));
    },
  });
};
