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
