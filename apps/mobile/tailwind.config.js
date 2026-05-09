/** @type {import('tailwindcss').Config} */
module.exports = {
  // Đảm bảo quét qua App.js, index.js và toàn bộ thư mục src
  content: [
    "./App.{js,jsx,ts,tsx}",
    "./index.{js,jsx,ts,tsx}",
    "./src/**/*.{js,jsx,ts,tsx}"
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {},
  },
  plugins: [],
}