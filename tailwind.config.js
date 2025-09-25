/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'gene-on': '#10b981',
        'gene-off': '#6b7280',
        'gene-unknown': '#f59e0b',
        'activate': '#10b981',
        'repress': '#ef4444',
      }
    },
  },
  plugins: [],
}
