import { validateHabitName, createHabit, findHabitById, addCompletionDate } from "./habits.js?v=1.15.0";
import { loadHabits, saveHabits, loadActiveHabitId, saveHabitsWithActiveId, saveActiveHabitId } from "./storage.js?v=1.15.0";

// An optional storage adapter allows tests to use in-memory storage.
export function getHabits(storage) {
  return loadHabits(storage);
}

export function getActiveHabit(storage) {
  const habits = getHabits(storage);
  return findHabitById(loadActiveHabitId(storage), habits) ?? habits[0] ?? null;
}

export function addHabit(name, storage, preferences = {}) {
  if (!validateHabitName(name)) {
    throw new TypeError("習慣名は1〜50文字で入力してください。");
  }
  const habits = getHabits(storage);
  const habit = { ...createHabit(name), ...{
    category: preferences.category ?? "その他",
    reminderEnabled: Boolean(preferences.reminderEnabled),
    reminderTime: preferences.reminderEnabled ? preferences.reminderTime : null
  } };
  if (!saveHabitsWithActiveId([...habits, habit], habit.id, storage)) {
    throw new Error("習慣を保存できませんでした。");
  }
  return habit;
}

export function deleteHabit(id, storage) {
  const habits = getHabits(storage);
  if (!findHabitById(id, habits)) return false;
  const remaining = habits.filter(habit => habit.id !== id);
  const activeId = (findHabitById(loadActiveHabitId(storage), habits) ?? habits[0])?.id;
  const nextId = activeId === id ? (remaining[0]?.id ?? null) : activeId;
  return saveHabitsWithActiveId(remaining, nextId ?? null, storage);
}

export function updateHabitName(id, newName, storage) {
  if (!validateHabitName(newName)) return false;
  const habits = getHabits(storage);
  if (!findHabitById(id, habits)) return false;
  const updated = habits.map(habit =>
    habit.id === id ? { ...habit, name: newName.trim() } : habit
  );
  return saveHabits(updated, storage);
}

export function completeHabit(id, date, storage) {
  const habits = getHabits(storage);
  const habit = findHabitById(id, habits);
  if (!habit) return false;
  const previousCount = habit.completionDates.length;
  addCompletionDate(habit, date);
  if (habit.completionDates.length === previousCount) return true;
  return saveHabits(habits, storage);
}

export function selectHabit(id, storage) {
  if (!findHabitById(id, getHabits(storage))) return false;
  return saveActiveHabitId(id, storage);
}
