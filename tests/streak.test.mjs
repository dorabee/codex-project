import test from "node:test";
import assert from "node:assert/strict";
import { calculateStreak } from "../js/streak.js";

test("今日から数え、重複と未来の日付を除く", () => {
  assert.equal(calculateStreak(["2027-01-02", "2027-01-01", "2026-12-31", "2027-01-02", "2027-01-03"], "2027-01-02"), 3);
});
test("今日が未達なら昨日から数える", () => {
  assert.equal(calculateStreak(["2028-03-01", "2028-02-29"], "2028-03-02"), 2);
  assert.equal(calculateStreak(["2028-02-29"], "2028-03-02"), 0);
  assert.equal(calculateStreak(["bad", "2026-02-30", "2028-03-03"], "2028-03-02"), 0);
});

test("自己ベストは重複を除き月末をまたいで数える", async () => {
  const { longestStreak } = await import("../js/streak.js");
  assert.equal(longestStreak([]), 0);
  assert.equal(longestStreak(["2026-12-30", "2026-12-31", "2027-01-01", "2027-01-01", "2027-01-04", "bad"]), 3);
});
