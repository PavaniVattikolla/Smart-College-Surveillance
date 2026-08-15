/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        obsidian: {
          900: '#0b0f19',
          800: '#111827',
          700: '#1f2937',
          600: '#374151'
        },
        cyanGlow: '#00f2fe',
        emeraldGlow: '#10b981',
        roseAlert: '#f43f5e',
        amberWarn: '#f59e0b',
      }
    },
  },
  plugins: [],
}
