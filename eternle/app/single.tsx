import { useEffect, useMemo, useState } from 'react';
import { Pressable, Share, StyleSheet } from 'react-native';

import ParallaxScrollView from '@/components/parallax-scroll-view';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { AppButton } from '@/components/ui/app-button';
import { TriviaQuestionCard } from '@/components/trivia-question-card';
import { questions as localQuestions, type Question } from '@/constants/questions';
import { AppColors, Radius, Spacing } from '@/constants/theme';
import { useGameSession } from '@/contexts/game-session';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { buildGameQuestions } from '@/lib/build-game-questions';
import { hapticError, hapticSuccess, hapticTap } from '@/lib/haptics';
import { fetchActiveQuestions } from '@/services/content-questions';

const OPTIONS = [3, 5, 10];

export default function SinglePlayerScreen() {
  const { session, setSession } = useGameSession();
  const colorScheme = useColorScheme() ?? 'light';
  const theme = AppColors[colorScheme];
  const [questionBank, setQuestionBank] = useState<Question[]>(localQuestions);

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

  const [questionsPerGame, setQuestionsPerGame] = useState<number>(5);
  const plannedQuestions = Math.min(questionsPerGame, questionBank.length);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [score, setScore] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [isStarted, setIsStarted] = useState(false);
  const [gameQuestions, setGameQuestions] = useState<Question[]>([]);

  const questionsThisGame =
    isStarted || isFinished ? session.questions.length : plannedQuestions;
  const currentQuestion = session.questions[session.currentQuestionIndex];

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

  const handleStart = () => {
    hapticTap();
    setIsStarted(true);
    const built = buildGameQuestions(questionBank, questionsPerGame);
    setGameQuestions(built);
    setAnswers(new Array(built.length).fill(null));
    setSession(() => ({
      status: 'inProgress',
      questions: built,
      currentQuestionIndex: 0,
      score: 0,
    }));
    setCurrentIndex(0);
    setSelectedIndex(null);
    setIsCorrect(null);
    setScore(0);
    setIsFinished(false);
  };

  const handleAnswerPress = (index: number) => {
    if (selectedIndex !== null || isFinished) {
      return;
    }

    setSelectedIndex(index);
    setAnswers((prev) => {
      const next = prev.length ? [...prev] : [];
      next[currentIndex] = index;
      return next;
    });
    const correct = index === currentQuestion.correctIndex;
    setIsCorrect(correct);
    if (correct) {
      hapticSuccess();
      setScore((prev) => prev + 1);
      setSession((prev) => ({
        ...prev,
        score: prev.score + 1,
      }));
    } else {
      hapticError();
    }
  };

  const handleNextQuestion = () => {
    hapticTap();
    const nextIndex = currentIndex + 1;
    if (nextIndex < gameQuestions.length) {
      setCurrentIndex(nextIndex);
      setSession((prev) => ({
        ...prev,
        currentQuestionIndex: nextIndex,
      }));
      setSelectedIndex(null);
      setIsCorrect(null);
    } else {
      setIsFinished(true);
      setSession((prev) => ({
        ...prev,
        status: 'finished',
      }));
    }
  };

  const handleRestart = () => {
    hapticTap();
    setIsStarted(false);
    setGameQuestions([]);
    setCurrentIndex(0);
    setSelectedIndex(null);
    setAnswers([]);
    setIsCorrect(null);
    setScore(0);
    setIsFinished(false);
    setSession(() => ({
      status: 'notStarted',
      questions: [],
      currentQuestionIndex: 0,
      score: 0,
    }));
  };

  const accuracyPct =
    isFinished && gameQuestions.length > 0 ? Math.round((score / gameQuestions.length) * 100) : null;

  const handleShareScore = async () => {
    hapticTap();
    const text = `Eternle Single Player\nScore: ${score}/${gameQuestions.length} (${accuracyPct ?? 0}%)`;
    await Share.share({ message: text });
  };

  return (
    <ParallaxScrollView
      headerBackgroundColor={{ light: '#A1CEDC', dark: '#1D3D47' }}>
      <ThemedView style={styles.titleContainer}>
        <ThemedText type="title">Single Player</ThemedText>
      </ThemedView>

      {!isStarted ? (
        <ThemedView style={styles.stepContainer}>
          <ThemedText type="subtitle">Questions per game</ThemedText>
          <ThemedView style={styles.optionsRow}>
            {OPTIONS.map((value) => {
              const selected = questionsPerGame === value;
              return (
                <Pressable
                  key={value}
                  style={[optionBase, selected && optionSelected]}
                  onPress={() => setQuestionsPerGame(value)}
                >
                  <ThemedText
                    lightColor={selected ? theme.primaryText : theme.text}
                    darkColor={selected ? theme.primaryText : theme.text}
                  >
                    {value}
                  </ThemedText>
                </Pressable>
              );
            })}
          </ThemedView>
          <ThemedText>
            This game will use {questionsThisGame} question{questionsThisGame === 1 ? '' : 's'}.
          </ThemedText>
        </ThemedView>
      ) : (
        <ThemedView style={styles.stepContainer}>
          <ThemedText>Score: {score}</ThemedText>
        </ThemedView>
      )}

      {!isStarted ? (
        <ThemedView style={styles.questionContainer}>
          <ThemedText type="subtitle">Ready?</ThemedText>
          <ThemedText>Answer {questionsThisGame} Bible trivia questions and see your score.</ThemedText>
          <AppButton onPress={handleStart} label="Start Game" />
        </ThemedView>
      ) : isFinished ? (
        <ThemedView style={styles.questionContainer}>
          <ThemedText type="subtitle">Game Over</ThemedText>
          <ThemedText>
            You scored {score} out of {gameQuestions.length}.
          </ThemedText>
          {accuracyPct !== null && <ThemedText>Accuracy: {accuracyPct}%</ThemedText>}

          <ThemedText type="subtitle">Answer review</ThemedText>
          <ThemedView style={styles.grid}>
            {gameQuestions.map((q, idx) => {
              const picked = answers[idx];
              const pickedText = picked === null ? '—' : q.options[picked];
              const correctText = q.options[q.correctIndex];
              const correct = picked !== null && picked === q.correctIndex;
              return (
                <ThemedView
                  key={`single-review-${idx}`}
                  style={[
                    styles.gridItem,
                    { borderColor: correct ? '#2e7d32' : '#b71c1c' },
                  ]}
                >
                  <ThemedText type="defaultSemiBold">Q{idx + 1}</ThemedText>
                  <ThemedText numberOfLines={2}>{q.question}</ThemedText>
                  <ThemedText>
                    You: {pickedText}
                  </ThemedText>
                  <ThemedText>
                    Answer: {correctText}
                  </ThemedText>
                </ThemedView>
              );
            })}
          </ThemedView>

          <AppButton onPress={handleRestart} label="Play Again" />
          <AppButton onPress={handleShareScore} label="Share Score" />
        </ThemedView>
      ) : (
        <ThemedView style={styles.questionContainer}>
          <TriviaQuestionCard
            question={currentQuestion}
            questionLabel={`Question ${currentIndex + 1} of ${questionsThisGame}`}
            selectedIndex={selectedIndex}
            isCorrect={isCorrect}
            revealResult={isCorrect !== null}
            onSelectOption={handleAnswerPress}
            onNext={handleNextQuestion}
            nextLabel={currentIndex + 1 === questionsThisGame ? 'Finish Game' : 'Next Question'}
            showNext={isCorrect !== null}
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
  optionsRow: {
    flexDirection: 'row',
    gap: Spacing.xs,
    marginTop: Spacing.xs,
    flexWrap: 'wrap',
  },
});

