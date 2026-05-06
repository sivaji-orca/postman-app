/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/renderer/src/**/*.{js,ts,jsx,tsx}', './src/renderer/index.html'],
  theme: {
    extend: {
      colors: {
        pm: {
          bg:      '#0C0D12',
          bar:     '#0F1016',
          sidebar: '#11121A',
          surface: '#15161F',
          panel:   '#191A25',
          border:  '#1F2030',
          text:    '#7C7E99',
          muted:   '#4A4B63',
          white:   '#E6E7F0',
          orange:  '#FF6C37',
          green:   '#3FB950',
          red:     '#F85149',
          yellow:  '#D29922',
          blue:    '#58A6FF'
        }
      },
      keyframes: {
        'fade-in': { from: { opacity: '0', transform: 'translateY(4px)' }, to: { opacity: '1', transform: 'translateY(0)' } }
      },
      animation: { 'fade-in': 'fade-in 0.18s ease-out' }
    }
  },
  plugins: []
}
