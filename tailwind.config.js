/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: '#07080D',
        surfaceDark: '#10131C',
        paper: '#F4F5F8',
        surfaceLight: '#E8EAF0',
        tealBrand: '#18B8D8',
        violetBrand: '#8B5CF6',
        goldBrand: '#F5C451',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
    },
  },
  plugins: [],
};
