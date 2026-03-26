import { createContext, useContext, useState, ReactNode } from 'react';

import type { Question } from '@/constants/questions';
import { idsEqual } from '@/lib/room-utils';
import type { Room } from '@/types/room';

export type GameSessionStatus = 'notStarted' | 'inProgress' | 'finished';

export type GameSessionState = {
  status: GameSessionStatus;
  questions: Question[];
  currentQuestionIndex: number;
  score: number;
};

type GameSessionContextValue = {
  session: GameSessionState;
  setSession: (updater: (prev: GameSessionState) => GameSessionState) => void;
  mapRoomToSession: (room: Room, selfPlayerId: string) => GameSessionState;
};

const GameSessionContext = createContext<GameSessionContextValue | undefined>(undefined);

type GameSessionProviderProps = {
  children: ReactNode;
};

const initialSession: GameSessionState = {
  status: 'notStarted',
  questions: [],
  currentQuestionIndex: 0,
  score: 0,
};

function mapRoomToSessionInternal(room: Room, selfPlayerId: string): GameSessionState {
  return {
    status:
      room.status === 'waiting'
        ? 'notStarted'
        : room.status === 'inProgress'
        ? 'inProgress'
        : 'finished',
    questions: room.questions,
    currentQuestionIndex: room.currentQuestionIndex,
    score: room.players.find((p) => idsEqual(p.id, selfPlayerId))?.score ?? 0,
  };
}

export function GameSessionProvider({ children }: GameSessionProviderProps) {
  const [session, setSessionState] = useState<GameSessionState>(initialSession);

  const setSession = (updater: (prev: GameSessionState) => GameSessionState) => {
    setSessionState((prev) => updater(prev));
  };

  const mapRoomToSession = (room: Room, selfPlayerId: string): GameSessionState =>
    mapRoomToSessionInternal(room, selfPlayerId);

  return (
    <GameSessionContext.Provider value={{ session, setSession, mapRoomToSession }}>
      {children}
    </GameSessionContext.Provider>
  );
}

export function useGameSession() {
  const context = useContext(GameSessionContext);
  if (!context) {
    throw new Error('useGameSession must be used within a GameSessionProvider');
  }
  return context;
}

