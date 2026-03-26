import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { AppColors, Radius, Spacing } from '@/constants/theme';
import { AppButton } from '@/components/ui/app-button';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { getDeviceDisplayName } from '@/lib/device-profile';

export default function HomeScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme() ?? 'light';
  const theme = AppColors[colorScheme];
  const [displayName, setDisplayName] = useState('');
  const [loadingName, setLoadingName] = useState(true);

  useFocusEffect(
    useCallback(() => {
      let alive = true;
      void (async () => {
        const name = await getDeviceDisplayName();
        if (!alive) return;
        setDisplayName(name ?? '');
        setLoadingName(false);
      })();
      return () => {
        alive = false;
      };
    }, []),
  );

  const canPlayRanked = displayName.trim().length > 0;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }}>
      <ScrollView contentContainerStyle={styles.container}>
        <ThemedView style={styles.hero}>
          <ThemedText type="title">Eternle</ThemedText>
          <ThemedText type="subtitle">Bible Battle</ThemedText>
          <ThemedText type="defaultSemiBold">
            {displayName.trim() ? `Welcome, ${displayName.trim()}` : 'Set your name in Settings'}
          </ThemedText>
          <ThemedText style={styles.heroText}>
            Quick Bible trivia—solo or battle with friends.
          </ThemedText>
        </ThemedView>

        <ThemedView style={styles.cards}>
          <Pressable
            onPress={() => router.push('/daily-word')}
            style={({ pressed }) => [
              styles.card,
              pressed && styles.cardPressed,
              {
                backgroundColor: theme.card,
                borderColor: theme.border,
              },
            ]}
          >
            <ThemedText type="defaultSemiBold" style={styles.cardTitle}>
              Eternle
            </ThemedText>
            <ThemedText style={styles.cardBody}>Word puzzle mode, same faith-based word for everyone daily.</ThemedText>
            <AppButton
              onPress={() => router.push('/daily-word')}
              label={canPlayRanked ? 'Play Eternle' : 'Set Name First'}
              disabled={!canPlayRanked || loadingName}
            />
          </Pressable>

          <Pressable
            onPress={() => router.push('/daily')}
            style={({ pressed }) => [
              styles.card,
              pressed && styles.cardPressed,
              {
                backgroundColor: theme.card,
                borderColor: theme.border,
              },
            ]}
          >
            <ThemedText type="defaultSemiBold" style={styles.cardTitle}>
              Daily Challenge
            </ThemedText>
            <ThemedText style={styles.cardBody}>Same 10 questions for everyone each day.</ThemedText>
            <AppButton
              onPress={() => router.push('/daily')}
              label={canPlayRanked ? 'Play Daily' : 'Set Name First'}
              disabled={!canPlayRanked || loadingName}
            />
          </Pressable>

          <Pressable
            onPress={() => router.push('/single')}
            style={({ pressed }) => [
              styles.card,
              pressed && styles.cardPressed,
              {
                backgroundColor: theme.card,
                borderColor: theme.border,
              },
            ]}
          >
            <ThemedText type="defaultSemiBold" style={styles.cardTitle}>
              Single Player
            </ThemedText>
            <ThemedText style={styles.cardBody}>Play a quick run and review your answers.</ThemedText>
            <AppButton onPress={() => router.push('/single')} label="Play" />
          </Pressable>

          <Pressable
            onPress={() => router.push('/multiplayer')}
            style={({ pressed }) => [
              styles.card,
              pressed && styles.cardPressed,
              {
                backgroundColor: theme.card,
                borderColor: theme.border,
              },
            ]}
          >
            <ThemedText type="defaultSemiBold" style={styles.cardTitle}>
              Multiplayer
            </ThemedText>
            <ThemedText style={styles.cardBody}>Create a room, share a code, and battle live.</ThemedText>
            <AppButton onPress={() => router.push('/multiplayer')} label="Start" />
          </Pressable>
        </ThemedView>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.xl,
    gap: Spacing.lg,
  },
  hero: {
    gap: 8,
    paddingTop: 6,
  },
  heroText: {
    opacity: 0.85,
    marginTop: 2,
  },
  cards: {
    gap: Spacing.md,
  },
  card: {
    borderWidth: 1,
    borderRadius: Radius.md,
    padding: Spacing.md,
    gap: Spacing.sm,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 1,
  },
  cardPressed: {
    transform: [{ scale: 0.99 }],
    opacity: 0.95,
  },
  cardTitle: {
    fontSize: 18,
  },
  cardBody: {
    opacity: 0.85,
  },
});
