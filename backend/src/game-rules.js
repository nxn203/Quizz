export const difficultyRank = {
  easy: 0,
  medium: 1,
  hard: 2,
  expert: 3
};

const pointsByDifficulty = {
  easy: 5,
  medium: 10,
  hard: 15
};
const specialQuestionPoints = 35;

export function performanceStatus(percent) {
  if (percent >= 80) return "reussi";
  if (percent >= 50) return "presque-reussi";
  return "a-refaire";
}

export function isSpecialQuestion(question, selectedDifficulty) {
  return question.special === 1 &&
    difficultyRank[question.difficulty] > difficultyRank[selectedDifficulty];
}

export function streakBonus(streak) {
  return streak >= 2 ? (streak - 1) * 2 : 0;
}

export function questionPoints(difficulty, correct, special) {
  if (!correct) return 0;
  return special ? specialQuestionPoints : pointsByDifficulty[difficulty];
}

export function quizPoints(difficulty, correctCount, specialCorrectCount, streak) {
  const basePoints = pointsByDifficulty[difficulty];
  const normalCorrectCount = correctCount - specialCorrectCount;
  return normalCorrectCount * basePoints +
    specialCorrectCount * specialQuestionPoints +
    streakBonus(streak);
}
