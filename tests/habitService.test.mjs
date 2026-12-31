import test from "node:test";
import assert from "node:assert/strict";
import { getHabits, getActiveHabit, addHabit, deleteHabit, updateHabitName, selectHabit, completeHabit } from "../js/habitService.js";

function memoryStorage() {
  const values = new Map();
  return {
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: key => values.delete(key)
  };
}

test("追加した習慣は保存され、一覧から取得できる", () => {
  const storage = memoryStorage();
  assert.deepEqual(getHabits(storage), []);
  const habit = addHabit(" 読書 ", storage);
  assert.equal(habit.name, "読書");
  assert.deepEqual(getHabits(storage), [habit]);
  addHabit("運動", storage);
  assert.equal(getHabits(storage).length, 2);
});

test("削除と存在しない ID の処理", () => {
  const storage = memoryStorage();
  const habit = addHabit("読書", storage);
  assert.equal(deleteHabit("missing", storage), false);
  assert.equal(deleteHabit(habit.id, storage), true);
  assert.deepEqual(getHabits(storage), []);
});

test("名前の変更は保存され、他の情報は保持される", () => {
  const storage = memoryStorage();
  const habit = addHabit("読書", storage);
  assert.equal(updateHabitName(habit.id, " 英単語 ", storage), true);
  assert.deepEqual(getHabits(storage), [{ ...habit, name: "英単語" }]);
  assert.equal(updateHabitName("missing", "運動", storage), false);
  assert.equal(updateHabitName(habit.id, "  ", storage), false);
});

test("不正な名前と保存失敗を通知する", () => {
  const storage = memoryStorage();
  for (const name of ["", " ", "a".repeat(51), null]) {
    assert.throws(() => addHabit(name, storage), TypeError);
  }
  assert.deepEqual(getHabits(storage), []);
  const habit = addHabit("読書", storage);
  const failing = { getItem: storage.getItem, setItem() { throw new Error("full"); } };
  assert.throws(() => addHabit("運動", failing), /保存/);
  assert.equal(deleteHabit(habit.id, failing), false);
  assert.equal(updateHabitName(habit.id, "運動", failing), false);
  assert.deepEqual(getHabits(storage), [habit]);
});

test("新規登録時は既存の習慣を保持し、新しい習慣を選択する", () => {
  const storage = memoryStorage();
  const first = addHabit("読書", storage);
  const second = addHabit("運動", storage, { category: "運動", reminderEnabled: true, reminderTime: "07:30" });
  assert.deepEqual(getHabits(storage), [first, second]);
  assert.equal(getActiveHabit(storage).id, second.id);
  assert.equal(deleteHabit(second.id, storage), true);
  assert.equal(getActiveHabit(storage).id, first.id);
});

test("切り替えは再取得後も維持され、達成記録を保持する", () => {
  const storage = memoryStorage();
  const first = addHabit("読書", storage);
  assert.equal(completeHabit(first.id, "2026-12-25", storage), true);
  const second = addHabit("運動", storage);
  assert.equal(selectHabit(first.id, storage), true);
  assert.equal(getActiveHabit(storage).id, first.id);
  assert.deepEqual(getActiveHabit(storage).completionDates, ["2026-12-25"]);
  assert.deepEqual(getHabits(storage).find(h => h.id === second.id).completionDates, []);
  assert.equal(selectHabit("missing", storage), false);
  const failing = { getItem: storage.getItem, setItem() { throw new Error("full"); } };
  assert.equal(selectHabit(second.id, failing), false);
  assert.equal(getActiveHabit(storage).id, first.id);
});

test("今日の達成は一度だけ保存し、別の習慣を変更しない", () => {
  const storage = memoryStorage();
  const first = addHabit("読書", storage);
  const second = addHabit("運動", storage);
  const date = "2026-12-25";
  assert.equal(completeHabit(second.id, date, storage), true);
  const noWrites = { getItem: storage.getItem, setItem() { throw new Error("full"); } };
  assert.equal(completeHabit(second.id, date, noWrites), true);
  assert.equal(completeHabit(second.id, "2026-12-26", noWrites), false);
  assert.equal(completeHabit("missing", date, storage), false);
  const saved = getHabits(storage);
  assert.deepEqual(saved.find(h => h.id === first.id).completionDates, []);
  assert.deepEqual(saved.find(h => h.id === second.id).completionDates, [date]);
});

test("選択中の削除では次の習慣を選び、非選択の削除では選択を維持する", () => {
  const storage = memoryStorage();
  const first = addHabit("読書", storage);
  const second = addHabit("運動", storage);
  const third = addHabit("散歩", storage);
  assert.equal(deleteHabit(second.id, storage), true);
  assert.equal(getActiveHabit(storage).id, third.id);
  assert.equal(deleteHabit(third.id, storage), true);
  assert.equal(getActiveHabit(storage).id, first.id);
  assert.equal(deleteHabit(first.id, storage), true);
  assert.equal(getActiveHabit(storage), null);
});
