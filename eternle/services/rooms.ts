import type { Question } from '@/constants/questions';
import { buildGameQuestions } from '@/lib/build-game-questions';
import { idsEqual, isUuid, normalizeShortCodeInput, randomShortCode } from '@/lib/room-utils';
import { supabase } from '@/lib/supabase';
import { fetchActiveQuestions } from '@/services/content-questions';
import type { Room, RoomPlayer, RoomStatus } from '@/types/room';

type DbRoom = {
  id: string;
  short_code: string | null;
  host_id: string;
  status: RoomStatus;
  settings: { questionsPerGame?: number } | null;
  current_question_index: number;
  questions: Question[] | null;
  created_at: string;
  updated_at: string;
};

type DbRoomPlayer = {
  room_id: string;
  player_id: string;
  display_name: string;
  score: number;
  joined_at: string;
};

function formatSupabaseError(err: unknown): string {
  if (err && typeof err === 'object') {
    const e = err as { message?: string; details?: string; hint?: string; code?: string };
    return [e.message, e.details, e.hint].filter(Boolean).join(' — ') || 'Unknown error';
  }
  return String(err);
}

function mapDbToRoom(row: DbRoom, players: DbRoomPlayer[]): Room {
  const settings = row.settings ?? {};
  return {
    id: row.id,
    shortCode: row.short_code ?? null,
    hostId: row.host_id,
    status: row.status,
    settings: {
      questionsPerGame: settings.questionsPerGame ?? 5,
    },
    players: players.map(
      (p): RoomPlayer => ({
        id: p.player_id,
        displayName: p.display_name,
        score: p.score,
        joinedAt: p.joined_at,
      }),
    ),
    questions: Array.isArray(row.questions) ? row.questions : [],
    currentQuestionIndex: row.current_question_index,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function resolveRoomId(input: string): Promise<string | null> {
  const raw = input.trim();
  if (!raw) return null;
  if (isUuid(raw)) {
    return raw;
  }
  const code = normalizeShortCodeInput(raw);
  if (code.length < 4) return null;
  const { data, error } = await supabase.from('rooms').select('id').eq('short_code', code).maybeSingle();
  if (error) throw new Error(formatSupabaseError(error));
  return data?.id ?? null;
}

export async function getRoom(roomId: string): Promise<Room | null> {
  const { data: row, error } = await supabase.from('rooms').select('*').eq('id', roomId).single();
  if (error || !row) return null;

  const { data: rps, error: e2 } = await supabase
    .from('room_players')
    .select('*')
    .eq('room_id', roomId)
    .order('joined_at', { ascending: true });
  if (e2) throw e2;

  return mapDbToRoom(row as DbRoom, (rps ?? []) as DbRoomPlayer[]);
}

export async function createRoom(
  hostId: string,
  hostDisplayName: string,
  questionsPerGame: number,
): Promise<Room> {
  const settings = { questionsPerGame };

  for (let attempt = 0; attempt < 12; attempt += 1) {
    const short_code = randomShortCode(6);
    const { data: room, error: roomError } = await supabase
      .from('rooms')
      .insert({
        host_id: hostId,
        status: 'waiting',
        settings,
        short_code,
      })
      .select()
      .single();

    if (roomError) {
      if (roomError.code === '23505') {
        continue;
      }
      if (roomError.message?.includes('short_code') || roomError.code === '42703') {
        throw new Error(
          'Database missing short_code column. Run supabase/migrations/002_short_code.sql in Supabase SQL editor.',
        );
      }
      throw new Error(formatSupabaseError(roomError));
    }

    if (!room?.id) continue;

    const { error: insertPlayerError } = await supabase.from('room_players').insert({
      room_id: room.id,
      player_id: hostId,
      display_name: hostDisplayName,
      score: 0,
    });
    if (insertPlayerError) {
      throw new Error(formatSupabaseError(insertPlayerError));
    }

    const full = await getRoom(room.id as string);
    if (!full) throw new Error('Room not found after create');
    return full;
  }

  throw new Error('Could not create room (try again)');
}

export async function joinRoom(
  roomId: string,
  playerId: string,
  displayName: string,
): Promise<Room> {
  const { error } = await supabase.from('room_players').insert({
    room_id: roomId,
    player_id: playerId,
    display_name: displayName,
    score: 0,
  });
  if (error) {
    if (error.code === '23505') {
      const existing = await getRoom(roomId);
      if (existing) return existing;
    }
    throw error;
  }

  const full = await getRoom(roomId);
  if (!full) throw new Error('Room not found after join');
  return full;
}

export async function startRoom(roomId: string, hostId: string): Promise<Room> {
  const { data: row, error } = await supabase.from('rooms').select('*').eq('id', roomId).single();
  if (error || !row) {
    throw new Error(error ? formatSupabaseError(error) : 'Room not found');
  }
  const dbRow = row as DbRoom;
  if (!idsEqual(dbRow.host_id, hostId)) {
    throw new Error('Only the host can start the game');
  }
  if (dbRow.status !== 'waiting') {
    const again = await getRoom(roomId);
    if (!again) throw new Error('Room not found');
    return again;
  }

  const qpg = dbRow.settings?.questionsPerGame ?? 5;
  const sourceQuestions = await fetchActiveQuestions();
  const built = buildGameQuestions(sourceQuestions, qpg);

  const { data: updated, error: upError } = await supabase
    .from('rooms')
    .update({
      status: 'inProgress',
      questions: built,
      current_question_index: 0,
      updated_at: new Date().toISOString(),
    })
    .eq('id', roomId)
    .select()
    .single();

  if (upError) {
    throw new Error(formatSupabaseError(upError));
  }
  if (!updated) {
    throw new Error('Update returned no row (check RLS or room id)');
  }

  const full = await getRoom(roomId);
  if (!full) throw new Error('Room not found after start');
  return full;
}

export async function submitRoomAnswer(
  roomId: string,
  playerId: string,
  questionIndex: number,
  selectedIndex: number,
  timeLeftMs: number,
  totalSeconds: number,
): Promise<{ correct: boolean; room: Room; pointsAwarded: number }> {
  const room = await getRoom(roomId);
  if (!room || room.status !== 'inProgress') {
    throw new Error('Match is not in progress');
  }
  if (questionIndex !== room.currentQuestionIndex) {
    throw new Error('That is not the current question');
  }
  const q = room.questions[questionIndex];
  if (!q) throw new Error('Question not found');
  const correct = selectedIndex === q.correctIndex;
  let pointsAwarded = 0;
  if (correct) {
    const { data: row, error: selErr } = await supabase
      .from('room_players')
      .select('score')
      .eq('room_id', roomId)
      .eq('player_id', playerId)
      .single();
    if (selErr) throw new Error(formatSupabaseError(selErr));
    const secondsLeft = Math.max(0, timeLeftMs) / 1000;
    const fraction = totalSeconds <= 0 ? 0 : Math.min(1, secondsLeft / totalSeconds);
    const MAX_POINTS = 10;
    // Earlier answers => higher points. At 0 seconds, still get 1 point (if correct).
    const points = Math.max(1, Math.ceil(1 + fraction * (MAX_POINTS - 1)));
    pointsAwarded = points;
    const nextScore = (row?.score ?? 0) + pointsAwarded;
    const { error: upErr } = await supabase
      .from('room_players')
      .update({ score: nextScore })
      .eq('room_id', roomId)
      .eq('player_id', playerId);
    if (upErr) throw new Error(formatSupabaseError(upErr));
  }
  const next = await getRoom(roomId);
  if (!next) throw new Error('Room not found');
  return { correct, room: next, pointsAwarded };
}

export async function advanceRoomQuestion(roomId: string, requesterId: string): Promise<Room> {
  const room = await getRoom(roomId);
  if (!room) throw new Error('Room not found');
  if (!idsEqual(room.hostId, requesterId)) {
    throw new Error('Only the host can go to the next question');
  }
  if (room.status !== 'inProgress') {
    return room;
  }
  const nextIdx = room.currentQuestionIndex + 1;
  if (nextIdx >= room.questions.length) {
    const { error } = await supabase
      .from('rooms')
      .update({
        status: 'finished',
        updated_at: new Date().toISOString(),
      })
      .eq('id', roomId);
    if (error) throw new Error(formatSupabaseError(error));
  } else {
    const { error } = await supabase
      .from('rooms')
      .update({
        current_question_index: nextIdx,
        updated_at: new Date().toISOString(),
      })
      .eq('id', roomId);
    if (error) throw new Error(formatSupabaseError(error));
  }
  const full = await getRoom(roomId);
  if (!full) throw new Error('Room not found');
  return full;
}

export function subscribeToRoom(roomId: string, onRoom: (room: Room | null) => void) {
  let cancelled = false;

  const refresh = async () => {
    if (cancelled) return;
    try {
      const room = await getRoom(roomId);
      onRoom(room);
    } catch {
      onRoom(null);
    }
  };

  void refresh();

  const channel = supabase
    .channel(`room:${roomId}`)
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'rooms', filter: `id=eq.${roomId}` },
      () => void refresh(),
    )
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'room_players',
        filter: `room_id=eq.${roomId}`,
      },
      () => void refresh(),
    )
    .subscribe();

  return () => {
    cancelled = true;
    supabase.removeChannel(channel);
  };
}
