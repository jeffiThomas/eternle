import { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, TextInput } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { AppColors, Radius, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { getDeviceDisplayName, getOrCreateDeviceId, setDeviceDisplayName } from '@/lib/device-profile';
import { AppButton } from '@/components/ui/app-button';

export default function SettingsScreen() {
  const colorScheme = useColorScheme() ?? 'light';
  const theme = AppColors[colorScheme];

  const [displayName, setDisplayName] = useState('');
  const [initialDisplayName, setInitialDisplayName] = useState('');
  const [deviceId, setDeviceId] = useState<string>('');
  const [saving, setSaving] = useState(false);

  useFocusEffect(
    useCallback(() => {
      let alive = true;
      void (async () => {
        const [name, id] = await Promise.all([getDeviceDisplayName(), getOrCreateDeviceId()]);
        if (!alive) return;
        const loadedName = name ?? '';
        setDisplayName(loadedName);
        setInitialDisplayName(loadedName);
        setDeviceId(id);
      })();
      return () => {
        alive = false;
      };
    }, []),
  );

  const inputStyle = {
    borderWidth: 1,
    borderRadius: Radius.sm,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    color: theme.text,
    backgroundColor: theme.surface,
    borderColor: theme.border,
  } as const;

  const onSave = async () => {
    const trimmed = displayName.trim();
    if (!trimmed) return;
    setSaving(true);
    try {
      await setDeviceDisplayName(trimmed);
      setDisplayName(trimmed);
      setInitialDisplayName(trimmed);
    } finally {
      setSaving(false);
    }
  };

  const hasChanges = displayName.trim() !== initialDisplayName.trim();

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }}>
      <ScrollView contentContainerStyle={styles.container}>
        <ThemedView style={styles.hero}>
          <ThemedText type="title">Settings</ThemedText>
          <ThemedText style={styles.heroText}>Manage your local profile info.</ThemedText>
        </ThemedView>

        <ThemedView
          style={[
            styles.card,
            { backgroundColor: theme.card, borderColor: theme.border },
          ]}
        >
          <ThemedText type="subtitle">Profile</ThemedText>
          <ThemedText>Display name</ThemedText>
          <TextInput
            value={displayName}
            onChangeText={setDisplayName}
            placeholder="Your display name"
            style={inputStyle}
          />
          {hasChanges && (
            <AppButton onPress={() => void onSave()} disabled={saving || !displayName.trim()} label={saving ? 'Saving…' : 'Save Name'} />
          )}
        </ThemedView>

        <ThemedView
          style={[
            styles.card,
            { backgroundColor: theme.card, borderColor: theme.border },
          ]}
        >
          <ThemedText type="subtitle">Device</ThemedText>
          <ThemedText selectable>Anonymous ID: {deviceId || 'Loading…'}</ThemedText>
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
    gap: Spacing.md,
  },
  hero: {
    gap: 8,
    paddingTop: 6,
  },
  heroText: {
    opacity: 0.85,
  },
  card: {
    borderWidth: 1,
    borderRadius: Radius.md,
    padding: Spacing.md,
    gap: Spacing.sm,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 1,
  },
});

