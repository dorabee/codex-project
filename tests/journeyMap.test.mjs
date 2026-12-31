import test from "node:test";
import assert from "node:assert/strict";
import { journeyMapMarkup } from "../js/journeyMap.js";

test("75マスを表示し、現在地は累計日数に従う", () => {
  const initial = journeyMapMarkup(0);
  assert.match(initial, /現在地 スタート/);
  assert.equal((initial.match(/<title>\d+日目/g) ?? []).length, 75);
  assert.match(journeyMapMarkup(10), /現在地 10日目/);
  assert.match(journeyMapMarkup(11), /現在地 11日目/);
  assert.match(journeyMapMarkup(75), /現在地 75日目/);
  assert.match(journeyMapMarkup(76), /現在地 75日目/);
});

test("成長の境界にチェックポイントを表示する", () => {
  const markup = journeyMapMarkup(7);
  for (const name of ["草原", "森", "山", "雲", "宇宙", "月"]) {
    assert.ok(markup.includes(name));
  }
});
