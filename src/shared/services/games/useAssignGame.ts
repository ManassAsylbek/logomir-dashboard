import { useMutation, useQueryClient } from "@tanstack/react-query";

import { KEYS_GAMES } from "../keys";

import { Game } from "@/shared/api/games/types";
import { updateGame } from "@/shared/api/games/updateGame";

type AssignGamePayload = {
  id: string;
  /** Everyone who should have the game, those who already have it included. */
  userIds: number[];
};

/** Homework: gives a game to students. The backend notifies the new ones. */
export const useAssignGame = () => {
  const queryClient = useQueryClient();

  return useMutation<Game, unknown, AssignGamePayload>({
    mutationFn: async ({ id, userIds }) => {
      const response = await updateGame(id, { allowed_users: userIds });

      return response.data;
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: [KEYS_GAMES.games] }),
  });
};

/** What the server said: 400 {"allowed_users": [...]} or 403 {"detail"}. */
export const getAssignError = (error: unknown): string | undefined => {
  const data = (
    error as {
      response?: { data?: { detail?: unknown; allowed_users?: unknown } };
    }
  )?.response?.data;
  const message = data?.allowed_users ?? data?.detail;

  if (Array.isArray(message)) return message.join(" ");

  return typeof message === "string" ? message : undefined;
};
