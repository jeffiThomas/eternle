import { Pressable, StyleSheet, View } from 'react-native';

import { AppButton } from '@/components/ui/app-button';
import { ThemedText } from '@/components/themed-text';
import { AppColors, Radius, Spacing } from '@/constants/theme';
import type { Question } from '@/constants/questions';
import { useColorScheme } from '@/hooks/use-color-scheme';

type Props = {
  question: Question;
  questionLabel: string;
  selectedIndex: number | null;
  isCorrect: boolean | null;
  disableOptions?: boolean;
  revealResult: boolean;
  pointsAwarded?: number | null;
  onSelectOption: (index: number) => void;
  onNext: () => void;
  nextLabel: string;
  /** Show next/finish after user has answered */
  showNext: boolean;
  showEducation?: boolean;
};

export function TriviaQuestionCard({
  question,
  questionLabel,
  selectedIndex,
  isCorrect,
  disableOptions = false,
  revealResult,
  pointsAwarded = null,
  onSelectOption,
  onNext,
  nextLabel,
  showNext,
  showEducation = true,
}: Props) {
  const colorScheme = useColorScheme() ?? 'light';
  const theme = AppColors[colorScheme];
  const bible = question.bible ?? null;

  const cardStyle = {
    padding: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: 1,
    gap: Spacing.sm,
    backgroundColor: theme.card,
    borderColor: theme.border,
  };

  const optionBase = {
    padding: 12,
    borderRadius: Radius.sm,
    borderWidth: 1,
    marginTop: 8,
    backgroundColor: theme.surface,
    borderColor: theme.border,
  };

  const answered = selectedIndex !== null;
  const optionsDisabled = answered || disableOptions;

  return (
    <View style={cardStyle}>
      <ThemedText type="subtitle">{questionLabel}</ThemedText>
      <ThemedText>Category: {question.category}</ThemedText>
      <ThemedText style={styles.questionText}>{question.question}</ThemedText>

      {question.options.map((option, index) => {
        const isSelected = selectedIndex === index;
        const isCorrectOption = index === question.correctIndex;

        return (
          <Pressable
            key={option}
            style={[
              optionBase,
              !revealResult && isSelected && [
                styles.optionSelected,
                { backgroundColor: theme.secondary },
              ],
              revealResult && isCorrectOption && styles.optionCorrect,
              revealResult && isSelected && isCorrect === false && styles.optionIncorrect,
            ]}
            onPress={() => {
              if (!optionsDisabled) onSelectOption(index);
            }}
            disabled={optionsDisabled}
          >
            <ThemedText>{option}</ThemedText>
          </Pressable>
        );
      })}

      {revealResult && (disableOptions || showNext) && (
        <View style={styles.feedbackContainer}>
          <ThemedText type="subtitle">
            Correct answer: {question.options[question.correctIndex]}
          </ThemedText>

          {selectedIndex === null ? (
            <ThemedText type="subtitle" lightColor="#b71c1c" darkColor="#ef9a9a">
              Time&apos;s up.
            </ThemedText>
          ) : null}

          {typeof pointsAwarded === 'number' && pointsAwarded > 0 && (
            <ThemedText type="subtitle" lightColor="#2e7d32" darkColor="#a5d6a7">
              +{pointsAwarded} points
            </ThemedText>
          )}

          {showEducation && (
            <View style={styles.educationContainer}>
              <ThemedText type="subtitle">Bible</ThemedText>
              {bible ? (
                <>
                  <ThemedText type="defaultSemiBold">{bible.reference}</ThemedText>
                  {bible.verseText ? (
                    <ThemedText>{bible.verseText}</ThemedText>
                  ) : null}
                  <ThemedText>{bible.text}</ThemedText>
                </>
              ) : (
                <ThemedText>
                  Study tip: look up the passage related to this question ({question.category}).
                </ThemedText>
              )}
            </View>
          )}

          {showNext && selectedIndex !== null && (
            <AppButton label={nextLabel} onPress={onNext} />
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  questionText: {
    fontSize: 18,
    lineHeight: 24,
  },
  optionCorrect: {
    backgroundColor: '#2e7d32',
    borderColor: '#a5d6a7',
  },
  optionIncorrect: {
    backgroundColor: '#b71c1c',
    borderColor: '#ef9a9a',
  },
  feedbackContainer: {
    marginTop: 16,
    gap: 12,
  },
  educationContainer: {
    gap: 6,
    marginTop: 6,
  },
  optionSelected: {
    borderColor: '#C6914E',
    borderWidth: 2,
  },
});
