# Quiz Club

Application React/Vite + API Express + SQLite pour apprendre a construire un quiz complet.

## 1. Comprendre les trois parties

- `frontend/` : l'interface React. Elle affiche les themes, appelle l'API et gere les ecrans.
- `backend/` : le serveur Express. Il protege les regles du quiz et lit/ecrit SQLite.
- `backend/quiz.db` : le fichier SQLite cree automatiquement. Les themes, questions, joueurs et resultats y sont stockes.

Une base relationnelle contient des **tables**. Une table utilise des lignes appelées enregistrements et des colonnes appelées champs.

Dans cette application :

- `themes` liste les 12 thèmes d'origine et le thème « Mélange de tous les thèmes » ;
- `questions` contient les questions, les reponses JSON, le theme et la difficulte ;
- `players` contient les profils et les mots de passe hachés ;
- `auth_tokens` contient uniquement les empreintes des jetons de session ;
- `quiz_results` enregistre chaque partie ;
- `shown_questions` evite de reproposer une question durant les 10 minutes ;
- `badges` enregistre les badges gagnes, avec une cle etrangere vers `players`.

Après chaque choix, l’interface demande sa correction à `POST /api/quiz/check-answer` et affiche la bonne réponse. Une question spéciale non répondue dans les 10 secondes passe automatiquement à la suivante. Le récapitulatif final affiche les points gagnés question par question.

Chaque compte est protégé par un mot de passe (haché avec `scrypt`) et un jeton de session. Les pseudos sont uniques sans tenir compte des majuscules/minuscules. Les profils créés avant l’ajout des mots de passe restent verrouillés jusqu’à une récupération manuelle ; saisir leur pseudo ne permet pas de s’y connecter.

## 2. Demarrer en local

```powershell
npm install
npm run install:all
npm run dev
```

Ouvrir ensuite `http://localhost:5173`.

Le backend utilise `http://localhost:3001`.

## 3. Exercices a faire toi-meme

Les exercices suivent une progression simple : ajoute une donnée, lis une donnée, modifie une donnée, puis change une règle.
Utilise les indices seulement après avoir cherche pendant quelques minutes.

### Exercice 1 — Ajouter une question

Dans [backend/src/seed.js](backend/src/seed.js), ajoute une nouvelle question dans le tableau du theme `science`.

```javascript
["Quel est le symbole chimique du fer ?", ["Fe", "Ir", "Fr"], 0]
```

1. Choisis un theme existant.
2. Ajoute un tableau au format : `["Question ?", ["Reponse 1", "Reponse 2", "Reponse 3"], indexDeLaBonneReponse]`.
3. Redemarre le backend.
4. Lance un quiz sur ce theme.
5. Verifie que la nouvelle question peut etre tiree.

**Point a comprendre :** `0` represente la premiere reponse, `1` la seconde et `2` la troisieme.
Au demarrage, le seed ajoute a SQLite les questions dont le theme et le texte ne sont pas deja presents. Il ne duplique donc pas les questions si tu redemarres le serveur. Si tu modifies une question deja enregistree, le seed ne remplacera pas automatiquement son ancienne version.

**Question a toi :** qu'est-ce qu'une cle primaire dans une table SQLite ?

<details>
<summary>Indice</summary>

Dans `questions`, `id INTEGER PRIMARY KEY AUTOINCREMENT` identifie chaque question de façon unique.
Ce champ permet au backend de retrouver precisement une question avec son `id`.

</details>

### Exercice 2 — Ajouter un theme

Ajoute un theme en utilisant [backend/src/seed.js](backend/src/seed.js).

1. Ajoute son identifiant dans `themes`, par exemple `["animaux", "Animaux", "🐾", "Decouvre le monde animal"]`.
2. Ajoute une nouvelle propriete dans `questionSets`, par exemple `animaux: [...]`.
3. Ajoute au moins trois questions avec les trois difficultes possibles.
4. Redemarre le backend.
5. Appelle `GET /api/themes` dans le navigateur ou avec PowerShell.

```powershell
Invoke-RestMethod -Uri http://localhost:3001/api/themes
```

**Question a toi :** pourquoi l'identifiant du theme doit-il etre identique dans `themes` et dans `questionSets` ?

<details>
<summary>Indice</summary>

Le backend utilise cet identifiant pour relier une question a son theme.
Dans SQLite, cette relation est representee par `theme_id` dans la table `questions`.

</details>

### Exercice 3 — Lire les themes depuis le navigateur

Dans [frontend/src/main.jsx](frontend/src/main.jsx), cherche l'appel suivant :

```javascript
fetch(`${API}/themes`)
```

1. Ajoute temporairement un `console.log(data)` juste apres la lecture des themes.
2. Ouvre les outils de developpement du navigateur avec `F12`.
3. Actualise la page.
4. Trouve la liste des themes dans l'onglet Console.
5. Supprime le `console.log` a la fin.

**Question a toi :** quelle est la difference entre le frontend qui demande des donnees et le backend qui les fournit ?

<details>
<summary>Indice</summary>

Le frontend fait une requete HTTP.
Le backend reçoit cette requete, consulte SQLite, puis renvoie une reponse en JSON.

</details>

### Exercice 4 — Modifier un seuil de resultat

Dans [backend/src/server.js](backend/src/server.js), trouve cette fonction :

```javascript
if (percent >= 80) return "reussi";
if (percent >= 50) return "presque-reussi";
```

1. Change temporairement `80` en `70`.
2. Redemarre le backend.
3. Fais une partie avec 7 bonnes reponses sur 10.
4. Observe le statut retourne.
5. Decide ensuite si tu conserves ou annules cette modification.

**Question a toi :** ou faut-il modifier le frontend si les couleurs ou textes du resultat doivent changer ?

<details>
<summary>Indice</summary>

Le pourcentage et le statut viennent du backend.
Le frontend reçoit `status`, puis choisit l'emoji et le texte a afficher dans `screen === "result"`.

</details>

### Exercice 5 — Comprendre une requete SQLite

Dans [backend/src/server.js](backend/src/server.js), trouve la requete qui selectionne les questions :

```sql
SELECT * FROM questions WHERE theme_id = ?
```

1. Lance un quiz sur le theme `nature`.
2. Modifie temporairement la requete avec `LIMIT 5`.
3. Lance une nouvelle partie.
4. Note combien de questions sont maintenant envoyees.
5. Reviens a la requete initiale.

**Question a toi :** que signifie `?` dans cette requete ?

<details>
<summary>Indice</summary>

Le `?` est un parametre protege.
Express remplace ce marqueur par `themeId` :

```javascript
db.prepare(sql).all(themeId);
```

</details>

### Exercice 6 — Lire un profil

1. Crée un compte depuis l’application avec un pseudo et un mot de passe d’au moins 8 caractères.
2. Repère les routes `POST /api/players` (inscription) et `POST /api/auth/login` (connexion) dans le backend.
3. Le serveur renvoie un jeton de session : utilise-le dans l’en-tête `Authorization: Bearer <jeton>` pour appeler `GET /api/players/me`.
4. Vérifie que le mot de passe et son empreinte ne sont jamais renvoyés dans la réponse.

**Question a toi :** pourquoi ne faut-il pas mettre les valeurs des champs directement dans une requete SQL avec du texte utilisateur ?

<details>
<summary>Indice</summary>

Le parametre `?` permet au pilote SQLite de distinguer les donnees du code SQL.
C'est une protection contre les injections SQL.

</details>

### Exercice 7 — Calculer un score

Dans [backend/src/server.js](backend/src/server.js), trouve :

```javascript
const basePoints = { easy: 5, medium: 10, hard: 15 }[difficulty];
```

1. Propose dans ton cahier le score obtenu pour 8 bonnes reponses en difficulte moyenne.
2. Compte ensuite les points speciaux : une question speciale correcte rapporte 35 points ; une mauvaise réponse ou un délai dépassé rapporte 0 point.
3. Calcule le bonus de streak apres 2, 3 et 4 quiz reussis.
4. Compare avec le code du backend.

**Question a toi :** ou est la meilleure logique pour calculer les points : dans le frontend ou dans le backend ?

<details>
<summary>Indice</summary>

Dans le backend : un joueur pourrait modifier le code frontend ou envoyer une fausse requete HTTP.
La validation et le calcul cote serveur garantissent des points plus fiables.

</details>

### Exercice 8 — Afficher le classement

Dans [frontend/src/main.jsx](frontend/src/main.jsx), ajoute un affichage pour un nouveau classement temporaire.

1. Recupere `ranking.success`.
2. Affiche les cinq premiers joueurs dans la console.
3. Verifie que chaque ligne contient `pseudo` et `value`.
4. Affiche ensuite ce classement dans une nouvelle liste React.

```javascript
ranking.success.slice(0, 5).map((row) => (
  <li key={row.pseudo}>{row.pseudo} — {row.value}%</li>
))
```

**Question a toi :** que se passe-t-il si `ranking.success` n'a pas encore ete charge ?

<details>
<summary>Indice</summary>

Au debut, `ranking` vaut `null`.
Le JSX teste déjà cette situation :

```javascript
{ranking && (...)}
```

Cette verification evite d'appeler les proprietes d'une valeur inexistante.

</details>

### Exercice 9 — Créer une petite table SQL

Avant de modifier le code, essaie cette idee dans un cahier.

Imagine une table `badges` contenant :

- `id`
- `player_id`
- `name`
- `earned_at`

1. Dessine cette table avec trois colonnes importantes.
2. Entoure sa cle primaire.
3. Trace une fleche de `badges.player_id` vers `players.id`.
4. Explique pourquoi `player_id` est une cle etrangere.

**Question a toi :** une cle primaire est-elle toujours numerique ?

<details>
<summary>Indice</summary>

Une cle primaire peut etre un entier, mais aussi un texte ou plusieurs colonnes.
Dans notre projet, les themes utilisent un identifiant texte comme `culture` ou `science`.

</details>

### Exercice 10 — Mini-projet : question difficile

Objectif : permettre aux administrateurs d'ajouter une question avec une difficulte speciale.

1. Ajouter un champ `special` deja present dans la table `questions`.
2. Permettre au seed de marquer certaines questions avec `1`.
3. Faire appel à une question speciale avec 8% de chance.
4. Afficher un minuteur de 10 secondes.
5. Accorder 35 points si la réponse spéciale est correcte dans les 10 secondes, puis passer automatiquement à la question suivante si le temps est écoulé.

**Question a toi :** comment distinguerais-tu dans la base une question normale d'une question speciale ?

## 4. Exercices realises

- **1 :** une question sur le fer est dans le seed. Une cle primaire identifie une ligne de façon unique.
- **2 :** le thème Animaux est ajouté. L'identifiant `animals` relie ses questions au thème en SQLite.
- **3 :** l’interface charge les thèmes avec `fetch`; l’API les lit dans SQLite et les renvoie en JSON. Aucun `console.log` temporaire ne reste dans le code.
- **4 :** les seuils restent 80 % pour « réussi » et 50 % pour « presque réussi ». Des tests vérifient 80 %, 70 % et 49 %.
- **5 :** `?` est un paramètre SQL protégé. `LIMIT 5` était un essai temporaire et n’est pas conservé dans le code.
- **6 :** les profils sont accessibles après connexion par mot de passe ; les pseudos sont uniques sans distinction de casse, les mots de passe sont hachés et les routes de profil/score vérifient le jeton de session. Les anciens profils sans mot de passe restent verrouillés pour éviter leur usurpation.
- **7 :** huit bonnes réponses en moyen dont une spéciale donnent 105 points avant le bonus de série. Une réponse normale correcte vaut 5, 10 ou 15 points selon le niveau ; une réponse spéciale correcte vaut 35 points. Une erreur ou une absence de réponse vaut 0 point.
- **8 :** les trois classements affichent leurs cinq meilleurs joueurs. Le taux de réussite est affiché avec `%`.
- **9 :** la table `badges` a sa propre clé primaire et une clé étrangère `player_id` vers `players.id`. Les badges de série apparaissent dans le profil.
- **10 :** le seed contient des questions spéciales expertes. À chaque question, le serveur a 8 % de chance d’en proposer une plus difficile que le niveau choisi, y compris au niveau difficile grâce au niveau expert. Le minuteur dure 10 secondes, l’expiration fait avancer automatiquement le quiz, et le serveur vérifie lui-même les 35 points de bonus.
- **Les 12 thèmes :** chaque banque contient 120 questions : 30 faciles, 30 moyennes, 50 difficiles et 10 expertes. Le thème « Mélange de tous les thèmes » tire des questions de toutes ces banques. Les questions sont chargées dans SQLite au démarrage ; l’interface désactive un nombre de questions si la base n’en contient pas assez à la difficulté choisie.

## 5. Docker

Le Docker Compose est deja prepare dans `docker-compose.yml`.

Sur un PC avec Docker Desktop, lancer :

```powershell
docker compose up --build
```

L'application sera accessible sur `http://localhost:8080`.
