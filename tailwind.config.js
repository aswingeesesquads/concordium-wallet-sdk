/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f0f8ff',
          100: '#e0f2fe',
          500: '#007bff',
          600: '#0056b3',
          700: '#004085',
        },
        concordium: {
          purple: '#667eea',
          darkpurple: '#764ba2',
        }
      },
      animation: {
        'spin-slow': 'spin 1s linear infinite',
        'scale-in': 'scaleIn 0.5s ease-out',
        'pulse-dot': 'pulse 2s infinite',
      },
      keyframes: {
        scaleIn: {
          '0%': { transform: 'scale(0)' },
          '50%': { transform: 'scale(1.1)' },
          '100%': { transform: 'scale(1)' },
        }
      }
    },
  },
  plugins: [],
}



