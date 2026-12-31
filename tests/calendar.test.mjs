import test from "node:test";
import assert from "node:assert/strict";
import { calendarMonth } from "../js/calendar.js";

test("うるう年と年をまたぐ月を生成する", () => {
  assert.equal(calendarMonth("2028-03-15", -1).days.length, 29);
  assert.equal(calendarMonth("2027-01-31", -1).key, "2026-12");
  assert.equal(calendarMonth("2027-12-31", 1).days[0], "2028-01-01");
});
