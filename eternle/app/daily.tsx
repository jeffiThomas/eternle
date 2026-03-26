import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Share, StyleSheet } from 'react-native';

import ParallaxScrollView from '@/components/parallax-scroll-view';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { AppButton } from '@/components/ui/app-button';
import { TriviaQuestionCard } from '@/components/trivia-question-card';
import { questions as localQuestions, type Question } from '@/constants/questions';
import { AppColors, Radius, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { buildDailyChallengeQuestions, getDailyChallengeKey } from '@/lib/daily-challenge';
import { getDeviceDisplayName, getOrCreateDeviceId } from '@/lib/device-profile';
import { hapticError, hapticSuccess, hapticTap } from '@/lib/haptics';
import { fetchActiveQuestions } from '@/services/content-questions';
import { submitDailyResult } from '@/services/daily-results';

const DAILY_RESULT_KEY = 'eternle:dailyChallengeResult';

type DailyResult = {
  dayKey: string;
  score: number;
  total: number;
  accuracy: number;
  durationMs: number;
  completedAt: string;
};

function formatDuration(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}

export default function DailyChallengeScreen() {
  const colorScheme = useColorScheme() ?? 'light';
  const theme = AppColors[colorScheme];
  const dayKey = useMemo(() => getDailyChallengeKey(), []);
  const [questionBank, setQuestionBank] = useState<Question[]>(localQuestions);
  const challengeQuestions = useMemo(() => buildDailyChallengeQuestions(questionBank, 10), [questionBank]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [answers, setAnswers] = useState<(number | null)[]>(new Array(challengeQuestions.length).fill(null));
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [score, setScore] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [isStarted, setIsStarted] = useState(false);
  const [hasPlayedToday, setHasPlayedToday] = useState(false);
  const [loadingLock, setLoadingLock] = useState(true);
  const [savedResult, setSavedResult] = useState<DailyResult | null>(null);

  const [gameQuestions, setGameQuestions] = useState<Question[]>(challengeQuestions);
  const runStartedAtRef = useRef<number | null>(null);
  const runIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [runElapsedMs, setRunElapsedMs] = useState<number>(0);

  const questionsThisGame = gameQuestions.length;
  const currentQuestion = gameQuestions[currentIndex];
  const accuracyPct =
    isFinished && gameQuestions.length > 0 ? Math.round((score / gameQuestions.length) * 100) : null;

  useEffect(() => {
    let alive = true;
    void (async () => {
      const remote = await fetchActiveQuestions();
      if (alive) setQuestionBank(remote);
    })();
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (!isStarted) {
      setGameQuestions(challengeQuestions);
      setAnswers(new Array(challengeQuestions.length).fill(null));
    }
  }, [challengeQuestions, isStarted]);

  useEffect(() => {
    let alive = true;
    void (async () => {
      const raw = await AsyncStorage.getItem(DAILY_RESULT_KEY);
      if (!alive) return;
      if (!raw) {
        setLoadingLock(false);
        return;
      }
      try {
        const parsed = JSON.parse(raw) as DailyResult;
        if (parsed.dayKey === dayKey) {
          setSavedResult(parsed);
          setHasPlayedToday(true);
          setIsFinished(true);
          setRunElapsedMs(parsed.durationMs);
        }
      } catch {
        // ignore malformed local cache
      } finally {
        if (alive) setLoadingLock(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [dayKey]);

  useEffect(() => {
    if (!isStarted || isFinished) {
      if (runIntervalRef.current) {
        clearInterval(runIntervalRef.current);
        runIntervalRef.current = null;
      }
      return;
    }
    if (runStartedAtRef.current === null) {
      runStartedAtRef.current = Date.now();
      setRunElapsedMs(0);
    }
    if (runIntervalRef.current) {
      clearInterval(runIntervalRef.current);
    }
    runIntervalRef.current = setInterval(() => {
      if (runStartedAtRef.current === null) return;
      setRunElapsedMs(Date.now() - runStartedAtRef.current);
    }, 200);
    return () => {
      if (runIntervalRef.current) {
        clearInterval(runIntervalRef.current);
        runIntervalRef.current = null;
      }
    };
  }, [isFinished, isStarted]);

  useEffect(() => {
    if (!isFinished || !isStarted || hasPlayedToday) return;
    const total = gameQuestions.length;
    const accuracy = total > 0 ? Math.round((score / total) * 100) : 0;
    const durationMs =
      runStartedAtRef.current !== null ? Math.max(0, Date.now() - runStartedAtRef.current) : 0;
    const result: DailyResult = {
      dayKey,
      score,
      total,
      accuracy,
      durationMs,
      completedAt: new Date().toISOString(),
    };
    setSavedResult(result);
    setHasPlayedToday(true);
    setRunElapsedMs(durationMs);
    void AsyncStorage.setItem(DAILY_RESULT_KEY, JSON.stringify(result));

    void (async () => {
      try {
        const deviceId = await getOrCreateDeviceId();
        const savedName = await getDeviceDisplayName();
        const fallback = `Player ${deviceId.slice(-4).toUpperCase()}`;
        await submitDailyResult({
          mode: 'dailyTrivia',
          dayKey,
          deviceId,
          displayName: savedName?.trim() || fallback,
          score,
          total,
          accuracy,
          durationMs,
        });
      } catch {
        // Non-blocking: leaderboard submission failures shouldn't break gameplay.
      }
    })();
  }, [dayKey, gameQuestions.length, hasPlayedToday, isFinished, isStarted, score]);

  const handleStart = () => {
    if (hasPlayedToday) return;
    hapticTap();
    setIsStarted(true);
    runStartedAtRef.current = Date.now();
    setRunElapsedMs(0);
    setCurrentIndex(0);
    setSelectedIndex(null);
    setIsCorrect(null);
    setScore(0);
    setIsFinished(false);
    setGameQuestions(challengeQuestions);
    setAnswers(new Array(challengeQuestions.length).fill(null));
  };

  const handleShareScore = async () => {
    hapticTap();
    const finalScore = savedResult?.score ?? score;
    const finalTotal = savedResult?.total ?? questionsThisGame;
    const finalAccuracy = savedResult?.accuracy ?? accuracyPct ?? 0;
    const finalDurationMs = savedResult?.durationMs ?? runElapsedMs;
    const text = `Eternle Daily Challenge (${dayKey})\nScore: ${finalScore}/${finalTotal} (${finalAccuracy}%)\nTime: ${formatDuration(finalDurationMs)}`;
    await Share.share({ message: text });
  };

  const handleAnswerPress = (index: number) => {
    if (selectedIndex !== null || isFinished) return;
    hapticTap();
    setSelectedIndex(index);
    setAnswers((prev) => {
      const next = [...prev];
      next[currentIndex] = index;
      return next;
    });
    const correct = index === currentQuestion.correctIndex;
    setIsCorrect(correct);
    if (correct) {
      hapticSuccess();
      setScore((prev) => prev + 1);
    } else {
      hapticError();
    }
  };

  const handleNextQuestion = () => {
    hapticTap();
    const nextIndex = currentIndex + 1;
    if (nextIndex < gameQuestions.length) {
      setCurrentIndex(nextIndex);
      setSelectedIndex(null);
      setIsCorrect(null);
    } else {
      setIsFinished(true);
    }
  };

  return (
    <ParallaxScrollView headerBackgroundColor={{ light: '#A1CEDC', dark: '#1D3D47' }}>
      <ThemedView style={styles.titleContainer}>
        <ThemedText type="title">Daily Challenge</ThemedText>
      </ThemedView>

      <ThemedView style={styles.stepContainer}>
        <ThemedText>Challenge ID: {dayKey}</ThemedText>
        <ThemedText>Same 10 questions for everyone today.</ThemedText>
        {isStarted && !isFinished ? <ThemedText>Run time: {formatDuration(runElapsedMs)}</ThemedText> : null}
        {isStarted && !isFinished ? <ThemedText>Score: {score}</ThemedText> : null}
      </ThemedView>

      {loadingLock ? (
        <ThemedView style={styles.questionContainer}>
          <ThemedText>Loading challenge...</ThemedText>
        </ThemedView>
      ) : !isStarted && !isFinished ? (
        <ThemedView style={[styles.questionContainer, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <ThemedText type="subtitle">Ready for today&apos;s challenge?</ThemedText>
          <ThemedText>You get one attempt per day.</ThemedText>
          <AppButton onPress={handleStart} label="Start Daily Challenge" />
        </ThemedView>
      ) : isFinished ? (
        <ThemedView style={[styles.questionContainer, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <ThemedText type="subtitle">
            {savedResult?.dayKey === dayKey && hasPlayedToday ? 'Challenge Complete' : 'Daily challenge locked'}
          </ThemedText>
          <ThemedText>
            You scored {savedResult?.score ?? score} out of {savedResult?.total ?? questionsThisGame}.
          </ThemedText>
          <ThemedText>Accuracy: {savedResult?.accuracy ?? accuracyPct ?? 0}%</ThemedText>
          <ThemedText>
            Time: {formatDuration(savedResult?.durationMs ?? runElapsedMs)}
          </ThemedText>

          <ThemedText type="subtitle">Answer review</ThemedText>
          <ThemedView style={styles.grid}>
            {gameQuestions.map((q, idx) => {
              const picked = answers[idx];
              const pickedText = picked === null ? '-' : q.options[picked];
              const correctText = q.options[q.correctIndex];
              const correct = picked !== null && picked === q.correctIndex;
              return (
                <ThemedView
                  key={`daily-review-${idx}`}
                  style={[
                    styles.gridItem,
                    { borderColor: correct ? '#2e7d32' : '#b71c1c' },
                  ]}
                >
                  <ThemedText type="defaultSemiBold">Q{idx + 1}</ThemedText>
                  <ThemedText numberOfLines={2}>{q.question}</ThemedText>
                  <ThemedText>You: {pickedText}</ThemedText>
                  <ThemedText>Answer: {correctText}</ThemedText>
                </ThemedView>
              );
            })}
          </ThemedView>

          <AppButton onPress={handleShareScore} label="Share Score" />
          <ThemedText>Come back tomorrow for a new daily challenge.</ThemedText>
        </ThemedView>
      ) : (
        <ThemedView style={[styles.questionContainer, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <TriviaQuestionCard
            question={currentQuestion}
            questionLabel={`Question ${currentIndex + 1} of ${questionsThisGame}`}
            selectedIndex={selectedIndex}
            isCorrect={isCorrect}
            revealResult={selectedIndex !== null}
            onSelectOption={handleAnswerPress}
            onNext={handleNextQuestion}
            nextLabel={currentIndex + 1 === questionsThisGame ? 'Finish Challenge' : 'Next Question'}
            showNext={selectedIndex !== null}
            disableOptions={false}
            pointsAwarded={null}
            showEducation
          />
        </ThemedView>
      )}
    </ParallaxScrollView>
  );
}

const styles = StyleSheet.create({
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    marginBottom: Spacing.md,
    paddingHorizontal: Spacing.md,
  },
  stepContainer: {
    gap: Spacing.xs,
    marginBottom: Spacing.md,
    paddingHorizontal: Spacing.md,
  },
  questionContainer: {
    gap: Spacing.sm,
    marginTop: Spacing.md,
    paddingHorizontal: Spacing.md,
    borderWidth: 1,
    borderRadius: Radius.md,
    paddingVertical: Spacing.md,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  gridItem: {
    width: '48%',
    padding: Spacing.sm,
    borderRadius: Radius.sm,
    borderWidth: 1,
    gap: Spacing.xs,
  },
});

