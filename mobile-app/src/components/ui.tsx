import type { ReactNode } from "react";
import { Modal, Pressable, Text, View } from "react-native";
import { s } from "../theme";

export const Button = ({ label, onPress, kind = "primary", disabled }: { label: string; onPress: () => void; kind?: "primary" | "secondary"; disabled?: boolean }) => (
  <Pressable accessibilityRole="button" onPress={onPress} disabled={disabled}
    style={[kind === "primary" ? s.primaryBtn : s.secondaryBtn, disabled && { opacity: 0.6 }]}>
    <Text style={kind === "primary" ? s.primaryTxt : s.secondaryTxt}>{label}</Text>
  </Pressable>
);

export const Back = ({ onPress }: { onPress: () => void }) => (
  <Pressable accessibilityRole="button" accessibilityLabel="Back" onPress={onPress} style={s.iconBtn}>
    <Text style={s.heading}>←</Text>
  </Pressable>
);

export function Sheet({ visible, title, text, onClose, children }: { visible: boolean; title: string; text: string; onClose: () => void; children: ReactNode }) {
  return (
    <Modal transparent visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={{ flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(0,0,0,0.3)" }}>
        <View style={[s.card, { padding: 16, gap: 12, borderBottomLeftRadius: 0, borderBottomRightRadius: 0 }]}>
          <Text style={s.heading}>{title}</Text>
          <Text style={s.body}>{text}</Text>
          {children}
        </View>
      </View>
    </Modal>
  );
}
