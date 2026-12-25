import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-hot-toast";

import { KEYS_LESSONS, KEYS_TIME_SLOTS } from "../keys";

import { deleteLesson } from "@/shared/api/lessons/deleteLesson";

export const useDeleteLesson = () => {
  const queryClient = useQueryClient();

  return useMutation<void, any, number>({
    mutationFn: async (id) => {
      await deleteLesson(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [KEYS_LESSONS.lessons] });
      queryClient.invalidateQueries({ queryKey: [KEYS_TIME_SLOTS.timeSlots] });
      toast.success("Урок удалён");
    },
    onError: (error: any) => {
      const msg = error?.response?.data?.detail ?? "Не удалось удалить урок";

      toast.error(msg);
    },
  });
};
