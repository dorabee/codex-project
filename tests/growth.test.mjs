import test from "node:test";
import assert from "node:assert/strict";
import { getGrowth } from "../js/growth.js";

const dates = n => Array.from({ length: n }, (_, i) => new Date(Date.UTC(2026, 0, i + 1)).toISOString().slice(0, 10));

test("各境界と月到達後の段階を計算する", () => {
  for (const [count, name, next, remaining] of [
    [0, "草原", "森", 10], [9, "草原", "森", 1], [10, "森", "山", 15],
    [25, "山", "雲", 15], [40, "雲", "宇宙", 15], [55, "宇宙", "月", 20],
    [74, "宇宙", "月", 1], [75, "月", null, 0]
  ]) {
    const result = getGrowth(dates(count));
    assert.equal(result.stage.name, name);
    assert.equal(result.nextStage?.name ?? null, next);
    assert.equal(result.remainingDays, remaining);
  }
  assert.equal(getGrowth([...dates(75), "2026-02-01"]).stage.name, "月");
});
test("重複や不正な日付は累計に含めない", () => {
  assert.equal(getGrowth(["2026-01-01", "2026-01-01", "2026-02-30", null]).totalDays, 1);
});

test("エリア到着時に区間の日数がリセットされる", () => {
  for (const [count, target] of [[0, 10], [10, 15], [25, 15], [40, 15], [55, 20], [75, 0]]) {
    const growth = getGrowth(dates(count));
    assert.equal(growth.areaDays, 0);
    assert.equal(growth.areaTarget, target);
  }
});
