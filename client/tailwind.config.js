/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: '#0A0A0F',
          soft: '#16161E',
          muted: '#1E1E2A',
        },
        accent: {
          DEFAULT: '#7C6FF7',
          bright: '#9D94FF',
        },
        brand: {
          amber: '#F0A05A',
          green: '#4ECBA3',
        },
      },
      fontFamily: {
        display: ['Instrument Serif', 'Georgia', 'serif'],
        sans: ['Plus Jakarta Sans', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
    },
  },
  plugins: [],
};
