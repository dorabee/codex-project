// Habit data is independent of the UI and persistence layer.
export function validateHabitName(name) {
  if (typeof name !== "string") return false;
  const trimmed = name.trim();
  return trimmed.length >= 1 && trimmed.length <= 50;
}

export function createHabit(name) {
  if (!validateHabitName(name)) {
    throw new TypeError("習慣名は1〜50文字で入力してください。");
  }
  return {
    id: crypto.randomUUID(),
    name: name.trim(),
    createdAt: new Date().toISOString(),
    completionDates: []
  };
}

export function findHabitById(id, habits) {
  return habits.find(habit => habit.id === id) ?? null;
}

// Validate calendar dates without converting them to a time zone.
function isDateKey(date) {
  if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const [year, month, day] = date.split("-").map(Number);
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const days = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return year >= 1 && month >= 1 && month <= 12 && day >= 1 && day <= days[month - 1];
}

// Update the supplied habit in place; repeated dates have no effect.
export function addCompletionDate(habit, date) {
  if (!isDateKey(date)) throw new RangeError("達成日は有効な YYYY-MM-DD 形式で指定してください。");
  if (!habit.completionDates.includes(date)) habit.completionDates.push(date);
}
