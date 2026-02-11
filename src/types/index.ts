// LISA Types
export interface User {
  id: string;
  name: string;
  totalSeconds: number;
  level: number;
  stage: number;
  stars: number;
  avatarMode: 'light' | 'dark' | null;
  streakDays: number;
  createdAt: Date;
}

export interface Room {
  id: string;
  name: string;
  description: string;
  category: RoomCategory;
  participants: Participant[];
  maxParticipants: number;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  isActive: boolean;
  thumbnail?: string;
}

export interface Participant {
  id: string;
  name: string;
  avatar: string;
  level: number;
  stage: number;
  isSpeaking: boolean;
  isMuted: boolean;
  role: 'host' | 'speaker' | 'listener';
}

export type RoomCategory = 'fantasy' | 'daily-life' | 'education' | 'business' | 'debate';

export interface EvolutionStage {
  stage: number;
  name: string;
  levelRange: [number, number];
  minutesPerLevel: number;
  description: string;
}

export const EVOLUTION_STAGES: EvolutionStage[] = [
  {
    stage: 1,
    name: 'Khởi nguyên',
    levelRange: [1, 30],
    minutesPerLevel: 60,
    description: 'Xây dựng thói quen nói cơ bản'
  },
  {
    stage: 2,
    name: 'Trưởng thành',
    levelRange: [31, 60],
    minutesPerLevel: 90,
    description: 'Duy trì sự ổn định trong giao tiếp'
  },
  {
    stage: 3,
    name: 'Vượt ngưỡng',
    levelRange: [61, 100],
    minutesPerLevel: 120,
    description: 'Thành thạo và phản xạ tự nhiên'
  },
  {
    stage: 4,
    name: 'Thăng hoa',
    levelRange: [100, Infinity],
    minutesPerLevel: 180,
    description: 'Đạt đến đỉnh cao, tích lũy Sao'
  }
];

export interface Quest {
  id: string;
  title: string;
  description: string;
  reward: number;
  progress: number;
  target: number;
  isCompleted: boolean;
}
