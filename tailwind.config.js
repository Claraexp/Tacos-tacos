/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      colors: {
        cyber: {
          cyan: '#06B6D4',
          blue: '#0EA5E9',
          purple: '#A855F7',
          pink: '#EC4899',
        },
      },
    },
  },
  plugins: [],
}

