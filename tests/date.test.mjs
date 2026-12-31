import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { toLocalDateKey, fromLocalDateKey, getPreviousDateKey } from "../js/date.js";

test("ローカル日付を往復変換する", () => {
  assert.equal(toLocalDateKey(new Date(2026, 11, 25, 23, 30)), "2026-12-25");
  for (const key of ["2026-12-25", "2028-02-29", "0099-01-01"]) {
    assert.equal(toLocalDateKey(fromLocalDateKey(key)), key);
  }
});

test("前日を暦日単位で計算する", () => {
  for (const [key, previous] of [
    ["2026-12-25", "2026-12-24"],
    ["2026-03-01", "2026-02-28"],
    ["2028-03-01", "2028-02-29"],
    ["2027-01-01", "2026-12-31"]
  ]) assert.equal(getPreviousDateKey(key), previous);
});

test("不正な日付を拒否する", () => {
  for (const key of ["2026-02-29", "2026-13-01", "2026-04-31", "2026-1-01", null]) {
    assert.throws(() => fromLocalDateKey(key), RangeError);
  }
  assert.throws(() => toLocalDateKey(new Date(NaN)), RangeError);
});

test("DST の開始と終了でも前日は暦日で計算する", () => {
  const moduleUrl = new URL("../js/date.js", import.meta.url).href;
  const script = `
    import assert from "node:assert/strict";
    import { toLocalDateKey, getPreviousDateKey } from ${JSON.stringify(moduleUrl)};
    assert.equal(toLocalDateKey(new Date("2026-03-09T03:30:00Z")), "2026-03-08");
    assert.equal(getPreviousDateKey("2026-03-09"), "2026-03-08");
    assert.equal(getPreviousDateKey("2026-11-02"), "2026-11-01");
  `;
  execFileSync(process.execPath, ["--input-type=module", "-e", script], {
    env: { ...process.env, TZ: "America/New_York" }
  });
});

test("直近7日は月末と年末をまたぐ", async () => {
  const { recentDateKeys } = await import("../js/date.js");
  const days = recentDateKeys("2027-01-02");
  assert.equal(days.length, 7);
  assert.equal(days[0], "2027-01-02");
  assert.equal(days[2], "2026-12-31");
  assert.equal(days[6], "2026-12-27");
});
