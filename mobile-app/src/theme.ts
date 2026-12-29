// Every design token in one place, from DESIGN.md. Sizes are dp. Styles use only this file.

export const colors = {
  navy: '#0B3C8C',
  navyDisabled: '#8AA3CF',
  teal: '#17A596',
  tealDeep: '#0E7F73',
  tealTint: '#E2F5F2',
  orange: '#F28A1B',
  orangeTint: '#FEEFD9',
  canvas: '#F2F6F7',
  surface: '#FFFFFF',
  ink: '#16222E',
  inkMuted: '#5E6B78',
  hairline: '#DCE5E8',
  onNavyMuted: '#BCD0F0',
  errorTint: '#FCE9E7',
  errorInk: '#6F120C',
  photoFallback: '#D9E3E6',
} as const;

export const rounded = { sm: 10, md: 14, lg: 16, xl: 22, full: 9999 } as const;

export const spacing = { 1: 4, 2: 8, 3: 12, 4: 16, 5: 24, tapMin: 44, photoCard: 150, photoHero: 230 } as const;

export const type = {
  display: { fontSize: 22, lineHeight: 28, fontWeight: '700' as const },
  title: { fontSize: 16, lineHeight: 21, fontWeight: '700' as const },
  body: { fontSize: 15, lineHeight: 22, fontWeight: '400' as const },
  meta: { fontSize: 12, lineHeight: 16, fontWeight: '400' as const },
  eyebrow: { fontSize: 12, lineHeight: 16, fontWeight: '800' as const, letterSpacing: 1 },
} as const;

export const motion = { quick: 150, base: 250, select: 550, enter: 320, undoWindow: 5000 } as const;

/** Header, tabs and buttons stop growing at 1.3 times the device text size. */
export const MAX_FONT_SCALE = 1.3;
