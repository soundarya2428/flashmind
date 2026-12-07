import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { createSeedState } from '../data/seedData';
import { clearState, loadState, saveState } from '../store/storage';
import type {
  ActivityType,
  Collection,
  CollectionIconKey,
  Difficulty,
  Flashcard,
  FlashmindState,
  QuizAttempt,
  ThemeMode,
  UserPreferences,
} from '../types/flashmind';
import { computeDashboardMetrics, type DashboardMetrics } from '../utils/analytics';
import { toDateKey } from '../utils/date';
import { scheduleFlashcardReview, type ReviewRating } from '../utils/spacedRepetition';
import type { ParsedCsvCard } from '../utils/csv';

interface CreateCardInput {
  collectionId: string;
  question: string;
  answer: string;
  subject: string;
  topic: string;
  difficulty: Difficulty;
  explanation?: string;
}

interface CreateCollectionInput {
  title: string;
  subject: string;
  description: string;
  iconKey: CollectionIconKey;
}

interface FlashmindContextValue {
  state: FlashmindState;
  metrics: DashboardMetrics;
  toastMessage: string | null;
  clearToast: () => void;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  updatePreferences: (patch: Partial<UserPreferences>) => void;
  setDailyGoal: (goal: number) => void;
  markAllNotificationsRead: () => void;
  createCollection: (input: CreateCollectionInput) => Collection;
  updateCollection: (id: string, patch: Partial<CreateCollectionInput>) => void;
  deleteCollection: (id: string) => void;
  createFlashcard: (input: CreateCardInput) => Flashcard;
  updateFlashcard: (id: string, patch: Partial<CreateCardInput>) => void;
  deleteFlashcard: (id: string) => void;
  toggleBookmark: (id: string) => void;
  reviewFlashcard: (cardId: string, rating: ReviewRating, source?: 'study' | 'revision') => void;
  recordStudySession: (
    collectionId: string | 'all' | 'bookmarks' | 'revision',
    cardsReviewed: number,
    knownCount: number,
    unknownCount: number,
    label?: string
  ) => void;
  recordQuizAttempt: (attempt: Omit<QuizAttempt, 'id' | 'completedAt'>) => QuizAttempt;
  importCsvCards: (collectionId: string, rows: ParsedCsvCard[]) => number;
  importFullBackup: (nextState: FlashmindState) => void;
  resetToDemoData: () => void;
}

const FlashmindContext = createContext<FlashmindContextValue | null>(null);

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function appendActivity(
  state: FlashmindState,
  type: ActivityType,
  description: string,
  now: Date
): FlashmindState['activities'] {
  return [
    {
      id: makeId('act'),
      type,
      description,
      timestamp: now.toISOString(),
    },
    ...state.activities,
  ].slice(0, 40);
}

function incrementDailyStudy(
  state: FlashmindState,
  deltaCards: number,
  now: Date,
  isRevision = false,
  isQuiz = false
): {
  dailyProgress: FlashmindState['dailyProgress'];
  preferences: UserPreferences;
  notifications: FlashmindState['notifications'];
  goalJustCompleted: boolean;
} {
  const todayKey = toDateKey(now);
  const existing = state.dailyProgress[todayKey] ?? {
    dateKey: todayKey,
    cardsStudied: 0,
    revisionsCompleted: 0,
    quizzesCompleted: 0,
  };

  const prevCards = existing.cardsStudied;
  const nextCards = prevCards + deltaCards;
  const goal = Math.max(1, state.preferences.dailyGoal);
  const goalJustCompleted = prevCards < goal && nextCards >= goal;

  const dailyProgress = {
    ...state.dailyProgress,
    [todayKey]: {
      dateKey: todayKey,
      cardsStudied: nextCards,
      revisionsCompleted: existing.revisionsCompleted + (isRevision ? 1 : 0),
      quizzesCompleted: existing.quizzesCompleted + (isQuiz ? 1 : 0),
    },
  };

  // Update streak if first study activity today
  let currentStreak = state.preferences.currentStreak;
  let longestStreak = state.preferences.longestStreak;
  const lastStudyDate = state.preferences.lastStudyDate;

  if (deltaCards > 0 && lastStudyDate !== todayKey) {
    const yesterday = new Date(now.getTime());
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayKey = toDateKey(yesterday);
    currentStreak = lastStudyDate === yesterdayKey ? currentStreak + 1 : 1;
    longestStreak = Math.max(longestStreak, currentStreak);
  }

  const notifications = goalJustCompleted
    ? [
        {
          id: makeId('notif'),
          title: 'Daily Study Goal Reached',
          message: `You studied ${nextCards} cards today and completed your daily target of ${goal}!`,
          timestamp: now.toISOString(),
          read: false,
        },
        ...state.notifications,
      ].slice(0, 20)
    : state.notifications;

  return {
    dailyProgress,
    preferences: {
      ...state.preferences,
      currentStreak,
      longestStreak,
      lastStudyDate: deltaCards > 0 ? todayKey : lastStudyDate,
    },
    notifications,
    goalJustCompleted,
  };
}

export const FlashmindProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<FlashmindState>(() => loadState(() => createSeedState()));
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    saveState(state);
  }, [state]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', state.preferences.theme);
  }, [state.preferences.theme]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 4200);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const metrics = useMemo(() => computeDashboardMetrics(state), [state]);

  const value: FlashmindContextValue = {
    state,
    metrics,
    toastMessage,
    clearToast: () => setToastMessage(null),

    setTheme: (theme) =>
      setState((prev) => ({
        ...prev,
        preferences: { ...prev.preferences, theme },
      })),

    toggleTheme: () =>
      setState((prev) => ({
        ...prev,
        preferences: {
          ...prev.preferences,
          theme: prev.preferences.theme === 'dark' ? 'light' : 'dark',
        },
      })),

    updatePreferences: (patch) =>
      setState((prev) => ({
        ...prev,
        preferences: { ...prev.preferences, ...patch },
      })),

    setDailyGoal: (goal) => {
      const sanitized = Math.max(1, Math.min(200, Math.round(goal)));
      const now = new Date();
      setState((prev) => ({
        ...prev,
        preferences: { ...prev.preferences, dailyGoal: sanitized },
        activities: appendActivity(prev, 'goal', `Updated daily goal to ${sanitized} cards`, now),
      }));
      setToastMessage(`Daily study goal updated to ${sanitized} cards.`);
    },

    markAllNotificationsRead: () =>
      setState((prev) => ({
        ...prev,
        notifications: prev.notifications.map((n) => ({ ...n, read: true })),
      })),

    createCollection: (input) => {
      const now = new Date();
      const created: Collection = {
        id: makeId('col'),
        title: input.title.trim(),
        subject: input.subject.trim() || 'General',
        description: input.description.trim(),
        iconKey: input.iconKey,
        createdAt: now.toISOString(),
        lastStudiedAt: null,
      };
      setState((prev) => ({
        ...prev,
        collections: [created, ...prev.collections],
        activities: appendActivity(prev, 'create', `Created collection "${created.title}"`, now),
      }));
      setToastMessage(`Collection "${created.title}" created.`);
      return created;
    },

    updateCollection: (id, patch) => {
      setState((prev) => ({
        ...prev,
        collections: prev.collections.map((c) =>
          c.id === id ? { ...c, ...patch } : c
        ),
      }));
      setToastMessage('Collection updated.');
    },

    deleteCollection: (id) => {
      setState((prev) => {
        const target = prev.collections.find((c) => c.id === id);
        return {
          ...prev,
          collections: prev.collections.filter((c) => c.id !== id),
          flashcards: prev.flashcards.filter((f) => f.collectionId !== id),
          activities: target
            ? appendActivity(prev, 'create', `Removed collection "${target.title}"`, new Date())
            : prev.activities,
        };
      });
      setToastMessage('Collection and its flashcards deleted.');
    },

    createFlashcard: (input) => {
      const now = new Date();
      const card: Flashcard = {
        id: makeId('card'),
        collectionId: input.collectionId,
        question: input.question.trim(),
        answer: input.answer.trim(),
        subject: input.subject.trim() || 'General',
        topic: input.topic.trim() || 'Core Concepts',
        difficulty: input.difficulty,
        explanation: input.explanation?.trim() || undefined,
        bookmarked: false,
        status: 'new',
        easeFactor: 2.5,
        intervalDays: 0,
        repetitions: 0,
        flaggedFromQuiz: false,
        nextReviewAt: null,
        lastReviewedAt: null,
        createdAt: now.toISOString(),
      };
      setState((prev) => ({
        ...prev,
        flashcards: [card, ...prev.flashcards],
        activities: appendActivity(prev, 'create', 'Added new flashcards', now),
      }));
      setToastMessage('Flashcard added to your sanctuary.');
      return card;
    },

    updateFlashcard: (id, patch) => {
      setState((prev) => ({
        ...prev,
        flashcards: prev.flashcards.map((f) => (f.id === id ? { ...f, ...patch } : f)),
      }));
      setToastMessage('Flashcard updated.');
    },

    deleteFlashcard: (id) => {
      setState((prev) => ({
        ...prev,
        flashcards: prev.flashcards.filter((f) => f.id !== id),
      }));
      setToastMessage('Flashcard deleted.');
    },

    toggleBookmark: (id) => {
      setState((prev) => ({
        ...prev,
        flashcards: prev.flashcards.map((f) =>
          f.id === id ? { ...f, bookmarked: !f.bookmarked } : f
        ),
      }));
    },

    reviewFlashcard: (cardId, rating, source = 'study') => {
      const now = new Date();
      let completedGoal = false;

      setState((prev) => {
        const target = prev.flashcards.find((f) => f.id === cardId);
        if (!target) return prev;

        const updatedCard = scheduleFlashcardReview(target, rating, now);
        const daily = incrementDailyStudy(prev, 1, now, source === 'revision', false);
        completedGoal = daily.goalJustCompleted;

        const collections = prev.collections.map((c) =>
          c.id === target.collectionId ? { ...c, lastStudiedAt: now.toISOString() } : c
        );

        return {
          ...prev,
          collections,
          flashcards: prev.flashcards.map((f) => (f.id === cardId ? updatedCard : f)),
          dailyProgress: daily.dailyProgress,
          preferences: daily.preferences,
          notifications: daily.notifications,
        };
      });

      if (completedGoal) {
        setToastMessage('Daily study goal reached! Well done.');
      }
    },

    recordStudySession: (collectionId, cardsReviewed, knownCount, unknownCount, label) => {
      if (cardsReviewed <= 0) return;
      const now = new Date();
      setState((prev) => {
        const colName =
          label ??
          prev.collections.find((c) => c.id === collectionId)?.title ??
          'Flashcards';
        const activityDesc =
          collectionId === 'revision'
            ? `Revised ${cardsReviewed} due cards`
            : `Studied ${colName}`;
        return {
          ...prev,
          studySessions: [
            {
              id: makeId('sess'),
              collectionId,
              cardsReviewed,
              knownCount,
              unknownCount,
              completedAt: now.toISOString(),
            },
            ...prev.studySessions,
          ],
          activities: appendActivity(
            prev,
            collectionId === 'revision' ? 'revision' : 'study',
            activityDesc,
            now
          ),
        };
      });
    },

    recordQuizAttempt: (attemptInput) => {
      const now = new Date();
      const attempt: QuizAttempt = {
        ...attemptInput,
        id: makeId('quiz'),
        completedAt: now.toISOString(),
      };

      const missedIds = new Set(
        attempt.results.filter((r) => !r.isCorrect).map((r) => r.cardId)
      );

      setState((prev) => {
        const daily = incrementDailyStudy(prev, 0, now, false, true);
        const updatedCards = prev.flashcards.map((card) => {
          if (!missedIds.has(card.id)) return card;
          return {
            ...card,
            status: 'learning' as const,
            flaggedFromQuiz: true,
            lastOutcome: 'incorrect' as const,
            nextReviewAt: now.toISOString(),
          };
        });

        return {
          ...prev,
          flashcards: updatedCards,
          quizAttempts: [attempt, ...prev.quizAttempts],
          dailyProgress: daily.dailyProgress,
          activities: appendActivity(
            prev,
            'quiz',
            `Completed a quiz - ${attempt.accuracy}%`,
            now
          ),
        };
      });

      return attempt;
    },

    importCsvCards: (collectionId, rows) => {
      if (rows.length === 0) return 0;
      const now = new Date();
      const newCards: Flashcard[] = rows.map((row, idx) => ({
        id: `${makeId('csv')}-${idx}`,
        collectionId,
        question: row.question,
        answer: row.answer,
        subject: row.subject,
        topic: row.topic,
        difficulty: row.difficulty,
        explanation: row.explanation,
        bookmarked: false,
        status: 'new',
        easeFactor: 2.5,
        intervalDays: 0,
        repetitions: 0,
        flaggedFromQuiz: false,
        nextReviewAt: null,
        lastReviewedAt: null,
        createdAt: now.toISOString(),
      }));

      setState((prev) => ({
        ...prev,
        flashcards: [...newCards, ...prev.flashcards],
        activities: appendActivity(
          prev,
          'create',
          `Imported ${newCards.length} flashcards via CSV`,
          now
        ),
      }));
      setToastMessage(`Imported ${newCards.length} flashcards.`);
      return newCards.length;
    },

    importFullBackup: (nextState) => {
      setState(nextState);
      setToastMessage('Backup restored successfully.');
    },

    resetToDemoData: () => {
      clearState();
      const fresh = createSeedState();
      setState(fresh);
      setToastMessage('Sanctuary restored to starter collection.');
    },
  };

  return <FlashmindContext.Provider value={value}>{children}</FlashmindContext.Provider>;
};

export function useFlashmind(): FlashmindContextValue {
  const ctx = useContext(FlashmindContext);
  if (!ctx) {
    throw new Error('useFlashmind must be used inside FlashmindProvider');
  }
  return ctx;
}
