/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          yellow: '#F59E0B',
          dark: '#111827',
          card: '#1F2937',
          border: '#374151',
        },
        jcb: {
          yellow: '#FFD000',
          'yellow-dark': '#E6BB00',
          'yellow-light': '#FFF3CC',
          black: '#1A1A1A',
          navy: '#0F2444',
          'navy-light': '#1E3A5F',
          gray: '#F5F5F5',
          'gray-mid': '#E8E8E8',
          'gray-dark': '#6B7280',
        },
      },
    },
  },
  plugins: [],
};
