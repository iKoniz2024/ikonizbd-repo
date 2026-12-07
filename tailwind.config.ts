import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#207BFF', // Crayola Blue
          hover: '#4EA5FF', // Cool Sky
          foreground: '#ffffff',
        },
        accent: {
          DEFAULT: '#4EA5FF', // Cool Sky
          hover: '#207BFF', // Crayola Blue
        },
        snow: '#F5F7FA', // Bright Snow
      },
      fontFamily: {
        sans: ['var(--font-body)', 'sans-serif'],
        body: ['var(--font-body)', 'sans-serif'],
        title: ['var(--font-heading)', 'var(--font-body)', 'sans-serif'],
        heading: ['var(--font-heading)', 'var(--font-body)', 'sans-serif'],
        display: ['var(--font-heading)', 'var(--font-body)', 'sans-serif'],
        badge: ['var(--font-badge)', 'sans-serif'],
      },
      keyframes: {
        'rise-in': {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'ticker-run': {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-33.3333%)' },
        },
        'cue-nod': {
          '0%, 100%': { transform: 'translateY(0)', opacity: '0.45' },
          '50%': { transform: 'translateY(5px)', opacity: '1' },
        },
      },
      animation: {
        'rise-in': 'rise-in 0.7s cubic-bezier(0.32, 0.72, 0, 1) forwards',
        'ticker-run': 'ticker-run 42s linear infinite',
        'cue-nod': 'cue-nod 1.5s cubic-bezier(0.32, 0.72, 0, 1) infinite',
      },
    },
  },
  plugins: [],
};

export default config;
