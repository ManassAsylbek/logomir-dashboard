/** Main API; the env var overrides it for local or staging builds. */
export const API_BASE_URL: string =
  import.meta.env.VITE_PUBLIC_API_BASE_URL || "https://api.logomir.org/api";
