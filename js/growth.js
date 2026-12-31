import { fromLocalDateKey } from "./date.js?v=1.15.0";

export const GROWTH_STAGES = Object.freeze([
  { name: "草原", days: 0, segments: 2 },
  { name: "森", days: 10, segments: 3 },
  { name: "山", days: 25, segments: 4 },
  { name: "雲", days: 40, segments: 5 },
  { name: "宇宙", days: 55, segments: 6 },
  { name: "月", days: 75, segments: 7 }
].map(Object.freeze));

export function getGrowth(dates) {
  const unique = new Set();
  for (const date of Array.isArray(dates) ? dates : []) {
    try {
      fromLocalDateKey(date);
      unique.add(date);
    } catch {
      // Ignore invalid stored dates.
    }
  }
  const totalDays = unique.size;
  let index = 0;
  for (let i = 1; i < GROWTH_STAGES.length; i++) {
    if (totalDays >= GROWTH_STAGES[i].days) index = i;
  }
  const stage = GROWTH_STAGES[index];
  const nextStage = GROWTH_STAGES[index + 1] ?? null;
  const areaDays = nextStage ? totalDays - stage.days : 0;
  const areaTarget = nextStage ? nextStage.days - stage.days : 0;
  return { stage, nextStage, totalDays, areaDays, areaTarget, remainingDays: nextStage ? nextStage.days - totalDays : 0 };
}
