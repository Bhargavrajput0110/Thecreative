/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        editorial: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        serif: [
          '-apple-system',
          'BlinkMacSystemFont',
          '"SF Pro Display"',
          '"Inter"',
          '"Helvetica Neue"',
          'Arial',
          'sans-serif',
        ],
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: [
          '-apple-system',
          'BlinkMacSystemFont',
          '"SF Pro Text"',
          '"SF Pro Display"',
          '"Inter"',
          '"Helvetica Neue"',
          'Arial',
          'sans-serif',
        ],
      },
      colors: {
        ink: '#0A0A0A',
        'ink-muted': '#525252',
        paper: '#FFFFFF',
        'paper-soft': '#F7F7F5',
        hairline: '#E5E5E5',
        ink: '#0E0E0E',
        'ink-muted': '#6E6E73',
        paper: '#FAF9F6',
        'paper-soft': '#F3F1EC',
        hairline: 'rgba(14, 14, 14, 0.1)',
      },
    },
  },
  plugins: [],
};
