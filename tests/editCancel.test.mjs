import test from "node:test";
import assert from "node:assert/strict";
import { bindEditCancel } from "../js/editCancel.js";

test("キャンセルは送信せずダイアログを閉じる", () => {
  const button = {};
  let closed = 0;
  bindEditCancel(button, { close() { closed++; } });
  assert.equal(button.type, "button");
  button.onclick();
  assert.equal(closed, 1);
});
