import type { Difficulty, Flashcard } from '../types/flashmind';
import { addDays, addMinutes } from './date';

export type ReviewRating = 'unknown' | 'hard' | 'medium' | 'easy' | 'known';

/**
 * Spaced repetition scheduler:
 * - Unknown cards return sooner (10 minutes) and remain flagged for Revision Room
 * - Hard cards appear frequently (1 day)
 * - Medium cards have moderate intervals (3 -> 6+ days)
 * - Easy / Known cards have longer intervals (7+ days scaled by easeFactor)
 */
export function scheduleFlashcardReview(
  card: Flashcard,
  rating: ReviewRating,
  now: Date = new Date()
): Flashcard {
  const prevEase = card.easeFactor || 2.5;
  let easeFactor = prevEase;
  let repetitions = card.repetitions;
  let intervalDays = card.intervalDays;
  let nextReviewAt: string;
  let status = card.status;
  let flaggedFromQuiz = card.flaggedFromQuiz;
  let difficulty: Difficulty = card.difficulty;

  switch (rating) {
    case 'unknown': {
      repetitions = 0;
      intervalDays = 0;
      easeFactor = Math.max(1.3, Number((prevEase - 0.2).toFixed(2)));
      nextReviewAt = addMinutes(now, 10).toISOString();
      status = 'learning';
      break;
    }
    case 'hard': {
      repetitions = Math.max(1, repetitions);
      intervalDays = 1;
      easeFactor = Math.max(1.3, Number((prevEase - 0.14).toFixed(2)));
      nextReviewAt = addDays(now, 1).toISOString();
      status = 'learning';
      difficulty = 'hard';
      flaggedFromQuiz = false;
      break;
    }
    case 'medium': {
      repetitions += 1;
      intervalDays = repetitions <= 1 ? 3 : Math.max(4, Math.round(intervalDays * 1.6));
      nextReviewAt = addDays(now, intervalDays).toISOString();
      status = repetitions >= 2 ? 'mastered' : 'learning';
      flaggedFromQuiz = false;
      break;
    }
    case 'easy':
    case 'known': {
      repetitions += 1;
      intervalDays =
        repetitions === 1
          ? 7
          : Math.max(7, Math.round((intervalDays || 4) * easeFactor));
      easeFactor = Math.min(3.0, Number((prevEase + 0.1).toFixed(2)));
      nextReviewAt = addDays(now, intervalDays).toISOString();
      status = 'mastered';
      flaggedFromQuiz = false;
      break;
    }
  }

  return {
    ...card,
    easeFactor,
    intervalDays,
    repetitions,
    status,
    difficulty,
    flaggedFromQuiz,
    lastOutcome: rating,
    lastReviewedAt: now.toISOString(),
    nextReviewAt,
  };
}

export function isCardDueForRevision(card: Flashcard, now: Date = new Date()): boolean {
  if (card.flaggedFromQuiz) return true;
  if (card.lastOutcome === 'unknown' || card.lastOutcome === 'incorrect') return true;
  if (card.nextReviewAt && new Date(card.nextReviewAt).getTime() <= now.getTime()) return true;
  return false;
}

/**
 * Revision Room queue automatically collects:
 * - Incorrect quiz answers
 * - Unknown cards
 * - Hard cards (not yet mastered or due)
 * - Cards due for spaced-repetition review
 */
export function getRevisionQueue(flashcards: Flashcard[], now: Date = new Date()): Flashcard[] {
  return flashcards
    .filter((card) => {
      if (isCardDueForRevision(card, now)) return true;
      if (card.difficulty === 'hard' && card.status !== 'mastered') return true;
      return false;
    })
    .sort((a, b) => {
      // Prioritize quiz mistakes & unknown cards first, then earliest due date
      const priority = (c: Flashcard) =>
        c.flaggedFromQuiz ? 0 : c.lastOutcome === 'unknown' ? 1 : c.difficulty === 'hard' ? 2 : 3;
      const diff = priority(a) - priority(b);
      if (diff !== 0) return diff;
      const timeA = a.nextReviewAt ? new Date(a.nextReviewAt).getTime() : Number.MAX_SAFE_INTEGER;
      const timeB = b.nextReviewAt ? new Date(b.nextReviewAt).getTime() : Number.MAX_SAFE_INTEGER;
      return timeA - timeB;
    });
}
