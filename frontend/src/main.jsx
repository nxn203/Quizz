import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";

const API = import.meta.env.VITE_API_URL || "/api";

const difficultyLabels = {
  easy: "Facile",
  medium: "Moyen",
  hard: "Difficile"
};

function App() {
  const [themes, setThemes] = useState([]);
  const [screen, setScreen] = useState("home");
  const [selectedTheme, setSelectedTheme] = useState(null);
  const [difficulty, setDifficulty] = useState("easy");
  const [count, setCount] = useState(10);
  const [pseudo, setPseudo] = useState(localStorage.getItem("quiz-pseudo") || "");
  const [password, setPassword] = useState("");
  const [authMode, setAuthMode] = useState("register");
  const [authToken, setAuthToken] = useState(localStorage.getItem("quiz-token") || "");
  const [player, setPlayer] = useState(null);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [isRestoringSession, setIsRestoringSession] = useState(Boolean(localStorage.getItem("quiz-token")));
  const [quiz, setQuiz] = useState(null);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [answerFeedback, setAnswerFeedback] = useState(null);
  const [isCheckingAnswer, setIsCheckingAnswer] = useState(false);
  const [isSubmittingQuiz, setIsSubmittingQuiz] = useState(false);
  const [timeLeft, setTimeLeft] = useState(10);
  const [result, setResult] = useState(null);
  const [ranking, setRanking] = useState(null);
  const [error, setError] = useState("");
  const timerRef = useRef(null);
  const answerSubmittedRef = useRef(false);
  const quizPanelRef = useRef(null);
  const resultPanelRef = useRef(null);

  useEffect(() => {
    fetch(`${API}/themes`)
      .then((response) => response.json())
      .then(setThemes)
      .catch(() => setError("Impossible de joindre l’API."));
  }, []);

  useEffect(() => {
    if (!authToken) {
      setIsRestoringSession(false);
      return undefined;
    }

    let active = true;
    setIsRestoringSession(true);
    fetch(`${API}/players/me`, {
      headers: { Authorization: `Bearer ${authToken}` }
    })
      .then(async (response) => {
        const data = await response.json();
        if (response.status === 401) {
          localStorage.removeItem("quiz-token");
          if (active) {
            setAuthToken("");
            setPlayer(null);
            setError("Ta session a expiré. Reconnecte-toi pour accéder à ton compte.");
          }
          return null;
        }
        if (!response.ok) throw new Error(data.error);
        return data;
      })
      .then((data) => {
        if (!active || !data) return;
        setPlayer(data);
        setPseudo(data.pseudo);
      })
      .catch((caught) => {
        if (active) setError(caught.message);
      })
      .finally(() => {
        if (active) setIsRestoringSession(false);
      });

    return () => {
      active = false;
    };
  }, [authToken]);

  useEffect(() => {
    if (screen !== "quiz" || !quiz) return undefined;
    quizPanelRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    const current = quiz.questions[questionIndex];
    setTimeLeft(current?.special ? 10 : 0);
    setSelectedAnswer(null);
    setAnswerFeedback(null);
    answerSubmittedRef.current = false;

    if (!current?.special) return undefined;
    let remaining = 10;
    timerRef.current = window.setInterval(() => {
      remaining -= 1;
      setTimeLeft(remaining);
      if (remaining <= 0) {
        window.clearInterval(timerRef.current);
        void answerQuestion(-1);
      }
    }, 1000);

    return () => window.clearInterval(timerRef.current);
  }, [screen, quiz, questionIndex]);

  useEffect(() => {
    if (screen !== "quiz" || selectedAnswer !== -1 || !answerFeedback || isCheckingAnswer || isSubmittingQuiz) {
      return undefined;
    }

    const timeoutId = window.setTimeout(() => {
      void nextQuestion();
    }, 1200);
    return () => window.clearTimeout(timeoutId);
  }, [screen, selectedAnswer, answerFeedback, isCheckingAnswer, isSubmittingQuiz, questionIndex, quiz, answers]);

  useEffect(() => {
    if (screen === "result") {
      resultPanelRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [screen]);

  function authHeaders() {
    const token = localStorage.getItem("quiz-token");
    return token ? { Authorization: `Bearer ${token}` } : {};
  }

  async function authenticate() {
    const cleanPseudo = pseudo.trim();
    if (cleanPseudo.length < 2) {
      setError("Choisis un pseudo de 2 à 24 caractères.");
      return null;
    }
    if (password.length < 8 || password.length > 128) {
      setError("Le mot de passe doit contenir entre 8 et 128 caractères.");
      return null;
    }

    setIsAuthenticating(true);
    setError("");
    try {
      const endpoint = authMode === "register" ? "/players" : "/auth/login";
      const response = await fetch(`${API}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pseudo: cleanPseudo, password })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      localStorage.setItem("quiz-pseudo", data.player.pseudo);
      localStorage.setItem("quiz-token", data.token);
      setAuthToken(data.token);
      setPseudo(data.player.pseudo);
      setPassword("");
      setPlayer(data.player);
      return data.player;
    } catch (caught) {
      setError(caught.message);
      return null;
    } finally {
      setIsAuthenticating(false);
    }
  }

  async function ensurePlayer() {
    if (player && authToken) return player;
    if (isRestoringSession) {
      setError("Vérification de ta session en cours. Réessaie dans un instant.");
      return null;
    }
    return authenticate();
  }

  async function logout() {
    let logoutError = "";
    if (authToken) {
      try {
        const response = await fetch(`${API}/auth/logout`, {
          method: "POST",
          headers: authHeaders()
        });
        if (!response.ok) logoutError = "La session locale a été fermée, mais sa révocation serveur a échoué.";
      } catch {
        logoutError = "La session locale a été fermée, mais la révocation serveur est impossible.";
      }
    }
    localStorage.removeItem("quiz-token");
    setAuthToken("");
    setPlayer(null);
    setPassword("");
    setError(logoutError);
  }

  function renderAccountFields() {
    return (
      <div className="account-fields">
        <label>
          Ton pseudo
          <input
            value={pseudo}
            maxLength={24}
            autoComplete="username"
            required
            disabled={isAuthenticating}
            onChange={(event) => setPseudo(event.target.value)}
            placeholder="Ex. Alex"
          />
        </label>
        <label>
          Mot de passe
          <input
            type="password"
            value={password}
            minLength={8}
            maxLength={128}
            autoComplete={authMode === "register" ? "new-password" : "current-password"}
            required
            disabled={isAuthenticating}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="8 caractères minimum"
          />
        </label>
        <div className="account-switch">
          <span>{authMode === "register" ? "Tu as déjà un compte ?" : "Nouveau sur Quiz Club ?"}</span>
          <button
            className="plain-button"
            type="button"
            onClick={() => {
              setAuthMode(authMode === "register" ? "login" : "register");
              setPassword("");
              setError("");
            }}
          >
            {authMode === "register" ? "Se connecter" : "Créer un compte"}
          </button>
        </div>
      </div>
    );
  }

  async function chooseTheme(theme) {
    setSelectedTheme(theme);
    setScreen("setup");
  }

  function scrollToThemes() {
    document.getElementById("themes")?.scrollIntoView({ behavior: "smooth" });
  }

  function availableQuestionCount(theme = selectedTheme, level = difficulty) {
    return theme?.questionCounts?.[level] || 0;
  }

  async function startQuiz() {
    try {
      setError("");
      const currentPlayer = await ensurePlayer();
      if (!currentPlayer) return;
      const response = await fetch(`${API}/quiz/start`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...authHeaders() },
        body: JSON.stringify({
          themeId: selectedTheme.id,
          difficulty,
          count,
          playerId: currentPlayer.id
        })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setQuiz(data);
      setQuestionIndex(0);
      setAnswers([]);
      setAnswerFeedback(null);
      setIsSubmittingQuiz(false);
      setResult(null);
      setScreen("quiz");
    } catch (caught) {
      setError(caught.message);
    }
  }

  async function answerQuestion(answerIndex) {
    if (answerSubmittedRef.current) return;
    answerSubmittedRef.current = true;
    window.clearInterval(timerRef.current);
    setSelectedAnswer(answerIndex);
    setIsCheckingAnswer(true);
    setError("");

    try {
      const current = quiz.questions[questionIndex];
      const response = await fetch(`${API}/quiz/check-answer`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ questionId: current.id, answerIndex })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setAnswerFeedback(data);
    } catch (caught) {
      answerSubmittedRef.current = false;
      setSelectedAnswer(null);
      setError(caught.message);
    } finally {
      setIsCheckingAnswer(false);
    }
  }

  async function nextQuestion() {
    if (selectedAnswer === null || !answerFeedback || isCheckingAnswer) return;
    const current = quiz.questions[questionIndex];
    const newAnswers = [
      ...answers,
      { questionId: current.id, answerIndex: selectedAnswer, special: current.special }
    ];
    setAnswers(newAnswers);

    if (questionIndex + 1 < quiz.questions.length) {
      setSelectedAnswer(null);
      setAnswerFeedback(null);
      setQuestionIndex(questionIndex + 1);
      return;
    }

    setIsSubmittingQuiz(true);
    try {
      const response = await fetch(`${API}/quiz/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...authHeaders() },
        body: JSON.stringify({
          playerId: player.id,
          themeId: selectedTheme.id,
          difficulty,
          answers: newAnswers
        })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      if (data.details.length !== quiz.questions.length) {
        throw new Error("Le récapitulatif du quiz est incomplet. Réessaie cette partie.");
      }
      const review = data.details.map((detail, index) => ({
        question: quiz.questions[index],
        answerIndex: newAnswers[index].answerIndex,
        correctIndex: detail.correctIndex,
        correct: detail.correct,
        special: detail.special,
        points: detail.points
      }));
      setPlayer(data.player);
      const questionPointsEarned = review.reduce((total, item) => total + item.points, 0);
      setResult({ ...data, review, streakBonus: data.points - questionPointsEarned });
      setScreen("result");
    } catch (caught) {
      setError(caught.message);
    } finally {
      setIsSubmittingQuiz(false);
    }
  }

  async function loadProfile() {
    try {
      setError("");
      if (!authToken || !player) {
        setScreen("profile");
        return;
      }

      const response = await fetch(`${API}/players/me`, { headers: authHeaders() });
      const data = await response.json();
      if (response.status === 401) {
        localStorage.removeItem("quiz-token");
        setAuthToken("");
        setPlayer(null);
        setScreen("profile");
        return;
      }
      if (!response.ok) throw new Error(data.error);
      setPlayer(data);
      setScreen("profile");
    } catch (caught) {
      setError(caught.message);
    }
  }

  async function loadRanking() {
    const response = await fetch(`${API}/ranking`);
    if (response.ok) setRanking(await response.json());
    setScreen("ranking");
  }

  function goHome() {
    setScreen("home");
    setQuiz(null);
    setResult(null);
  }

  const currentQuestion = quiz?.questions[questionIndex];

  return (
    <div className="app">
      <header className="topbar">
        <button className="brand" onClick={goHome} type="button">
          <span className="brand-mark">?</span>
          <span>quiz club</span>
        </button>
        <nav>
          <button type="button" onClick={loadProfile}>Profil</button>
          <button type="button" onClick={loadRanking}>Classement</button>
        </nav>
      </header>

      {error && <div className="error">{error}</div>}

      {screen === "home" && (
        <main>
          <section className="hero">
            <div>
              <p className="eyebrow">Le savoir en mode jeu</p>
              <h1>À toi de jouer !</h1>
              <p>Choisis ton thème, ta difficulté et mets tes connaissances au défi.</p>
              <button className="button" type="button" onClick={scrollToThemes} disabled={!themes.length}>
                Choisir un thème →
              </button>
            </div>
            <div className="hero-preview" aria-hidden="true">
              <span>Question spéciale · 10 s</span>
              <h2>Quelle planète est surnommée la planète rouge ?</h2>
              <b>Mars ✓</b>
            </div>
          </section>

          <section className="themes-section" id="themes">
            <p className="section-label">À chacun son terrain</p>
            <h2>Tu joues sur quel thème ?</h2>
            <div className="theme-grid">
              {themes.map((theme) => (
                <button className="theme-card" key={theme.id} type="button" onClick={() => chooseTheme(theme)}>
                  <span className="theme-icon">{theme.icon}</span>
                  <strong>{theme.name}</strong>
                  <small>{theme.description}</small>
                  <small>
                    {Object.values(theme.questionCounts || {}).reduce((total, value) => total + value, 0)} questions
                  </small>
                </button>
              ))}
            </div>
          </section>
        </main>
      )}

      {screen === "setup" && (
        <main className="panel setup-panel">
          <button className="back" type="button" onClick={() => setScreen("home")}>← Retour</button>
          <p className="section-label">Configuration</p>
          <label>
            Thème du quiz
            <select
              value={selectedTheme?.id || ""}
              onChange={(event) => setSelectedTheme(themes.find((theme) => theme.id === event.target.value))}
            >
              {themes.map((theme) => <option value={theme.id} key={theme.id}>{theme.icon} {theme.name}</option>)}
            </select>
          </label>
          <h1>{selectedTheme.name}</h1>
          {player ? (
            <div className="account-status">
              <p>Connecté en tant que <strong>{player.pseudo}</strong>.</p>
              <button className="plain-button" type="button" onClick={logout}>Changer de compte</button>
            </div>
          ) : isRestoringSession ? (
            <p role="status">Vérification de ta session…</p>
          ) : (
            renderAccountFields()
          )}
          <fieldset>
            <legend>Nombre de questions</legend>
            <p className="availability">
              {availableQuestionCount()} question(s) disponible(s) au niveau {difficultyLabels[difficulty].toLowerCase()}. Les nombres indisponibles sont désactivés.
            </p>
            <div className="option-grid">
              {[10, 20, 30].map((value) => (
                <button
                  className={count === value ? "option active" : "option"}
                  type="button"
                  key={value}
                  disabled={availableQuestionCount() < value}
                  onClick={() => setCount(value)}
                  title={availableQuestionCount() < value ? `Il faut ${value} questions, il n’y en a que ${availableQuestionCount()}.` : ""}
                >
                  {value}
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend>Difficulté</legend>
            <div className="option-grid">
              {Object.entries(difficultyLabels).map(([value, label]) => (
                <button className={difficulty === value ? "option active" : "option"} type="button" key={value} onClick={() => setDifficulty(value)}>
                  {label}<small>{value === "easy" ? "+5" : value === "medium" ? "+10" : "+15"} pts</small>
                </button>
              ))}
            </div>
          </fieldset>
          <button
            className="button"
            type="button"
            disabled={availableQuestionCount() < count || isAuthenticating || isRestoringSession}
            onClick={startQuiz}
          >
            {isAuthenticating ? "Connexion…" : player ? "Lancer le quiz →" : authMode === "register" ? "Créer un compte et lancer le quiz →" : "Se connecter et lancer le quiz →"}
          </button>
        </main>
      )}

      {screen === "quiz" && quiz && (
        <main ref={quizPanelRef} className={`panel quiz-panel ${currentQuestion.special ? "special-question" : ""}`}>
          <div className="quiz-heading">
            <div>
              <p>{selectedTheme.name} · {difficultyLabels[difficulty]}</p>
              <div className="progress"><span style={{ width: `${((questionIndex + 1) / quiz.questions.length) * 100}%` }} /></div>
            </div>
            <strong>{questionIndex + 1}/{quiz.questions.length}</strong>
          </div>
          {currentQuestion.special && (
            <div className="special-alert" role="alert">
              <span className="special-icon" aria-hidden="true">⚡</span>
              <span className="special-copy">
                <strong>QUESTION EXPERTE</strong>
                <span>35 points à gagner</span>
              </span>
              <span
                className={`special-timer ${timeLeft <= 3 ? "urgent" : ""}`}
                aria-label={timeLeft > 0 ? `${timeLeft} secondes` : "Temps écoulé"}
              >
                <strong>{timeLeft > 0 ? timeLeft : "!"}</strong>
                <small>{timeLeft > 0 ? "secondes" : "terminé"}</small>
              </span>
            </div>
          )}
          <h2>{currentQuestion.text}</h2>
          <div className="answer-list">
            {currentQuestion.answers.map((answer, index) => {
              const isCorrect = answerFeedback?.correctIndex === index;
              const isIncorrect = answerFeedback && selectedAnswer === index && !answerFeedback.correct;
              return (
                <button
                  className={[
                    "answer",
                    selectedAnswer === index && "selected",
                    isCorrect && "correct",
                    isIncorrect && "incorrect"
                  ].filter(Boolean).join(" ")}
                  type="button"
                  key={answer}
                  onClick={() => answerQuestion(index)}
                  disabled={selectedAnswer !== null || isCheckingAnswer}
                >
                  <span className="answer-letter">{String.fromCharCode(65 + index)}</span>
                  <span className="answer-copy">{answer}</span>
                  {(isCorrect || isIncorrect) && (
                    <span className="answer-mark" aria-hidden="true">{isCorrect ? "✓" : "✕"}</span>
                  )}
                </button>
              );
            })}
          </div>
          {answerFeedback && (
            <div className={`answer-feedback ${answerFeedback.correct ? "correct" : "incorrect"}`} role="status" aria-live="polite">
              <strong>
                {answerFeedback.correct ? "Bonne réponse !" : selectedAnswer === -1 ? "Temps écoulé !" : "Pas tout à fait !"}
              </strong>
              <p>La bonne réponse était : <b>{currentQuestion.answers[answerFeedback.correctIndex]}</b></p>
            </div>
          )}
          {isCheckingAnswer && <p className="checking-answer" role="status">Vérification de la réponse…</p>}
          <button className="button next" type="button" disabled={selectedAnswer === null || selectedAnswer === -1 || !answerFeedback || isCheckingAnswer || isSubmittingQuiz} onClick={nextQuestion}>
            {isSubmittingQuiz ? "Enregistrement…" : selectedAnswer === -1 ? "Passage automatique…" : questionIndex + 1 === quiz.questions.length ? "Voir mes résultats" : "Question suivante"} →
          </button>
        </main>
      )}

      {screen === "result" && result && (
        <main ref={resultPanelRef} className="panel result-panel">
          <div className="result-emoji">{result.status === "reussi" ? "🏆" : result.status === "presque-reussi" ? "✨" : "🔁"}</div>
          <p className="section-label">
            {result.status === "reussi" ? "Réussi !" : result.status === "presque-reussi" ? "Presque réussi" : "À refaire"}
          </p>
          <h1>{result.successPercent}%</h1>
          <p>{result.correctCount} bonne(s) réponse(s) sur {result.questionCount}</p>
          <p className="points">
            +{result.points} points{result.streakBonus > 0 ? ` · dont +${result.streakBonus} bonus de série` : ""} · série : {result.streak}
          </p>
          <section className="quiz-review" aria-label="Récapitulatif des réponses">
            <h2>Récapitulatif du quiz</h2>
            <ol>
              {result.review.map((item, index) => (
                <li className={`review-item ${item.correct ? "correct" : "incorrect"}`} key={item.question.id}>
                  <p className="review-number">
                    Question {index + 1}
                    <span className="review-points">+{item.points} pts</span>
                    {item.special && <span className="review-special">Question spéciale</span>}
                  </p>
                  <h3>{item.question.text}</h3>
                  <p><b>Ta réponse :</b> {item.answerIndex === -1 ? "Aucune réponse (temps écoulé)" : item.question.answers[item.answerIndex]}</p>
                  <p className="review-correct-answer"><b>Bonne réponse :</b> {item.question.answers[item.correctIndex]}</p>
                </li>
              ))}
            </ol>
          </section>
          {result.status !== "reussi" && (
            <button className="button" type="button" onClick={startQuiz}>Refaire le quiz</button>
          )}
          <button className="plain-button" type="button" onClick={goHome}>Retour à l’accueil</button>
        </main>
      )}

      {screen === "profile" && (
        <main className="panel">
          <button className="back" type="button" onClick={goHome}>← Retour</button>
          <p className="section-label">Profil joueur</p>
          {player ? (
            <>
              <h1>{player.pseudo}</h1>
              <div className="stats">
                <div><strong>{player.total_points}</strong><span>Points</span></div>
                <div><strong>{player.quizzes_played}</strong><span>Quiz faits</span></div>
                <div><strong>{player.quizzes_won}</strong><span>Quiz réussis</span></div>
                <div><strong>{player.streak}</strong><span>Série actuelle</span></div>
              </div>
              <h2>Badges</h2>
              {player.badges?.length ? (
                <ul className="badge-list">
                  {player.badges.map((badge) => <li key={badge.name}>{badge.name}</li>)}
                </ul>
              ) : (
                <p>Pas encore de badge. Réussis plusieurs quiz d’affilée pour en gagner un !</p>
              )}
              <button className="plain-button" type="button" onClick={logout}>Se déconnecter</button>
            </>
          ) : (
            <>
              <h1>Connexion ou inscription</h1>
              <p>Un mot de passe protège ton profil et tes résultats. Les anciens profils sans mot de passe restent verrouillés jusqu’à leur récupération manuelle.</p>
              {isRestoringSession ? <p role="status">Vérification de ta session…</p> : renderAccountFields()}
              <button
                className="button"
                type="button"
                disabled={isAuthenticating || isRestoringSession}
                onClick={async () => {
                  const signedInPlayer = await authenticate();
                  if (signedInPlayer) setScreen("profile");
                }}
              >
                {isAuthenticating ? "Connexion…" : authMode === "register" ? "Créer mon compte" : "Se connecter"}
              </button>
            </>
          )}
        </main>
      )}

      {screen === "ranking" && (
        <main className="panel">
          <button className="back" type="button" onClick={goHome}>← Retour</button>
          <p className="section-label">Classement</p>
          <h1>Les meilleurs joueurs</h1>
          {ranking && (
            <div className="rankings">
              {[
                ["Plus de points gagnés", ranking.points],
                ["Plus de quiz faits", ranking.quizzes],
                ["Meilleur taux de réussite par quiz", ranking.success]
              ].map(([title, rows]) => (
                <section key={title}>
                  <h2>{title}</h2>
                  {rows.slice(0, 5).map((row, index) => (
                    <div className="rank-row" key={row.pseudo}>
                      <span>{index + 1}</span><strong>{row.pseudo}</strong>
                      <b>{title === "Meilleur taux" ? `${row.value}%` : row.value}</b>
                    </div>
                  ))}
                  {rows.length === 0 && <p>Aucun joueur pour le moment.</p>}
                </section>
              ))}
            </div>
          )}
        </main>
      )}
    </div>
  );
}

createRoot(document.getElementById("root")).render(<App />);
