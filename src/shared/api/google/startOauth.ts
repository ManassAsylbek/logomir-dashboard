import { AxiosResponse } from "axios";

import { requester } from "../axios";

export interface GoogleOauthStartResponse {
  authorization_url?: string;
  url?: string;
  redirect_url?: string;
}

/**
 * `returnTo` — the full frontend URL Google sends the user back to, with
 * `?google=connected` or `?google=error&reason=…` appended by the backend.
 * Its host must be on the backend's CORS list, otherwise it is ignored.
 */
export const startGoogleOauth = (
  returnTo?: string,
): Promise<AxiosResponse<GoogleOauthStartResponse | string>> => {
  return requester.get(`/activity/google/oauth2/start/`, {
    params: returnTo ? { return_to: returnTo } : undefined,
  });
};

export interface GoogleStatus {
  connected: boolean;
  email?: string | null;
  connected_at?: string | null;
}

/** Updated backend only; an older one answers 404 (status unknown). */
export const getGoogleStatus = (): Promise<AxiosResponse<GoogleStatus>> =>
  requester.get(`/activity/google/status/`);
