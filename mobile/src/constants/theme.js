export const COLORS = {
  
  primary: '#16A34A',          
  primaryDark: '#15803D',      
  primaryLight: '#22C55E',     
  primarySoft: '#E8F5E9',      
  lightGreen: '#DCFCE7',       
  botanicalGreen: '#4ADE80',   
  neonGreen: '#86EFAC',        

  darkGreen: '#14532D',        
  forestDeep: '#F0FDF4',       
  forestCard: '#FFFFFF',       
  forestBorder: '#BBF7D0',     

  background: '#F6FAF7',       
  surface: '#FFFFFF',          
  cardBg: '#FFFFFF',           
  surfaceWarm: '#F4FBF7',      
  surfaceMuted: '#EBF7EE',     

  primaryText: '#14261C',      
  secondaryText: '#476355',    
  tertiaryText: '#879E90',     
  textPrimary: '#14261C',      
  textSecondary: '#476355',    
  text: '#14261C',             
  secondary: '#15803D',        
  white: '#FFFFFF',
  whiteMuted: '#E2E8F0',

  success: '#16A34A',
  successBg: '#DCFCE7',
  successBorder: '#86EFAC',

  warning: '#D97706',
  warningBg: '#FEF3C7',
  warningBorder: '#FCD34D',

  error: '#DC2626',
  errorBg: '#FEE2E2',
  errorBorder: '#FCA5A5',

  critical: '#991B1B',
  criticalBg: '#FEE2E2',

  info: '#0284C7',
  infoBg: '#E0F2FE',
  INFORMATIONAL: '#0284C7',

  border: '#E2EFE7',
  borderLight: '#EDF7F0',
  borderSubtle: '#F0F5F2',
  borderFocus: '#16A34A',

  disabled: '#CBD5E1',
  disabledText: '#94A3B8',
  overlayDark: 'rgba(20, 38, 28, 0.60)',
  overlayLight: 'rgba(255, 255, 255, 0.90)',
};

export const SPACING = {
  xxs: 3,
  xs: 6,
  sm: 12,
  md: 18,
  lg: 26,
  xl: 34,
  xxl: 44,
  xxxl: 52,
};

export const FONT_SIZES = {
  tiny: 9,
  xxs: 10,
  xs: 12,
  sm: 14,
  md: 16,
  lg: 18,
  xl: 22,
  xxl: 28,
  hero: 34,
};

export const BORDER_RADIUS = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 18,
  xl: 24,
  xxl: 32,
  full: 9999,
};

export const SHADOWS = {
  subtle: {
    shadowColor: '#14532D',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  small: {
    shadowColor: '#14532D',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 3,
    elevation: 1,
  },
  sm: {
    shadowColor: '#14532D',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 3,
    elevation: 1,
  },
  md: {
    shadowColor: '#14532D',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  card: {
    shadowColor: '#14532D',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  elevated: {
    shadowColor: '#14532D',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  button: {
    shadowColor: '#16A34A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.18,
    shadowRadius: 6,
    elevation: 2,
  },
  glow: {
    shadowColor: '#4ADE80',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 4,
  },
};

export const ANIMATIONS = {
  fast: 150,
  normal: 250,
  slow: 400,
  timing: 'cubic-bezier(0.4, 0, 0.2, 1)',
};

export default {
  COLORS,
  SPACING,
  FONT_SIZES,
  BORDER_RADIUS,
  SHADOWS,
  ANIMATIONS,
};
