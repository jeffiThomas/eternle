import type { Question } from '@/constants/questions';

export function buildGameQuestions(
  allQuestions: Question[],
  questionsPerGame: number,
): Question[] {
  const maxCount = Math.min(questionsPerGame, allQuestions.length);
  const shuffle = (items: Question[]) => [...items].sort(() => Math.random() - 0.5);

  const easy = shuffle(allQuestions.filter((q) => q.difficulty === 'easy'));
  const medium = shuffle(allQuestions.filter((q) => q.difficulty === 'medium'));
  const hard = shuffle(allQuestions.filter((q) => q.difficulty === 'hard'));

  const pools: Record<'easy' | 'medium' | 'hard', Question[]> = {
    easy,
    medium,
    hard,
  };

  const order: Array<keyof typeof pools> = ['easy', 'medium', 'hard'];
  const result: Question[] = [];
  let i = 0;

  while (
    result.length < maxCount &&
    (pools.easy.length || pools.medium.length || pools.hard.length)
  ) {
    const diff = order[i % order.length];
    if (pools[diff].length) {
      result.push(pools[diff].shift() as Question);
    }
    i += 1;
  }

  if (result.length < maxCount) {
    const remaining = shuffle([...pools.easy, ...pools.medium, ...pools.hard]);
    for (const q of remaining) {
      if (result.length >= maxCount) break;
      if (!result.includes(q)) {
        result.push(q);
      }
    }
  }

  return result;
}
