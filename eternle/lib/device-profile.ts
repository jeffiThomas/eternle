import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY_DEVICE_ID = 'eternle:deviceId';
const KEY_DEVICE_DISPLAY_NAME = 'eternle:deviceDisplayName';

function randomId(): string {
  // Not a security token; just a stable anonymous identifier.
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export async function getOrCreateDeviceId(): Promise<string> {
  const existing = await AsyncStorage.getItem(KEY_DEVICE_ID);
  if (existing) return existing;
  const created = randomId();
  await AsyncStorage.setItem(KEY_DEVICE_ID, created);
  return created;
}

export async function getDeviceDisplayName(): Promise<string | null> {
  return AsyncStorage.getItem(KEY_DEVICE_DISPLAY_NAME);
}

export async function setDeviceDisplayName(name: string) {
  await AsyncStorage.setItem(KEY_DEVICE_DISPLAY_NAME, name.trim());
}

