import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/data/**/*.{js,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          50: "#EEF2FF",
          100: "#E0E7FF",
          200: "#C7D2FE",
          300: "#A5B4FC",
          400: "#818CF8",
          500: "#3B4F9E",
          600: "#1E3A8A",
          700: "#1B3478",
          800: "#142860",
          900: "#0A1628",
          950: "#060D1F",
        },
        gold: {
          50: "#FFFBEB",
          100: "#FEF3C7",
          200: "#FDE68A",
          300: "#FCD34D",
          400: "#FBBF24",
          500: "#C8A84B",
          600: "#B7961F",
          700: "#926B0E",
          800: "#6B4E0A",
          900: "#3D2C04",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        display: ["Inter", "system-ui", "sans-serif"],
      },
      backgroundImage: {
        "hero-gradient":
          "linear-gradient(135deg, #EEF2FF 0%, #E0E7FF 40%, #F0F6FF 100%)",
        "section-gradient": "linear-gradient(180deg, #F8FAFC 0%, #FFFFFF 100%)",
        "navy-gradient":
          "linear-gradient(135deg, #0A1628 0%, #1B3478 60%, #1E3A8A 100%)",
        "gold-gradient": "linear-gradient(135deg, #C8A84B 0%, #FBBF24 100%)",
        "card-gradient": "linear-gradient(145deg, #FFFFFF 0%, #F8FAFC 100%)",
      },
      boxShadow: {
        card: "0 4px 24px -4px rgba(14, 30, 80, 0.08), 0 1px 4px rgba(14, 30, 80, 0.04)",
        "card-hover":
          "0 16px 40px -8px rgba(14, 30, 80, 0.16), 0 4px 12px rgba(14, 30, 80, 0.08)",
        navy: "0 8px 32px -8px rgba(10, 22, 40, 0.35)",
        gold: "0 8px 24px -6px rgba(200, 168, 75, 0.40)",
        button: "0 4px 16px -4px rgba(30, 58, 138, 0.40)",
        "inner-light": "inset 0 1px 0 rgba(255,255,255,0.15)",
      },
      borderRadius: {
        "4xl": "2rem",
        "5xl": "2.5rem",
      },
      animation: {
        "fade-up": "fadeUp 0.6s ease-out both",
        "fade-in": "fadeIn 0.5s ease-out both",
        "slide-left": "slideLeft 0.6s ease-out both",
        "pulse-slow": "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        float: "float 6s ease-in-out infinite",
      },
      keyframes: {
        fadeUp: {
          "0%": { opacity: "0", transform: "translateY(24px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideLeft: {
          "0%": { opacity: "0", transform: "translateX(32px)" },
          "100%": { opacity: "1", transform: "translateX(0)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-12px)" },
        },
      },
      transitionTimingFunction: {
        smooth: "cubic-bezier(0.4, 0, 0.2, 1)",
      },
    },
  },
  plugins: [],
};

export default config;
