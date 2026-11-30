import { heroui } from "@heroui/theme";

/**
 * Brand palette — keep in sync with docs/DESIGN.md.
 * Green (#22bb79) is the brand colour, ink (#1c1d1f) is the dark surface
 * (sidebar, primary buttons), mint is the soft accent used on the landing.
 */
const brand = {
  50: "#e8f8f0",
  100: "#c6eedb",
  200: "#99debb",
  300: "#70d1a1",
  400: "#4ac68d",
  500: "#22bb79",
  600: "#1da969",
  700: "#178f57",
  800: "#127546",
  900: "#0a5130",
  DEFAULT: "#22bb79",
  foreground: "#ffffff",
};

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
        "mint-light": "#CFF2E8",
        brand,
        ink: {
          DEFAULT: "#1c1d1f",
          soft: "#2a2b2e",
          muted: "#6b7280",
        },
        canvas: "#f5f6f4",
      },
      boxShadow: {
        // Soft layered shadows for cards and popovers.
        card: "0 1px 2px rgba(16, 24, 40, 0.04), 0 1px 3px rgba(16, 24, 40, 0.04)",
        "card-hover":
          "0 4px 12px -2px rgba(16, 24, 40, 0.08), 0 2px 4px -2px rgba(16, 24, 40, 0.04)",
        pop: "0 12px 32px -8px rgba(16, 24, 40, 0.18)",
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
      },
      animation: {
        scroll: "scroll 15s linear infinite",
        "fade-up": "fade-up .35s ease-out both",
      },
    },
  },
  darkMode: "class",
  plugins: [
    heroui({
      layout: {
        radius: { small: "10px", medium: "14px", large: "20px" },
        borderWidth: { small: "1px", medium: "1px", large: "2px" },
      },
      themes: {
        light: {
          colors: {
            // `color="primary"` and `color="success"` both mean brand green.
            primary: brand,
            success: brand,
            focus: brand.DEFAULT,
          },
        },
      },
    }),
  ],
};
