import { AxiosResponse } from "axios";

import { requester } from "../axios";

import { GamesListResponse } from "./types";

export const getGames = (
  page?: number,
): Promise<AxiosResponse<GamesListResponse>> => {
  return requester.get<GamesListResponse>(`/web-admin/games/`, {
    // Without it a game jumps to the end of the list after every change.
    params: { page, ordering: "name" },
  });
};
