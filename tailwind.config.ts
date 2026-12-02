import type { Config } from "tailwindcss";

export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        mit: { blue: "#003882" },
      },
    },
  },
  plugins: [],
} satisfies Config;