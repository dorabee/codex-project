// Calendar dates are always interpreted in the device's local time zone.
export function toLocalDateKey(date) {
  if (!(date instanceof Date) || !Number.isFinite(date.getTime())) {
    throw new RangeError("有効な Date を指定してください。");
  }
  const year = date.getFullYear();
  if (year < 1 || year > 9999) throw new RangeError("年が範囲外です。");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return String(year).padStart(4, "0") + "-" + month + "-" + day;
}

export function fromLocalDateKey(dateKey) {
  if (typeof dateKey !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) {
    throw new RangeError("日付は YYYY-MM-DD で指定してください。");
  }
  const [year, month, day] = dateKey.split("-").map(Number);
  // setFullYear handles years 1–99 without mapping them to 1901–1999.
  const date = new Date(2000, 0, 1);
  date.setFullYear(year, month - 1, day);
  if (year < 1 || date.getFullYear() !== year ||
      date.getMonth() !== month - 1 || date.getDate() !== day) {
    throw new RangeError("存在しない日付です。");
  }
  return date;
}

export function getPreviousDateKey(dateKey) {
  const date = fromLocalDateKey(dateKey);
  // Calendar arithmetic stays correct across daylight-saving transitions.
  date.setDate(date.getDate() - 1);
  return toLocalDateKey(date);
}

export function recentDateKeys(today, count = 7) {
  const days = [];
  let date = today;
  for (let i = 0; i < count; i++) {
    fromLocalDateKey(date);
    days.push(date);
    if (i + 1 < count) date = getPreviousDateKey(date);
  }
  return days;
}
