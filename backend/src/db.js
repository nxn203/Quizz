import initSqlJs from "sql.js";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { normalizePseudo } from "./account-security.js";

const dbPath = process.env.DB_PATH || path.join(process.cwd(), "quiz.db");
fs.mkdirSync(path.dirname(dbPath), { recursive: true });

if (!fs.existsSync(path.dirname(dbPath))) fs.mkdirSync(path.dirname(dbPath), { recursive: true });

const wasmDirectory = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "node_modules", "sql.js", "dist");
const SQL = await initSqlJs({
  locateFile: (file) => path.join(wasmDirectory, file)
});
export const db = fs.existsSync(dbPath)
  ? new SQL.Database(fs.readFileSync(dbPath))
  : new SQL.Database();

export function saveDatabase() {
  fs.writeFileSync(dbPath, Buffer.from(db.export()));
}

function toRows(statement, params = []) {
  if (params.length) statement.bind(params);
  const rows = [];
  while (statement.step()) rows.push(statement.getAsObject());
  statement.free();
  return rows;
}

try {
db.exec(`CREATE TABLE IF NOT EXISTS themes (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    icon TEXT NOT NULL,
    description TEXT NOT NULL
  )`);
db.exec(`CREATE TABLE IF NOT EXISTS questions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    theme_id TEXT NOT NULL,
    difficulty TEXT NOT NULL CHECK(difficulty IN ('easy','medium','hard','expert')),
    text TEXT NOT NULL,
    answers TEXT NOT NULL,
    correct_index INTEGER NOT NULL,
    special INTEGER NOT NULL DEFAULT 0,
    FOREIGN KEY(theme_id) REFERENCES themes(id)
  )`);
const questionSchema = db.exec(
  "SELECT sql FROM sqlite_master WHERE type = 'table' AND name = 'questions'"
)[0].values[0][0];
if (!questionSchema.includes("'expert'")) {
  db.exec(`CREATE TABLE questions_new (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    theme_id TEXT NOT NULL,
    difficulty TEXT NOT NULL CHECK(difficulty IN ('easy','medium','hard','expert')),
    text TEXT NOT NULL,
    answers TEXT NOT NULL,
    correct_index INTEGER NOT NULL,
    special INTEGER NOT NULL DEFAULT 0,
    FOREIGN KEY(theme_id) REFERENCES themes(id)
  )`);
  db.exec(`INSERT INTO questions_new (id, theme_id, difficulty, text, answers, correct_index, special)
    SELECT id, theme_id, difficulty, text, answers, correct_index, special FROM questions`);
  db.exec("DROP TABLE questions");
  db.exec("ALTER TABLE questions_new RENAME TO questions");
}
db.exec(`CREATE TABLE IF NOT EXISTS players (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    pseudo TEXT NOT NULL UNIQUE,
    pseudo_key TEXT,
    password_hash TEXT,
    password_salt TEXT,
    total_points INTEGER NOT NULL DEFAULT 0,
    quizzes_played INTEGER NOT NULL DEFAULT 0,
    quizzes_won INTEGER NOT NULL DEFAULT 0,
    correct_answers INTEGER NOT NULL DEFAULT 0,
    streak INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`);
const playerColumns = new Set(
  (db.exec("PRAGMA table_info(players)")[0]?.values || []).map((column) => column[1])
);
for (const [name, definition] of [
  ["pseudo_key", "TEXT"],
  ["password_hash", "TEXT"],
  ["password_salt", "TEXT"]
]) {
  if (!playerColumns.has(name)) db.exec(`ALTER TABLE players ADD COLUMN ${name} ${definition}`);
}

const playerRows = db.exec("SELECT id, pseudo, pseudo_key FROM players")[0]?.values || [];
const pseudoKeys = new Map();
for (const [id, pseudo, storedKey] of playerRows) {
  const pseudoKey = storedKey || normalizePseudo(String(pseudo));
  const existingPlayerId = pseudoKeys.get(pseudoKey);
  if (existingPlayerId !== undefined && Number(existingPlayerId) !== Number(id)) {
    throw new Error("Des pseudos existants entrent en conflit après normalisation. Corrige-les avant de démarrer.");
  }
  pseudoKeys.set(pseudoKey, id);
  if (storedKey !== pseudoKey) db.run("UPDATE players SET pseudo_key = ? WHERE id = ?", [pseudoKey, id]);
}
db.exec("CREATE UNIQUE INDEX IF NOT EXISTS idx_players_pseudo_key ON players(pseudo_key)");
db.exec(`CREATE TABLE IF NOT EXISTS auth_tokens (
    token_hash TEXT PRIMARY KEY,
    player_id INTEGER NOT NULL,
    expires_at TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(player_id) REFERENCES players(id)
  )`);
db.exec(`CREATE TABLE IF NOT EXISTS quiz_results (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    player_id INTEGER NOT NULL,
    theme_id TEXT NOT NULL,
    difficulty TEXT NOT NULL,
    question_count INTEGER NOT NULL,
    correct_count INTEGER NOT NULL,
    success_percent INTEGER NOT NULL,
    points INTEGER NOT NULL,
    status TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(player_id) REFERENCES players(id),
    FOREIGN KEY(theme_id) REFERENCES themes(id)
  )`);
db.exec(`CREATE TABLE IF NOT EXISTS shown_questions (
    player_id INTEGER NOT NULL,
    question_id INTEGER NOT NULL,
    shown_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY(player_id, question_id),
    FOREIGN KEY(player_id) REFERENCES players(id),
    FOREIGN KEY(question_id) REFERENCES questions(id)
  )`);
db.exec(`CREATE TABLE IF NOT EXISTS badges (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    player_id INTEGER NOT NULL,
    name TEXT NOT NULL,
    earned_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(player_id, name),
    FOREIGN KEY(player_id) REFERENCES players(id)
  )`);
saveDatabase();
} catch (error) {
  console.error("Erreur SQL lors de la creation des tables:", error);
  throw error;
}

let transactionDepth = 0;

function addWrapper(database) {
  const originalExec = database.exec.bind(database);
  const originalPrepare = database.prepare.bind(database);
  database.prepare = (sql) => ({
    run(...params) {
      const statement = originalPrepare(sql);
      statement.bind(params);
      statement.step();
      const changes = database.getRowsModified();
      const lastRow = originalExec("SELECT last_insert_rowid() AS id")[0]?.values[0]?.[0];
      statement.free();
      if (transactionDepth === 0) saveDatabase();
      return { changes, lastInsertRowid: lastRow };
    },
    get(...params) {
      const statement = originalPrepare(sql);
      return toRows(statement, params)[0];
    },
    all(...params) {
      const statement = originalPrepare(sql);
      return toRows(statement, params);
    }
  });
  database.transaction = (callback) => (...args) => {
    transactionDepth += 1;
    let result;
    try {
      result = callback(...args);
    } catch (error) {
      transactionDepth -= 1;
      throw error;
    }
    transactionDepth -= 1;
    if (transactionDepth === 0) saveDatabase();
    return result;
  };
}

addWrapper(db);
db.exec("PRAGMA foreign_keys = ON");
