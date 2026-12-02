import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          950: '#0B0F14',
          900: '#111821',
          800: '#1B2430',
          700: '#2B3644',
          600: '#414E5E',
          500: '#5B6878',
          400: '#7D8998',
          300: '#A9B2BF',
          200: '#D3D9E1',
          100: '#E8ECF1',
          50: '#F4F6F9',
        },
        accent: {
          50: '#E9FBF2',
          100: '#D2F6E4',
          200: '#A6EDCA',
          300: '#6FE0AC',
          400: '#35CE8C',
          500: '#12B97A',
          600: '#089865',
          700: '#0A7A53',
          800: '#0B5F42',
          900: '#0A4C36',
        },
        signal: {
          500: '#2F6BFF',
          600: '#2158E0',
          50: '#EDF2FF',
        },
      },
      fontFamily: {
        sans: [
          'Pretendard Variable',
          'Pretendard',
          '-apple-system',
          'BlinkMacSystemFont',
          'Apple SD Gothic Neo',
          'Noto Sans CJK KR',
          'Malgun Gothic',
          'sans-serif',
        ],
      },
      boxShadow: {
        card: '0 1px 2px rgba(11, 15, 20, 0.04), 0 20px 40px -32px rgba(11, 15, 20, 0.35)',
        lift: '0 2px 6px rgba(11, 15, 20, 0.05), 0 26px 50px -30px rgba(11, 15, 20, 0.4)',
      },
      borderRadius: {
        '4xl': '1.75rem',
      },
      keyframes: {
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(6px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
      animation: {
        fadeUp: 'fadeUp 240ms ease-out both',
        shimmer: 'shimmer 1.4s linear infinite',
      },
    },
  },
  plugins: [],
};

export default config;
