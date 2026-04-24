/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Manrope", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"],
      },
      colors: {
        bg: "#FAF9F7",
        surface: "#FFFFFF",
        "surface-alt": "#F4F1ED",
        border: "#EAE7E2",
        "text-primary": "#2D2A26",
        "text-secondary": "#8A8580",
        accent: "#7DC98F",
        "accent-green": "#7DC98F",
        "accent-blue": "#7AAFCA",
        "accent-purple": "#C4B5E0",
        "accent-orange": "#FFD93D",
        "accent-red": "#FF6B6B",
        warm: "#E8B89D",
        cool: "#9DB4C0",
      },
      borderRadius: {
        "2xl": "16px",
        "3xl": "24px",
      },
      boxShadow: {
        "card": "0 2px 12px rgba(45,42,38,0.06), 0 1px 3px rgba(45,42,38,0.04)",
        "card-hover": "0 8px 30px rgba(45,42,38,0.1), 0 2px 6px rgba(45,42,38,0.06)",
        "btn": "0 2px 8px rgba(107,203,119,0.3)",
        "btn-hover": "0 4px 16px rgba(107,203,119,0.4)",
      },
    },
  },
  plugins: [],
};