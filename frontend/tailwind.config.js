/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ledger: {
          bg: '#0B1220',
          surface: '#111A2E',
          surface2: '#182544',
          border: '#22304F',
          gold: '#D4AF37',
          goldSoft: '#F0D98C',
          teal: '#14B8A6',
          danger: '#EF4444',
          warning: '#F59E0B',
          success: '#22C55E',
          textMuted: '#8B98B8',
        },
      },
      fontFamily: {
        display: ['Sora', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
    },
  },
  plugins: [],
};
