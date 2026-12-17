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
        yn: {
          heading: "#123955",
          body: "#5C4435",
          link: "#AF400E",
          surface: "#FFF8EE",
          card: "#FFFFFF",
          cream: "#FFF2CD",
          peach: "#FFDAC0",
          amber: "#FFAC00",
          orange: "#F66709",
          deep: "#DA4008",
          actionStart: "#E65A0B",
          actionEnd: "#BB330B",
        },
      },
      fontFamily: {
        serif: ["var(--font-display)", "Georgia", "serif"],
        sans: [
          "var(--font-sans)",
          '"Noto Sans Myanmar"',
          "Pyidaungsu",
          "system-ui",
          "-apple-system",
          "sans-serif",
        ],
      },
      boxShadow: {
        warm: "0 12px 26px -10px rgba(175, 64, 14, 0.24)",
        card: "0 4px 16px -6px rgba(18, 57, 85, 0.08)",
        nav: "0 -4px 20px rgba(18, 57, 85, 0.07)",
      },
    },
  },
  plugins: [],
};

export default config;
