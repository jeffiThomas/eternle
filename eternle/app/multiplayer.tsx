import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
} from 'react-native';

import { TriviaQuestionCard } from '@/components/trivia-question-card';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { AppButton } from '@/components/ui/app-button';
import { AppColors, Radius, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { hapticError, hapticSuccess, hapticTap } from '@/lib/haptics';
import { clearPersistedPlayer, loadPersistedPlayer, persistPlayer } from '@/lib/player-storage';
import { createPlayer } from '@/services/players';
import { idsEqual } from '@/lib/room-utils';
import {
  advanceRoomQuestion,
  createRoom,
  getRoom,
  joinRoom,
  resolveRoomId,
  startRoom,
  submitRoomAnswer,
  subscribeToRoom,
} from '@/services/rooms';
import type { Room } from '@/types/room';

const OPTIONS = [3, 5, 10];

export default function MultiplayerScreen() {
  const colorScheme = useColorScheme() ?? 'light';
  const theme = AppColors[colorScheme];

  const inputStyle = useMemo(
    () => ({
      borderWidth: 1,
      borderRadius: Radius.sm,
      paddingHorizontal: 12,
      paddingVertical: 10,
      fontSize: 16,
      color: theme.text,
      backgroundColor: theme.surface,
      borderColor: theme.border,
    }),
    [theme.border, theme.surface, theme.text],
  );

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

  const [name, setName] = useState('');
  const [playerId, setPlayerId] = useState<string | null>(null);
  const [savedDisplayName, setSavedDisplayName] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);

  const [questionsPerGame, setQuestionsPerGame] = useState<number>(5);
  const [joinCode, setJoinCode] = useState('');
  const [activeRoomId, setActiveRoomId] = useState<string | null>(null);
  const [room, setRoom] = useState<Room | null>(null);

  const [answerSelected, setAnswerSelected] = useState<number | null>(null);
  const [answerCorrect, setAnswerCorrect] = useState<boolean | null>(null);

  const isHost = Boolean(room && playerId && idsEqual(room.hostId, playerId));
  const showSignedInCard = Boolean(playerId && (!room || room.status === 'waiting'));
  const roomStatus = room?.status;
  const roomId = room?.id;
  const roomQuestionIndex = room?.currentQuestionIndex;
  const roomQuestionsLen = room?.questions.length ?? 0;

  const handleBattleNext = useCallback(async () => {
    if (!activeRoomId || !playerId) return;
    hapticTap();
    setLoading(true);
    setErrorText(null);
    try {
      await advanceRoomQuestion(activeRoomId, playerId);
    } catch (error: unknown) {
      hapticError();
      const message = error instanceof Error ? error.message : 'Could not advance';
      setErrorText(message);
    } finally {
      setLoading(false);
    }
  }, [activeRoomId, playerId]);

  const QUESTION_SECONDS = 10;
  const [timeLeft, setTimeLeft] = useState<number>(QUESTION_SECONDS);
  const [timeProgress, setTimeProgress] = useState<number>(1);
  const [revealResult, setRevealResult] = useState<boolean>(false);
  const [pointsAwarded, setPointsAwarded] = useState<number | null>(null);
  const [revealLeft, setRevealLeft] = useState<number>(0);
  const timerIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const advancedForQuestionIndexRef = useRef<number | null>(null);
  const questionEndAtRef = useRef<number>(Date.now() + QUESTION_SECONDS * 1000);
  const revealTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const prevLeftSecRef = useRef<number>(QUESTION_SECONDS);
  const revealIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const timerKeyRef = useRef<string | null>(null);

  useEffect(() => {
    let alive = true;
    void (async () => {
      const p = await loadPersistedPlayer();
      if (!alive || !p) return;
      setPlayerId(p.playerId);
      setSavedDisplayName(p.displayName);
      setName(p.displayName);
    })();
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (!activeRoomId) {
      setRoom(null);
      return;
    }
    return subscribeToRoom(activeRoomId, setRoom);
  }, [activeRoomId]);

  useEffect(() => {
    setAnswerSelected(null);
    setAnswerCorrect(null);
    setRevealResult(false);
    setPointsAwarded(null);
    setRevealLeft(0);
  }, [room?.currentQuestionIndex, room?.status, room?.id]);

  useEffect(() => {
    const clearTimers = () => {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
        timerIntervalRef.current = null;
      }
      if (revealTimeoutRef.current) {
        clearTimeout(revealTimeoutRef.current);
        revealTimeoutRef.current = null;
      }
      if (revealIntervalRef.current) {
        clearInterval(revealIntervalRef.current);
        revealIntervalRef.current = null;
      }
    };

    if (!roomId || roomStatus !== 'inProgress' || roomQuestionIndex === undefined) {
      timerKeyRef.current = null;
      clearTimers();
      setTimeLeft(QUESTION_SECONDS);
      setTimeProgress(1);
      setRevealResult(false);
      return;
    }

    // If we briefly don't have questions data (transient refresh), don't reset the local timer.
    if (roomQuestionsLen === 0) {
      return;
    }

    const questionIndex = roomQuestionIndex;
    const key = `${roomId}:${questionIndex}`;
    if (timerKeyRef.current === key) {
      return;
    }
    timerKeyRef.current = key;

    clearTimers();
    advancedForQuestionIndexRef.current = null;
    setRevealResult(false);
    setPointsAwarded(null);

    const totalMs = QUESTION_SECONDS * 1000;
    const endAt = Date.now() + totalMs;
    questionEndAtRef.current = endAt;
    prevLeftSecRef.current = QUESTION_SECONDS;
    setTimeLeft(QUESTION_SECONDS);
    setTimeProgress(1);

    timerIntervalRef.current = setInterval(() => {
      const leftMs = endAt - Date.now();
      const leftSec = Math.max(0, Math.ceil(leftMs / 1000));

      const progress = Math.max(0, Math.min(1, leftMs / totalMs));
      setTimeProgress(progress);

      if (prevLeftSecRef.current !== leftSec) {
        prevLeftSecRef.current = leftSec;
        setTimeLeft(leftSec);
      }

      if (leftSec <= 0) {
        if (advancedForQuestionIndexRef.current !== questionIndex) {
          advancedForQuestionIndexRef.current = questionIndex;
          setRevealResult(true);
          setRevealLeft(7);

          if (revealTimeoutRef.current) {
            clearTimeout(revealTimeoutRef.current);
            revealTimeoutRef.current = null;
          }
          if (revealIntervalRef.current) {
            clearInterval(revealIntervalRef.current);
            revealIntervalRef.current = null;
          }

          revealIntervalRef.current = setInterval(() => {
            setRevealLeft((prev) => {
              if (prev <= 1) {
                if (revealIntervalRef.current) {
                  clearInterval(revealIntervalRef.current);
                  revealIntervalRef.current = null;
                }
                return 0;
              }
              return prev - 1;
            });
          }, 1000);

          // Hold the reveal for a moment so both devices can see the answer + verse.
          if (isHost) {
            revealTimeoutRef.current = setTimeout(() => {
              void handleBattleNext();
            }, 7000);
          }
        }
      }
    }, 80);

    return () => {
      clearTimers();
    };
  }, [roomStatus, roomQuestionIndex, roomId, roomQuestionsLen, isHost, handleBattleNext]);

  const handleCreatePlayer = async () => {
    if (!name.trim()) return;
    hapticTap();
    setLoading(true);
    setErrorText(null);
    try {
      const player = await createPlayer(name.trim());
      setPlayerId(player.id);
      setSavedDisplayName(player.display_name);
      await persistPlayer(player.id, player.display_name);
    } catch (error: unknown) {
      hapticError();
      const message = error instanceof Error ? error.message : 'Failed to create player';
      setErrorText(message);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateRoom = async () => {
    if (!playerId || !savedDisplayName) {
      setErrorText('Create or load a player first');
      return;
    }
    hapticTap();
    setLoading(true);
    setErrorText(null);
    try {
      const r = await createRoom(playerId, savedDisplayName, questionsPerGame);
      setActiveRoomId(r.id);
    } catch (error: unknown) {
      hapticError();
      const message = error instanceof Error ? error.message : 'Failed to create room';
      setErrorText(message);
    } finally {
      setLoading(false);
    }
  };

  const handleJoinRoom = async () => {
    const id = joinCode.trim();
    if (!playerId || !savedDisplayName) {
      setErrorText('Create or load a player first');
      return;
    }
    if (!id) return;
    hapticTap();
    setLoading(true);
    setErrorText(null);
    try {
      const resolvedId = await resolveRoomId(id);
      if (!resolvedId) {
        hapticError();
        setErrorText('Room not found. Check the code (e.g. ABC123) or full room ID.');
        return;
      }
      const exists = await getRoom(resolvedId);
      if (!exists) {
        hapticError();
        setErrorText('Room not found.');
        return;
      }
      await joinRoom(resolvedId, playerId, savedDisplayName);
      setActiveRoomId(resolvedId);
    } catch (error: unknown) {
      hapticError();
      const message = error instanceof Error ? error.message : 'Failed to join room';
      setErrorText(message);
    } finally {
      setLoading(false);
    }
  };

  const handleStartGame = async () => {
    if (!activeRoomId || !playerId) return;
    hapticTap();
    setLoading(true);
    setErrorText(null);
    try {
      await startRoom(activeRoomId, playerId);
    } catch (error: unknown) {
      hapticError();
      const message = error instanceof Error ? error.message : 'Failed to start game';
      setErrorText(message);
    } finally {
      setLoading(false);
    }
  };

  const handleBattleAnswer = async (index: number) => {
    if (
      !room ||
      !activeRoomId ||
      !playerId ||
      answerSelected !== null ||
      loading ||
      timeLeft <= 0
    ) {
      return;
    }
    const timeLeftMs = Math.max(0, questionEndAtRef.current - Date.now());
    if (timeLeftMs <= 0) return;
    hapticTap();

    setLoading(true);
    setErrorText(null);
    try {
      const { correct, pointsAwarded: awarded } = await submitRoomAnswer(
        activeRoomId,
        playerId,
        room.currentQuestionIndex,
        index,
        timeLeftMs,
        QUESTION_SECONDS,
      );
      setAnswerSelected(index);
      setAnswerCorrect(correct);
      setPointsAwarded(awarded);
      if (correct) hapticSuccess();
      else hapticError();
    } catch (error: unknown) {
      hapticError();
      const message = error instanceof Error ? error.message : 'Could not submit answer';
      setErrorText(message);
    } finally {
      setLoading(false);
    }
  };

  const handleLeaveLobby = async () => {
    hapticTap();
    setActiveRoomId(null);
    setRoom(null);
    setJoinCode('');
  };

  const handleSignOutPlayer = async () => {
    hapticTap();
    await clearPersistedPlayer();
    setPlayerId(null);
    setSavedDisplayName(null);
    setActiveRoomId(null);
    setRoom(null);
  };

  const currentBattleQuestion =
    room && room.status === 'inProgress' && room.questions.length > 0
      ? room.questions[room.currentQuestionIndex]
      : undefined;

  return (
    <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
      <ThemedView style={styles.container}>
        <ThemedText type="title">Multiplayer</ThemedText>

        {!playerId ? (
          <>
            <ThemedText type="subtitle">Step 1: Your name</ThemedText>
            <TextInput
              style={inputStyle}
              placeholder="Display name"
              placeholderTextColor="#8e8e93"
              value={name}
              onChangeText={setName}
            />
            <AppButton
              onPress={handleCreatePlayer}
              disabled={loading}
              label={loading ? 'Saving...' : 'Save player'}
            />
          </>
        ) : (
          <>
            {showSignedInCard && (
              <ThemedView
                style={[
                  styles.signedInCard,
                  { backgroundColor: theme.card, borderColor: theme.border },
                ]}
              >
                <ThemedText type="defaultSemiBold" style={styles.signedInTitle}>
                  Signed in
                </ThemedText>
                <ThemedView style={styles.signedInRow}>
                  <ThemedText type="subtitle" style={styles.signedInName}>
                    {savedDisplayName}
                  </ThemedText>
                  <ThemedView
                    style={[
                      styles.idPill,
                      { backgroundColor: theme.surface, borderColor: theme.border },
                    ]}
                  >
                    <ThemedText style={styles.idPillText}>{playerId.slice(0, 8)}…</ThemedText>
                  </ThemedView>
                </ThemedView>

                <Pressable style={styles.secondaryButton} onPress={handleSignOutPlayer}>
                  <ThemedText>Sign out (this device)</ThemedText>
                </Pressable>
              </ThemedView>
            )}

            {!activeRoomId ? (
              <>
                <ThemedText type="subtitle">Lobby</ThemedText>
                <ThemedView style={styles.lobbyGrid}>
                  <ThemedView
                    style={[
                      styles.lobbyCard,
                      { backgroundColor: theme.card, borderColor: theme.border },
                    ]}
                  >
                    <ThemedText type="defaultSemiBold" style={styles.lobbyCardTitle}>
                      Create room (host)
                    </ThemedText>
                    <ThemedText style={styles.muted}>
                      Pick how many questions the match will use.
                    </ThemedText>
                    <ThemedText type="defaultSemiBold">Questions per game</ThemedText>
                    <ThemedView style={styles.optionsRow}>
                      {OPTIONS.map((value) => {
                        const selected = questionsPerGame === value;
                        return (
                          <Pressable
                            key={value}
                            style={[optionBase, selected && optionSelected]}
                            onPress={() => setQuestionsPerGame(value)}
                            disabled={loading}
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
                    <AppButton
                      onPress={handleCreateRoom}
                      disabled={loading}
                      label={loading ? 'Creating...' : 'Create room'}
                    />
                  </ThemedView>

                  <ThemedView
                    style={[
                      styles.lobbyCard,
                      { backgroundColor: theme.card, borderColor: theme.border },
                    ]}
                  >
                    <ThemedText type="defaultSemiBold" style={styles.lobbyCardTitle}>
                      Join room
                    </ThemedText>
                    <ThemedText style={styles.muted}>Enter a room code from a friend.</ThemedText>
                    <TextInput
                      style={inputStyle}
                      placeholder="Room code (e.g. ABC123)"
                      placeholderTextColor="#8e8e93"
                      value={joinCode}
                      onChangeText={setJoinCode}
                      autoCapitalize="characters"
                    />
                    <AppButton
                      onPress={handleJoinRoom}
                      disabled={loading}
                      label={loading ? 'Joining...' : 'Join room'}
                    />
                  </ThemedView>
                </ThemedView>
              </>
            ) : (
              <>
                {!room && <ThemedText>Loading room…</ThemedText>}
                {room && room.status === 'waiting' && (
                  <>
                    <ThemedText type="subtitle">Room</ThemedText>
                    {room.shortCode ? (
                      <>
                        <ThemedText type="defaultSemiBold">Room code (share this)</ThemedText>
                        <ThemedText style={styles.roomCode} selectable>
                          {room.shortCode}
                        </ThemedText>
                        <ThemedText type="defaultSemiBold">Room ID (optional)</ThemedText>
                        <ThemedText selectable style={styles.smallMuted}>
                          {room.id}
                        </ThemedText>
                      </>
                    ) : (
                      <>
                        <ThemedText type="defaultSemiBold">Room ID</ThemedText>
                        <ThemedText selectable>{room.id}</ThemedText>
                      </>
                    )}
                    <ThemedText type="defaultSemiBold">Players</ThemedText>
                    {room.players.map((p) => (
                      <ThemedText key={p.id}>
                        {p.displayName}
                        {idsEqual(p.id, room.hostId) ? ' (host)' : ''} — score {p.score}
                      </ThemedText>
                    ))}
                    {isHost && (
                      <AppButton
                        onPress={handleStartGame}
                        disabled={loading}
                        label={loading ? 'Starting...' : 'Start game'}
                      />
                    )}
                    {!isHost && <ThemedText>Waiting for the host to start…</ThemedText>}
                  </>
                )}

                {room && room.status === 'inProgress' && currentBattleQuestion && (
                  <>
                    <ThemedText type="subtitle">Live match</ThemedText>
                    {room.shortCode ? (
                      <ThemedText>
                        Room {room.shortCode} · Q {room.currentQuestionIndex + 1}/{room.questions.length}
                      </ThemedText>
                    ) : (
                      <ThemedText>
                        Question {room.currentQuestionIndex + 1} of {room.questions.length}
                      </ThemedText>
                    )}
                    {revealResult ? (
                      <ThemedView style={styles.scoresRow}>
                        {room.players.map((p) => (
                          <ThemedText key={p.id}>
                            {p.displayName}: {p.score}
                          </ThemedText>
                        ))}
                      </ThemedView>
                    ) : (
                      <ThemedText>Scoring after the timer…</ThemedText>
                    )}

                    <ThemedText type="subtitle">Time left: {timeLeft}s</ThemedText>
                    <ThemedView style={[styles.timerBar, { backgroundColor: theme.surface, borderColor: theme.border }]}>
                      <ThemedView
                        style={[
                          styles.timerBarFill,
                          { width: `${timeProgress * 100}%`, backgroundColor: theme.primary },
                        ]}
                      />
                    </ThemedView>
                    {revealResult && <ThemedText>Next question in {revealLeft}s</ThemedText>}

                    <TriviaQuestionCard
                      question={currentBattleQuestion}
                      questionLabel={`Question ${room.currentQuestionIndex + 1} of ${room.questions.length}`}
                      selectedIndex={answerSelected}
                      isCorrect={answerCorrect}
                      revealResult={revealResult}
                      pointsAwarded={pointsAwarded}
                      showEducation
                      disableOptions={timeLeft <= 0}
                      onSelectOption={handleBattleAnswer}
                      onNext={handleBattleNext}
                      nextLabel={
                        room.currentQuestionIndex + 1 >= room.questions.length ? 'Finish match' : 'Next question'
                      }
                      showNext={false}
                    />

                    {answerCorrect !== null && !isHost && (
                      <ThemedText>Waiting for the host to continue…</ThemedText>
                    )}
                  </>
                )}

                {room && room.status === 'finished' && (
                  <>
                    <ThemedText type="subtitle">Match over</ThemedText>
                    <ThemedText>Final scores</ThemedText>
                    {room.players
                      .slice()
                      .sort((a, b) => b.score - a.score)
                      .map((p) => (
                        <ThemedText key={p.id}>
                          {p.displayName}: {p.score}
                        </ThemedText>
                      ))}
                  </>
                )}

                <Pressable style={styles.secondaryButton} onPress={handleLeaveLobby}>
                  <ThemedText>Leave room</ThemedText>
                </Pressable>
              </>
            )}
          </>
        )}

        {errorText && (
          <ThemedText lightColor="#b71c1c" darkColor="#ff8080" style={styles.errorText}>
            {errorText}
          </ThemedText>
        )}
      </ThemedView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flexGrow: 1,
  },
  container: {
    flex: 1,
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  muted: {
    opacity: 0.8,
  },
  signedInCard: {
    borderWidth: 1,
    borderRadius: Radius.md,
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  signedInTitle: {
    opacity: 0.9,
  },
  signedInRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  signedInName: {
    flexShrink: 1,
  },
  idPill: {
    borderWidth: 1,
    borderRadius: Radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  idPillText: {
    fontSize: 12,
    opacity: 0.85,
  },
  lobbyGrid: {
    gap: Spacing.sm,
  },
  lobbyCard: {
    borderWidth: 1,
    borderRadius: Radius.md,
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  lobbyCardTitle: {
    fontSize: 18,
  },
  optionsRow: {
    flexDirection: 'row',
    gap: Spacing.xs,
    marginTop: Spacing.xs,
    flexWrap: 'wrap',
  },
  secondaryButton: {
    alignSelf: 'flex-start',
    paddingVertical: 8,
  },
  errorText: {
    marginTop: 4,
  },
  roomCode: {
    fontSize: 28,
    letterSpacing: 4,
    fontWeight: '700',
    paddingVertical: 8,
  },
  smallMuted: {
    fontSize: 12,
    opacity: 0.75,
  },
  scoresRow: {
    gap: 4,
    marginBottom: 8,
  },
  timerBar: {
    height: 12,
    borderRadius: Radius.sm,
    overflow: 'hidden',
    borderWidth: 1,
  },
  timerBarFill: {
    height: '100%',
    borderRadius: Radius.sm,
  },
});


