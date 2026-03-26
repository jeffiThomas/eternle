# Eternle

Eternle is a Christian trivia + daily word puzzle app built with **Expo / React Native**.

## Modes
- **Eternle (Daily Word)**: Wordle-style daily faith word.
- **Daily Challenge (Trivia)**: same 10 trivia questions for everyone each day.
- **Single Player**: quick trivia run with answer review.
- **Multiplayer**: create/join a room and battle live.

## Tech stack
- Expo + React Native
- TypeScript
- Supabase (rooms + leaderboard + managed content)

## Getting started

### Prereqs
- Node.js + npm
- Expo Go app (iOS / Android)

### Install + run

```bash
cd eternle
npm install
npm start
```

Scan the QR code with Expo Go.

## Supabase setup (required for multiplayer + leaderboard + managed content)

This app expects Supabase tables for:
- Multiplayer rooms (`rooms`, `room_players`, `players`)
- Daily leaderboard (`daily_results`)
- Managed content (`questions`, `daily_words`, `daily_word_assignments`)

### Apply migrations
In the Supabase Dashboard → **SQL Editor**, run:

1. `eternle/supabase/schema.sql` (recommended for a fresh setup)\n+
Or, if you prefer running only the content migrations:\n+
1. `eternle/supabase/migrations/005_content_tables.sql`\n+2. `eternle/supabase/migrations/006_seed_content.sql`\n+
Then verify the tables exist in the Table Editor.

## Content management (no-code)

### Trivia questions
Table: `public.questions`

- **Add/edit** rows in the Supabase Table Editor.
- Use `active=false` to hide a question without deleting.
- `options` must be a JSON array of **exactly 4 strings**.
- `correct_index` must be 0–3.

Example `options` value:

```json
["John 3:16","Romans 6:23","Genesis 1:1","Psalm 23:1"]
```

### Daily words (Eternle)
Table: `public.daily_words`

- `word`: lowercase 5 letters
- `active`: include/exclude from the word list
- `is_answer`: whether the word can be picked as the daily answer

Table: `public.daily_word_assignments`

- This locks in the daily answer per `day_key` so the answer is stable across devices.\n+
## Notes on Supabase keys
The Supabase URL + anon key currently live in `eternle/lib/supabase.ts`.\n+
Anon keys are typically safe to publish **as long as RLS policies are correct**.\n+
## Friend checkout

```bash
git clone https://github.com/jeffiThomas/eternle.git
cd eternle/eternle
npm install
npm start
```

