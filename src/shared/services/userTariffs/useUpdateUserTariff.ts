import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-hot-toast";

import { KEYS_STUDENTS, KEYS_USER_TARIFFS } from "../keys";

import {
  UpdateUserTariffRequest,
  UserTariff,
} from "@/shared/api/userTariffs/types";
import { updateUserTariff } from "@/shared/api/userTariffs/updateUserTariff";
import i18n from "@/shared/config/i18n";
import { getApiErrorMessage } from "@/shared/helpers/formatDjangoError";

interface Variables extends UpdateUserTariffRequest {
  id: number;
}

/** Changes the tariff of a student; payments and revenue stay as they are. */
export const useUpdateUserTariff = (userId: number) => {
  const queryClient = useQueryClient();

  return useMutation<UserTariff, unknown, Variables>({
    mutationFn: async ({ id, ...data }) =>
      (await updateUserTariff(id, data)).data,
    onSuccess: () => {
      [
        [KEYS_USER_TARIFFS.list, userId],
        [KEYS_STUDENTS.student(userId)],
        [KEYS_STUDENTS.students],
      ].forEach((queryKey) => queryClient.invalidateQueries({ queryKey }));
      toast.success(i18n.t("students.changeTariff.done"));
    },
    onError: (error) => {
      toast.error(
        getApiErrorMessage(error, i18n.t("students.changeTariff.error")),
      );
    },
  });
};
