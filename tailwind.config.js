/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: '#090B10',
        surfaceDark: '#121620',
        paper: '#F8F9FB',
        surfaceLight: '#EEF0F4',
        tealBrand: '#007796',
        tealBright: '#22C8E8',
        violetBrand: '#6D28D9',
        violetBright: '#A78BFA',
        goldBrand: '#9A6700',
        goldBright: '#F5C451',
      },
      fontFamily: {
        display: [
          '"Space Grotesk"',
          '"Noto Sans Devanagari"',
          '"Noto Sans Telugu"',
          '"Noto Sans Tamil"',
          '"Noto Sans Kannada"',
          'system-ui',
          'sans-serif',
        ],
        sans: [
          '"Inter"',
          '"Noto Sans Devanagari"',
          '"Noto Sans Telugu"',
          '"Noto Sans Tamil"',
          '"Noto Sans Kannada"',
          'system-ui',
          'sans-serif',
        ],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
    },
  },
  plugins: [],
};
