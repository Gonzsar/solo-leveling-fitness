import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        rajdhani: ['Rajdhani', 'sans-serif'],
        cormorant: ['"Cormorant Garamond"', 'serif'],
      },
      colors: {
        cyan: {
          glow: '#6df',
          mid: '#2af',
          deep: '#26f',
        },
        rank: {
          E: '#9aa',
          D: '#3c8',
          C: '#39f',
          B: '#a3f',
          A: '#f93',
          S: '#f43',
          M: '#a0f', // Monarca
        },
      },
      boxShadow: {
        'glow-cyan': '0 0 12px rgba(40,170,255,0.5)',
        'glow-violet': '0 0 16px rgba(160,60,255,0.6)',
      },
    },
  },
  plugins: [],
} satisfies Config;
