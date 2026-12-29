import { StyleSheet } from "react-native";

export const c = {
  surface: "#F6FAF4", card: "#FFFFFF", ink: "#17301F", muted: "#5C7364", border: "#D3E3D2",
  primary: "#2F7D4F", onPrimary: "#FFFFFF", error: "#B3261E", focus: "#1B5E3A",
};

export const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: c.surface, alignItems: "center" },
  column: { flex: 1, width: "100%", maxWidth: 480 },
  scroll: { padding: 16, gap: 12 },
  heading: { fontSize: 18, fontWeight: "700", color: c.ink, lineHeight: 24 },
  body: { fontSize: 16, color: c.ink, lineHeight: 24 },
  label: { fontSize: 12, fontWeight: "600", letterSpacing: 0.7, color: c.muted, textTransform: "uppercase" },
  muted: { fontSize: 16, color: c.muted },
  card: { backgroundColor: c.card, borderRadius: 16, padding: 12, borderWidth: 1, borderColor: c.border },
  empty: { backgroundColor: c.surface, borderRadius: 16, padding: 12, borderWidth: 1, borderColor: c.border, borderStyle: "dashed" },
  primaryBtn: { backgroundColor: c.primary, borderRadius: 16, height: 48, alignItems: "center", justifyContent: "center" },
  primaryTxt: { color: c.onPrimary, fontSize: 16, fontWeight: "700" },
  secondaryBtn: { backgroundColor: c.card, borderRadius: 16, height: 48, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: c.border },
  secondaryTxt: { color: c.ink, fontSize: 16, fontWeight: "600" },
  row: { flexDirection: "row", alignItems: "center", gap: 8 },
  error: { color: c.error, fontSize: 16, lineHeight: 24 },
  iconBtn: { minWidth: 44, minHeight: 44, alignItems: "center", justifyContent: "center" },
  footer: { padding: 16, borderTopWidth: 1, borderTopColor: c.border, backgroundColor: c.surface },
});
