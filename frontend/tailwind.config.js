/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx}",
    "./pages/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Fresh medical teal used for buttons, links and highlights across the app.
        brand: {
          50: "#ecfdf8",
          100: "#d0f9ee",
          200: "#a3f1de",
          300: "#67e3ca",
          400: "#2dcbb0",
          500: "#0eb39a",
          600: "#05917e",
          700: "#077467",
          800: "#0b5c53",
          900: "#0d4c45",
          950: "#022b28",
        },
        // Deep navy for headings, dark sections and contrast.
        ink: {
          DEFAULT: "#0b1a2e",
          soft: "#3b4a5e",
        },
        // Warm accent for small highlights.
        lime: { 200: "#e4f7a6", 300: "#d4f06b" },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "ui-sans-serif", "system-ui", "Segoe UI", "sans-serif"],
        serif: ["var(--font-serif)", "ui-serif", "Georgia", "serif"],
      },
      keyframes: {
        float: { "0%,100%": { transform: "translateY(0)" }, "50%": { transform: "translateY(-6px)" } },
        draw: { from: { strokeDashoffset: "400" }, to: { strokeDashoffset: "0" } },
      },
      animation: {
        float: "float 6s ease-in-out infinite",
        draw: "draw 2.4s ease-out forwards",
      },
      boxShadow: {
        soft: "0 1px 2px rgb(15 23 42 / 0.04), 0 4px 16px -4px rgb(15 23 42 / 0.08)",
        lift: "0 2px 4px rgb(15 23 42 / 0.04), 0 16px 40px -12px rgb(15 23 42 / 0.18)",
      },
    },
  },
  plugins: [],
};
