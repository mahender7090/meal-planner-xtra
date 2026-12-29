// AD-9: the one place the BFF address is built. Override with a LAN address for a physical device.
import { Platform } from 'react-native';

const DEV_MACHINE_LAN_URL: string | undefined = undefined; // e.g. 'http://192.168.1.20:3000/api'

export const API_URL: string =
  DEV_MACHINE_LAN_URL ??
  Platform.select({
    android: 'http://10.0.2.2:3000/api', // Android emulator -> host machine
    default: 'http://localhost:3000/api', // iOS simulator
  });
