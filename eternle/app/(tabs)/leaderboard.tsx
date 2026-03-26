import { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { AppColors, Radius, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { getDailyChallengeKey } from '@/lib/daily-challenge';
import { getDailyWordKey } from '@/lib/daily-faith-word';
import { fetchDailyLeaderboard, type DailyResultMode } from '@/services/daily-results';

function formatDuration(ms: number | null): string {
  if (typeof ms !== 'number') return '-';
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}

export default function LeaderboardScreen() {
  const colorScheme = useColorScheme() ?? 'light';
  const theme = AppColors[colorScheme];

  const [mode, setMode] = useState<DailyResultMode>('dailyTrivia');
  const dayKey = useMemo(() => (mode === 'dailyTrivia' ? getDailyChallengeKey() : getDailyWordKey()), [mode]);

  const [loading, setLoading] = useState(true);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [rows, setRows] = useState<
    {
      id: string;
      display_name: string;
      score: number | null;
      total: number | null;
      duration_ms: number | null;
      attempts_used: number | null;
    }[]
  >([]);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setErrorText(null);
    void (async () => {
      try {
        const data = await fetchDailyLeaderboard({ mode, dayKey, limit: 50 });
        if (!alive) return;
        setRows(
          data.map((r) => ({
            id: r.id,
            display_name: r.display_name,
            score: r.score,
            total: r.total,
            duration_ms: r.duration_ms,
            attempts_used: r.attempts_used,
          })),
        );
      } catch (e: unknown) {
        if (!alive) return;
        setErrorText(e instanceof Error ? e.message : 'Failed to load leaderboard');
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [dayKey, mode]);

  const optionBase = useMemo(
    () => ({
      paddingVertical: 10,
      paddingHorizontal: 14,
      borderRadius: Radius.sm,
      borderWidth: 1,
      borderColor: theme.border,
      backgroundColor: theme.surface,
    }),
    [theme.border, theme.surface],
  );

  const optionSelected = useMemo(
    () => ({
      backgroundColor: theme.primary,
      borderColor: theme.primary,
    }),
    [theme.primary],
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }}>
      <ScrollView contentContainerStyle={styles.container}>
        <ThemedView style={styles.hero}>
          <ThemedText type="title">Leaderboard</ThemedText>
          <ThemedText>Day: {dayKey}</ThemedText>
        </ThemedView>

        <ThemedView
          style={[
            styles.card,
            { backgroundColor: theme.card, borderColor: theme.border },
          ]}
        >
          <ThemedText type="subtitle">Mode</ThemedText>
          <ThemedView style={styles.optionsRow}>
            {([
              { id: 'dailyTrivia', label: 'Daily Trivia' },
              { id: 'eternle', label: 'Eternle' },
            ] as const).map((o) => {
              const selected = mode === o.id;
              return (
                <Pressable
                  key={o.id}
                  style={[optionBase, selected && optionSelected]}
                  onPress={() => setMode(o.id)}
                >
                  <ThemedText
                    lightColor={selected ? theme.primaryText : theme.text}
                    darkColor={selected ? theme.primaryText : theme.text}
                  >
                    {o.label}
                  </ThemedText>
                </Pressable>
              );
            })}
          </ThemedView>
        </ThemedView>

        <ThemedView
          style={[
            styles.card,
            { backgroundColor: theme.card, borderColor: theme.border },
          ]}
        >
          <ThemedText type="subtitle">Today’s top</ThemedText>
          {loading ? (
            <ThemedText>Loading…</ThemedText>
          ) : errorText ? (
            <ThemedText lightColor="#b71c1c" darkColor="#ff8080">
              {errorText}
            </ThemedText>
          ) : rows.length === 0 ? (
            <ThemedText>No results yet today.</ThemedText>
          ) : (
            <ThemedView style={styles.list}>
              {rows.map((r, idx) => (
                <ThemedView
                  key={r.id}
                  style={[
                    styles.row,
                    { borderColor: theme.border, backgroundColor: theme.surface },
                  ]}
                >
                  <ThemedText type="defaultSemiBold">#{idx + 1}</ThemedText>
                  <ThemedText style={styles.rowName} numberOfLines={1}>
                    {r.display_name}
                  </ThemedText>
                  {mode === 'dailyTrivia' ? (
                    <ThemedText style={styles.rowScore}>
                      {typeof r.score === 'number' && typeof r.total === 'number' ? `${r.score}/${r.total}` : '-'}
                    </ThemedText>
                  ) : (
                    <ThemedText style={styles.rowScore}>
                      {typeof r.attempts_used === 'number' ? `${r.attempts_used}/6` : '-'}
                    </ThemedText>
                  )}
                  <ThemedText style={styles.rowTime}>{formatDuration(r.duration_ms)}</ThemedText>
                </ThemedView>
              ))}
            </ThemedView>
          )}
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
  optionsRow: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  list: {
    gap: 8,
    marginTop: 2,
  },
  row: {
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  rowName: {
    flex: 1,
    opacity: 0.9,
  },
  rowScore: {
    width: 70,
    textAlign: 'right',
  },
  rowTime: {
    width: 56,
    textAlign: 'right',
    opacity: 0.85,
  },
});

