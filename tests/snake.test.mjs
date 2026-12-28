import test from "node:test";
import assert from "node:assert/strict";
import { snakeMarkup } from "../js/snake.js";
import { GROWTH_STAGES } from "../js/growth.js";

test("段階ごとに体節数と読み上げ名が変わる", () => {
  for (const stage of GROWTH_STAGES) {
    const svg = snakeMarkup(stage);
    // The final circle is the eye.
    assert.equal((svg.match(/<circle /g) ?? []).length, stage.segments + 1);
    assert.ok(svg.includes(`aria-label="${stage.name}の蛇"`));
    assert.ok(svg.includes('viewBox="0 0 342 220"'));
  }
});
