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
          DEFAULT: '#5b4ddb',
          50: '#eeecfb',
          100: '#d4d0f7',
          200: '#b8b0f2',
          300: '#9c8fed',
          400: '#7e6ce6',
          500: '#5b4ddb',
          600: '#4c3fd0',
          700: '#3d32a8',
          800: '#2e2680',
          900: '#1f1a58',
        },
        brand: {
          50: '#f0f7ff',
          100: '#dbeafe',
          200: '#bfdbfe',
          300: '#93c5fd',
          400: '#60a5fa',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
        },
        success: '#4A7A59',
        warning: '#D4A373',
        danger: '#8B0000',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        serif: ['Playfair Display', 'Georgia', 'serif'],
      },
      boxShadow: {
        'soft-lg': '0 20px 50px -24px rgba(15, 23, 42, 0.45)',
      },
    },
  },
  plugins: [],
}
