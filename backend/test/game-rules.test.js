import assert from "node:assert/strict";
import { test } from "node:test";
import {
  isSpecialQuestion,
  performanceStatus,
  questionPoints,
  quizPoints,
  streakBonus
} from "../src/game-rules.js";

test("performance labels use the selected 80 and 50 percent thresholds", () => {
  assert.equal(performanceStatus(80), "reussi");
  assert.equal(performanceStatus(70), "presque-reussi");
  assert.equal(performanceStatus(49), "a-refaire");
});

test("special questions must be marked and harder than the selected level", () => {
  assert.equal(isSpecialQuestion({ special: 1, difficulty: "hard" }, "medium"), true);
  assert.equal(isSpecialQuestion({ special: 1, difficulty: "expert" }, "hard"), true);
  assert.equal(isSpecialQuestion({ special: 1, difficulty: "medium" }, "medium"), false);
  assert.equal(isSpecialQuestion({ special: 0, difficulty: "hard" }, "easy"), false);
});

test("per-question and quiz points include expert rewards and streak bonuses", () => {
  assert.equal(questionPoints("hard", false, true), 0);
  assert.equal(questionPoints("hard", true, false), 15);
  assert.equal(questionPoints("hard", true, true), 35);
  assert.equal(quizPoints("medium", 8, 1, 1), 105);
  assert.equal(streakBonus(2), 2);
  assert.equal(streakBonus(3), 4);
  assert.equal(streakBonus(4), 6);
  assert.equal(quizPoints("medium", 8, 1, 3), 109);
});
