/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ash: {
          50: '#f4f4f2',
          100: '#e5e4e0',
          200: '#c9c7c0',
          300: '#a8a59c',
          400: '#86837b',
          500: '#6d6a63',
          600: '#57544e',
          700: '#413f3a',
          800: '#2b2a26',
          900: '#1a1917',
          950: '#100f0e',
        },
      },
      fontFamily: {
        sans: ['"IBM Plex Sans"', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'monospace'],
      },
    },
  },
  plugins: [],
};
