import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY_PLAYER_ID = 'eternle:playerId';
const KEY_DISPLAY_NAME = 'eternle:displayName';

export type PersistedPlayer = {
  playerId: string;
  displayName: string;
};

export async function loadPersistedPlayer(): Promise<PersistedPlayer | null> {
  const playerId = await AsyncStorage.getItem(KEY_PLAYER_ID);
  const displayName = await AsyncStorage.getItem(KEY_DISPLAY_NAME);
  if (!playerId || !displayName) return null;
  return { playerId, displayName };
}

export async function persistPlayer(playerId: string, displayName: string) {
  await AsyncStorage.multiSet([
    [KEY_PLAYER_ID, playerId],
    [KEY_DISPLAY_NAME, displayName],
  ]);
}

export async function clearPersistedPlayer() {
  await AsyncStorage.multiRemove([KEY_PLAYER_ID, KEY_DISPLAY_NAME]);
}
