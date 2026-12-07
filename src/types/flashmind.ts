export type NavRoute =
  | 'dashboard'
  | 'collections'
  | 'flashcards'
  | 'study'
  | 'quiz'
  | 'revision'
  | 'bookmarks'
  | 'progress'
  | 'settings';

export type Difficulty = 'easy' | 'medium' | 'hard';

export type CardStatus = 'new' | 'learning' | 'mastered';

export type ThemeMode = 'dark' | 'light';

export type CollectionIconKey =
  | 'python'
  | 'cpu'
  | 'database'
  | 'network'
  | 'algorithm'
  | 'architecture'
  | 'security'
  | 'literature'
  | 'book';

export interface Collection {
  id: string;
  title: string;
  subject: string;
  description: string;
  iconKey: CollectionIconKey;
  createdAt: string;
  lastStudiedAt: string | null;
}

export interface Flashcard {
  id: string;
  collectionId: string;
  question: string;
  answer: string;
  subject: string;
  topic: string;
  difficulty: Difficulty;
  explanation?: string;
  bookmarked: boolean;
  status: CardStatus;
  easeFactor: number;
  intervalDays: number;
  repetitions: number;
  lastOutcome?: 'known' | 'unknown' | 'hard' | 'medium' | 'easy' | 'incorrect';
  flaggedFromQuiz: boolean;
  nextReviewAt: string | null;
  lastReviewedAt: string | null;
  createdAt: string;
}

export interface QuizQuestionResult {
  cardId: string;
  question: string;
  correctAnswer: string;
  userAnswer: string;
  isCorrect: boolean;
  explanation?: string;
}

export interface QuizAttempt {
  id: string;
  collectionId: string | 'all';
  collectionTitle: string;
  mode: 'mcq' | 'qa';
  totalQuestions: number;
  correctCount: number;
  accuracy: number;
  durationSeconds: number;
  completedAt: string;
  results: QuizQuestionResult[];
}

export interface StudySessionLog {
  id: string;
  collectionId: string | 'all' | 'bookmarks' | 'revision';
  cardsReviewed: number;
  knownCount: number;
  unknownCount: number;
  completedAt: string;
}

export type ActivityType = 'quiz' | 'study' | 'create' | 'revision' | 'goal';

export interface ActivityItem {
  id: string;
  type: ActivityType;
  description: string;
  timestamp: string;
}

export interface DailyProgressEntry {
  dateKey: string; // YYYY-MM-DD
  cardsStudied: number;
  revisionsCompleted: number;
  quizzesCompleted: number;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
}

export interface UserPreferences {
  name: string;
  role: string;
  theme: ThemeMode;
  dailyGoal: number;
  shuffleByDefault: boolean;
  showExplanations: boolean;
  currentStreak: number;
  longestStreak: number;
  lastStudyDate: string | null;
}

export interface FlashmindState {
  version: number;
  collections: Collection[];
  flashcards: Flashcard[];
  quizAttempts: QuizAttempt[];
  studySessions: StudySessionLog[];
  activities: ActivityItem[];
  dailyProgress: Record<string, DailyProgressEntry>;
  notifications: NotificationItem[];
  preferences: UserPreferences;
}
