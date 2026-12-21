import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { after, test } from "node:test";

const temporaryDirectory = fs.mkdtempSync(path.join(os.tmpdir(), "quiz-club-api-test-"));
const previousDatabasePath = process.env.DB_PATH;
const previousNodeEnvironment = process.env.NODE_ENV;
process.env.DB_PATH = path.join(temporaryDirectory, "api-test.db");
process.env.NODE_ENV = "test";

const { app } = await import("../src/server.js");
const { db } = await import("../src/db.js");
const server = app.listen(0);
await new Promise((resolve) => server.once("listening", resolve));
const apiUrl = `http://127.0.0.1:${server.address().port}/api`;

after(async () => {
  await new Promise((resolve, reject) => {
    server.close((error) => error ? reject(error) : resolve());
  });
  fs.rmSync(temporaryDirectory, { recursive: true, force: true });
  if (previousDatabasePath === undefined) delete process.env.DB_PATH;
  else process.env.DB_PATH = previousDatabasePath;
  if (previousNodeEnvironment === undefined) delete process.env.NODE_ENV;
  else process.env.NODE_ENV = previousNodeEnvironment;
});

async function submitAnswers(playerId, answers, token) {
  const response = await fetch(`${apiUrl}/quiz/submit`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({
      playerId,
      themeId: "science",
      difficulty: "medium",
      answers
    })
  });
  assert.equal(response.status, 200);
  const result = await response.json();
  assert.equal(result.details.length, answers.length);
  return result;
}

test("theme selection returns exactly the requested count and difficulty", async () => {
  const themesResponse = await fetch(`${apiUrl}/themes`);
  const themes = await themesResponse.json();
  assert.equal(themes.length, 13);
  for (const theme of themes) {
    if (theme.id === "all-themes") continue;
    assert.deepEqual(theme.questionCounts, { easy: 30, medium: 30, hard: 50, expert: 10 });
  }
  const mixedTheme = themes.find((theme) => theme.id === "all-themes");
  assert.ok(mixedTheme);
  assert.deepEqual(mixedTheme.questionCounts, { easy: 360, medium: 360, hard: 600, expert: 120 });

  const mixedQuizResponse = await fetch(`${apiUrl}/quiz/start`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ themeId: "all-themes", difficulty: "medium", count: 20 })
  });
  const mixedQuiz = await mixedQuizResponse.json();
  assert.equal(mixedQuizResponse.status, 200);
  assert.equal(mixedQuiz.theme.id, "all-themes");
  assert.equal(mixedQuiz.questions.length, 20);
  assert.ok(mixedQuiz.questions.every((question) =>
    question.special
      ? question.difficulty === "expert"
      : question.difficulty === "medium"
  ));
  const sourceThemeIds = new Set(mixedQuiz.questions.map((question) =>
    db.prepare("SELECT theme_id FROM questions WHERE id = ?").get(question.id).theme_id
  ));
  assert.ok(sourceThemeIds.size > 1, "mixed quiz should include questions from multiple themes");

  const videoGames = themes.find((theme) => theme.id === "video-games");
  assert.ok(videoGames);
  assert.deepEqual(videoGames.questionCounts, { easy: 30, medium: 30, hard: 50, expert: 10 });

  const quizResponse = await fetch(`${apiUrl}/quiz/start`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ themeId: "video-games", difficulty: "medium", count: 20 })
  });
  const quiz = await quizResponse.json();
  assert.equal(quizResponse.status, 200);
  assert.equal(quiz.questions.length, 20);
  assert.equal("correctIndex" in quiz.questions[0], false);
  assert.ok(quiz.questions.every((question) =>
    question.special
      ? question.difficulty === "expert"
      : question.difficulty === "medium"
  ));

  const firstQuestion = quiz.questions[0];
  const correctIndex = db.prepare(
    "SELECT correct_index FROM questions WHERE id = ?"
  ).get(firstQuestion.id).correct_index;
  const correctionResponse = await fetch(`${apiUrl}/quiz/check-answer`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ questionId: firstQuestion.id, answerIndex: correctIndex })
  });
  const correction = await correctionResponse.json();
  assert.equal(correctionResponse.status, 200);
  assert.equal(correction.correct, true);
  assert.equal(correction.correctIndex, correctIndex);

  const wrongAnswerResponse = await fetch(`${apiUrl}/quiz/check-answer`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ questionId: firstQuestion.id, answerIndex: (correctIndex + 1) % 3 })
  });
  const wrongAnswer = await wrongAnswerResponse.json();
  assert.equal(wrongAnswerResponse.status, 200);
  assert.equal(wrongAnswer.correct, false);
  assert.equal(wrongAnswer.correctIndex, correctIndex);

  const timeoutResponse = await fetch(`${apiUrl}/quiz/check-answer`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ questionId: firstQuestion.id, answerIndex: -1 })
  });
  const timeout = await timeoutResponse.json();
  assert.equal(timeoutResponse.status, 200);
  assert.equal(timeout.correct, false);
  assert.equal(timeout.correctIndex, correctIndex);

  const invalidAnswerResponse = await fetch(`${apiUrl}/quiz/check-answer`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ questionId: firstQuestion.id, answerIndex: 3 })
  });
  assert.equal(invalidAnswerResponse.status, 400);

  const scienceEasyQuestions = db.prepare(
    "SELECT id FROM questions WHERE theme_id = 'science' AND difficulty = 'easy'"
  ).all();
  db.transaction(() => {
    for (const question of scienceEasyQuestions.slice(9)) {
      db.prepare("DELETE FROM questions WHERE id = ?").run(question.id);
    }
  })();

  const unavailableResponse = await fetch(`${apiUrl}/quiz/start`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ themeId: "science", difficulty: "easy", count: 10 })
  });
  const unavailable = await unavailableResponse.json();
  assert.equal(unavailableResponse.status, 409);
  assert.equal(unavailable.availableCount, 9);
});

test("accounts require a password and protect player profiles", async () => {
  const registrationResponse = await fetch(`${apiUrl}/players`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ pseudo: "UniquePlayer", password: "correct-horse-42" })
  });
  const registration = await registrationResponse.json();
  assert.equal(registrationResponse.status, 201);
  assert.ok(registration.token);
  assert.equal(registration.player.pseudo, "UniquePlayer");
  assert.equal("password_hash" in registration.player, false);
  assert.equal("password_salt" in registration.player, false);

  const duplicateResponse = await fetch(`${apiUrl}/players`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ pseudo: "uniqueplayer", password: "another-pass-123" })
  });
  assert.equal(duplicateResponse.status, 409);

  const invalidLoginResponse = await fetch(`${apiUrl}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ pseudo: "UNIQUEPLAYER", password: "incorrect-password" })
  });
  assert.equal(invalidLoginResponse.status, 401);

  const loginResponse = await fetch(`${apiUrl}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ pseudo: "uniqueplayer", password: "correct-horse-42" })
  });
  const login = await loginResponse.json();
  assert.equal(loginResponse.status, 200);
  assert.equal(login.player.id, registration.player.id);

  const privateProfileResponse = await fetch(`${apiUrl}/players/${registration.player.id}`);
  assert.equal(privateProfileResponse.status, 401);
  const ownProfileResponse = await fetch(`${apiUrl}/players/me`, {
    headers: { Authorization: `Bearer ${login.token}` }
  });
  assert.equal(ownProfileResponse.status, 200);
  assert.equal((await ownProfileResponse.json()).pseudo, "UniquePlayer");

  const otherRegistrationResponse = await fetch(`${apiUrl}/players`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ pseudo: "OtherPlayer", password: "another-horse-42" })
  });
  const otherRegistration = await otherRegistrationResponse.json();
  const otherProfileResponse = await fetch(`${apiUrl}/players/${otherRegistration.player.id}`, {
    headers: { Authorization: `Bearer ${login.token}` }
  });
  assert.equal(otherProfileResponse.status, 403);

  const otherQuizResponse = await fetch(`${apiUrl}/quiz/start`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${login.token}`
    },
    body: JSON.stringify({ playerId: otherRegistration.player.id })
  });
  assert.equal(otherQuizResponse.status, 403);

  const otherScoreResponse = await fetch(`${apiUrl}/quiz/submit`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${login.token}`
    },
    body: JSON.stringify({ playerId: otherRegistration.player.id, answers: [] })
  });
  assert.equal(otherScoreResponse.status, 403);

  const unauthenticatedSubmitResponse = await fetch(`${apiUrl}/quiz/submit`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ playerId: registration.player.id, answers: [] })
  });
  assert.equal(unauthenticatedSubmitResponse.status, 401);

  const legacyPlayer = db.prepare(
    "INSERT INTO players (pseudo, pseudo_key) VALUES (?, ?)"
  ).run("LegacyPlayer", "legacyplayer");
  const legacyLoginResponse = await fetch(`${apiUrl}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ pseudo: "LegacyPlayer", password: "any-password-123" })
  });
  assert.equal(legacyLoginResponse.status, 401);

  const logoutResponse = await fetch(`${apiUrl}/auth/logout`, {
    method: "POST",
    headers: { Authorization: `Bearer ${login.token}` }
  });
  assert.equal(logoutResponse.status, 200);
  const revokedSessionResponse = await fetch(`${apiUrl}/players/me`, {
    headers: { Authorization: `Bearer ${login.token}` }
  });
  assert.equal(revokedSessionResponse.status, 401);
  assert.ok(legacyPlayer.lastInsertRowid);
});

test("API stores player scores, special-question points, streaks and badges", async () => {
  const playerResponse = await fetch(`${apiUrl}/players`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ pseudo: "ApiTest", password: "test-password-123" })
  });
  const registration = await playerResponse.json();
  const player = registration.player;
  assert.equal(playerResponse.status, 201);

  const regularQuestions = db.prepare(
    "SELECT id, correct_index FROM questions WHERE theme_id = ? AND special = 0 LIMIT 10"
  ).all("science");
  const specialQuestion = db.prepare(
    "SELECT id, correct_index FROM questions WHERE theme_id = ? AND special = 1 AND difficulty = 'expert'"
  ).get("science");
  assert.equal(regularQuestions.length, 10);
  assert.ok(specialQuestion);

  const firstQuizAnswers = [
    ...regularQuestions.slice(0, 7).map((question) => ({
      questionId: question.id,
      answerIndex: question.correct_index
    })),
    { questionId: specialQuestion.id, answerIndex: specialQuestion.correct_index },
    ...regularQuestions.slice(7, 9).map((question) => ({
      questionId: question.id,
      answerIndex: (question.correct_index + 1) % 3
    }))
  ];

  const firstResult = await submitAnswers(player.id, firstQuizAnswers, registration.token);
  assert.equal(firstResult.successPercent, 80);
  assert.equal(firstResult.status, "reussi");
  assert.equal(firstResult.points, 105);
  const specialDetail = firstResult.details.find((answer) => answer.questionId === specialQuestion.id);
  assert.equal(specialDetail.special, true);
  assert.equal(specialDetail.points, 35);
  assert.equal(firstResult.details.reduce((total, answer) => total + answer.points, 0), firstResult.points);

  for (const [expectedStreak, expectedPoints] of [[2, 82], [3, 84], [4, 86]]) {
    const answers = [
      ...regularQuestions.slice(0, 8).map((question, index) => ({
        questionId: question.id,
        answerIndex: question.correct_index,
        special: index === 0
      })),
      ...regularQuestions.slice(8, 10).map((question) => ({
        questionId: question.id,
        answerIndex: (question.correct_index + 1) % 3
      }))
    ];
    const result = await submitAnswers(player.id, answers, registration.token);
    assert.equal(result.streak, expectedStreak);
    assert.equal(result.points, expectedPoints);
  }

  const profileResponse = await fetch(`${apiUrl}/players/${player.id}`, {
    headers: { Authorization: `Bearer ${registration.token}` }
  });
  const profile = await profileResponse.json();
  assert.ok(profile.badges.some((badge) => badge.name === "Serie de victoires"));

  const almostAnswers = [
    ...regularQuestions.slice(0, 7).map((question) => ({
      questionId: question.id,
      answerIndex: question.correct_index
    })),
    ...regularQuestions.slice(7, 10).map((question) => ({
      questionId: question.id,
      answerIndex: (question.correct_index + 1) % 3
    }))
  ];
  const almostResult = await submitAnswers(player.id, almostAnswers, registration.token);
  assert.equal(almostResult.successPercent, 70);
  assert.equal(almostResult.status, "presque-reussi");

  const timedOutSpecialResult = await submitAnswers(
    player.id,
    [{ questionId: specialQuestion.id, answerIndex: -1 }],
    registration.token
  );
  assert.equal(timedOutSpecialResult.correctCount, 0);
  assert.equal(timedOutSpecialResult.points, 0);
  assert.equal(timedOutSpecialResult.details[0].correct, false);
  assert.equal(timedOutSpecialResult.details[0].points, 0);
});
