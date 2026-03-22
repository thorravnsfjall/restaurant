/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        midnight: '#0B0B0D',
        ivory: '#F5F0E6',
        amber: {
          DEFAULT: '#C46A1A',
          dark: '#9E4420',
        },
        gold: '#B88A3B',
        charcoal: '#1C1C21',
        clay: '#6A4A3C',
        agave: '#556B4F',
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['Manrope', 'system-ui', 'sans-serif'],
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'amber-glow': 'radial-gradient(ellipse at center, rgba(196,106,26,0.15) 0%, transparent 70%)',
      },
      animation: {
        'fade-in': 'fadeIn 0.8s ease-out forwards',
        'fade-up': 'fadeUp 0.8s ease-out forwards',
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'shimmer': 'shimmer 2s linear infinite',
      },
      keyframes: {
        fadeIn: {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        fadeUp: {
          from: { opacity: '0', transform: 'translateY(24px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
      boxShadow: {
        'amber': '0 0 20px rgba(196, 106, 26, 0.3)',
        'amber-lg': '0 0 40px rgba(196, 106, 26, 0.4)',
        'gold': '0 0 20px rgba(184, 138, 59, 0.25)',
      },
      letterSpacing: {
        widest: '0.25em',
      },
    },
  },
  plugins: [],
};
