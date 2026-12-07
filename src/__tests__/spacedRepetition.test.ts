import { describe, expect, it } from 'vitest';
import { createSeedState } from '../data/seedData';
import { getRevisionQueue, scheduleFlashcardReview } from '../utils/spacedRepetition';

describe('Spaced Repetition Scheduler', () => {
  it('schedules unknown cards sooner than hard, medium, and easy cards', () => {
    const now = new Date('2026-12-07T12:00:00Z');
    const seed = createSeedState(now);
    const sample = { ...seed.flashcards[0], repetitions: 0, intervalDays: 0 };

    const unknownCard = scheduleFlashcardReview(sample, 'unknown', now);
    const hardCard = scheduleFlashcardReview(sample, 'hard', now);
    const mediumCard = scheduleFlashcardReview(sample, 'medium', now);
    const easyCard = scheduleFlashcardReview(sample, 'easy', now);

    const tUnknown = new Date(unknownCard.nextReviewAt!).getTime();
    const tHard = new Date(hardCard.nextReviewAt!).getTime();
    const tMedium = new Date(mediumCard.nextReviewAt!).getTime();
    const tEasy = new Date(easyCard.nextReviewAt!).getTime();

    expect(tUnknown).toBeLessThan(tHard);
    expect(tHard).toBeLessThan(tMedium);
    expect(tMedium).toBeLessThan(tEasy);
    expect(easyCard.status).toBe('mastered');
  });

  it('seeds exactly 3 due cards in the initial revision queue', () => {
    const now = new Date('2026-12-07T12:00:00Z');
    const seed = createSeedState(now);
    const queue = getRevisionQueue(seed.flashcards, now);
    expect(queue).toHaveLength(3);
  });
});
