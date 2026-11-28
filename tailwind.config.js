/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: { extend: { colors: { studio: { ink: '#090a12', panel: '#141626', violet: '#9585ff' } } } },
  plugins: []
};