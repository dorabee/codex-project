// Preview state lives only in this tab and never changes saved habits.
let enabled = false;
let days = 0;

export function setDebugEnabled(value) {
  enabled = Boolean(value);
  if (!enabled) days = 0;
}

export function getDebugState() {
  return { enabled, days };
}

export function advanceDebugDay() {
  if (enabled) days = Math.min(75, days + 1);
}

export function resetDebugDays() {
  days = 0;
}

export function previewHabit(habit, today, previousDate) {
  if (!enabled) return habit;
  const completionDates = [];
  let date = today;
  for (let i = 0; i < days; i++) {
    completionDates.push(date);
    date = previousDate(date);
  }
  return { ...(habit ?? { name: "デバッグ用の習慣", category: "その他" }), completionDates };
}
