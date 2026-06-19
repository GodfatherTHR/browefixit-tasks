import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#fff5f0",
          100: "#ffe8df",
          200: "#ffd0bf",
          300: "#ffb89f",
          400: "#ff8360",
          500: "#ff4d1f",
          600: "#e0400f",
          700: "#c03500",
          800: "#9e2d00",
          900: "#7a2300",
        },
        ink: "#0a0a0a",
        paper: "#fafaf7",
        muted: "#6b6b6b",
        line: "#e5e5e0",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
export default config;
