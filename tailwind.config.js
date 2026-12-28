import { heroui } from "@heroui/theme";

/**
 * Palette of the «Логомир» mobile app — keep in sync with docs/DESIGN.md.
 * Blue is the brand and the main button, each section has its own pastel.
 */
const brand = {
  50: "#eaf4ff",
  100: "#d2e8ff",
  200: "#a6d3ff",
  300: "#66b8ff",
  400: "#3a97fb",
  500: "#1570ea",
  600: "#0f5fcd",
  700: "#0b51ae",
  800: "#08408a",
  900: "#003e71",
};

/** Done, paid, active. */
const success = {
  50: "#eafbf0",
  100: "#cdf6da",
  200: "#a6edbd",
  300: "#6fdd94",
  400: "#3fcb72",
  500: "#1eb95b",
  600: "#149148",
  700: "#0f7339",
  800: "#0c5727",
  900: "#08401c",
  DEFAULT: "#1eb95b",
  foreground: "#ffffff",
};

/** Block colours; `deep` is the text colour that goes on the same pastel. */
const pastel = {
  sky: "#8fd1ff",
  cyan: "#7ae4ee",
  peri: "#b4bdfe",
  blue: "#66b8ff",
  mint: "#8ae5d4",
  green: "#a6edbd",
  yellow: "#ffdb69",
  peach: "#ffb3a6",
  pink: "#ffa7d0",
  lilac: "#e9a9fa",
};

const deep = {
  sky: "#003e71",
  cyan: "#004a55",
  peri: "#252c90",
  blue: "#003366",
  mint: "#004f43",
  green: "#0c5727",
  yellow: "#5f3a00",
  peach: "#781a11",
  pink: "#701143",
  lilac: "#56106e",
};

/**
 * Colours as CSS variables with the blue theme as the fallback: the pink theme
 * (html[data-kid="girl"] in globals.css) only sets the variables.
 */
const asVars = (name, scale) =>
  Object.fromEntries(
    Object.entries(scale).map(([key, hex]) => [
      key,
      `var(--${name}-${key}, ${hex})`,
    ]),
  );

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
    "./node_modules/@heroui/theme/dist/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      screens: {
        xs: "480px",
      },
      fontFamily: {
        sans: [
          '"SF Pro Rounded"',
          "-apple-system",
          "BlinkMacSystemFont",
          '"Segoe UI"',
          "Roboto",
          "sans-serif",
        ],
      },
      colors: {
        brand: { ...asVars("brand", brand), DEFAULT: asVars("brand", brand)[500] },
        pastel: asVars("pastel", pastel),
        deep: asVars("deep", deep),
        ink: {
          DEFAULT: "#17191c",
          soft: "#2a2b2e",
          muted: "#6b7280",
        },
        canvas: "var(--canvas, #f0f6fd)",
      },
      boxShadow: {
        // Cards lie flat on the pale blue page, as in the app.
        card: "0 1px 2px rgba(0, 62, 113, 0.04)",
        "card-hover": "0 10px 24px -10px rgba(0, 62, 113, 0.22)",
        pop: "0 16px 40px -12px rgba(0, 62, 113, 0.28)",
        // The hard lower edge of a button; it goes down when pressed.
        key: "0 4px 0 var(--brand-700, #0b51ae)",
        "key-sm": "0 3px 0 var(--brand-700, #0b51ae)",
        "key-down": "0 1px 0 var(--brand-700, #0b51ae)",
        "key-light": "0 3px 0 var(--brand-100, #d2e8ff)",
        "key-light-down": "0 1px 0 var(--brand-100, #d2e8ff)",
      },
      keyframes: {
        scroll: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(6px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        bob: {
          "0%, 100%": { transform: "translateY(0) rotate(0deg)" },
          "50%": { transform: "translateY(-10px) rotate(1.5deg)" },
        },
        sway: {
          "0%, 100%": { transform: "rotate(-3deg)" },
          "50%": { transform: "rotate(3deg)" },
        },
        drift: {
          "0%, 100%": { transform: "translateX(0)" },
          "50%": { transform: "translateX(24px)" },
        },
      },
      animation: {
        scroll: "scroll 15s linear infinite",
        "fade-up": "fade-up .35s ease-out both",
        bob: "bob 5s ease-in-out infinite",
        sway: "sway 6s ease-in-out infinite",
        drift: "drift 14s ease-in-out infinite",
      },
    },
  },
  darkMode: "class",
  plugins: [
    heroui({
      layout: {
        radius: { small: "12px", medium: "16px", large: "20px" },
        borderWidth: { small: "1px", medium: "1px", large: "2px" },
      },
      themes: {
        light: {
          colors: {
            primary: { ...brand, DEFAULT: brand[500], foreground: "#ffffff" },
            success,
            focus: brand[500],
          },
        },
      },
    }),
  ],
};
