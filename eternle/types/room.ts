import type { Question } from '@/constants/questions';

export type RoomStatus = 'waiting' | 'inProgress' | 'finished';

export type RoomPlayer = {
  id: string;
  displayName: string;
  score: number;
  joinedAt: string;
};

export type Room = {
  id: string;
  /** 6-character join code (when created with newer schema). */
  shortCode: string | null;
  hostId: string;
  status: RoomStatus;
  settings: {
    questionsPerGame: number;
  };
  players: RoomPlayer[];
  questions: Question[];
  currentQuestionIndex: number;
  createdAt: string;
  updatedAt: string;
};

