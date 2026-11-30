import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-hot-toast";

import { updateConsultation } from "@/shared/api/consultations/updateConsultation";
import {
  ConsultationRequest,
  UpdateConsultationRequest,
} from "@/shared/api/consultations/types";

import { KEYS_CONSULTATIONS } from "../keys";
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
    },
    onError: (error: any) => {
      toast.error(getApiErrorMessage(error, "Не удалось обновить заявку"));
    },
  });
};
