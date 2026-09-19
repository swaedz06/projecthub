/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        background: '#07090D',
        surface: {
          DEFAULT: '#0B0F15',
          1: '#0B0F15',
          2: '#10151D',
          3: '#151B24',
        },
        border: {
          DEFAULT: '#202735',
          subtle: '#19202D',
          glow: 'rgba(99, 102, 241, 0.25)',
        },
        primary: {
          DEFAULT: '#6366F1',
          hover: '#4F46E5',
          light: '#818CF8',
          glow: 'rgba(99, 102, 241, 0.15)',
        },
        secondary: {
          DEFAULT: '#8B5CF6',
          hover: '#7C3AED',
          light: '#A78BFA',
        },
        success: {
          DEFAULT: '#10B981',
          dark: '#065F46',
          glow: 'rgba(16, 185, 129, 0.15)',
        },
        warning: {
          DEFAULT: '#F59E0B',
          dark: '#78350F',
          glow: 'rgba(245, 158, 11, 0.15)',
        },
        error: {
          DEFAULT: '#EF4444',
          dark: '#7F1D1D',
          glow: 'rgba(239, 68, 68, 0.15)',
        },
        info: {
          DEFAULT: '#06B6D4',
          dark: '#164E63',
          glow: 'rgba(6, 182, 212, 0.15)',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      boxShadow: {
        'card': '0 4px 20px -2px rgba(0, 0, 0, 0.5), 0 0 0 1px #202735',
        'card-hover': '0 8px 30px -4px rgba(0, 0, 0, 0.7), 0 0 0 1px rgba(99, 102, 241, 0.4)',
        'glow-primary': '0 0 25px rgba(99, 102, 241, 0.25)',
      },
      keyframes: {
        'fade-in': {
          '0%': { opacity: '0', transform: 'translateY(4px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.15s ease-out forwards',
      }
    },
  },
  plugins: [],
}
