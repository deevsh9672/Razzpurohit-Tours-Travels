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
        navy: {
          50: "#EEF2F8",
          100: "#D5DFEE",
          200: "#AEC0DD",
          300: "#7E99C4",
          400: "#4F6FA3",
          500: "#2E4C80",
          600: "#1D3560",
          700: "#132444",
          800: "#0D1A33",
          900: "#091326",
          950: "#050B18",
        },
        gold: {
          50: "#FBF7EC",
          100: "#F5EBC9",
          200: "#EBD58E",
          300: "#DFBC54",
          400: "#D4A837",
          500: "#C59326",
          600: "#A4741B",
          700: "#7E5617",
          800: "#634318",
          900: "#4F3516",
        },
        ivory: {
          DEFAULT: "#FAF8F3",
          warm: "#F4EFE4",
          card: "#FFFFFF",
          border: "#E6DEC8",
        },
      },
      fontFamily: {
        display: ["var(--font-playfair)", "Georgia", "serif"],
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        hindi: ["var(--font-noto-devanagari)", "var(--font-inter)", "sans-serif"],
      },
      boxShadow: {
        royal: "0 20px 45px -15px rgba(9, 19, 38, 0.18)",
        "gold-glow": "0 8px 30px -6px rgba(197, 147, 38, 0.35)",
      },
      backgroundImage: {
        "royal-gradient": "linear-gradient(135deg, #091326 0%, #132444 55%, #1D3560 100%)",
        "gold-gradient": "linear-gradient(135deg, #DFBC54 0%, #C59326 50%, #A4741B 100%)",
      },
    },
  },
  plugins: [],
};

export default config;
