/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        cream: {
          50: '#FFFBF4',
          100: '#FDF6EA',
          200: '#F8EEDB',
          300: '#F1E1C7',
          400: '#E7D3B4',
        },
        paper: '#FFFBF4',
        ink: {
          DEFAULT: '#263C35',
          soft: '#3E554C',
          muted: '#6D7C72',
          faint: '#98A49B',
        },
        coral: {
          DEFAULT: '#F47755',
          50: '#FEF1EC',
          100: '#FCE1D6',
          200: '#F9C3AF',
          300: '#F7A085',
          400: '#F47755',
          500: '#E85E3C',
          600: '#CE4A2B',
          700: '#A83C24',
        },
        mango: {
          DEFAULT: '#F6C96B',
          50: '#FEF8E9',
          100: '#FCEECB',
          200: '#F9DF9F',
          300: '#F6C96B',
          400: '#EBB347',
          500: '#D69A2E',
          600: '#A9741F',
        },
        sage: {
          DEFAULT: '#8DB7A0',
          50: '#F0F6F2',
          100: '#E1EDE5',
          200: '#C7DDCE',
          300: '#A9CBB6',
          400: '#8DB7A0',
          500: '#6C9B83',
          600: '#4F7A64',
          700: '#3B5D4D',
        },
        berry: {
          DEFAULT: '#E9A2B8',
          50: '#FCF1F5',
          100: '#F9E2EA',
          200: '#F2C7D5',
          300: '#E9A2B8',
          400: '#DD7E9B',
          500: '#C85F7F',
          600: '#A34663',
        },
        peach: {
          DEFAULT: '#FCE1CF',
          50: '#FFF8F3',
          100: '#FEF0E7',
          200: '#FCE1CF',
          300: '#F8CDB2',
        },
        brown: {
          DEFAULT: '#75432D',
          light: '#9A6247',
          faint: '#BC9280',
        },
        line: {
          DEFAULT: '#E8D8C0',
          soft: '#F0E5D4',
          strong: '#DCC7A8',
        },
      },
      fontFamily: {
        display: ['"DM Serif Display"', 'Georgia', 'serif'],
        sans: ['"DM Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        hand: ['Caveat', 'cursive'],
      },
      boxShadow: {
        card: '0 16px 40px -28px rgba(117, 67, 45, 0.45)',
        lift: '0 22px 48px -26px rgba(117, 67, 45, 0.42)',
        soft: '0 6px 18px -12px rgba(117, 67, 45, 0.35)',
        inset: 'inset 0 0 0 1px rgba(255,255,255,0.35)',
        nav: '0 -10px 30px -22px rgba(117, 67, 45, 0.55)',
      },
      borderRadius: {
        '4xl': '2rem',
        '5xl': '2.75rem',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px) rotate(var(--tw-rotate, 0deg))' },
          '50%': { transform: 'translateY(-7px) rotate(var(--tw-rotate, 0deg))' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        'soft-pulse': {
          '0%, 100%': { opacity: '0.55', transform: 'scale(1)' },
          '50%': { opacity: '0.15', transform: 'scale(1.6)' },
        },
        'slide-up': {
          from: { opacity: '0', transform: 'translateY(12px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'draw-line': {
          from: { strokeDashoffset: '320' },
          to: { strokeDashoffset: '0' },
        },
      },
      animation: {
        float: 'float 6s ease-in-out infinite',
        shimmer: 'shimmer 1.6s linear infinite',
        'soft-pulse': 'soft-pulse 2.4s ease-in-out infinite',
        'slide-up': 'slide-up 0.5s ease-out both',
        'draw-line': 'draw-line 1.2s ease-out forwards',
      },
    },
  },
  plugins: [],
}
