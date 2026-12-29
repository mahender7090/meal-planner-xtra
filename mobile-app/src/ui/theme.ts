// Values from DESIGN.md (estimated from the Xtra app screenshot; swap for the official tokens when available).
export const colors = {
  surfaceBase: "#F0F2F8",
  surfaceRaised: "#FFFFFF",
  inkPrimary: "#1B2530",
  inkSecondary: "#5B6672",
  inkDisabled: "#A9B0BA",
  accent: "#00A99D",
  accentPressed: "#008C82",
  accentText: "#00857B",
  accentTint: "#E3F5F2",
  borderHairline: "#E3E6EC",
  error: "#C62F3E",
  errorTint: "#FDECEE",
  overlay: "#1B253099",
} as const;

export const spacing = { s1: 4, s2: 8, s3: 12, s4: 16, s5: 24, s6: 32 } as const;
export const radius = { sm: 8, md: 12, lg: 16 } as const;

export const type = {
  title: { fontSize: 22, fontWeight: "700" as const, color: colors.inkPrimary },
  heading: { fontSize: 18, fontWeight: "700" as const, color: colors.inkPrimary },
  body: { fontSize: 16, fontWeight: "400" as const, color: colors.inkPrimary },
  bodyStrong: { fontSize: 16, fontWeight: "700" as const, color: colors.inkPrimary },
  meta: { fontSize: 14, fontWeight: "400" as const, color: colors.inkSecondary },
};

export const MIN_TAP = 44;
