import { describe, expect, it } from 'vitest';
import { createSeedState } from '../data/seedData';
import { computeDashboardMetrics, getTopContinueCollections } from '../utils/analytics';

describe('Analytics & Seed Calibration', () => {
  it('computes calibrated KPI metrics matching initial sanctuary state', () => {
    const now = new Date('2026-12-07T12:00:00Z');
    const seed = createSeedState(now);
    const metrics = computeDashboardMetrics(seed, now);

    expect(metrics.totalFlashcards).toBe(128);
    expect(metrics.totalCollections).toBe(8);
    expect(metrics.cardsStudied).toBe(72);
    expect(metrics.quizAccuracy).toBe(92);
    expect(metrics.cardsStudiedToday).toBe(15);
    expect(metrics.dailyGoal).toBe(20);
    expect(metrics.dailyGoalPercent).toBe(75);
    expect(metrics.dailyRemaining).toBe(5);
    expect(metrics.dueRevisionCount).toBe(3);
    expect(metrics.currentStreak).toBe(7);
    expect(metrics.longestStreak).toBe(14);
    expect(metrics.weeklyProgress).toHaveLength(7);
  });

  it('returns top 3 active collections ordered by recent study', () => {
    const now = new Date('2026-12-07T12:00:00Z');
    const seed = createSeedState(now);
    const top = getTopContinueCollections(seed.collections, seed.flashcards, 3);
    expect(top.map((t) => t.collection.title)).toEqual([
      'Python Programming',
      'Operating Systems',
      'DBMS',
    ]);
    expect(top[0].total).toBe(40);
    expect(top[0].percent).toBe(70);
    expect(top[1].total).toBe(40);
    expect(top[1].percent).toBe(45);
    expect(top[2].total).toBe(32);
  });
});
