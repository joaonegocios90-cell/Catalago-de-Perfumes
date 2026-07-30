import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#fdf4f1",
          100: "#fbe6df",
          500: "#a9583f",
          600: "#8f4632",
          700: "#733a2a",
          900: "#3d1f16",
        },
      },
    },
  },
  plugins: [],
};

export default config;
