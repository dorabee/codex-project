import test from "node:test";
import assert from "node:assert/strict";
import { getGrowth } from "../js/growth.js";

const dates = n => Array.from({ length: n }, (_, i) => `2026-01-${String(i + 1).padStart(2, "0")}`);

test("各境界と月到達後の段階を計算する", () => {
  for (const [count, name, next, remaining] of [
    [0, "草原", "森", 3], [2, "草原", "森", 1], [3, "森", "山", 4],
    [7, "山", "雲", 7], [14, "雲", "宇宙", 7], [21, "宇宙", "月", 9],
    [30, "月", null, 0]
  ]) {
    const result = getGrowth(dates(count));
    assert.equal(result.stage.name, name);
    assert.equal(result.nextStage?.name ?? null, next);
    assert.equal(result.remainingDays, remaining);
  }
  assert.equal(getGrowth([...dates(30), "2026-02-01"]).stage.name, "月");
});
test("重複や不正な日付は累計に含めない", () => {
  assert.equal(getGrowth(["2026-01-01", "2026-01-01", "2026-02-30", null]).totalDays, 1);
});
