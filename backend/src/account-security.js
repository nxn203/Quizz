import { createHash, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

const passwordKeyLength = 64;

export function normalizePseudo(pseudo) {
  return pseudo.normalize("NFKC").trim().toLocaleLowerCase("fr-FR");
}

export function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, passwordKeyLength).toString("hex");
  return { salt, hash };
}

export function verifyPassword(password, hash, salt) {
  if (!hash || !salt) {
    scryptSync(password, "quiz-club-legacy-account", passwordKeyLength);
    return false;
  }

  const expected = Buffer.from(hash, "hex");
  const actual = scryptSync(password, salt, passwordKeyLength);
  return expected.length === actual.length && timingSafeEqual(actual, expected);
}

export function createSessionToken() {
  return randomBytes(32).toString("base64url");
}

export function hashSessionToken(token) {
  return createHash("sha256").update(token).digest("hex");
}
