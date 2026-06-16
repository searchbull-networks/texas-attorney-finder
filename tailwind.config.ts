import type { Config } from "tailwindcss";

/**
 * Tailwind v4 reads most theme tokens from globals.css (@theme).
 * This file documents and mirrors the brand palette for tooling/IDE support.
 */
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: "#1B3A5C",
        gold: "#C9A84C",
        surface: "#F8F9FA",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "Inter", "system-ui", "sans-serif"],
        heading: ["var(--font-heading)", "Playfair Display", "Georgia", "serif"],
      },
    },
  },
  plugins: [],
};

export default config;
