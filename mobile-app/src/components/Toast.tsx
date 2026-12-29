import { Pressable, Text, View } from "react-native";
import type { ToastMessage } from "../hooks/useToast";
import { c, s } from "../theme";

export function Toast({ toast, onDismiss }: { toast: ToastMessage; onDismiss: () => void }) {
  return (
    <View style={{ position: "absolute", bottom: 88, left: 16, right: 16, backgroundColor: c.ink, borderRadius: 16, padding: 12 }}>
      <View style={[s.row, { justifyContent: "space-between" }]}>
        <Text accessibilityRole="alert" style={{ color: c.onPrimary, fontSize: 16, flexShrink: 1 }}>{toast.text}</Text>
        {toast.undo && (
          <Pressable accessibilityRole="button" style={s.iconBtn}
            onPress={() => { const undo = toast.undo!; onDismiss(); undo(); }}>
            <Text style={{ color: c.onPrimary, fontSize: 16, fontWeight: "700", textDecorationLine: "underline" }}>Undo</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}
