/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        background: "#09090B", // Zinc 950
        surface: "#18181B",    // Zinc 900
        elevated: "#27272A",   // Zinc 800
        border: "#27272A",     // Zinc 800
        "border-light": "#3F3F46", // Zinc 700
        
        primary: {
          DEFAULT: "#10B981",  // Emerald 500
          light: "#34D399",    // Emerald 400
          dark: "#059669",     // Emerald 600
          muted: "rgba(16, 185, 129, 0.15)",
        },
        
        danger: {
          DEFAULT: "#F43F5E",  // Rose 500
          light: "#FB7185",    // Rose 400
          dark: "#E11D48",     // Rose 600
          muted: "rgba(244, 63, 94, 0.15)",
        },
        
        warning: {
          DEFAULT: "#F59E0B",  // Amber 500
          light: "#FBBF24",    // Amber 400
          dark: "#D97706",     // Amber 600
          muted: "rgba(245, 158, 11, 0.15)",
        },
        
        info: {
          DEFAULT: "#3B82F6",    // Blue 500
          light: "#60A5FA",   // Blue 400
          dark: "#2563EB",    // Blue 600
          muted: "rgba(59, 130, 246, 0.15)",
        },

        text: {
          primary: "#F4F4F5",   // Zinc 100
          secondary: "#A1A1AA", // Zinc 400
          muted: "#71717A",     // Zinc 500
          dark: "#18181B",      // Zinc 900 (for light button overlays)
        }
      },
      spacing: {
        xs: "4px",
        sm: "8px",
        md: "16px",
        lg: "24px",
        xl: "32px",
        xxl: "48px",
      },
      borderRadius: {
        xs: "4px",
        sm: "8px",
        md: "12px",
        lg: "16px",
        xl: "24px",
        xxl: "32px",
      },
      boxShadow: {
        premium: "0 4px 20px -2px rgba(0, 0, 0, 0.5)",
        glow: "0 0 15px 2px rgba(16, 185, 129, 0.2)",
      }
    },
  },
  plugins: [],
}
