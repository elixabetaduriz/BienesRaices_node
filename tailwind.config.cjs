/** @type {import('tailwindcss').Config} */
export default {
  content: ['./views/**/*.pug'], //todos los archivos .pug
  safelist: [
    'bg-red-600',
    'bg-green-600'
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}

