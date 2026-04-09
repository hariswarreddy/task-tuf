import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      keyframes: {
        "calendar-flip": {
          "0%": { transform: "rotateX(0deg)", opacity: "1" },
          "50%": { transform: "rotateX(18deg)", opacity: "0.25" },
          "100%": { transform: "rotateX(0deg)", opacity: "1" }
        },
        "liquid-drift": {
          "0%": { transform: "translate3d(-3%, -2%, 0) scale(1)" },
          "50%": { transform: "translate3d(2%, 2%, 0) scale(1.06)" },
          "100%": { transform: "translate3d(-2%, 1%, 0) scale(1)" }
        }
      },
      animation: {
        "calendar-flip": "calendar-flip 0.28s ease",
        "liquid-drift": "liquid-drift 5.4s ease-in-out infinite"
      }
    }
  },
  plugins: []
};

export default config;
