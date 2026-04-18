/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'teal-highlight': '#00B4A6',
        'amber-accent': '#F59E0B',
        'text-secondary': '#A8D5D1',
        'success': '#22C55E',
        'error': '#EF4444',
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [
    require("tailwindcss-animate"),
  ],
}
