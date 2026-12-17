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
          body: "#735744",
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
        serif: ["Georgia", "Cambria", "Times New Roman", "serif"],
        sans: ["system-ui", "-apple-system", "Segoe UI", "Roboto", "sans-serif"],
      },
      boxShadow: {
        warm: "0 10px 30px -10px rgba(175, 64, 14, 0.14)",
        card: "0 4px 18px -4px rgba(18, 57, 85, 0.08)",
        nav: "0 -4px 24px rgba(18, 57, 85, 0.08)",
      },
    },
  },
  plugins: [],
};

export default config;
