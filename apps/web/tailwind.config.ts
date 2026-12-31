import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#ecfdf5',
          100: '#d1fae5',
          200: '#a7f3d0',
          300: '#6ee7b7',
          400: '#34d399',
          500: '#10b981',
          600: '#059669',
          700: '#047857',
          800: '#065f46',
          900: '#064e3b',
          950: '#022c22',
        },
        gold: {
          300: '#fcd34d',
          400: '#fbbf24',
          500: '#f59e0b',
          600: '#d97706',
        },
      },
      fontFamily: {
        sans: ['var(--font-jakarta)', 'var(--font-hind)', 'system-ui', 'sans-serif'],
        display: ['var(--font-playfair)', 'var(--font-hind)', 'Georgia', 'serif'],
        bn: ['var(--font-hind)', 'var(--font-jakarta)', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 12px 40px rgba(2, 44, 34, 0.08)',
        card: '0 2px 14px rgba(15, 23, 42, 0.05)',
      },
    },
  },
  plugins: [],
};

export default config;
