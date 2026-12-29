import { Platform } from 'react-native';

// AD-17: the Android emulator reaches the host as 10.0.2.2; the iOS simulator uses localhost.
// For a physical device, forward the port (adb reverse tcp:4000 tcp:4000) or set the laptop address here.
export const BFF_URL = Platform.select({ android: 'http://10.0.2.2:4000/graphql', default: 'http://localhost:4000/graphql' });
export const BFF_TIMEOUT_MS = 10000;
