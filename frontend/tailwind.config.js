/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Nunito', 'sans-serif'],
        display: ['Clash Display', 'sans-serif'],
      },
      colors: {
        background: '#F7F8F9',
        navy: '#1E1B4B',
      },
      boxShadow: {
        soft: '0 20px 50px rgba(8, 112, 184, 0.07)',
        nav: '0 10px 30px rgba(0, 0, 0, 0.05)',
      }
    },
  },
  plugins: [require('@tailwindcss/typography')],
}
