/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'sf-blue': '#003366', // South Forsyth royal blue
        'sf-black': '#000000',
        'sf-gray': '#808080',
        'skillsusa-red': '#DC143C', // SkillsUSA red accent
      },
    },
  },
  plugins: [],
}

