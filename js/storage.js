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
