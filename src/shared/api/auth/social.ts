import type { UserProfile } from "./me";

import { publicRequester } from "../axios";

/**
 * Google sign-in for clients (parent / student). Every call here goes
 * without Authorization: a stale token in the browser must not turn into 401.
 */

export interface SocialAuthenticated {
  status: "authenticated";
  access: string;
  refresh: string;
  role?: string;
  user?: Partial<UserProfile>;
}

export interface SocialProfileRequired {
  status: "profile_required";
  /** Lives 1 hour; keep it only in the modal's state. */
  signup_token: string;
  prefill?: { email?: string | null; name?: string | null };
}

export type SocialGoogleResponse = SocialAuthenticated | SocialProfileRequired;

export interface SocialCompleteRequest {
  signup_token: string;
  /** Parent's phone: 0555…, 555…, +996… — the server normalises it. */
  username: string;
  /** Child's name. */
  full_name: string;
  age: number;
  gender: "male" | "female";
  /** Only to link Google to an existing account with a password. */
  password?: string;
}

export const signInWithGoogle = (idToken: string) =>
  publicRequester.post<SocialGoogleResponse>("/accounts/social/google/", {
    id_token: idToken,
  });

export const completeSocialSignup = (data: SocialCompleteRequest) =>
  publicRequester.post<SocialAuthenticated>("/accounts/social/complete/", data);

/** SMS code to confirm a number held by an unverified account. */
export const sendSignupCode = (username: string) =>
  publicRequester.post("/accounts/validate-username/", { username });

/** SMS code to prove the number belongs to an existing client. */
export const sendLinkCode = (username: string) =>
  publicRequester.post("/accounts/password-reset-send/", { username });

export const checkSmsCode = (username: string, code: string) =>
  publicRequester.post("/accounts/validate-otp/", { username, code });
