import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { after, test } from "node:test";

const temporaryDirectory = fs.mkdtempSync(path.join(os.tmpdir(), "quiz-club-seed-test-"));
process.env.DB_PATH = path.join(temporaryDirectory, "quiz-test.db");

const { db } = await import("../src/db.js");
const { seedDatabase } = await import("../src/seed.js");

after(() => {
  fs.rmSync(temporaryDirectory, { recursive: true, force: true });
  delete process.env.DB_PATH;
});

test("the seed restores missing questions without duplicating existing ones", () => {
  seedDatabase();

  assert.ok(db.prepare("SELECT id FROM themes WHERE id = ?").get("animals"));
  assert.ok(db.prepare("SELECT id FROM themes WHERE id = ?").get("all-themes"));
  const specialQuestionCount = db.prepare(
    "SELECT COUNT(*) AS count FROM questions WHERE special = 1"
  ).get().count;
  assert.equal(specialQuestionCount, 120);
  const expertQuestionCount = db.prepare(
    "SELECT COUNT(*) AS count FROM questions WHERE difficulty = 'expert' AND special = 1"
  ).get().count;
  assert.equal(expertQuestionCount, 120);

  const gameQuestionCounts = db.prepare(`
    SELECT difficulty, COUNT(*) AS count
    FROM questions
    WHERE theme_id = 'video-games'
    GROUP BY difficulty
  `).all();
  assert.deepEqual(
    Object.fromEntries(gameQuestionCounts.map(({ difficulty, count }) => [difficulty, count])),
    { easy: 30, medium: 30, hard: 50, expert: 10 }
  );
  assert.equal(db.prepare("SELECT COUNT(*) AS count FROM questions WHERE theme_id = 'video-games'").get().count, 120);

  const expectedThemeCounts = { easy: 30, medium: 30, hard: 50, expert: 10 };
  for (const theme of db.prepare("SELECT id FROM themes").all()) {
    if (theme.id === "all-themes") {
      assert.equal(
        db.prepare("SELECT COUNT(*) AS count FROM questions WHERE theme_id = ?").get(theme.id).count,
        0,
        "the mixed theme should reuse questions from the existing banks"
      );
      continue;
    }

    const counts = db.prepare(`
      SELECT difficulty, COUNT(*) AS count
      FROM questions
      WHERE theme_id = ?
      GROUP BY difficulty
    `).all(theme.id);
    assert.deepEqual(
      Object.fromEntries(counts.map(({ difficulty, count }) => [difficulty, count])),
      expectedThemeCounts,
      `${theme.id} should have the requested bank distribution`
    );
    assert.equal(
      db.prepare("SELECT COUNT(*) AS count FROM questions WHERE theme_id = ?").get(theme.id).count,
      120,
      `${theme.id} should have exactly 120 questions`
    );
  }

  const allQuestions = db.prepare(
    "SELECT theme_id, difficulty, text, answers, correct_index, special FROM questions"
  ).all();
  const uniqueQuestions = new Set();
  for (const question of allQuestions) {
    const answers = JSON.parse(question.answers);
    assert.equal(answers.length, 3, `${question.text} should have three answer choices`);
    assert.equal(new Set(answers).size, 3, `${question.text} should have distinct answer choices`);
    assert.ok(
      Number.isInteger(question.correct_index) && question.correct_index >= 0 && question.correct_index < answers.length,
      `${question.text} should point to a valid answer`
    );
    assert.equal(question.special, question.difficulty === "expert" ? 1 : 0);

    const normalizedText = question.text.toLocaleLowerCase("fr")
      .replace(/œ/g, "oe")
      .replace(/æ/g, "ae")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
    const uniqueKey = `${question.theme_id}\u0000${normalizedText}`;
    assert.ok(!uniqueQuestions.has(uniqueKey), `${question.theme_id} should not repeat ${question.text}`);
    uniqueQuestions.add(uniqueKey);
  }

  const octopusQuestion = db.prepare(`
    SELECT difficulty, answers, correct_index
    FROM questions
    WHERE theme_id = 'nature' AND text = 'Combien de cœurs possède une pieuvre ?'
  `).get();
  assert.ok(octopusQuestion);
  db.prepare(`
    INSERT INTO questions (theme_id, difficulty, text, answers, correct_index, special)
    VALUES ('nature', ?, 'Combien de coeurs possède une pieuvre ?', ?, ?, 1)
  `).run(octopusQuestion.difficulty, octopusQuestion.answers, octopusQuestion.correct_index);
  seedDatabase();
  const normalizedOctopusQuestions = db.prepare(
    "SELECT text FROM questions WHERE theme_id = 'nature'"
  ).all().filter(({ text }) => text.toLocaleLowerCase("fr")
    .replace(/œ/g, "oe")
    .replace(/æ/g, "ae")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") === "combien de coeurs possede une pieuvre ?");
  assert.equal(normalizedOctopusQuestions.length, 1, "accent and ligature variants should be deduplicated");

  const questionText = "Quelle planète est surnommée la planète rouge ?";
  const question = db.prepare(
    "SELECT id FROM questions WHERE theme_id = ? AND text = ?"
  ).get("science", questionText);

  assert.ok(question, "the initial seed should insert the science question");
  db.prepare("DELETE FROM questions WHERE id = ?").run(question.id);

  seedDatabase();
  const restoredQuestionCount = db.prepare(
    "SELECT COUNT(*) AS count FROM questions WHERE theme_id = ? AND text = ?"
  ).get("science", questionText).count;
  assert.equal(restoredQuestionCount, 1, "the missing seed question should be restored");

  seedDatabase();
  const afterAnotherStartCount = db.prepare(
    "SELECT COUNT(*) AS count FROM questions WHERE theme_id = ? AND text = ?"
  ).get("science", questionText).count;
  assert.equal(afterAnotherStartCount, 1, "restarting the seed should not add duplicates");
});
