/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Montserrat', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      colors: {
        thuongHieu: {
          xanhDam: '#08345c',
          xanhChinh: '#004fad',
          xanhSang: '#2f88b8',
          xanhNhan: '#7dc2f0',
          camNoi: '#f7941d',
          vangAm: '#f4c758',
          doLogo: '#ec1921',
        },
      },
      boxShadow: {
        theNhe: '0 3px 10px rgba(8, 52, 92, 0.08)',
        theNoi: '0 18px 36px -10px rgba(8, 52, 92, 0.24), 0 6px 14px -6px rgba(0, 79, 173, 0.16)',
        theNoiToi: '0 20px 40px -12px rgba(0, 0, 0, 0.65), 0 0 0 1px rgba(125, 194, 240, 0.28)',
      },
    },
  },
  plugins: [],
};
