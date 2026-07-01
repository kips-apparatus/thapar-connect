/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Azure Blue Premium Palette
        azure: {
          50:  '#EFF6FF',
          100: '#E0F0FF',
          200: '#BFDBFE',
          300: '#93C5FD',
          400: '#60A5FA',
          500: '#007BFF',
          600: '#0062CC',
          700: '#0047A3',
          800: '#003380',
          900: '#001E57',
          950: '#000D2E',
        },
        // Charcoal Dark Scale
        charcoal: {
          50:  '#F5F5F5',
          100: '#E0E0E0',
          200: '#C0C0C0',
          300: '#909090',
          400: '#606060',
          500: '#404040',
          600: '#2A2A2A',
          700: '#1C1C1C',
          800: '#161616',
          900: '#0A0A0A',
        },
        // Accent gold for Trending
        gold: {
          300: '#FCD34D',
          400: '#FBBF24',
          500: '#F59E0B',
          600: '#D97706',
          700: '#B45309',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Playfair Display', 'Georgia', 'serif'],
      },
      boxShadow: {
        'card': '0 1px 4px rgba(0,0,0,0.06), 0 4px 16px rgba(0,0,0,0.04)',
        'card-hover': '0 4px 24px rgba(0,123,255,0.14), 0 1px 4px rgba(0,0,0,0.08)',
        'glow-blue': '0 0 28px rgba(0,123,255,0.4)',
        'glow-amber': '0 0 24px rgba(245,158,11,0.35)',
        'drawer': '-4px 0 40px rgba(0,0,0,0.18)',
      },
      animation: {
        'float': 'float 6s ease-in-out infinite',
        'pulse-slow': 'pulse 3s ease-in-out infinite',
        'slide-up': 'slideUp 0.3s ease-out',
        'fade-in': 'fadeIn 0.4s ease-out',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        slideUp: {
          from: { opacity: '0', transform: 'translateY(20px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          from: { opacity: '0' },
          to: { opacity: '1' },
        }
      },
      backdropBlur: {
        xs: '2px',
      }
    },
  },
  plugins: [],
}
