/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        display: ['"Playfair Display"', 'Georgia', 'serif'],
      },
      colors: {
        ivory: {
          50: '#FDFCF9',
          100: '#FAF8F3',
          200: '#F4F0E8',
          300: '#EAE4D7',
        },
        gold: {
          50: '#FEFCE8',
          100: '#FEF6C7',
          200: '#FDE88A',
          300: '#FCD64D',
          400: '#F5C428',
          500: '#E5AE12',
          600: '#C48E08',
        },
        lavender: {
          50: '#F5F3FF',
          100: '#EDE9FE',
          200: '#DDD6FE',
          300: '#C4B5FD',
          400: '#A78BFA',
          500: '#8B5CF6',
          600: '#7C3AED',
        },
        charcoal: {
          950: '#141312',
          900: '#1C1A18',
          800: '#2A2724',
          700: '#3D3935',
          600: '#57534E',
          500: '#78716C',
        },
      },
      boxShadow: {
        soft: '0 2px 12px -2px rgba(28, 26, 24, 0.05), 0 1px 4px -1px rgba(28, 26, 24, 0.03)',
        card: '0 10px 30px -10px rgba(28, 26, 24, 0.07), 0 2px 8px -2px rgba(28, 26, 24, 0.04)',
        float: '0 20px 50px -12px rgba(28, 26, 24, 0.16)',
        gold: '0 10px 24px -6px rgba(245, 196, 40, 0.48)',
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
        '4xl': '2rem',
      },
    },
  },
  plugins: [],
};

