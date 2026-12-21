import { db } from "./db.js";
import { videoGameQuestions } from "./video-game-questions.js";
import { additionalQuestionSetsA } from "./additional-question-banks-a.js";
import { additionalQuestionSetsB } from "./additional-question-banks-b.js";
import { additionalQuestionSetsC } from "./additional-question-banks-c.js";
import { additionalQuestionSetsD } from "./additional-question-banks-d.js";
import { additionalQuestionSetsE } from "./additional-question-banks-e.js";
import { additionalQuestionSetsF } from "./additional-question-banks-f.js";

const frenchAccentReplacements = [
  ["Culture generale", "Culture générale"],
  ["Decouvre", "Découvre"],
  ["mysteres", "mystères"],
  ["series", "séries"],
  ["ecran", "écran"],
  ["competitions", "compétitions"],
  ["musees", "musées"],
  ["Geographie", "Géographie"],
  ["Cinema", "Cinéma"],
  ["planete", "planète"],
  ["surnommee", "surnommée"],
  ["cotes", "côtés"],
  ["possede", "possède"],
  ["generalement", "généralement"],
  ["ocean", "océan"],
  ["systeme", "système"],
  ["unite", "unité"],
  ["intensite", "intensité"],
  ["electrique", "électrique"],
  ["espece", "espèce"],
  ["echolocation", "écholocation"],
  ["omega", "oméga"],
  ["lumiere", "lumière"],
  ["crane", "crâne"],
  ["mammifere", "mammifère"],
  ["scene", "scène"],
  ["Ramses", "Ramsès"],
  ["Rhone", "Rhône"],
  ["Athenes", "Athènes"],
  ["Borneo", "Bornéo"],
  ["Norvege", "Norvège"],
  ["Grece", "Grèce"],
  ["Zebre", "Zèbre"],
  ["Egyptienne", "Égyptienne"],
  ["cafeier", "caféier"],
  ["oeufs", "œufs"],
  ["organes", "organes"],
  ["joueurs alignes", "joueurs alignés"],
  ["pays a invente", "pays a inventé"],
  ["annee", "année"],
  ["bebe", "bébé"],
  ["chene", "chêne"],
  ["cameleon", "caméléon"],
  ["foret", "forêt"],
  ["boreale", "boréale"],
  ["ecole", "école"],
  ["super-heros", "super-héros"],
  ["realise", "réalise"],
  ["heros", "héros"],
  ["etait", "était"],
  ["francais", "français"],
  ["decouvert", "découvert"],
  ["Revolution", "Révolution"],
  ["Amerique", "Amérique"],
  ["premiere", "première"],
  ["evenement", "événement"],
  ["traite", "traité"],
  ["signe", "signé"],
  ["ete", "été"],
  ["appelee", "appelée"],
  ["cite", "cité"],
  ["eternelle", "éternelle"],
  ["equateur", "équateur"],
  ["ile", "île"],
  ["desert", "désert"],
  ["aligne", "aligné"],
  ["equipe", "équipe"],
  ["inventé", "inventé"],
  ["utilise par", "utilisé par"],
  ["musee", "musée"],
  ["cree", "créé"],
  ["melange", "mélange"],
  ["etoilee", "étoilée"],
  ["memoire", "mémoire"],
  ["ceramique", "céramique"],
  ["surnomme", "surnommé"],
  ["lie au", "lié au"],
  ["separe", "sépare"],
  ["coeurs", "cœurs"],
  ["numero", "numéro"],
  ["tungstene", "tungstène"],
  ["represente", "représente"],
  ["gere", "gère"],
  ["Venus", "Vénus"],
  ["Oxygene", "Oxygène"],
  ["Pekin", "Pékin"],
  ["Coree", "Corée"],
  ["Egypte", "Égypte"],
  ["Leonard", "Léonard"],
  ["Raphael", "Raphaël"],
  ["Tetard", "Têtard"],
  ["Elephant", "Éléphant"],
  ["Seoul", "Séoul"],
  ["Cote", "Côte"],
  ["est utilise", "est utilisé"],
  ["est utilise pour", "est utilisé pour"],
  ["Ou se trouve", "Où se trouve"],
  ["Ou a ete", "Où a été"]
];

function accentuate(value) {
  return frenchAccentReplacements.reduce((text, [plain, accented]) => {
    const expression = new RegExp(`\\b${plain}\\b`, "giu");
    return text.replace(expression, (match) =>
      match[0] === match[0].toLocaleUpperCase("fr")
        ? accented[0].toLocaleUpperCase("fr") + accented.slice(1)
        : accented
    );
  }, value);
}

function normalizeText(value) {
  return value.toLocaleLowerCase("fr")
    .replace(/œ/g, "oe")
    .replace(/æ/g, "ae")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

const themes = [
  ["culture", "Culture générale", "🌍", "Un peu de tout"],
  ["science", "Sciences", "🔭", "Découvre les mystères"],
  ["nature", "Nature", "🌱", "Le monde vivant"],
  ["cinema", "Cinéma & séries", "🎬", "Grand et petit écran"],
  ["history", "Histoire", "🏛️", "Voyage dans le temps"],
  ["geography", "Géographie", "🧭", "Explore la planète"],
  ["sport", "Sport", "🏆", "Compétitions et champions"],
  ["technology", "Technologie", "💻", "Informatique et innovation"],
  ["art", "Art", "🎨", "Peinture, musique et musées"],
  ["music", "Musique", "🎵", "Artistes et instruments"],
  ["animals", "Animaux", "🐾", "Découvre le monde animal"],
  ["video-games", "Jeux vidéo", "🎮", "Explore les mondes du jeu vidéo"]
];
const mixedTheme = [
  "all-themes",
  "Mélange de tous les thèmes",
  "🎲",
  "Un quiz pioché dans les 12 thèmes"
];

const questionSets = {
  culture: [
    ["Quelle est la capitale du Japon ?", ["Seoul", "Tokyo", "Pekin"], 1],
    ["Combien de cotes possede un hexagone ?", ["Six", "Sept", "Huit"], 0],
    ["Quel instrument possede generalement 88 touches ?", ["Le violon", "La guitare", "Le piano"], 2],
    ["Quel pays utilise le yen ?", ["La Chine", "Le Japon", "La Coree du Sud"], 1],
    ["Quel est le plus grand ocean ?", ["Atlantique", "Pacifique", "Indien"], 1],
    ["Dans quel pays se trouve Marrakech ?", ["Maroc", "Tunisie", "Egypte"], 0],
    ["Combien de jours contient une annee bissextile ?", ["365", "366", "364"], 1],
    ["Quel fromage est associe a Roquefort ?", ["Le brebis", "La vache", "La chevre"], 0],
    ["Quel alphabet utilise la lettre omega ?", ["Latin", "Grec", "Cyrillique"], 1],
    ["Qui a peint La Joconde ?", ["Michel-Ange", "Leonard de Vinci", "Raphael"], 1],
    ["Quelle est la capitale de la Slovenie ?", ["Ljubljana", "Bratislava", "Zagreb"], 0, true, "expert"]
  ],
  science: [
    ["Quelle planete est surnommee la planete rouge ?", ["Venus", "Mars", "Jupiter"], 1],
    ["Quel gaz les plantes absorbent-elles ?", ["Oxygene", "Helium", "Dioxyde de carbone"], 2],
    ["Combien de pattes a un insecte ?", ["Six", "Huit", "Dix"], 0],
    ["Quel est le centre de notre systeme solaire ?", ["La Terre", "Le Soleil", "La Lune"], 1],
    ["Quelle unite mesure l'intensite electrique ?", ["Ampere", "Volt", "Watt"], 0],
    ["Quel est le symbole chimique de l'or ?", ["Ag", "Au", "Fe"], 1],
    ["Quel os protege le cerveau ?", ["Femur", "Cote", "Crane"], 2],
    ["Comment appelle-t-on l'eau solide ?", ["Vapeur", "Glace", "Brume"], 1],
    ["Quelle espece animale utilise l'echolocation ?", ["Chat", "Chauve-souris", "Cheval"], 1],
    ["Quelle est la vitesse approximative de la lumiere ?", ["300 000 km/s", "30 000 km/s", "3 000 km/s"], 0],
    ["Quel est le symbole chimique du fer ?", ["Fe", "Ir", "Fr"], 0],
    ["Quel est le numero atomique du tungstene ?", ["74", "52", "82"], 0, true, "expert"]
  ],
  nature: [
    ["Quel est le plus grand animal vivant ?", ["Elephant", "Girafe", "Baleine bleue"], 2],
    ["Comment appelle-t-on un bebe grenouille ?", ["Tetard", "Alevin", "Poussin"], 0],
    ["Quel arbre produit des glands ?", ["Bouleau", "Chene", "Peuplier"], 1],
    ["Quel animal change de couleur ?", ["Cameleon", "Herisson", "Loutre"], 0],
    ["Quel oiseau ne peut pas voler ?", ["Pingouin", "Aigle", "Merle"], 0],
    ["Quel mammifere pond des oeufs ?", ["Ornithorynque", "Koala", "Dauphin"], 0],
    ["Quel est le plus haut sommet du monde ?", ["Kilimandjaro", "Everest", "Mont Blanc"], 1],
    ["Quel organe permet aux poissons de respirer ?", ["Poumon", "Branchies", "Peau"], 1],
    ["Quelle plante produit du cacao ?", ["Cacaoyer", "Cafeier", "Palmier"], 0],
    ["Quelle foret est la plus vaste du monde ?", ["Amazonienne", "Boreale", "Noire"], 1],
    ["Combien de coeurs possede une pieuvre ?", ["Un", "Deux", "Trois"], 2, true, "expert"]
  ],
  cinema: [
    ["Quelle ecole apprend la magie a Harry Potter ?", ["Poudlard", "Narnia", "Nevermore"], 0],
    ["Dans quel univers trouve-t-on Dark Vador ?", ["Star Trek", "Star Wars", "Dune"], 1],
    ["Quel jouet prend vie dans Toy Story ?", ["Les jouets d'Andy", "Les voitures", "Les robots"], 0],
    ["Quel super-heros protege Gotham ?", ["Superman", "Iron Man", "Batman"], 2],
    ["Qui realise Jurassic Park ?", ["James Cameron", "Steven Spielberg", "Ridley Scott"], 1],
    ["Quel est le vrai nom du roi lion ?", ["Mufasa", "Scar", "Simba"], 2],
    ["Dans quel pays se trouve la Reine des neiges ?", ["Norvege imaginaire", "France", "Maroc"], 0],
    ["Qui joue Jack dans Titanic ?", ["Brad Pitt", "Leonardo DiCaprio", "Tom Cruise"], 1],
    ["Comment s'appelle le panda de Kung Fu Panda ?", ["Po", "Shifu", "Tai Lung"], 0],
    ["Quel film met en scene un T-Rex ?", ["Jurassic Park", "Avatar", "Titanic"], 0],
    ["Qui a realise Le Voyage de Chihiro ?", ["Hayao Miyazaki", "Isao Takahata", "Makoto Shinkai"], 0, true, "expert"]
  ],
  history: [
    ["Qui etait le premier empereur francais ?", ["Napoleon Ier", "Louis XIV", "Charlemagne"], 0],
    ["En quelle annee a eu lieu la Revolution francaise ?", ["1789", "1815", "1492"], 0],
    ["Quel peuple a construit Machu Picchu ?", ["Mayas", "Incas", "Aztèques"], 1],
    ["Quel mur est tombe en 1989 ?", ["Mur de Berlin", "Mur d'Hadrien", "Mur chinois"], 0],
    ["Qui a decouvert l'Amerique en 1492 ?", ["Christophe Colomb", "Marco Polo", "Magellan"], 0],
    ["Quel roi a construit Versailles ?", ["Louis XIII", "Louis XIV", "Louis XVI"], 1],
    ["Dans quelle civilisation vivait Ramses ?", ["Egyptienne", "Romaine", "Grecque"], 0],
    ["Quel evenement a suivi 1914 ?", ["Premiere Guerre mondiale", "Revolution russe", "Les deux"], 2],
    ["Ou a ete signe le traite de Versailles ?", ["France", "Allemagne", "Italie"], 0],
    ["Quel navigateur a realise un tour du monde ?", ["Magellan", "Vasco de Gama", "Cook"], 0],
    ["Quel traite a mis fin a la guerre de Trente Ans ?", ["Traite de Westphalie", "Traite de Paris", "Traite de Tordesillas"], 0, true, "expert"]
  ],
  geography: [
    ["Quelle est la capitale de l'Australie ?", ["Sydney", "Melbourne", "Canberra"], 2],
    ["Quel fleuve traverse Paris ?", ["Loire", "Rhone", "Seine"], 2],
    ["Quel pays a la forme d'une botte ?", ["Italie", "Espagne", "Portugal"], 0],
    ["Quel continent est le plus petit ?", ["Europe", "Australie", "Antarctique"], 1],
    ["Dans quel ocean se trouve Madagascar ?", ["Atlantique", "Indien", "Pacifique"], 1],
    ["Quelle ville est appelee la cite eternelle ?", ["Athènes", "Rome", "Istanbul"], 1],
    ["Quel pays est traverse par l'equateur ?", ["Ecuador", "France", "Norvege"], 0],
    ["Quelle est la plus grande ile du monde ?", ["Groenland", "Madagascar", "Bornéo"], 0],
    ["Quel desert se trouve en Afrique ?", ["Gobi", "Sahara", "Atacama"], 1],
    ["Ou se trouve le Kilimandjaro ?", ["Kenya", "Tanzanie", "Egypte"], 1],
    ["Quel est le plus long fleuve d'Europe ?", ["Danube", "Volga", "Rhin"], 1, true, "expert"]
  ],
  sport: [
    ["Combien de joueurs alignes compte une equipe de foot ?", ["9", "10", "11"], 2],
    ["Quel sport utilise une raquette et un volant ?", ["Badminton", "Squash", "Tennis"], 0],
    ["Dans quel sport pelote-t-on sur un ring ?", ["Boxe", "Judo", "Escalade"], 0],
    ["Quel pays organise les Jeux olympiques antiques ?", ["Egypte", "Grece", "Rome"], 1],
    ["Combien de points vaut un essai au rugby ?", ["3", "5", "7"], 1],
    ["Quel sport se joue au Tour de France ?", ["Cyclisme", "Marathon", "Triathlon"], 0],
    ["Quelle couleur porte le maillot du leader du Tour ?", ["Jaune", "Bleu", "Rouge"], 0],
    ["Quel pays a invente le judo ?", ["Chine", "Japon", "Coree"], 1],
    ["Combien de joueurs sur le terrain au basket ?", ["5", "6", "7"], 0],
    ["Quel tournoi se joue sur gazon a Wimbledon ?", ["Golf", "Tennis", "Rugby"], 1],
    ["Quelle est la distance officielle d'un marathon ?", ["42,195 km", "40 km", "45 km"], 0, true, "expert"]
  ],
  technology: [
    ["Que signifie HTTP ?", ["Protocol web", "Type de fichier", "Code couleur"], 0],
    ["Quel langage donne vie aux pages web interactives ?", ["HTML", "JavaScript", "SQL"], 1],
    ["Que signifie CPU ?", ["Central Processing Unit", "Computer Personal Unit", "Core Power Unit"], 0],
    ["Quel format est utilise pour les documents JSON ?", ["Texte structure", "Image", "Audio"], 0],
    ["Quel moteur utilise Google Chrome ?", ["Blink", "Gecko", "WebKit"], 0],
    ["Quel symbole represente le hashtag ?", ["#", "@", "&"], 0],
    ["Quel logiciel gere les bases de donnees ?", ["SQLite", "Figma", "Photoshop"], 0],
    ["Que signifie URL ?", ["Uniform Resource Locator", "United Real Line", "User Request Link"], 0],
    ["Quel protocole securise les sites ?", ["HTTP", "HTTPS", "FTP"], 1],
    ["Quel langage est utilise par React ?", ["JavaScript", "Python", "C++"], 0],
    ["Quel composant transforme le courant alternatif en courant continu ?", ["Redresseur", "Condensateur", "Transistor"], 0, true, "expert"]
  ],
  art: [
    ["Qui a peint La Nuit etoilee ?", ["Monet", "Van Gogh", "Picasso"], 1],
    ["Quel mouvement est associe a Monet ?", ["Cubisme", "Impressionnisme", "Pop art"], 1],
    ["Qui a peint Guernica ?", ["Picasso", "Dali", "Miro"], 0],
    ["Quel musee se trouve a Paris ?", ["Le Louvre", "Le Prado", "La Tate"], 0],
    ["Quel sculpteur a cree David ?", ["Michel-Ange", "Rodin", "Bernini"], 0],
    ["Quelle couleur donne un melange bleu + jaune ?", ["Vert", "Orange", "Violet"], 0],
    ["Quel artiste a peint La Persistance de la memoire ?", ["Dali", "Cezanne", "Kandinsky"], 0],
    ["Quel outil utilise un pinceau ?", ["Peinture", "Piano", "Informatique"], 0],
    ["Quel art utilise l'argile ?", ["Ceramique", "Cinema", "Danse"], 0],
    ["Ou se trouve la Joconde ?", ["Musee du Louvre", "Musee d'Orsay", "Centre Pompidou"], 0],
    ["Quel architecte a concu la Sagrada Familia ?", ["Antoni Gaudi", "Le Corbusier", "Frank Lloyd Wright"], 0, true, "expert"]
  ],
  music: [
    ["Combien de cordes a une guitare classique ?", ["4", "6", "8"], 1],
    ["Quel instrument utilise des touches noires et blanches ?", ["Piano", "Violon", "Flute"], 0],
    ["Qui est surnomme le roi de la pop ?", ["Elvis Presley", "Michael Jackson", "Prince"], 1],
    ["Quel instrument a un archet ?", ["Violon", "Trompette", "Piano"], 0],
    ["Quel groupe chante Bohemian Rhapsody ?", ["Queen", "ABBA", "The Beatles"], 0],
    ["Quel pays est lie au flamenco ?", ["Espagne", "Mexique", "Portugal"], 0],
    ["Quel rythme comporte quatre temps ?", ["4/4", "3/4", "6/8"], 0],
    ["Quel compositeur est devenu sourd ?", ["Beethoven", "Mozart", "Bach"], 0],
    ["Quel instrument produit un son avec des soupapes ?", ["Trompette", "Clarinette", "Harpe"], 0],
    ["Combien de cordes a un violon ?", ["3", "4", "5"], 1],
    ["Quel intervalle separe deux notes de meme nom ?", ["Une octave", "Une quinte", "Une tierce"], 0, true, "expert"]
  ],
  animals: [
    ["Quel animal est le plus grand mammifere terrestre ?", ["Rhinoceros", "Elephant d'Afrique", "Hippopotame"], 1],
    ["Combien de pattes a une araignee ?", ["Six", "Huit", "Dix"], 1],
    ["Quel animal est un marsupial ?", ["Koala", "Renard", "Loup"], 0],
    ["Quel animal ronronne souvent ?", ["Chat", "Cheval", "Canard"], 0],
    ["Comment appelle-t-on le petit du cheval ?", ["Veau", "Poulain", "Agneau"], 1],
    ["Quel animal construit un barrage ?", ["Castor", "Loutre", "Blaireau"], 0],
    ["Quel animal est connu pour sa trompe ?", ["Girafe", "Elephant", "Zebre"], 1],
    ["Quel animal produit la laine ?", ["Mouton", "Cochon", "Lapin"], 0],
    ["Quel animal vit dans une ruche ?", ["Abeille", "Fourmi", "Coccinelle"], 0],
    ["Quel animal est le plus proche parent du chien domestique ?", ["Loup", "Renard", "Chat"], 0],
    ["Quel est le nom scientifique du tigre ?", ["Panthera tigris", "Felis leo", "Canis lupus"], 0, true, "expert"]
  ]
};

questionSets["video-games"] = videoGameQuestions;
for (const additionalQuestionSets of [
  additionalQuestionSetsA,
  additionalQuestionSetsB,
  additionalQuestionSetsC,
  additionalQuestionSetsD,
  additionalQuestionSetsE,
  additionalQuestionSetsF
]) {
  for (const [themeId, questions] of Object.entries(additionalQuestionSets)) {
    questionSets[themeId].push(...questions);
  }
}

const insertTheme = db.prepare("INSERT OR IGNORE INTO themes (id, name, icon, description) VALUES (?, ?, ?, ?)");
const insertQuestion = db.prepare(
  "INSERT INTO questions (theme_id, difficulty, text, answers, correct_index, special) VALUES (?, ?, ?, ?, ?, ?)"
);
const findQuestionsByTheme = db.prepare("SELECT id, text FROM questions WHERE theme_id = ?");
const updateQuestion = db.prepare(
  "UPDATE questions SET difficulty = ?, special = ?, text = ?, answers = ?, correct_index = ? WHERE id = ?"
);
const updateTheme = db.prepare("UPDATE themes SET name = ?, icon = ?, description = ? WHERE id = ?");

function deduplicateExistingQuestions() {
  const rows = db.prepare("SELECT id, theme_id, text FROM questions ORDER BY id").all();
  const seen = new Map();
  const mergeShownQuestions = db.prepare(`
    INSERT OR IGNORE INTO shown_questions (player_id, question_id, shown_at)
    SELECT player_id, ?, shown_at FROM shown_questions WHERE question_id = ?
  `);
  const deleteShownQuestion = db.prepare("DELETE FROM shown_questions WHERE question_id = ?");
  const deleteQuestion = db.prepare("DELETE FROM questions WHERE id = ?");

  for (const question of rows) {
    const key = `${question.theme_id}\u0000${normalizeText(question.text)}`;
    const existingId = seen.get(key);
    if (!existingId) {
      seen.set(key, question.id);
      continue;
    }

    mergeShownQuestions.run(existingId, question.id);
    deleteShownQuestion.run(question.id);
    deleteQuestion.run(question.id);
  }
}

function seedDatabaseContents() {
  deduplicateExistingQuestions();

  for (const [id, name, icon, description] of themes) {
    insertTheme.run(id, name, icon, description);
    updateTheme.run(name, icon, description, id);
  }
  insertTheme.run(...mixedTheme);
  updateTheme.run(mixedTheme[1], mixedTheme[2], mixedTheme[3], mixedTheme[0]);

  for (const [themeId, questions] of Object.entries(questionSets)) {
    const existingQuestions = new Map(
      findQuestionsByTheme.all(themeId).map((question) => [normalizeText(question.text), question.id])
    );
    for (let index = 0; index < questions.length; index += 1) {
      const [text, answers, correctIndex, isSpecial = false, explicitDifficulty] = questions[index];
      const difficulty = explicitDifficulty || (index % 3 === 0 ? "easy" : index % 3 === 1 ? "medium" : "hard");
      const accentedText = accentuate(text);
      const accentedAnswers = answers.map(accentuate);
      const existingId = existingQuestions.get(normalizeText(text));
      if (existingId) {
        updateQuestion.run(
          difficulty,
          isSpecial ? 1 : 0,
          accentedText,
          JSON.stringify(accentedAnswers),
          correctIndex,
          existingId
        );
        continue;
      }

      const insertedQuestion = insertQuestion.run(
        themeId,
        difficulty,
        accentedText,
        JSON.stringify(accentedAnswers),
        correctIndex,
        isSpecial ? 1 : 0
      );
      existingQuestions.set(normalizeText(text), insertedQuestion.lastInsertRowid);
    }
  }

  const expectedCounts = { easy: 30, medium: 30, hard: 50, expert: 10 };
  for (const [themeId] of themes) {
    const actualCounts = Object.fromEntries(
      db.prepare(`
        SELECT difficulty, COUNT(*) AS count
        FROM questions
        WHERE theme_id = ?
        GROUP BY difficulty
      `).all(themeId).map(({ difficulty, count }) => [difficulty, count])
    );
    for (const [difficulty, expectedCount] of Object.entries(expectedCounts)) {
      if (actualCounts[difficulty] !== expectedCount) {
        throw new Error(
          `Banque ${themeId} invalide : ${expectedCount} question(s) ${difficulty} attendue(s), ${actualCounts[difficulty] || 0} trouvée(s).`
        );
      }
    }
    const specialCount = db.prepare(
      "SELECT COUNT(*) AS count FROM questions WHERE theme_id = ? AND special = 1"
    ).get(themeId).count;
    if (specialCount !== expectedCounts.expert) {
      throw new Error(
        `Banque ${themeId} invalide : ${expectedCounts.expert} question(s) spéciale(s) attendue(s), ${specialCount} trouvée(s).`
      );
    }
  }

}

export function seedDatabase() {
  db.transaction(seedDatabaseContents)();
  console.log(`Base initialisée : ${db.prepare("SELECT COUNT(*) AS count FROM themes").get().count} thèmes`);
}
