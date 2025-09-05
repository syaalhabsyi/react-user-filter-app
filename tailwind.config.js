/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "#4f46e5", // nice indigo shade
        secondary: "#06b6d4", // cyan
        accent: "#f59e0b", // amber
      },
    },
  },
  darkMode: "class", //dark/light mode toggle
  plugins: [],
};
