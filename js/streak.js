import { fromLocalDateKey, getPreviousDateKey } from "./date.js?v=1.15.0";

// Count consecutive calendar days ending today or, if absent, yesterday.
export function calculateStreak(dates, today) {
  fromLocalDateKey(today);
  const recorded = new Set();
  for (const date of Array.isArray(dates) ? dates : []) {
    try {
      fromLocalDateKey(date);
      if (date <= today) recorded.add(date);
    } catch {
      // Ignore malformed stored dates.
    }
  }
  let day = recorded.has(today) ? today : getPreviousDateKey(today);
  let count = 0;
  while (recorded.has(day)) {
    count++;
    if (day === "0001-01-01") break;
    day = getPreviousDateKey(day);
  }
  return count;
}

export function longestStreak(dates) {
  const valid = new Set();
  for (const date of Array.isArray(dates) ? dates : []) {
    try {
      fromLocalDateKey(date);
      valid.add(date);
    } catch {
      // Ignore invalid stored dates.
    }
  }
  let longest = 0;
  let current = 0;
  for (const date of [...valid].sort()) {
    const previous = date === "0001-01-01" ? null : getPreviousDateKey(date);
    current = valid.has(previous) ? current + 1 : 1;
    longest = Math.max(longest, current);
  }
  return longest;
}
