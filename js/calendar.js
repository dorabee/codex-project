import { fromLocalDateKey, toLocalDateKey } from "./date.js?v=1.15.0";

export function calendarMonth(dateKey, offset = 0) {
  const date = fromLocalDateKey(dateKey);
  date.setDate(1);
  date.setMonth(date.getMonth() + offset);
  const year = date.getFullYear();
  const month = date.getMonth();
  const days = new Date(year, month + 1, 0).getDate();
  return {
    key: toLocalDateKey(date).slice(0, 7),
    leading: date.getDay(),
    days: Array.from({ length: days }, (_, i) => {
      const day = new Date(date);
      day.setDate(i + 1);
      return toLocalDateKey(day);
    })
  };
}
