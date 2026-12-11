import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}", "./components/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        fit: {
          orange: "#ff8c00",
          background: "#121212",
          card: "#232323",
          muted: "#9a9a9a",
        },
      },
      fontFamily: {
        display: ["Archivo Black", "Impact", "sans-serif"],
        sans: ["Inter", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
