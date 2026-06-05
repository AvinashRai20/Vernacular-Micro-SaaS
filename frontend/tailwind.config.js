/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        dark: {
          bg: '#FAF9F6',     // Alabaster / Warm cream white
          card: '#FFFFFF',    // Pure white cards
          border: '#E2E8F0',  // Slate 200 light border
          text: '#0F172A',    // Slate 900 dark text
          muted: '#475569'    // Slate 600 muted text
        },
        brand: {
          primary: '#4F46E5',   // Royal Indigo
          secondary: '#D946EF', // Magenta/Pink
          accent: '#059669',    // Emerald green
          warning: '#D97706'    // Amber
        }
      },
      fontFamily: {
        sans: ['Outfit', 'Inter', 'sans-serif'],
      },
      animation: {
        'fade-in': 'fadeIn 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'slide-up': 'slideUp 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'pulse-glow': 'pulseGlow 2.5s infinite ease-in-out'
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' }
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(15px)' },
          '100%': { opacity: '1' },
          '100%': { opacity: '1', transform: 'translateY(0)' }
        },
        pulseGlow: {
          '0%, 100%': { opacity: '1', filter: 'brightness(1)' },
          '50%': { opacity: '0.85', filter: 'brightness(1.1)' }
        }
      }
    },
  },
  plugins: [],
}
