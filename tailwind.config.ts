import type { Config } from 'tailwindcss'

export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        bg: {
          base: '#0f1117',
          card: '#1a1d27',
          elevated: '#222535',
        },
        border: {
          DEFAULT: '#2a2d3e',
          light: '#363a52',
        },
        text: {
          primary: '#e2e8f0',
          secondary: '#8892a4',
          muted: '#4a5568',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
    },
  },
  plugins: [],
} satisfies Config
