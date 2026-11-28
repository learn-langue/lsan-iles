/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'media',
  theme: {
    extend: {
      colors: {
        sand: { 50: '#f7f5f0', 100: '#efebe3', 200: '#e4ddd0' },
        dz: { DEFAULT: '#0f766e', light: '#ccfbf1', dark: '#115e59' },
        kab: { DEFAULT: '#c2410c', light: '#ffedd5', dark: '#9a3412' },
      },
      fontFamily: { sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'] },
      boxShadow: {
        soft: '0 1px 2px rgb(0 0 0 / .04), 0 8px 24px -12px rgb(0 0 0 / .14)',
        lift: '0 2px 4px rgb(0 0 0 / .05), 0 18px 40px -18px rgb(0 0 0 / .28)',
      },
      keyframes: {
        rise: { '0%': { transform: 'translateY(8px)', opacity: '0' }, '100%': { transform: 'translateY(0)', opacity: '1' } },
        pop: { '0%': { transform: 'scale(.9)', opacity: '0' }, '100%': { transform: 'scale(1)', opacity: '1' } },
        shake: { '0%,100%': { transform: 'translateX(0)' }, '25%': { transform: 'translateX(-6px)' }, '75%': { transform: 'translateX(6px)' } },
      },
      animation: { rise: 'rise .35s cubic-bezier(.2,.8,.2,1) both', pop: 'pop .25s ease-out', shake: 'shake .3s ease-in-out' },
    },
  },
  plugins: [],
};
