/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#161615",
        paper: "#F4F0E4",
        rust: "#7A2E1D",
      },
      fontFamily: {
        display: ["Georgia", "Iowan Old Style", "serif"],
        mono: ["JetBrains Mono", "Menlo", "Consolas", "monospace"],
      },
    },
  },
  plugins: [],
};
