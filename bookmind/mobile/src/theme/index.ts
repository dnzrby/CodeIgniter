export const Colors = {
  light: {
    primary: '#1A1A2E',
    secondary: '#C9A84C',
    background: '#FAFAF8',
    surface: '#FFFFFF',
    surfaceSecondary: '#F5F3EE',
    card: '#FFFFFF',
    text: '#1A1A2E',
    textSecondary: '#6B6B80',
    textTertiary: '#A0A0B0',
    border: '#E8E5DE',
    borderLight: '#F0EDE6',
    gold: '#C9A84C',
    goldLight: '#F5E6B8',
    success: '#2D9660',
    error: '#D64545',
    warning: '#E8A838',
    info: '#3B82F6',
    cream: '#FDF8F0',
    darkGray: '#3D3D50',
  },
  dark: {
    primary: '#E8E5DE',
    secondary: '#C9A84C',
    background: '#0F0F1A',
    surface: '#1A1A2E',
    surfaceSecondary: '#252540',
    card: '#1E1E35',
    text: '#E8E5DE',
    textSecondary: '#9090A8',
    textTertiary: '#5A5A70',
    border: '#2A2A45',
    borderLight: '#222238',
    gold: '#C9A84C',
    goldLight: '#2A2510',
    success: '#38B56A',
    error: '#E85555',
    warning: '#F0B545',
    info: '#60A5FA',
    cream: '#1E1E30',
    darkGray: '#C0C0D0',
  },
};

export const Typography = {
  fonts: {
    regular: 'System',
    medium: 'System',
    bold: 'System',
    serif: 'Georgia',
  },
  sizes: {
    xs: 11,
    sm: 13,
    md: 15,
    lg: 17,
    xl: 20,
    '2xl': 24,
    '3xl': 28,
    '4xl': 34,
    '5xl': 40,
  },
  weights: {
    normal: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
    extrabold: '800' as const,
  },
  lineHeights: {
    tight: 1.25,
    normal: 1.5,
    relaxed: 1.75,
  },
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  '2xl': 24,
  '3xl': 32,
  '4xl': 40,
  '5xl': 48,
  '6xl': 64,
};

export const BorderRadius = {
  sm: 6,
  md: 10,
  lg: 14,
  xl: 18,
  '2xl': 24,
  full: 9999,
};

export const Shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 8,
  },
  gold: {
    shadowColor: '#C9A84C',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
};

export const Animation = {
  fast: 150,
  normal: 250,
  slow: 400,
};
