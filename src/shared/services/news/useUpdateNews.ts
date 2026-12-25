import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-hot-toast";

import { KEYS_NEWS } from "../keys";

import { parseNewsError } from "./newsError";

import { updateNews } from "@/shared/api/news/updateNews";
import { UpdateNewsRequest } from "@/shared/api/news/types";

export const useUpdateNews = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: number;
      data: UpdateNewsRequest;
    }) => {
      const response = await updateNews(id, data);

      return response.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [KEYS_NEWS.news] });
      queryClient.invalidateQueries({
        queryKey: [KEYS_NEWS.newsItem(String(variables.id))],
      });
      toast.success("Новость успешно обновлена");
    },
    onError: (error) => {
      // Field errors are shown by the form itself.
      const { message } = parseNewsError(
        error,
        "Ошибка при обновлении новости",
      );

      if (message) toast.error(message);
    },
  });
};
