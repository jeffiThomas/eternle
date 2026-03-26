import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, Share, StyleSheet } from 'react-native';

import ParallaxScrollView from '@/components/parallax-scroll-view';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { AppColors, Radius, Spacing } from '@/constants/theme';
import { AppButton } from '@/components/ui/app-button';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { getDailyFaithWord, getDailyWordKey, isValidFiveLetterWord } from '@/lib/daily-faith-word';
import { getDeviceDisplayName, getOrCreateDeviceId } from '@/lib/device-profile';
import { hapticError, hapticSuccess, hapticTap } from '@/lib/haptics';
import { fetchActiveWordList, getOrCreateDailyWordAssignment } from '@/services/content-words';
import { submitDailyResult } from '@/services/daily-results';

const STORAGE_KEY = 'eternle:dailyFaithWordResult';
const MAX_GUESSES = 6;
const WORD_LENGTH = 5;
const KEYBOARD_ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];

type LetterStatus = 'correct' | 'present' | 'absent' | 'empty';
type KeyStatus = 'correct' | 'present' | 'absent';

type DailyWordResult = {
  dayKey: string;
  target: string;
  guesses: string[];
  win: boolean;
  attemptsUsed: number;
  durationMs: number;
};

function buildShareGrid(guesses: string[], target: string): string {
  return guesses
    .map((guess) =>
      scoreGuess(guess, target)
        .map((s) => (s === 'correct' ? '🟩' : s === 'present' ? '🟨' : '⬛'))
        .join(''),
    )
    .join('\n');
}

function formatDuration(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}

function scoreGuess(guess: string, target: string): LetterStatus[] {
  const status: LetterStatus[] = Array(WORD_LENGTH).fill('absent');
  const targetChars = target.split('');
  const used = Array(WORD_LENGTH).fill(false);

  for (let i = 0; i < WORD_LENGTH; i += 1) {
    if (guess[i] === targetChars[i]) {
      status[i] = 'correct';
      used[i] = true;
    }
  }

  for (let i = 0; i < WORD_LENGTH; i += 1) {
    if (status[i] === 'correct') continue;
    const ch = guess[i];
    let foundIdx = -1;
    for (let j = 0; j < WORD_LENGTH; j += 1) {
      if (!used[j] && targetChars[j] === ch) {
        foundIdx = j;
        break;
      }
    }
    if (foundIdx >= 0) {
      used[foundIdx] = true;
      status[i] = 'present';
    }
  }

  return status;
}

export default function DailyWordScreen() {
  const dayKey = useMemo(() => getDailyWordKey(), []);
  const colorScheme = useColorScheme() ?? 'light';
  const theme = AppColors[colorScheme];
  const [targetWord, setTargetWord] = useState<string>(getDailyFaithWord());
  const [validWords, setValidWords] = useState<Set<string> | null>(null);

  const [loading, setLoading] = useState(true);
  const [hasPlayedToday, setHasPlayedToday] = useState(false);
  const [savedResult, setSavedResult] = useState<DailyWordResult | null>(null);

  const [guesses, setGuesses] = useState<string[]>([]);
  const [currentGuess, setCurrentGuess] = useState('');
  const [message, setMessage] = useState('Guess the 5-letter faith word.');
  const [started, setStarted] = useState(false);
  const [finished, setFinished] = useState(false);
  const startRef = useRef<number | null>(null);
  const [elapsedMs, setElapsedMs] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    let alive = true;
    void (async () => {
      const [remoteWords, assignedWord] = await Promise.all([
        fetchActiveWordList(),
        getOrCreateDailyWordAssignment(dayKey),
      ]);
      if (!alive) return;
      if (remoteWords.length > 0) setValidWords(new Set(remoteWords));
      if (assignedWord) setTargetWord(assignedWord);

      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (!alive) return;
      if (raw) {
        try {
          const parsed = JSON.parse(raw) as DailyWordResult;
          if (parsed.dayKey === dayKey) {
            setSavedResult(parsed);
            setHasPlayedToday(true);
            setGuesses(parsed.guesses);
            setFinished(true);
            setElapsedMs(parsed.durationMs);
            setMessage(parsed.win ? 'Solved today.' : `Out of tries. Word: ${parsed.target.toUpperCase()}`);
          }
        } catch {
          // ignore malformed cache
        }
      }
      setLoading(false);
    })();
    return () => {
      alive = false;
    };
  }, [dayKey]);

  useEffect(() => {
    if (!started || finished) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }
    if (!startRef.current) startRef.current = Date.now();
    intervalRef.current = setInterval(() => {
      if (!startRef.current) return;
      setElapsedMs(Date.now() - startRef.current);
    }, 200);
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [finished, started]);

  const handleLetter = (ch: string) => {
    if (finished || hasPlayedToday) return;
    hapticTap();
    if (!started) {
      setStarted(true);
      startRef.current = Date.now();
      setElapsedMs(0);
    }
    if (currentGuess.length >= WORD_LENGTH) return;
    setCurrentGuess((prev) => `${prev}${ch}`);
  };

  const handleBackspace = () => {
    if (finished || hasPlayedToday) return;
    hapticTap();
    setCurrentGuess((prev) => prev.slice(0, -1));
  };

  const persistResult = async (result: DailyWordResult) => {
    setSavedResult(result);
    setHasPlayedToday(true);
    setFinished(true);
    setElapsedMs(result.durationMs);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(result));

    try {
      const deviceId = await getOrCreateDeviceId();
      const savedName = await getDeviceDisplayName();
      const fallback = `Player ${deviceId.slice(-4).toUpperCase()}`;
      await submitDailyResult({
        mode: 'eternle',
        dayKey: result.dayKey,
        deviceId,
        displayName: savedName?.trim() || fallback,
        attemptsUsed: result.attemptsUsed,
        durationMs: result.durationMs,
      });
    } catch {
      // Non-blocking: leaderboard submission failures shouldn't break gameplay.
    }
  };

  const handleEnter = () => {
    if (finished || hasPlayedToday) return;
    hapticTap();
    if (currentGuess.length !== WORD_LENGTH) {
      hapticError();
      setMessage('Word must be 5 letters.');
      return;
    }
    const guess = currentGuess.toLowerCase();
    const isKnownWord = validWords ? validWords.has(guess) : isValidFiveLetterWord(guess);
    if (!isKnownWord) {
      hapticError();
      setMessage('Not in word list.');
      return;
    }
    const nextGuesses = [...guesses, guess];
    setGuesses(nextGuesses);
    setCurrentGuess('');

    if (guess === targetWord) {
      hapticSuccess();
      const durationMs = startRef.current ? Date.now() - startRef.current : elapsedMs;
      const result: DailyWordResult = {
        dayKey,
        target: targetWord,
        guesses: nextGuesses,
        win: true,
        attemptsUsed: nextGuesses.length,
        durationMs,
      };
      void persistResult(result);
      setMessage('Great job! You solved it.');
      return;
    }

    if (nextGuesses.length >= MAX_GUESSES) {
      hapticError();
      const durationMs = startRef.current ? Date.now() - startRef.current : elapsedMs;
      const result: DailyWordResult = {
        dayKey,
        target: targetWord,
        guesses: nextGuesses,
        win: false,
        attemptsUsed: nextGuesses.length,
        durationMs,
      };
      void persistResult(result);
      setMessage(`No more tries. Word: ${targetWord.toUpperCase()}`);
      return;
    }

    setMessage(`${MAX_GUESSES - nextGuesses.length} tries left.`);
  };

  const statusesByRow = useMemo(() => {
    return Array.from({ length: MAX_GUESSES }, (_, idx) => {
      if (idx < guesses.length) return scoreGuess(guesses[idx], targetWord);
      return Array(WORD_LENGTH).fill('empty') as LetterStatus[];
    });
  }, [guesses, targetWord]);

  const keyboardStatus = useMemo<Record<string, KeyStatus | undefined>>(() => {
    const map: Record<string, KeyStatus | undefined> = {};
    guesses.forEach((g) => {
      const rowStatuses = scoreGuess(g, targetWord);
      for (let i = 0; i < g.length; i += 1) {
        const ch = g[i];
        const s = rowStatuses[i];
        const prev = map[ch];
        if (s === 'correct' || prev === 'correct') map[ch] = 'correct';
        else if (s === 'present' || prev === 'present') map[ch] = 'present';
        else map[ch] = 'absent';
      }
    });
    return map;
  }, [guesses, targetWord]);

  const handleShare = async () => {
    const result = savedResult;
    if (!result) return;
    hapticTap();
    const headline = result.win ? `${result.attemptsUsed}/${MAX_GUESSES}` : `X/${MAX_GUESSES}`;
    const grid = buildShareGrid(result.guesses, result.target);
    const text = `Eternle ${dayKey} ${headline}\nTime: ${formatDuration(result.durationMs)}\n\n${grid}`;
    await Share.share({ message: text });
  };

  return (
    <ParallaxScrollView headerBackgroundColor={{ light: '#A1CEDC', dark: '#1D3D47' }}>
      <ThemedView style={styles.container}>
        <ThemedText type="title">Eternle</ThemedText>
        <ThemedText>Challenge ID: {dayKey}</ThemedText>
        <ThemedText>6 tries to guess the 5-letter word.</ThemedText>
        <ThemedText>Time: {formatDuration(elapsedMs)}</ThemedText>
        <ThemedText>{message}</ThemedText>

        {loading ? (
          <ThemedText>Loading...</ThemedText>
        ) : (
          <>
            <ThemedView style={styles.board}>
              {Array.from({ length: MAX_GUESSES }, (_, row) => {
                const filled = row < guesses.length;
                const rowWord =
                  row < guesses.length
                    ? guesses[row]
                    : row === guesses.length && !finished
                    ? currentGuess
                    : '';
                return (
                  <ThemedView key={`row-${row}`} style={styles.row}>
                    {Array.from({ length: WORD_LENGTH }, (_, col) => {
                      const ch = rowWord[col]?.toUpperCase() ?? '';
                      const status = statusesByRow[row][col];
                      const boxStyle =
                        status === 'correct'
                          ? styles.boxCorrect
                          : status === 'present'
                          ? styles.boxPresent
                          : status === 'absent' && filled
                          ? styles.boxAbsent
                          : styles.boxEmpty;
                      return (
                        <ThemedView key={`cell-${row}-${col}`} style={[styles.cell, boxStyle]}>
                          <ThemedText type="defaultSemiBold">{ch}</ThemedText>
                        </ThemedView>
                      );
                    })}
                  </ThemedView>
                );
              })}
            </ThemedView>

            {!hasPlayedToday && (
              <>
                <ThemedView style={styles.keyboard}>
                  {KEYBOARD_ROWS.map((row) => (
                    <ThemedView key={row} style={styles.keyRow}>
                      {row.split('').map((key) => {
                        const ks = keyboardStatus[key];
                        return (
                          <Pressable
                            key={key}
                            onPress={() => handleLetter(key)}
                            style={[
                              styles.key,
                              ks === 'correct'
                                ? styles.keyCorrect
                                : ks === 'present'
                                ? styles.keyPresent
                                : ks === 'absent'
                                ? styles.keyAbsent
                                : { backgroundColor: theme.secondary, borderColor: theme.border },
                            ]}
                          >
                            <ThemedText lightColor="#fff" darkColor="#fff">
                              {key.toUpperCase()}
                            </ThemedText>
                          </Pressable>
                        );
                      })}
                    </ThemedView>
                  ))}
                </ThemedView>
                <ThemedView style={styles.actions}>
                  <AppButton label="Enter" onPress={handleEnter} buttonStyle={styles.enterBtn} />
                  <Pressable
                    onPress={handleBackspace}
                    style={[styles.backspaceBtn, { backgroundColor: theme.surface, borderColor: theme.border }]}
                  >
                    <ThemedText>⌫</ThemedText>
                  </Pressable>
                </ThemedView>
              </>
            )}

            {savedResult ? <AppButton label="Share Score" onPress={handleShare} /> : null}
          </>
        )}
      </ThemedView>
    </ParallaxScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: Spacing.md,
    gap: Spacing.sm,
  },
  board: {
    gap: Spacing.xs,
    marginTop: Spacing.xs,
  },
  row: {
    flexDirection: 'row',
    gap: Spacing.xs,
    justifyContent: 'center',
  },
  cell: {
    width: 52,
    height: 52,
    borderRadius: Radius.sm,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxEmpty: {
    borderColor: '#8e8e93',
  },
  boxCorrect: {
    backgroundColor: '#2e7d32',
    borderColor: '#2e7d32',
  },
  boxPresent: {
    backgroundColor: '#b8860b',
    borderColor: '#b8860b',
  },
  boxAbsent: {
    backgroundColor: '#555',
    borderColor: '#555',
  },
  keyboard: {
    gap: Spacing.xs,
    marginTop: Spacing.sm,
  },
  keyRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Spacing.xs,
  },
  key: {
    minWidth: 30,
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRadius: Radius.sm,
    borderWidth: 1,
    alignItems: 'center',
  },
  keyCorrect: {
    backgroundColor: '#2e7d32',
  },
  keyPresent: {
    backgroundColor: '#b8860b',
  },
  keyAbsent: {
    backgroundColor: '#555',
  },
  actions: {
    flexDirection: 'row',
    gap: Spacing.xs,
    alignItems: 'center',
  },
  enterBtn: {
    flex: 1,
  },
  backspaceBtn: {
    marginTop: 8,
    width: 52,
    height: 46,
    borderRadius: Radius.sm,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

