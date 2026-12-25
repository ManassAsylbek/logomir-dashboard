import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-hot-toast";

import { KEYS_NEWS } from "../keys";

import { parseNewsError } from "./newsError";

import { createNews } from "@/shared/api/news/createNews";
import { CreateNewsRequest } from "@/shared/api/news/types";

export const useCreateNews = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateNewsRequest) => {
      const response = await createNews(data);

      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [KEYS_NEWS.news] });
      toast.success("Новость успешно создана");
    },
    onError: (error) => {
      // Field errors are shown by the form itself.
      const { message } = parseNewsError(error, "Ошибка при создании новости");

      if (message) toast.error(message);
    },
  });
};
