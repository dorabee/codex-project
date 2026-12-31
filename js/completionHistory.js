import { fromLocalDateKey } from "./date.js?v=1.15.0";

// YYYY-MM-DD keys sort chronologically as strings without time zone conversion.
export function getCompletionHistory(habit) {
  if (!Array.isArray(habit?.completionDates)) return [];
  return habit.completionDates
    .filter(date => {
      try { fromLocalDateKey(date); return true; }
      catch { return false; }
    })
    .sort((a, b) => b.localeCompare(a));
}

// Group the sorted date keys without changing their order.
export function groupCompletionHistory(habit) {
  const groups = [];
  for (const date of getCompletionHistory(habit)) {
    const month = date.slice(0, 7);
    let group = groups[groups.length - 1];
    if (!group || group.month !== month) {
      group = { month, dates: [] };
      groups.push(group);
    }
    group.dates.push(date);
  }
  return groups;
}

export function countMonthCompletions(habit, monthKey) {
  return new Set(getCompletionHistory(habit).filter(date => date.slice(0, 7) === monthKey)).size;
}
