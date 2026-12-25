import test from "node:test";
import assert from "node:assert/strict";
import { STORAGE_KEY, loadState, saveState, clearState } from "../js/storage.js";

function memoryStorage() {
  const values = new Map();
  return {
    getItem: key => values.has(key) ? values.get(key) : null,
    setItem: (key, value) => values.set(key, value),
    removeItem: key => values.delete(key)
  };
}

test("未保存時は新しい初期状態を返す", () => {
  const storage = memoryStorage();
  const first = loadState(storage);
  first.habits.push("test");
  assert.deepEqual(loadState(storage), { version: 1, habits: [], activeHabitId: null });
});

test("保存、再読み込み、初期化", () => {
  const storage = memoryStorage();
  const state = { version: 1, habits: [{ id: "a", name: "読書" }], activeHabitId: "a" };
  storage.setItem("other", "keep");
  saveState(state, storage);
  assert.deepEqual(loadState(storage), state);
  clearState(storage);
  assert.equal(storage.getItem(STORAGE_KEY), null);
  assert.equal(storage.getItem("other"), "keep");
});

test("壊れた JSON と不正な形式は元データを残して例外にする", () => {
  const storage = memoryStorage();
  for (const raw of ["{", "null", '{"version":2,"habits":[],"activeHabitId":null}']) {
    storage.setItem(STORAGE_KEY, raw);
    assert.throws(() => loadState(storage));
    assert.equal(storage.getItem(STORAGE_KEY), raw);
  }
});

test("保存失敗を呼び出し元に通知する", () => {
  const storage = { setItem() { throw new Error("quota exceeded"); } };
  assert.throws(() => saveState({ version: 1, habits: [], activeHabitId: null }, storage), /quota exceeded/);
});

test("不正な状態を保存しない", () => {
  const storage = memoryStorage();
  assert.throws(() => saveState({ version: 2 }, storage), TypeError);
  assert.equal(storage.getItem(STORAGE_KEY), null);
});
