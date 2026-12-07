import { beforeEach, describe, expect, it } from 'vitest';
import { createSeedState } from '../data/seedData';
import { clearState, loadState, saveState, STORAGE_KEY } from '../store/storage';

describe('LocalStorage Persistence', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('seeds initial state on empty storage and reloads saved updates', () => {
    const loaded = loadState(() => createSeedState());
    expect(loaded.flashcards).toHaveLength(128);

    const modified = {
      ...loaded,
      preferences: { ...loaded.preferences, dailyGoal: 30 },
    };
    saveState(modified);

    const reloaded = loadState(() => createSeedState());
    expect(reloaded.preferences.dailyGoal).toBe(30);
  });

  it('falls back safely when storage JSON is corrupted', () => {
    window.localStorage.setItem(STORAGE_KEY, '{invalid-json');
    const recovered = loadState(() => createSeedState());
    expect(recovered.collections).toHaveLength(8);
    clearState();
    expect(window.localStorage.getItem(STORAGE_KEY)).toBeNull();
  });
});
