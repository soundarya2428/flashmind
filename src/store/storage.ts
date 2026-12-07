import type { FlashmindState } from '../types/flashmind';

export const STORAGE_KEY = 'flashmind_storage_v1';
export const CURRENT_VERSION = 1;

export function loadState(fallbackFactory: () => FlashmindState): FlashmindState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = fallbackFactory();
      saveState(initial);
      return initial;
    }
    const parsed = JSON.parse(raw) as Partial<FlashmindState>;
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      !Array.isArray(parsed.collections) ||
      !Array.isArray(parsed.flashcards) ||
      !parsed.preferences
    ) {
      const reset = fallbackFactory();
      saveState(reset);
      return reset;
    }
    const base = fallbackFactory();
    return {
      ...base,
      ...parsed,
      version: CURRENT_VERSION,
      preferences: {
        ...base.preferences,
        ...parsed.preferences,
      },
      dailyProgress: parsed.dailyProgress ?? base.dailyProgress,
      activities: Array.isArray(parsed.activities) ? parsed.activities : base.activities,
      quizAttempts: Array.isArray(parsed.quizAttempts) ? parsed.quizAttempts : base.quizAttempts,
      studySessions: Array.isArray(parsed.studySessions) ? parsed.studySessions : base.studySessions,
      notifications: Array.isArray(parsed.notifications) ? parsed.notifications : base.notifications,
    };
  } catch {
    const fallback = fallbackFactory();
    return fallback;
  }
}

export function saveState(state: FlashmindState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function clearState(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
}
