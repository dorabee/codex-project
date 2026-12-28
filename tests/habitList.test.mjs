import test from "node:test";
import assert from "node:assert/strict";
import { renderHabitList } from "../js/habitList.js";
import { addHabit, deleteHabit, updateHabitName } from "../js/habitService.js";

function memoryStorage() {
  const data = new Map();
  return {
    getItem: key => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value),
    removeItem: key => data.delete(key)
  };
}

// Minimal DOM adapter for testing the rendered structure without a browser.
function makeContainer() {
  const document = {
    createElement(tag) {
      return {
        tag, ownerDocument: document, children: [], dataset: {}, textContent: "",
        addEventListener(type, handler) { this[type] = handler; },
        append(...nodes) { this.children.push(...nodes); },
        replaceChildren(...nodes) { this.children = nodes; }
      };
    }
  };
  return document.createElement("div");
}

test("空状態、追加、名前変更、削除を再描画に反映する", () => {
  const storage = memoryStorage();
  const container = makeContainer();
  renderHabitList(container, storage);
  assert.match(container.children[0].textContent, /まだ習慣がありません/);

  const habit = addHabit("読書", storage);
  renderHabitList(container, storage);
  const item = () => container.children[0].children[0];
  assert.equal(item().children[0].textContent, "読書");
  assert.equal(item().dataset.habitId, habit.id);
  assert.equal(item().children[1].className, "habit-list__actions");

  assert.equal(updateHabitName(habit.id, "英単語", storage), true);
  renderHabitList(container, storage);
  assert.equal(item().children[0].textContent, "英単語");

  assert.equal(deleteHabit(habit.id, storage), true);
  renderHabitList(container, storage);
  assert.match(container.children[0].textContent, /まだ習慣がありません/);
});

test("選択中は無効で、別の習慣は切り替えを通知する", () => {
  const storage = memoryStorage();
  const first = addHabit("読書", storage);
  const second = addHabit("運動", storage);
  const container = makeContainer();
  let selected;
  renderHabitList(container, storage, { onSelect: id => { selected = id; } });
  const rows = container.children[0].children;
  const button = id => rows.find(row => row.dataset.habitId === id).children[1].children[0];
  assert.equal(button(second.id).disabled, true);
  assert.equal(button(first.id).disabled, false);
  button(first.id).click();
  assert.equal(selected, first.id);
});
