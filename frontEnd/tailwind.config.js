/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'eco-green': '#2E7D32',
        'primary': '#2E7D32',
        'primary-dark': '#1B5E20',
        'trust-blue': '#1976D2',
        'alert-amber': '#FFA000',
        'bg-base': '#F8F9FA',
      },
      fontFamily: {
        sans: ['Pretendard', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
