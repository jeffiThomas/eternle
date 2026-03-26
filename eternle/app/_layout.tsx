import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';
import { Pressable } from 'react-native';

import { IconSymbol } from '@/components/ui/icon-symbol';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { GameSessionProvider } from '@/contexts/game-session';

export const unstable_settings = {
  anchor: '(tabs)',
};

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const router = useRouter();

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <GameSessionProvider>
        <Stack>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen
            name="single"
            options={{
              title: 'Single Player',
              headerLeft: () => (
                <Pressable onPress={() => router.replace('/(tabs)')} style={{ paddingHorizontal: 12 }}>
                  <IconSymbol size={22} name="house.fill" color={colorScheme === 'dark' ? '#fff' : '#000'} />
                </Pressable>
              ),
            }}
          />
          <Stack.Screen
            name="daily"
            options={{
              title: 'Daily Challenge',
              headerLeft: () => (
                <Pressable onPress={() => router.replace('/(tabs)')} style={{ paddingHorizontal: 12 }}>
                  <IconSymbol size={22} name="house.fill" color={colorScheme === 'dark' ? '#fff' : '#000'} />
                </Pressable>
              ),
            }}
          />
          <Stack.Screen
            name="daily-word"
            options={{
              title: 'Eternle',
              headerLeft: () => (
                <Pressable onPress={() => router.replace('/(tabs)')} style={{ paddingHorizontal: 12 }}>
                  <IconSymbol size={22} name="house.fill" color={colorScheme === 'dark' ? '#fff' : '#000'} />
                </Pressable>
              ),
            }}
          />
          <Stack.Screen
            name="multiplayer"
            options={{
              title: 'Multiplayer',
              headerLeft: () => (
                <Pressable onPress={() => router.replace('/(tabs)')} style={{ paddingHorizontal: 12 }}>
                  <IconSymbol size={22} name="house.fill" color={colorScheme === 'dark' ? '#fff' : '#000'} />
                </Pressable>
              ),
            }}
          />
        </Stack>
        <StatusBar style="auto" />
      </GameSessionProvider>
    </ThemeProvider>
  );
}
