/** Main API; the env var overrides it for local or staging builds. */
export const API_BASE_URL: string =
  import.meta.env.VITE_PUBLIC_API_BASE_URL || "https://api.logomir.org/api";

/**
 * Google Identity Services web client (project "logomir"). A public id, not
 * a secret; the env var overrides it for another Google Cloud project.
 */
export const GOOGLE_CLIENT_ID: string =
  import.meta.env.VITE_GOOGLE_CLIENT_ID ||
  "415440979718-7k1d3qe0cnrdrneaekeip6asrbnar3te.apps.googleusercontent.com";
