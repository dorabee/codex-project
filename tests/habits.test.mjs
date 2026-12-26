import test from "node:test";
import assert from "node:assert/strict";
import { validateHabitName, createHabit, findHabitById, addCompletionDate } from "../js/habits.js";

test("名前は trim 後に1〜50文字を許可する", () => {
  assert.equal(validateHabitName("  英単語  "), true);
  assert.equal(validateHabitName("a".repeat(50)), true);
  for (const name of ["", "  ", "a".repeat(51), null, 123]) {
    assert.equal(validateHabitName(name), false);
    assert.throws(() => createHabit(name), TypeError);
  }
});

test("習慣は UUID と ISO 日時を持ち、名前が整形される", () => {
  const habit = createHabit(" 英単語 ");
  assert.match(habit.id, /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i);
  assert.equal(habit.name, "英単語");
  assert.equal(new Date(habit.createdAt).toISOString(), habit.createdAt);
  assert.deepEqual(habit.completionDates, []);
  assert.notEqual(createHabit("読書").id, habit.id);
});

test("ID で検索し、存在しなければ null を返す", () => {
  const habit = createHabit("読書");
  assert.equal(findHabitById(habit.id, [habit]), habit);
  assert.equal(findHabitById("missing", [habit]), null);
  assert.equal(findHabitById(habit.id, []), null);
});

test("達成日は重複せず追加される", () => {
  const habit = createHabit("運動");
  addCompletionDate(habit, "2026-12-23");
  addCompletionDate(habit, "2026-12-23");
  addCompletionDate(habit, "2026-12-24");
  assert.deepEqual(habit.completionDates, ["2026-12-23", "2026-12-24"]);
});

test("存在しない日付と形式違反を拒否する", () => {
  const habit = createHabit("運動");
  for (const date of ["2026-02-29", "2026-13-01", "2026-04-31", "2026-1-01", null]) {
    assert.throws(() => addCompletionDate(habit, date), RangeError);
  }
  addCompletionDate(habit, "2028-02-29");
  assert.deepEqual(habit.completionDates, ["2028-02-29"]);
});
