import test from "node:test";
import assert from "node:assert/strict";
import { clearState, loadHabits, loadActiveHabitId, STORAGE_KEY } from "../js/storage.js";
import { addHabit } from "../js/habitService.js";

test("初期化はアプリの習慣と選択のみを削除する", () => {
  const values = new Map([["other", "keep"]]);
  const storage = {
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: key => values.delete(key)
  };
  addHabit("読書", storage);
  assert.equal(clearState(storage), true);
  assert.deepEqual(loadHabits(storage), []);
  assert.equal(loadActiveHabitId(storage), null);
  assert.equal(values.get("other"), "keep");
});

test("削除失敗時は選択を復元する", () => {
  const values = new Map();
  const storage = {
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem(key) {
      if (key === STORAGE_KEY) throw new Error("unavailable");
      values.delete(key);
    }
  };
  const habit = addHabit("読書", storage);
  assert.equal(clearState(storage), false);
  assert.equal(loadActiveHabitId(storage), habit.id);
  assert.equal(loadHabits(storage).length, 1);
});
