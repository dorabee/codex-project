export const STORAGE_KEY = "snake-habit:v1";

function initialState() {
  return { version: 1, habits: [], activeHabitId: null };
}

function validateState(state) {
  if (
    !state || typeof state !== "object" || Array.isArray(state) ||
    state.version !== 1 || !Array.isArray(state.habits) ||
    !(state.activeHabitId === null || typeof state.activeHabitId === "string")
  ) {
    throw new TypeError("保存データの形式が正しくありません。");
  }
  return state;
}

export function loadState(storage = globalThis.localStorage) {
  const raw = storage.getItem(STORAGE_KEY);
  return raw === null ? initialState() : validateState(JSON.parse(raw));
}

export function saveState(state, storage = globalThis.localStorage) {
  validateState(state);
  storage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function clearState(storage = globalThis.localStorage) {
  storage.removeItem(STORAGE_KEY);
}
