/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: '#0a0a0f',
        foreground: '#e8e8ed',
        card: {
          DEFAULT: '#12121a',
          foreground: '#e8e8ed'
        },
        primary: {
          DEFAULT: '#6366f1',
          foreground: '#ffffff'
        },
        secondary: {
          DEFAULT: '#1e1e2e',
          foreground: '#a0a0b0'
        },
        muted: {
          DEFAULT: '#1a1a24',
          foreground: '#71717a'
        },
        accent: {
          DEFAULT: '#22d3ee',
          foreground: '#0a0a0f'
        },
        border: '#2a2a3a',
        input: '#1e1e2e',
        ring: '#6366f1',
        success: '#22c55e',
        warning: '#eab308',
        destructive: {
          DEFAULT: '#ef4444',
          foreground: '#ffffff'
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace']
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'twinkle': 'twinkle 2s ease-in-out infinite',
      },
      keyframes: {
        twinkle: {
          '0%, 100%': { opacity: 0.3 },
          '50%': { opacity: 1 },
        }
      }
    },
  },
  plugins: [],
}
