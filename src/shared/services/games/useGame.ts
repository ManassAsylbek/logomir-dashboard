import { useQuery } from "@tanstack/react-query";

import { KEYS_GAMES } from "../keys";

import { getGame } from "@/shared/api/games/getGame";

/**
 * One game, always asked anew when it is opened: its student list is sent back
 * whole, so an old copy would take the game away from someone.
 */
export const useGame = (id?: string) => {
  return useQuery({
    queryKey: [KEYS_GAMES.game(id ?? "")],
    queryFn: async () => {
      const response = await getGame(id!);

      return response.data;
    },
    enabled: Boolean(id),
    staleTime: 0,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });
};
