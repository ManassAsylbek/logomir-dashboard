/** Pastel blocks of the app: background + the text colour that reads on it. */
export type PastelTone =
  | "sky"
  | "cyan"
  | "peri"
  | "blue"
  | "mint"
  | "green"
  | "yellow"
  | "peach"
  | "pink"
  | "lilac";

export const PASTEL: Record<PastelTone, string> = {
  sky: "bg-pastel-sky text-deep-sky",
  cyan: "bg-pastel-cyan text-deep-cyan",
  peri: "bg-pastel-peri text-deep-peri",
  blue: "bg-pastel-blue text-deep-blue",
  mint: "bg-pastel-mint text-deep-mint",
  green: "bg-pastel-green text-deep-green",
  yellow: "bg-pastel-yellow text-deep-yellow",
  peach: "bg-pastel-peach text-deep-peach",
  pink: "bg-pastel-pink text-deep-pink",
  lilac: "bg-pastel-lilac text-deep-lilac",
};

/** Only the text colour: for blocks whose background is a separate layer. */
export const PASTEL_TEXT: Record<PastelTone, string> = {
  sky: "text-deep-sky",
  cyan: "text-deep-cyan",
  peri: "text-deep-peri",
  blue: "text-deep-blue",
  mint: "text-deep-mint",
  green: "text-deep-green",
  yellow: "text-deep-yellow",
  peach: "text-deep-peach",
  pink: "text-deep-pink",
  lilac: "text-deep-lilac",
};

/** Only the background: for that separate layer. */
export const PASTEL_BG: Record<PastelTone, string> = {
  sky: "bg-pastel-sky",
  cyan: "bg-pastel-cyan",
  peri: "bg-pastel-peri",
  blue: "bg-pastel-blue",
  mint: "bg-pastel-mint",
  green: "bg-pastel-green",
  yellow: "bg-pastel-yellow",
  peach: "bg-pastel-peach",
  pink: "bg-pastel-pink",
  lilac: "bg-pastel-lilac",
};

/**
 * Colour of an admin section: the header and the menu item share it, like the
 * tabs of the app. By the first part of the path.
 */
const SECTIONS: Record<string, PastelTone> = {
  dashboard: "sky",
  "consultation-requests": "cyan",
  support: "mint",
  "client-booking": "peri",
  "scheduled-lessons": "blue",
  schedule: "cyan",
  students: "mint",
  "payment-requests": "yellow",
  achievements: "yellow",
  news: "mint",
  presentations: "peri",
  games: "blue",
  therapists: "peach",
  staff: "peri",
  settings: "sky",
};

export const getSectionTone = (pathname: string): PastelTone =>
  SECTIONS[pathname.split("/")[1] ?? ""] ?? "sky";
