/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['DM Sans', 'sans-serif'],
        display: ['Manrope', 'sans-serif'],
      },
      colors: {
        background: '#F5F7FB',
        navy: '#18263B',
        accent: '#526CF5',
        'accent-soft': '#EEF1FF',
      },
      boxShadow: {
        soft: '0 12px 32px rgba(24, 38, 59, 0.055)',
        nav: '0 8px 24px rgba(24, 38, 59, 0.06)',
        panel: '0 20px 60px rgba(24, 38, 59, 0.10)',
      }
    },
  },
  plugins: [require('@tailwindcss/typography')],
}
