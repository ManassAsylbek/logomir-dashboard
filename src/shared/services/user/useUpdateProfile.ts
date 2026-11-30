import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  updateProfile,
  UpdateProfileRequest,
} from "@/shared/api/auth/updateProfile";
import { KEYS_USER } from "../keys";
import { toast } from "react-hot-toast";
import i18n from "@/shared/config/i18n";
import { getApiErrorMessage } from "@/shared/helpers/formatDjangoError";

export const useUpdateProfile = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: UpdateProfileRequest) => {
      const response = await updateProfile(data);
      return response.data;
    },
    onSuccess: (user) => {
      queryClient.setQueryData([KEYS_USER.user], user);
      queryClient.invalidateQueries({ queryKey: [KEYS_USER.user] });
      toast.success(i18n.t("settings.saved"));
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, i18n.t("settings.saveError")));
    },
  });
};
