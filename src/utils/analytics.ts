import type { Collection, Flashcard, FlashmindState } from '../types/flashmind';
import { getLastSevenDayKeys, toDateKey } from './date';
import { getRevisionQueue } from './spacedRepetition';

export interface DashboardMetrics {
  totalFlashcards: number;
  totalCollections: number;
  cardsStudied: number;
  quizAccuracy: number;
  cardsStudiedToday: number;
  dailyGoal: number;
  dailyGoalPercent: number;
  dailyRemaining: number;
  dueRevisionCount: number;
  currentStreak: number;
  longestStreak: number;
  weeklyProgress: Array<{
    dateKey: string;
    day: string;
    fullDay: string;
    cards: number;
    tone: 'purple' | 'gold' | 'bronze';
  }>;
  subjectPerformance: Array<{
    subject: string;
    totalCards: number;
    studiedCards: number;
    masteredCards: number;
    progressPercent: number;
  }>;
}

export function getCollectionProgress(collectionId: string, flashcards: Flashcard[]) {
  const cards = flashcards.filter((c) => c.collectionId === collectionId);
  const total = cards.length;
  const studied = cards.filter((c) => c.status !== 'new').length;
  const mastered = cards.filter((c) => c.status === 'mastered').length;
  const percent = total === 0 ? 0 : Math.round((studied / total) * 100);
  return { total, studied, mastered, percent };
}

export function computeDashboardMetrics(
  state: FlashmindState,
  now: Date = new Date()
): DashboardMetrics {
  const { flashcards, collections, quizAttempts, dailyProgress, preferences } = state;

  const totalFlashcards = flashcards.length;
  const totalCollections = collections.length;
  const cardsStudied = flashcards.filter((c) => c.status !== 'new').length;

  const totalQuizQuestions = quizAttempts.reduce((acc, q) => acc + q.totalQuestions, 0);
  const totalQuizCorrect = quizAttempts.reduce((acc, q) => acc + q.correctCount, 0);
  const quizAccuracy =
    totalQuizQuestions === 0
      ? 0
      : Math.round((totalQuizCorrect / totalQuizQuestions) * 100);

  const todayKey = toDateKey(now);
  const cardsStudiedToday = dailyProgress[todayKey]?.cardsStudied ?? 0;
  const dailyGoal = Math.max(1, preferences.dailyGoal);
  const dailyGoalPercent = Math.min(100, Math.round((cardsStudiedToday / dailyGoal) * 100));
  const dailyRemaining = Math.max(0, dailyGoal - cardsStudiedToday);

  const dueRevisionCount = getRevisionQueue(flashcards, now).length;

  const weekDays = getLastSevenDayKeys(now);
  const weeklyProgress = weekDays.map((d, idx) => ({
    dateKey: d.dateKey,
    day: d.shortDay,
    fullDay: d.fullDay,
    cards: dailyProgress[d.dateKey]?.cardsStudied ?? 0,
    tone: (idx % 3 === 0 ? 'purple' : idx % 3 === 1 ? 'gold' : 'bronze') as
      | 'purple'
      | 'gold'
      | 'bronze',
  }));

  const subjectMap = new Map<string, Flashcard[]>();
  for (const card of flashcards) {
    const list = subjectMap.get(card.subject) ?? [];
    list.push(card);
    subjectMap.set(card.subject, list);
  }

  const subjectPerformance = Array.from(subjectMap.entries()).map(([subject, cards]) => {
    const studiedCards = cards.filter((c) => c.status !== 'new').length;
    const masteredCards = cards.filter((c) => c.status === 'mastered').length;
    return {
      subject,
      totalCards: cards.length,
      studiedCards,
      masteredCards,
      progressPercent: cards.length === 0 ? 0 : Math.round((studiedCards / cards.length) * 100),
    };
  });

  return {
    totalFlashcards,
    totalCollections,
    cardsStudied,
    quizAccuracy,
    cardsStudiedToday,
    dailyGoal,
    dailyGoalPercent,
    dailyRemaining,
    dueRevisionCount,
    currentStreak: preferences.currentStreak,
    longestStreak: preferences.longestStreak,
    weeklyProgress,
    subjectPerformance,
  };
}

export function getTopContinueCollections(
  collections: Collection[],
  flashcards: Flashcard[],
  limit = 3
) {
  return [...collections]
    .sort((a, b) => {
      const ta = a.lastStudiedAt ? new Date(a.lastStudiedAt).getTime() : 0;
      const tb = b.lastStudiedAt ? new Date(b.lastStudiedAt).getTime() : 0;
      return tb - ta;
    })
    .slice(0, limit)
    .map((collection) => ({
      collection,
      ...getCollectionProgress(collection.id, flashcards),
    }));
}
