export type DifficultyLevel = 'easy' | 'medium' | 'hard';

export type QuestionType = 'multiple-choice' | 'true-false' | 'code-fill' | 'code-reorder' | 'scenario';

export interface Question {
  id: string;
  stageId: 1 | 2 | 3;
  type: QuestionType;
  topicCategory: 'Variables & Data Types' | 'Control Flow & Conditions' | 'Loops & Iteration' | 'Lists & Data Structures' | 'Functions & Logic';
  difficulty: DifficultyLevel;
  questionText: string;
  codeSnippet?: string;
  choices?: string[];
  correctAnswer: string | number | string[]; // string choice, boolean string, or ordered array of strings
  explanation: string; // Detailed Thai explanation
  keyTakeaway: string; // Key learning recommendation
  points: number;
  hint: string;
}

export type AvatarOption = {
  id: string;
  name: string;
  icon: string; // Lucide icon name or emoji visual
  description: string;
};

export type GameMode = 'normal' | 'challenge';

export interface PlayerProfile {
  fullName: string;
  studentId: string;
  classroom: string;
  nickname: string;
  avatarId: string;
  mode: GameMode;
}

export interface AnswerLog {
  questionId: string;
  questionText: string;
  topicCategory: string;
  userAnswer: string | string[];
  correctAnswer: string | string[];
  isCorrect: boolean;
  timeSpentSeconds: number;
  pointsEarned: number;
}

export interface Badge {
  id: string;
  title: string;
  titleTh: string;
  description: string;
  icon: string;
  criteria: string;
  unlocked: boolean;
  earnedAt?: string;
}

export interface StudentRecord {
  id: string;
  playerId: string;
  fullName: string;
  studentId: string;
  classroom: string;
  nickname: string;
  avatarId: string;
  gameMode: GameMode;
  startTime: string;
  endTime: string;
  totalDurationSeconds: number;
  totalScore: number;
  maxScore: number;
  scorePercentage: number;
  correctCount: number;
  wrongCount: number;
  stagesCompleted: number;
  unlockedBadges: string[]; // badge IDs
  performanceGrade: 'Python Master' | 'Code Specialist' | 'Code Developer' | 'Trainee Apprentice';
  isPassed: boolean;
  answerLogs: AnswerLog[];
}

export type ScreenState = 'home' | 'register' | 'instructions' | 'gameplay' | 'result' | 'dashboard';
