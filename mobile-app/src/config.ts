import { Platform } from "react-native";

/** One setting for the BFF address (AD-10). On a phone set EXPO_PUBLIC_BFF_URL to the laptop's network address. */
export const BFF_URL: string =
  process.env.EXPO_PUBLIC_BFF_URL ?? (Platform.OS === "web" ? "http://localhost:4000" : "http://localhost:4000");
