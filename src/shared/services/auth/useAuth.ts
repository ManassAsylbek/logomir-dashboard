import { useMutation, useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { toast } from "react-hot-toast";
import { useNavigate } from "react-router-dom";

import { KEYS_AUTH } from "../keys";

import { completeLogin } from "./completeLogin";

import { auth, LoginRequest } from "@/shared/api/auth/auth";
import { formatDjangoError } from "@/shared/helpers/formatDjangoError";
import i18n from "@/shared/config/i18n";

export const useAuth = (options?: { noRedirect?: boolean }) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: LoginRequest) => {
      try {
        const response = await auth(data);

        return response;
      } catch (error: unknown) {
        if (isAxiosError(error)) {
          throw new Error(formatDjangoError(error.response?.data));
        }

        throw new Error("Неизвестная ошибка");
      }
    },

    onSuccess: async (response) => {
      const { access, refresh } = response.data;
      const { home } = await completeLogin(queryClient, access, refresh);

      if (!options?.noRedirect) navigate(home);

      toast.success(i18n.t("auth.success"));
      queryClient.invalidateQueries({
        queryKey: [KEYS_AUTH.auth],
      });
    },

    onError: (error: unknown) => {
      if (error instanceof Error) {
        toast.error(error.message);
      } else {
        toast.error("Произошла неизвестная ошибка");
      }
    },
  });
};
