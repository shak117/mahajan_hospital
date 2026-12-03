/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        hospital: {
          white: "#FFFFFF",
          soft: "#F7F9FC",
          ice: "#DCEFFA",
          navy: "#142F46",
          muted: "#64788A",
          charcoal: "#142F46",
          light: "#EDF4FA",
          accent: "#0284C7", // medical blue accent
          "accent-dark": "#0369A1",
          purple: "#4C2A75",
          slate: "#4D6478",
          card: "#FFFFFF",
          border: "#E4EAF0"
        }
      },
      fontFamily: {
        sans: [
          '"Inter"',
          '"Manrope"',
          '-apple-system',
          'BlinkMacSystemFont',
          '"Segoe UI"',
          'Roboto',
          'sans-serif'
        ],
      },
      letterSpacing: {
        tighter: '-0.035em',
        tight: '-0.02em',
        refined: '-0.01em',
        wide: '0.05em',
        wider: '0.1em',
      },
      boxShadow: {
        'subtle': '0 1px 3px 0 rgba(16, 42, 67, 0.04), 0 1px 2px -1px rgba(16, 42, 67, 0.04)',
        'premium': '0 10px 30px -10px rgba(16, 42, 67, 0.08), 0 4px 6px -4px rgba(16, 42, 67, 0.03)',
        'floating': '0 20px 40px -15px rgba(16, 42, 67, 0.12)',
      }
    },
  },
  plugins: [],
}
