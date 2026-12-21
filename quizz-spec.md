spécifications de mon quizz et fonctionnalités principales : 
                      
1 : première page
 Choisir le thème du quiz parmi 12 thèmes, dont Animaux et Jeux vidéo, ou choisir le thème « Mélange de tous les thèmes »
2 : deuxième page
 Choisir le nombre de questions (10, 20 ou 30). Le quiz doit afficher exactement ce nombre.
 Les questions doivent correspondre à la difficulté choisie (facile, moyen ou difficile).
 Chacun des 12 thèmes d'origine contient 120 questions : 30 faciles, 30 moyennes, 50 difficiles et 10 expertes pour les questions spéciales. Le thème mélange toutes ces banques sans dupliquer les questions.
 Les questions ne doivent pas réapparaître pendant 10 minutes lorsque la banque contient assez de questions.
3 : troisième page
 Fin du quiz réponses affichées +
 Pourcentage de réussite sur 100 pourcent
 Avec « réussi »,  « presque réussi »
 Et « à refaire »(pour presque réussi et à refaire il faut mettre l’option refaire le quiz ?)
Ensuite a la fin des quiz on fait un classement des meilleurs joueurs avec le plus de quiz fait le plus de points gagné et le meilleur taux de réussite par quiz sur 100pourcent pour voir nos statistique il faut faire le profile du joueur avec son pseudo si on choisi le quiz facile +5 points par bonne réponse 
Quiz moyen +10 points par bonne réponse 
Quiz difficile +15 points par bonne réponse 
On ajoute des streak pour chaque quiz réussi d’affilé 
(streak= série de victoires)
 On ajoute +2 points EX(deux quiz réussi d’affilé +2pts ,trois quiz réussi d’affilé+4 pts ,quatre quiz réussi d’affilé +6pts
Rajouter des questions spéciales avec 8 % de chance à chaque question, plus difficiles que le niveau du quiz choisi. La question dispose de 10 secondes ; si le délai expire, le quiz passe automatiquement à la question suivante. Une réponse spéciale correcte dans le temps imparti rapporte 35 points ; une mauvaise réponse ou un délai dépassé rapporte 0 point.

---------------------------------------------------------------------------

UX et style : 

j'ai une maquette ici : file:///C:/Users/aangelin/OneDrive%20-%20Inter%20Mutuelles%20Assistance/Documents/quizz/test%20de%20cr%C3%A9ation%20d'un%20site.html

inspire toi de ce style

---------------------------------------------------------------------------

Spécifications techniques :

- Je veux une application en node JS : 
- avec un front end en Vite
- un backend séparé
- une base de données SQLlite ou autre qui doit s'éxecuter de façon autonome sur mon PC
- toutes les questions, leurs réponses, leur thème et leur difficulté doivent être enregistrées dans la base de données SQLite
- les questions ne doivent pas être codées en dur dans le frontend
- les questions affichées doivent provenir de l'API backend qui les lit dans SQLite
- chaque pseudo doit désigner un seul compte ; la connexion exige un mot de passe haché côté serveur et les accès au profil/aux scores doivent être authentifiés
- les anciens profils créés sans mot de passe restent verrouillés jusqu'à une récupération manuelle
- créer un image docker pour que je puisse déployer par la suite mon application sur un serveur
- je veux faire mes tests en local sans docker

----------------------------------------------------------------------------

Mode opératoire : 

je suis un étudiant de 3ème, je suis en stage de découverte des métiers du développement, je veux comprendre chaque étape de création de mon application de quizz.
Je veux donc que tu m'explique et que tu me montre les parties du code que tu va implémenter. le front, le backend, les appels a la base de données; comment les données sont stockées et comment est constitué une base de données
soit très didactique car je débute dans le développement
pose moi des questions pour savoir si j'ai bien compris les concepts
garde des petites parties de code a faire moi même
je veux qu'on construise l'application ensemble et que tu m'apprene les développement

