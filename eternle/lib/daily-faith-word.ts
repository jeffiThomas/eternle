export const FAITH_WORDS = [
  'grace',
  'mercy',
  'faith',
  'truth',
  'peace',
  'psalm',
  'psalm',
  'cross',
  'glory',
  'crown',
  'angel',
  'altar',
  'manna',
  'bread',
  'light',
  'sheep',
  'saint',
  'jesus',
  'moses',
  'angel',
].filter((w) => w.length === 5);

const COMMON_WORDS = [
  'about',
  'above',
  'abide',
  'adore',
  'after',
  'again',
  'aglow',
  'alone',
  'among',
  'apple',
  'aside',
  'baker',
  'belly',
  'bless',
  'brave',
  'bread',
  'bring',
  'broth',
  'camel',
  'carry',
  'charm',
  'child',
  'choir',
  'clean',
  'close',
  'coven',
  'daily',
  'david',
  'dream',
  'earth',
  'elder',
  'favor',
  'feast',
  'flock',
  'forgive',
  'frank',
  'giant',
  'given',
  'glove',
  'grape',
  'green',
  'guide',
  'heart',
  'honey',
  'honor',
  'house',
  'humble',
  'judge',
  'kings',
  'known',
  'labor',
  'laugh',
  'learn',
  'light',
  'loved',
  'lover',
  'manna',
  'march',
  'mercy',
  'might',
  'music',
  'noble',
  'olive',
  'parch',
  'place',
  'plant',
  'power',
  'praise',
  'pride',
  'queen',
  'quiet',
  'raise',
  'ready',
  'renew',
  'river',
  'royal',
  'saint',
  'saved',
  'sheep',
  'shine',
  'short',
  'sight',
  'simon',
  'speak',
  'spoke',
  'stand',
  'stone',
  'story',
  'sword',
  'table',
  'teach',
  'thank',
  'thorn',
  'tithe',
  'tower',
  'trust',
  'unity',
  'value',
  'water',
  'wheat',
  'woman',
  'world',
  'worth',
  'young',
].filter((w) => w.length === 5);

const VALID_WORDS = new Set([...FAITH_WORDS, ...COMMON_WORDS]);

export function isValidFiveLetterWord(input: string): boolean {
  const guess = input.trim().toLowerCase();
  if (!/^[a-z]{5}$/.test(guess)) return false;
  return VALID_WORDS.has(guess);
}

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function getDailyWordKey(date = new Date()): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getDailyFaithWord(date = new Date()): string {
  const key = getDailyWordKey(date);
  const idx = hashString(`faith-word:${key}`) % FAITH_WORDS.length;
  return FAITH_WORDS[idx];
}

