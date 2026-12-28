// YYYY-MM-DD keys sort chronologically as strings without time zone conversion.
export function getCompletionHistory(habit) {
  if (!Array.isArray(habit?.completionDates)) return [];
  return habit.completionDates
    .filter(date => typeof date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(date))
    .sort((a, b) => b.localeCompare(a));
}
