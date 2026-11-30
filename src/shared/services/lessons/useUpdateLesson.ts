import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-hot-toast";

import { KEYS_LESSONS } from "../keys";

import {
  updateLesson,
  UpdateLessonRequest,
} from "@/shared/api/lessons/updateLesson";
import i18n from "@/shared/config/i18n";
import { getApiErrorMessage } from "@/shared/helpers/formatDjangoError";

export const useUpdateLesson = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateLessonRequest }) =>
      updateLesson(id, data).then((r) => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [KEYS_LESSONS.lessons] });
      toast.success(i18n.t("lessons.note.saved"));
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, i18n.t("lessons.note.saveError")));
    },
  });
};
