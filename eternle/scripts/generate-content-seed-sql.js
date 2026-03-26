const fs = require('fs');

const qPath = '/Users/jeffithomas/Desktop/eternle/eternle/constants/questions.ts';
const wPath = '/Users/jeffithomas/Desktop/eternle/eternle/lib/daily-faith-word.ts';
const out = '/Users/jeffithomas/Desktop/eternle/eternle/supabase/migrations/006_seed_content.sql';

const qSrc = fs.readFileSync(qPath, 'utf8');
const wSrc = fs.readFileSync(wPath, 'utf8');

const qMatch = qSrc.match(/export const questions: Question\[] = (\[[\s\S]*\]);\s*$/);
if (!qMatch) throw new Error('questions array not found');

const questions = Function(`return (${qMatch[1]})`)();

const faithMatch = wSrc.match(/export const FAITH_WORDS = (\[[\s\S]*?\])\.filter/);
const commonMatch = wSrc.match(/const COMMON_WORDS = (\[[\s\S]*?\])\.filter/);
if (!faithMatch || !commonMatch) throw new Error('word arrays not found');

const faithWords = Function(`return (${faithMatch[1]})`)().filter((w) => w.length === 5);
const commonWords = Function(`return (${commonMatch[1]})`)().filter((w) => w.length === 5);

const qJson = JSON.stringify(
  questions.map((q) => ({
    question: q.question,
    options: q.options,
    correct_index: q.correctIndex,
    category: q.category,
    difficulty: q.difficulty,
    bible_reference: q.bible?.reference ?? null,
    bible_text: q.bible?.text ?? null,
    verse_text: q.bible?.verseText ?? null,
    active: true,
  })),
).replace(/'/g, "''");

const uniqAnswers = [...new Set(faithWords.map((w) => w.toLowerCase()))];
const uniqCommon = [...new Set(commonWords.map((w) => w.toLowerCase()))].filter((w) => !uniqAnswers.includes(w));

const sqlString = (s) => `'${String(s).replace(/'/g, "''")}'`;
const answerValues = uniqAnswers.map((w) => `(${sqlString(w)}, true, true)`).join(',\n  ');
const commonValues = uniqCommon.map((w) => `(${sqlString(w)}, false, true)`).join(',\n  ');

const sql = `-- Seed trivia questions and daily word lists from current local content.

insert into public.questions (
  question, options, correct_index, category, difficulty, bible_reference, bible_text, verse_text, active
)
select
  x.question,
  x.options::jsonb,
  x.correct_index,
  x.category,
  x.difficulty,
  x.bible_reference,
  x.bible_text,
  x.verse_text,
  x.active
from jsonb_to_recordset('${qJson}'::jsonb) as x(
  question text,
  options text[],
  correct_index int,
  category text,
  difficulty text,
  bible_reference text,
  bible_text text,
  verse_text text,
  active boolean
)
where not exists (
  select 1 from public.questions q where q.question = x.question
);

insert into public.daily_words (word, is_answer, active)
values
  ${answerValues}
on conflict (word) do update set
  is_answer = excluded.is_answer,
  active = excluded.active,
  updated_at = now();

insert into public.daily_words (word, is_answer, active)
values
  ${commonValues}
on conflict (word) do update set
  is_answer = excluded.is_answer,
  active = excluded.active,
  updated_at = now();
`;

fs.writeFileSync(out, sql);
console.log(`wrote ${out} with ${questions.length} questions, ${uniqAnswers.length} answers, ${uniqCommon.length} valid words`);

