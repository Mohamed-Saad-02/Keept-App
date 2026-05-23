export const spacing = {
  xs: 4,   // Extra small layouts / gap
  sm: 8,   // Small container paddings / gap
  md: 16,  // Default spacing grid element
  lg: 24,  // Sections gap / general layout padding
  xl: 32,  // Large outer padding
  xxl: 48, // Large hero offsets
} as const;

export type SpacingType = typeof spacing;
