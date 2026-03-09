/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sora: ['Sora', 'sans-serif'],
        inter: ['Inter', 'sans-serif'],
      },
      colors: {
        void: '#020208',
        nebula: '#0d0d1a',
        'accent-blue': '#4f8ef7',
        'accent-violet': '#8b5cf6',
        'accent-cyan': '#22d3ee',
        'glass-white': 'rgba(255,255,255,0.06)',
      },
      backdropBlur: {
        xs: '2px',
      },
    },
  },
  plugins: [],
}
