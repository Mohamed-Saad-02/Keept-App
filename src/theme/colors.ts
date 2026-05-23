export const colors = {
  background: "#09090B", // Zinc 955 (Deep charcoal/black)
  surface: "#18181B",    // Zinc 900 (Main card background)
  elevated: "#27272A",   // Zinc 800 (Elevated surface / hover)
  border: "#27272A",     // Zinc 800 (Primary divider / border)
  borderLight: "#3F3F46", // Zinc 700 (High contrast border)
  
  primary: {
    DEFAULT: "#10B981",  // Emerald 500
    light: "#34D399",    // Emerald 400
    dark: "#059669",     // Emerald 600
    muted: "rgba(16, 185, 129, 0.15)", // Glowing background tint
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
    DEFAULT: "#3B82F6",  // Blue 500
    light: "#60A5FA",   // Blue 400
    dark: "#2563EB",    // Blue 600
    muted: "rgba(59, 130, 246, 0.15)",
  },

  text: {
    primary: "#F4F4F5",   // Zinc 100
    secondary: "#A1A1AA", // Zinc 400
    muted: "#71717A",     // Zinc 500
    dark: "#18181B",      // Zinc 900 (For overlays on light elements)
  }
} as const;

export type ColorsType = typeof colors;
