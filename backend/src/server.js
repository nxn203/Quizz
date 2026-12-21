import express from "express";
import cors from "cors";
import {
  createSessionToken,
  hashPassword,
  hashSessionToken,
  normalizePseudo,
  verifyPassword
} from "./account-security.js";
import { db } from "./db.js";
import { seedDatabase } from "./seed.js";
import {
  difficultyRank,
  isSpecialQuestion,
  performanceStatus,
  questionPoints,
  quizPoints
} from "./game-rules.js";

seedDatabase();

export const app = express();
const port = Number(process.env.PORT || 3001);
const sessionDurationMs = 30 * 24 * 60 * 60 * 1000;

app.use(cors());
app.use(express.json());

function getPublicPlayer(playerId) {
  return db.prepare(`
    SELECT id, pseudo, total_points, quizzes_played, quizzes_won, correct_answers, streak, created_at
    FROM players WHERE id = ?
  `).get(playerId);
}

function issueSession(playerId) {
  const token = createSessionToken();
  const expiresAt = new Date(Date.now() + sessionDurationMs).toISOString();
  db.prepare("DELETE FROM auth_tokens WHERE expires_at <= ?").run(new Date().toISOString());
  db.prepare("INSERT INTO auth_tokens (token_hash, player_id, expires_at) VALUES (?, ?, ?)")
    .run(hashSessionToken(token), playerId, expiresAt);
  return token;
}

function authenticate(request, response, next) {
  const authorization = request.get("authorization") || "";
  const match = authorization.match(/^Bearer ([A-Za-z0-9_-]+)$/);
  if (!match) return response.status(401).json({ error: "Connexion requise." });

  const tokenHash = hashSessionToken(match[1]);
  const session = db.prepare(`
    SELECT player_id FROM auth_tokens
    WHERE token_hash = ? AND expires_at > ?
  `).get(tokenHash, new Date().toISOString());
  if (!session) return response.status(401).json({ error: "Session invalide ou expirée. Reconnecte-toi." });

  request.authPlayerId = Number(session.player_id);
  request.authTokenHash = tokenHash;
  next();
}

function sendPlayerProfile(response, playerId) {
  const player = getPublicPlayer(playerId);
  if (!player) return response.status(404).json({ error: "Joueur introuvable." });
  const badges = db.prepare(
    "SELECT name, earned_at AS earnedAt FROM badges WHERE player_id = ? ORDER BY earned_at"
  ).all(player.id);
  return response.json({ ...player, badges });
}

function shuffle(items) {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[swapIndex]] = [copy[swapIndex], copy[index]];
  }
  return copy;
}

app.get("/api/health", (_request, response) => {
  response.json({ status: "ok" });
});

app.get("/api/themes", (_request, response) => {
  const themes = db.prepare("SELECT id, name, icon, description FROM themes ORDER BY name").all();
  const counts = db.prepare(`
    SELECT theme_id, difficulty, COUNT(*) AS count
    FROM questions
    GROUP BY theme_id, difficulty
  `).all();
  const questionCounts = new Map();
  for (const { theme_id, difficulty, count } of counts) {
    if (!questionCounts.has(theme_id)) questionCounts.set(theme_id, {});
    questionCounts.get(theme_id)[difficulty] = count;
  }
  const formattedThemes = themes.map((theme) => ({
    ...theme,
    questionCounts: {
      easy: 0,
      medium: 0,
      hard: 0,
      expert: 0,
      ...questionCounts.get(theme.id)
    }
  }));
  const mixedTheme = formattedThemes.find((theme) => theme.id === "all-themes");
  if (mixedTheme) {
    mixedTheme.questionCounts = formattedThemes
      .filter((theme) => theme.id !== "all-themes")
      .reduce((totals, theme) => {
        for (const difficulty of Object.keys(totals)) {
          totals[difficulty] += theme.questionCounts[difficulty];
        }
        return totals;
      }, { easy: 0, medium: 0, hard: 0, expert: 0 });
  }
  response.json(formattedThemes);
});

app.post("/api/players", (request, response) => {
  const pseudo = String(request.body?.pseudo || "").normalize("NFKC").trim();
  if (pseudo.length < 2 || pseudo.length > 24) {
    return response.status(400).json({ error: "Le pseudo doit contenir entre 2 et 24 caractères." });
  }
  const password = request.body?.password;
  if (typeof password !== "string" || password.length < 8 || password.length > 128) {
    return response.status(400).json({ error: "Le mot de passe doit contenir entre 8 et 128 caractères." });
  }

  const pseudoKey = normalizePseudo(pseudo);
  if (db.prepare("SELECT id FROM players WHERE pseudo_key = ?").get(pseudoKey)) {
    return response.status(409).json({
      error: "Ce pseudo est déjà utilisé. Si c’est ton ancien profil, il doit être récupéré manuellement."
    });
  }

  const { hash, salt } = hashPassword(password);
  const result = db.prepare(`
    INSERT INTO players (pseudo, pseudo_key, password_hash, password_salt)
    VALUES (?, ?, ?, ?)
  `).run(pseudo, pseudoKey, hash, salt);
  const token = issueSession(result.lastInsertRowid);
  response.status(201).json({ player: getPublicPlayer(result.lastInsertRowid), token });
});

app.post("/api/auth/login", (request, response) => {
  const pseudo = String(request.body?.pseudo || "").normalize("NFKC").trim();
  const password = request.body?.password;
  if (pseudo.length < 2 || pseudo.length > 24 || typeof password !== "string" || password.length < 8 || password.length > 128) {
    return response.status(400).json({ error: "Pseudo ou mot de passe invalide." });
  }

  const player = db.prepare("SELECT id, password_hash, password_salt FROM players WHERE pseudo_key = ?")
    .get(normalizePseudo(pseudo));
  const passwordMatches = verifyPassword(password, player?.password_hash, player?.password_salt);
  if (!player || !passwordMatches) {
    return response.status(401).json({ error: "Pseudo ou mot de passe incorrect." });
  }

  const token = issueSession(player.id);
  response.json({ player: getPublicPlayer(player.id), token });
});

app.post("/api/auth/logout", authenticate, (request, response) => {
  db.prepare("DELETE FROM auth_tokens WHERE token_hash = ?").run(request.authTokenHash);
  response.json({ success: true });
});

app.get("/api/players/me", authenticate, (request, response) => {
  sendPlayerProfile(response, request.authPlayerId);
});

app.get("/api/players/:id", authenticate, (request, response) => {
  if (Number(request.params.id) !== request.authPlayerId) {
    return response.status(403).json({ error: "Accès au profil refusé." });
  }
  sendPlayerProfile(response, request.authPlayerId);
});

app.post("/api/quiz/start", (request, response, next) => {
  const playerId = request.body?.playerId;
  if (playerId === undefined || playerId === null) return next();
  return authenticate(request, response, () => {
    if (Number(playerId) !== request.authPlayerId) {
      return response.status(403).json({ error: "Accès au profil refusé." });
    }
    next();
  });
}, (request, response) => {
  const { themeId = "culture", difficulty = "easy", count = 10, playerId } = request.body;

  if (!["easy", "medium", "hard"].includes(difficulty)) {
    return response.status(400).json({ error: "Difficulté invalide." });
  }
  if (![10, 20, 30].includes(Number(count))) {
    return response.status(400).json({ error: "Nombre de questions invalide." });
  }

  const theme = db.prepare("SELECT * FROM themes WHERE id = ?").get(themeId);
  if (!theme) return response.status(404).json({ error: "Thème introuvable." });

  const isMixedTheme = themeId === "all-themes";
  const themeFilter = isMixedTheme ? "" : "theme_id = ? AND ";
  const themeParameters = isMixedTheme ? [] : [themeId];
  const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000).toISOString();
  const allQuestions = db.prepare(`
    SELECT * FROM questions
    WHERE ${themeFilter}difficulty = ? AND special = 0
  `).all(...themeParameters, difficulty);
  const requestedCount = Number(count);
  if (allQuestions.length < requestedCount) {
    const difficultyNames = { easy: "facile", medium: "moyenne", hard: "difficile" };
    return response.status(409).json({
      error: `Ce thème n’a que ${allQuestions.length} question(s) de difficulté ${difficultyNames[difficulty]}. Il en faut ${requestedCount} pour lancer cette partie.`,
      availableCount: allQuestions.length,
      requestedCount
    });
  }

  let unseenQuestions;
  let specialRows;
  if (playerId) {
    unseenQuestions = db.prepare(`
      SELECT q.*
      FROM questions q
      WHERE ${isMixedTheme ? "" : "q.theme_id = ? AND "}q.difficulty = ? AND q.special = 0
        AND NOT EXISTS (
          SELECT 1 FROM shown_questions s
          WHERE s.question_id = q.id
            AND s.player_id = ?
            AND s.shown_at >= ?
        )
    `).all(...themeParameters, difficulty, Number(playerId), tenMinutesAgo);
    specialRows = db.prepare(`
      SELECT q.*
      FROM questions q
      WHERE ${isMixedTheme ? "" : "q.theme_id = ? AND "}q.special = 1
        AND NOT EXISTS (
          SELECT 1 FROM shown_questions s
          WHERE s.question_id = q.id
            AND s.player_id = ?
            AND s.shown_at >= ?
        )
    `).all(...themeParameters, Number(playerId), tenMinutesAgo);
  } else {
    unseenQuestions = allQuestions;
    specialRows = db.prepare(`
      SELECT * FROM questions
      WHERE ${themeFilter}special = 1
    `).all(...themeParameters);
  }

  const questionPool = unseenQuestions.length >= requestedCount ? unseenQuestions : allQuestions;
  const selected = shuffle(questionPool).slice(0, requestedCount);
  const specialCandidates = shuffle(specialRows.filter((question) =>
    isSpecialQuestion(question, difficulty)
  ));
  const usedSpecialIds = new Set();
  const selectedQuestions = selected.map((question) => {
    let displayedQuestion = question;
    let isSpecial = false;

    if (Math.random() < 0.08) {
      const specialQuestion = specialCandidates.find((candidate) =>
        !usedSpecialIds.has(candidate.id)
      );
      if (specialQuestion) {
        displayedQuestion = specialQuestion;
        usedSpecialIds.add(specialQuestion.id);
        isSpecial = true;
      }
    }

    return { question: displayedQuestion, isSpecial };
  });
  const questions = selectedQuestions.map(({ question, isSpecial }) => ({
    id: question.id,
    text: question.text,
    answers: JSON.parse(question.answers),
    difficulty: question.difficulty,
    special: isSpecial
  }));

  if (playerId) {
    const markShown = db.prepare(`
      INSERT INTO shown_questions (player_id, question_id, shown_at)
      VALUES (?, ?, CURRENT_TIMESTAMP)
      ON CONFLICT(player_id, question_id) DO UPDATE SET shown_at = CURRENT_TIMESTAMP
    `);
    const transaction = db.transaction(() => {
      for (const { question } of selectedQuestions) markShown.run(Number(playerId), question.id);
    });
    transaction();
  }

  response.json({
    theme,
    difficulty,
    count: questions.length,
    questions
  });
});

app.post("/api/quiz/check-answer", (request, response) => {
  const questionId = Number(request.body.questionId);
  const answerIndex = Number(request.body.answerIndex);
  if (!Number.isInteger(questionId) || !Number.isInteger(answerIndex) || answerIndex < -1 || answerIndex > 2) {
    return response.status(400).json({ error: "Réponse invalide." });
  }

  const question = db.prepare("SELECT correct_index FROM questions WHERE id = ?").get(questionId);
  if (!question) return response.status(404).json({ error: "Question introuvable." });

  response.json({
    correct: answerIndex === question.correct_index,
    correctIndex: question.correct_index
  });
});

app.post("/api/quiz/submit", authenticate, (request, response) => {
  const { playerId, themeId, difficulty, answers } = request.body;
  if (!Number.isInteger(Number(playerId))) return response.status(400).json({ error: "Joueur invalide." });
  if (Number(playerId) !== request.authPlayerId) {
    return response.status(403).json({ error: "Accès au profil refusé." });
  }
  if (!Array.isArray(answers) || answers.length === 0) {
    return response.status(400).json({ error: "Réponses invalides." });
  }

  if (!["easy", "medium", "hard"].includes(difficulty)) {
    return response.status(400).json({ error: "Difficulté invalide." });
  }

  let correctCount = 0;
  let specialCorrectCount = 0;
  const details = [];

  for (const answer of answers) {
    const question = db.prepare("SELECT * FROM questions WHERE id = ?").get(answer.questionId);
    if (!question) continue;
    const correct = Number(answer.answerIndex) === question.correct_index;
    const special = isSpecialQuestion(question, difficulty);
    if (correct) {
      correctCount += 1;
      if (special) specialCorrectCount += 1;
    }
    details.push({
      questionId: question.id,
      correct,
      special,
      points: questionPoints(difficulty, correct, special),
      correctIndex: question.correct_index,
      text: question.text
    });
  }

  const successPercent = Math.round((correctCount / answers.length) * 100);
  const status = performanceStatus(successPercent);
  let points = 0;

  const updatePlayer = db.transaction(() => {
    const player = db.prepare("SELECT * FROM players WHERE id = ?").get(Number(playerId));
    if (!player) return null;

    const won = status === "reussi";
    const newStreak = won ? player.streak + 1 : 0;
    points = quizPoints(difficulty, correctCount, specialCorrectCount, newStreak);

    db.prepare(`
      UPDATE players
      SET total_points = total_points + ?,
          quizzes_played = quizzes_played + 1,
          quizzes_won = quizzes_won + ?,
          correct_answers = correct_answers + ?,
          streak = ?
      WHERE id = ?
    `).run(points, won ? 1 : 0, correctCount, newStreak, Number(playerId));

    db.prepare(`
      INSERT INTO quiz_results
        (player_id, theme_id, difficulty, question_count, correct_count, success_percent, points, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(player.id, themeId, difficulty, answers.length, correctCount, successPercent, points, status);

    if (newStreak >= 2) {
      db.prepare("INSERT OR IGNORE INTO badges (player_id, name) VALUES (?, ?)")
        .run(player.id, "Serie de victoires");
    }
    if (newStreak >= 5) {
      db.prepare("INSERT OR IGNORE INTO badges (player_id, name) VALUES (?, ?)")
        .run(player.id, "Serie de 5 victoires");
    }

    return { ...player, streak: newStreak };
  });

  const playerBeforeResult = updatePlayer();
  if (!playerBeforeResult) return response.status(404).json({ error: "Joueur introuvable." });

  const player = db.prepare("SELECT * FROM players WHERE id = ?").get(Number(playerId));
  response.json({
    status,
    correctCount,
    questionCount: answers.length,
    successPercent,
    points,
    streak: player.streak,
    details,
    player
  });
});

app.get("/api/ranking", (_request, response) => {
  const points = db.prepare(`
    SELECT pseudo, total_points AS value
    FROM players ORDER BY total_points DESC, pseudo ASC LIMIT 20
  `).all();
  const quizzes = db.prepare(`
    SELECT pseudo, quizzes_played AS value
    FROM players ORDER BY quizzes_played DESC, pseudo ASC LIMIT 20
  `).all();
  const success = db.prepare(`
    SELECT pseudo,
      CASE WHEN quizzes_played = 0 THEN 0
           ELSE ROUND(correct_answers * 100.0 /
             NULLIF((SELECT SUM(question_count) FROM quiz_results r
               WHERE r.player_id = players.id), 0))
      END AS value
    FROM players ORDER BY value DESC, pseudo ASC LIMIT 20
  `).all();

  response.json({ points, quizzes, success });
});

if (process.env.NODE_ENV !== "test") {
  app.listen(port, () => {
    console.log(`API Quiz Club disponible sur http://localhost:${port}`);
  });
}
