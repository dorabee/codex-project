import test from "node:test";
import assert from "node:assert/strict";
import { getCompletionHistory } from "../js/completionHistory.js";
import { addHabit, completeHabit, getActiveHabit, selectHabit } from "../js/habitService.js";

test("達成日を新しい順に取得し、元の配列を変更しない", () => {
  const habit = { completionDates: ["2026-12-01", "2027-01-02", "2026-12-25"] };
  assert.deepEqual(getCompletionHistory(habit), ["2027-01-02", "2026-12-25", "2026-12-01"]);
  assert.deepEqual(habit.completionDates, ["2026-12-01", "2027-01-02", "2026-12-25"]);
});

test("習慣や記録がない場合は空配列を返す", () => {
  assert.deepEqual(getCompletionHistory(null), []);
  assert.deepEqual(getCompletionHistory({ completionDates: [] }), []);
  assert.deepEqual(getCompletionHistory({ completionDates: ["invalid", null] }), []);
});

test("切り替えた習慣の達成記録だけを表示する", () => {
  const values = new Map();
  const storage = {
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: key => values.delete(key)
  };
  const first = addHabit("読書", storage);
  const second = addHabit("運動", storage);
  completeHabit(first.id, "2026-12-25", storage);
  completeHabit(second.id, "2026-12-26", storage);
  assert.deepEqual(getCompletionHistory(getActiveHabit(storage)), ["2026-12-26"]);
  selectHabit(first.id, storage);
  assert.deepEqual(getCompletionHistory(getActiveHabit(storage)), ["2026-12-25"]);
});

test("年をまたぐ記録を月ごとに新しい順でまとめる", async () => {
  const { groupCompletionHistory } = await import("../js/completionHistory.js");
  assert.deepEqual(groupCompletionHistory({ completionDates: ["2026-12-31", "2027-01-02", "2027-01-01"] }), [
    { month: "2027-01", dates: ["2027-01-02", "2027-01-01"] },
    { month: "2026-12", dates: ["2026-12-31"] }
  ]);
  assert.deepEqual(groupCompletionHistory(null), []);
});

test("月別件数は年と重複を区別する", async () => {
  const { countMonthCompletions } = await import("../js/completionHistory.js");
  const habit = { completionDates: ["2026-12-31", "2027-01-01", "2027-01-01"] };
  assert.equal(countMonthCompletions(habit, "2027-01"), 1);
  assert.equal(countMonthCompletions(habit, "2026-12"), 1);
  assert.equal(countMonthCompletions(null, "2027-01"), 0);
});

test("存在しない日付を履歴から除外する", () => {
  assert.deepEqual(getCompletionHistory({ completionDates: ["2026-02-30", "2026-02-28", "bad"] }), ["2026-02-28"]);
});
