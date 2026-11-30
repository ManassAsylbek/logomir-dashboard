import { AxiosResponse } from "axios";

import { requester } from "../axios";

export interface GoogleOauthStartResponse {
  authorization_url?: string;
  url?: string;
  redirect_url?: string;
}

export const startGoogleOauth = (): Promise<
  AxiosResponse<GoogleOauthStartResponse | string>
> => {
  return requester.get(`/activity/google/oauth2/start/`);
};

export interface GoogleStatus {
  connected: boolean;
  email?: string | null;
  connected_at?: string | null;
}

/** Updated backend only; an older one answers 404 (status unknown). */
export const getGoogleStatus = (): Promise<AxiosResponse<GoogleStatus>> =>
  requester.get(`/activity/google/status/`);
