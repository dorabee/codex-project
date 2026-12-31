export const STORAGE_KEY = "snake-habit-app";

export function loadHabits(storage) {
  try {
    const raw = (storage ?? globalThis.localStorage).getItem(STORAGE_KEY);
    if (raw === null) return [];
    const data = JSON.parse(raw);
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

export function saveHabits(habits, storage) {
  if (!Array.isArray(habits)) return false;
  try {
    (storage ?? globalThis.localStorage).setItem(STORAGE_KEY, JSON.stringify(habits));
    return true;
  } catch {
    return false;
  }
}

export function clearHabits(storage) {
  try {
    (storage ?? globalThis.localStorage).removeItem(STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}

const ACTIVE_HABIT_KEY = STORAGE_KEY + ":activeHabitId";

export function loadActiveHabitId(storage) {
  try {
    return (storage ?? globalThis.localStorage).getItem(ACTIVE_HABIT_KEY);
  } catch {
    return null;
  }
}

// Restore the previous selection if saving the habit list fails.
export function saveHabitsWithActiveId(habits, id, storage) {
  try {
    const store = storage ?? globalThis.localStorage;
    const previous = store.getItem(ACTIVE_HABIT_KEY);
    if (id === null) store.removeItem(ACTIVE_HABIT_KEY);
    else store.setItem(ACTIVE_HABIT_KEY, id);
    if (saveHabits(habits, store)) return true;
    if (previous === null) store.removeItem(ACTIVE_HABIT_KEY);
    else store.setItem(ACTIVE_HABIT_KEY, previous);
    return false;
  } catch {
    return false;
  }
}

// Selection is stored separately so switching never changes habit records.
export function saveActiveHabitId(id, storage) {
  try {
    (storage ?? globalThis.localStorage).setItem(ACTIVE_HABIT_KEY, id);
    return true;
  } catch {
    return false;
  }
}

// Clear only this app's keys, restoring selection if list removal fails.
export function clearState(storage) {
  try {
    const store = storage ?? globalThis.localStorage;
    const previous = store.getItem(ACTIVE_HABIT_KEY);
    store.removeItem(ACTIVE_HABIT_KEY);
    if (clearHabits(store)) return true;
    if (previous !== null) store.setItem(ACTIVE_HABIT_KEY, previous);
    return false;
  } catch {
    return false;
  }
}

// Only changes to this application's keys should refresh another tab.
export function isHabitStorageEvent(event) {
  return event.key === null || event.key === STORAGE_KEY || event.key === ACTIVE_HABIT_KEY;
}
