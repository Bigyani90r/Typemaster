export interface Lesson {
  id: string;
  number: number;
  title: string;
  content: string; // The text to type
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced' | 'Custom';
  focusKeys: string[]; // e.g., ['f', 'j']
  isCompleted?: boolean;
}

export interface UserStats {
  wpm: number;
  accuracy: number;
  totalErrors: number;
  timeElapsed: number; // in seconds
  streak: number;
  stars: number;
  lessonsCompleted: number;
  history: { date: string; wpm: number }[];
  missedKeysHistory: Record<string, number>;
}

export type ThemeColor = 'indigo' | 'emerald' | 'rose' | 'amber' | 'cyan';

export interface AppSettings {
  darkMode: boolean;
  fontSize: 'text-sm' | 'text-base' | 'text-lg' | 'text-xl' | 'text-2xl' | 'text-3xl' | 'text-4xl';
  soundEnabled: boolean;
  themeColor: ThemeColor;
}

export enum Screen {
  DASHBOARD = 'DASHBOARD',
  LESSON = 'LESSON',
  SUMMARY = 'SUMMARY',
}

export interface LessonResult {
  lessonId: string;
  wpm: number;
  accuracy: number;
  errors: number;
  badgesEarned: string[];
  missedKeys: { key: string; count: number }[];
  starsEarned: number;
}
