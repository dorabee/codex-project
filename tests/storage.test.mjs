import test from "node:test";
import assert from "node:assert/strict";
import { STORAGE_KEY, loadHabits, saveHabits, clearHabits } from "../js/storage.js";

function memoryStorage() {
  const values = new Map();
  return {
    getItem: key => values.has(key) ? values.get(key) : null,
    setItem: (key, value) => values.set(key, value),
    removeItem: key => values.delete(key)
  };
}

test("未保存の場合は空配列を返す", () => {
  assert.deepEqual(loadHabits(memoryStorage()), []);
});

test("保存して読み込める", () => {
  const storage = memoryStorage();
  const habits = [{ id: "a", name: "読書", completionDates: [] }];
  assert.equal(saveHabits(habits, storage), true);
  assert.deepEqual(loadHabits(storage), habits);
});

test("削除はアプリのキーだけを対象にする", () => {
  const storage = memoryStorage();
  storage.setItem("other", "keep");
  saveHabits([{ id: "a" }], storage);
  assert.equal(clearHabits(storage), true);
  assert.deepEqual(loadHabits(storage), []);
  assert.equal(storage.getItem("other"), "keep");
});

test("壊れた JSON と配列以外は空配列を返す", () => {
  const storage = memoryStorage();
  for (const raw of ["{", "null", "{}", '"text"', "42"]) {
    storage.setItem(STORAGE_KEY, raw);
    assert.deepEqual(loadHabits(storage), []);
    assert.equal(storage.getItem(STORAGE_KEY), raw);
  }
});

test("ストレージ例外と容量超過を処理する", () => {
  const unavailable = {
    getItem() { throw new Error("unavailable"); },
    setItem() { throw new Error("quota exceeded"); },
    removeItem() { throw new Error("unavailable"); }
  };
  assert.deepEqual(loadHabits(unavailable), []);
  assert.equal(saveHabits([], unavailable), false);
  assert.equal(clearHabits(unavailable), false);
});

test("配列以外と JSON 化できない値は保存しない", () => {
  const storage = memoryStorage();
  const circular = [];
  circular.push(circular);
  assert.equal(saveHabits({}, storage), false);
  assert.equal(saveHabits(circular, storage), false);
  assert.equal(storage.getItem(STORAGE_KEY), null);
});
