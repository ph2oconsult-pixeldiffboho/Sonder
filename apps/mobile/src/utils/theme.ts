import { StyleSheet } from 'react-native';

export const Colors = {
  void: '#2A1F4A',
  sonder: '#534AB7',
  dusk: '#7A6A9A',
  mist: '#F7F4FB',
  reverie: '#EDE8F8',
  ember: '#C8A04A',
  moss: '#3C6E5A',
  night: '#1A1228',
  white: '#FFFFFF',
  error: '#A32D2D',
  errorLight: '#FCEBEB',
  success: '#27500A',
  successLight: '#EAF3DE',
  gray50: '#F9F9F9',
  gray100: '#F1EFE8',
  gray200: '#D3D1C7',
  gray400: '#888780',
  gray600: '#5F5E5A',
} as const;

export const Typography = {
  serif: 'Fraunces_300Light_Italic',
  serifMedium: 'Fraunces_500Medium',
  sans: 'DMSans_400Regular',
  sansMedium: 'DMSans_500Medium',
  sansLight: 'DMSans_300Light',
} as const;

export const Spacing = {
  xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 24, xxxl: 32,
} as const;

export const Radius = {
  sm: 8, md: 12, lg: 14, xl: 20, full: 999,
} as const;

export const common = StyleSheet.create({
  flex1: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center' },
  center: { alignItems: 'center', justifyContent: 'center' },
  screen: { flex: 1, backgroundColor: Colors.mist },
  card: {
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    borderWidth: 0.5,
    borderColor: 'rgba(0,0,0,0.1)',
    padding: Spacing.lg,
    marginBottom: Spacing.md,
  },
  darkCard: {
    backgroundColor: Colors.night,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
  },
  sectionLabel: {
    fontSize: 10,
    fontFamily: 'DMSans_500Medium',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    color: Colors.dusk,
    marginBottom: Spacing.sm,
  },
  heading: {
    fontFamily: 'Fraunces_300Light_Italic',
    color: Colors.void,
  },
  body: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 14,
    color: Colors.gray600,
    lineHeight: 22,
  },
});
