/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#eef3f8',
          100: '#d6e3ee',
          200: '#aec7dd',
          300: '#84a8c9',
          400: '#5481a8',
          500: '#386488',
          600: '#284d6c',
          700: '#1d3a53',
          800: '#16293b',
          900: '#0f1d2a',
        },
        saffron: {
          500: '#FF9933',
        },
        indiagreen: {
          500: '#138808',
          600: '#0f6e06',
        },
        diffadd: {
          bg: '#e6f4ea',
          text: '#1a7431',
        },
        diffrem: {
          bg: '#fce8e6',
          text: '#b3261e',
        },
      },
      fontFamily: {
        sans: ['Inter', 'Noto Sans', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px 0 rgba(15, 29, 42, 0.06), 0 1px 3px 0 rgba(15, 29, 42, 0.08)',
      },
    },
  },
  plugins: [],
};
