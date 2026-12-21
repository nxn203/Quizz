const easy = [
  ["Quel est le prénom du frère de Mario ?", ["Luigi", "Wario", "Toad"], 0],
  ["Comment s’appelle la princesse souvent sauvée par Mario ?", ["Peach", "Zelda", "Daisy"], 0],
  ["Quel objet fait déraper un adversaire dans Mario Kart ?", ["La banane", "La pièce", "Le champignon"], 0],
  ["Quelle entreprise a créé Sonic ?", ["SEGA", "Nintendo", "Capcom"], 0],
  ["Que ramasse souvent Sonic ?", ["Des anneaux", "Des étoiles", "Des pièces d’or"], 0],
  ["Quel monstre vert explose dans Minecraft ?", ["Le Creeper", "Le Zombie", "L’Enderman"], 0],
  ["Comment s’appelle la dimension rouge et sombre de Minecraft ?", ["Le Nether", "L’End", "Le biome champignon"], 0],
  ["Quel objet sert à fabriquer de nombreux outils dans Minecraft ?", ["La table de fabrication", "Le coffre", "Le fourneau"], 0],
  ["Quel dragon est le grand adversaire final de Minecraft ?", ["L’Ender Dragon", "Le dragon rouge", "Le dragon du Nether"], 0],
  ["Quel Pokémon jaune est la mascotte de la série ?", ["Pikachu", "Évoli", "Carapuce"], 0],
  ["Quel type de Pokémon est Salamèche ?", ["Feu", "Eau", "Plante"], 0],
  ["Quel type de Pokémon est Bulbizarre ?", ["Plante et Poison", "Feu et Vol", "Eau"], 0],
  ["Comment s’appelle le héros de la série The Legend of Zelda ?", ["Link", "Ganon", "Epona"], 0],
  ["Quel royaume est souvent visité dans The Legend of Zelda ?", ["Hyrule", "Mushroom Kingdom", "Johto"], 0],
  ["Quel instrument joue un rôle important dans Ocarina of Time ?", ["L’ocarina", "La harpe", "La flûte traversière"], 0],
  ["Que mange Pac-Man dans les labyrinthes ?", ["Des pac-gommes", "Des pommes", "Des clés"], 0],
  ["Quel est l’objectif classique de Tetris ?", ["Compléter des lignes", "Construire une tour", "Trouver des pièces cachées"], 0],
  ["Dans Among Us, qui essaie de saboter l’équipage ?", ["L’imposteur", "Le médecin", "Le capitaine"], 0],
  ["Quel studio développe Fortnite ?", ["Epic Games", "Mojang", "Valve"], 0],
  ["Roblox est surtout une plateforme où l’on peut…", ["Créer et jouer à des expériences", "Piloter des avions réels", "Composer uniquement de la musique"], 0],
  ["Qui est le voisin commerçant d’Animal Crossing ?", ["Tom Nook", "Professeur Chen", "Bowser"], 0],
  ["Quel personnage rose peut aspirer ses ennemis ?", ["Kirby", "Yoshi", "Pikachu"], 0],
  ["Quel grand singe apparaît dans la série Donkey Kong ?", ["Donkey Kong", "Diddy Kong", "King Dedede"], 0],
  ["Quelle matière les personnages de Splatoon utilisent-ils pour se battre ?", ["De l’encre", "Du sable", "De la neige"], 0],
  ["Quelle entreprise fabrique la console Switch ?", ["Nintendo", "Sony", "Microsoft"], 0],
  ["Quelle entreprise fabrique la console PlayStation ?", ["Sony", "Nintendo", "SEGA"], 0],
  ["Quelle entreprise fabrique la console Xbox ?", ["Microsoft", "Sony", "Nintendo"], 0],
  ["Comment s’appelle la ville principale de Grand Theft Auto V ?", ["Los Santos", "Liberty City", "Vice City"], 0],
  ["Que gère-t-on principalement dans Stardew Valley ?", ["Une ferme", "Un zoo", "Un hôtel"], 0],
  ["Quel outil permet d’ouvrir des portails dans Portal ?", ["Le portal gun", "Le gravity gun", "Le grappin"], 0]
];

const medium = [
  ["Dans quelle région se déroulent les premiers jeux Pokémon ?", ["Kanto", "Johto", "Hoenn"], 0],
  ["Quelle particularité rend Évoli célèbre ?", ["Ses nombreuses évolutions", "Il ne peut pas évoluer", "Il change de type chaque minute"], 0],
  ["Comment s’appelle l’épée légendaire de Link ?", ["L’Épée de légende", "L’Épée du Nether", "L’Épée solaire"], 0],
  ["Combien de jours le joueur revit-il dans Majora’s Mask ?", ["Trois", "Sept", "Dix"], 0],
  ["Quel matériau est nécessaire pour fabriquer un portail du Nether ?", ["L’obsidienne", "Le granit", "Le sable"], 0],
  ["Dans Minecraft, où trouve-t-on l’Ender Dragon ?", ["Dans l’End", "Dans le Nether", "Dans l’Overworld uniquement"], 0],
  ["Quel studio a créé Terraria ?", ["Re-Logic", "Mojang", "ConcernedApe"], 0],
  ["Comment s’appelle l’intelligence artificielle de Portal ?", ["GLaDOS", "Cortana", "EDI"], 0],
  ["Quel est le prénom de l’héroïne silencieuse de Portal ?", ["Chell", "Alyx", "Jesse"], 0],
  ["Qui est le protagoniste de Half-Life ?", ["Gordon Freeman", "Duke Nukem", "Sam Fisher"], 0],
  ["Quel outil de Half-Life 2 attire et repousse des objets ?", ["Le Gravity Gun", "Le portal gun", "Le grappin"], 0],
  ["Quels sont les deux camps de Counter-Strike ?", ["Terroristes et antiterroristes", "Soldats et magiciens", "Rouges et bleus"], 0],
  ["Quelle entreprise édite League of Legends ?", ["Riot Games", "Blizzard", "Valve"], 0],
  ["Comment s’appelle la carte classique de League of Legends ?", ["La Faille de l’invocateur", "L’Île du combat", "Le Gouffre de l’invocateur"], 0],
  ["Dans quel monde se déroule World of Warcraft ?", ["Azeroth", "Hyrule", "Thedas"], 0],
  ["Quel objectif les équipes doivent-elles souvent escorter dans Overwatch ?", ["Une charge", "Un ballon de rugby", "Un train à vapeur réel"], 0],
  ["Quel studio a développé Apex Legends ?", ["Respawn Entertainment", "Rockstar Games", "Naughty Dog"], 0],
  ["Quel est le prénom du héros de Hades ?", ["Zagreus", "Kratos", "Achille"], 0],
  ["Comment s’appelle le royaume souterrain de Hollow Knight ?", ["Hallownest", "Azeroth", "Rapture"], 0],
  ["Quel est le prénom de l’héroïne de Celeste ?", ["Madeline", "Chell", "Jesse"], 0],
  ["Comment s’appelle la ville de Stardew Valley ?", ["Pélican", "Racine", "Céleste"], 0],
  ["Quel diamant vert indique souvent l’humeur d’un Sim ?", ["Le plumbob", "Le Simbolo", "Le Simcœur"], 0],
  ["Quel personnage incarne-t-on principalement dans Red Dead Redemption 2 ?", ["Arthur Morgan", "John Marston", "Dutch van der Linde"], 0],
  ["Quel est le nom du héros de la série God of War ?", ["Kratos", "Atreus", "Baldur"], 0],
  ["Dans quel univers se déroule Elden Ring ?", ["L’Entre-terre", "Le Landsraad", "Le Continent"], 0],
  ["Quel point de sauvegarde est emblématique de Dark Souls ?", ["Le feu de camp", "La cabine téléphonique", "La fontaine"], 0],
  ["Qui est le héros de Final Fantasy VII ?", ["Cloud Strife", "Tidus", "Noctis"], 0],
  ["Quel est le nom de la chasseuse de primes de Metroid ?", ["Samus Aran", "Lara Croft", "Jill Valentine"], 0],
  ["Quel appareil permet aux personnages d’Assassin’s Creed de revivre des souvenirs ?", ["L’Animus", "Le Codex", "L’Oculus"], 0],
  ["Quel studio a créé le jeu original Doom ?", ["id Software", "Valve", "Rare"], 0]
];

const hard = [
  ["Dans quel jeu d’arcade Mario est-il apparu pour la première fois ?", ["Donkey Kong", "Mario Bros.", "Super Mario 64"], 0],
  ["En quelle année le premier The Legend of Zelda est-il sorti au Japon ?", ["1986", "1990", "1994"], 0],
  ["Dans quelle région se déroulent Pokémon Or et Argent ?", ["Johto", "Sinnoh", "Kalos"], 0],
  ["Quel Pokémon a servi de modèle à Mewtwo dans son histoire ?", ["Mew", "Mewtwo", "Ditto"], 0],
  ["En quelle année la Nintendo 64 est-elle sortie au Japon ?", ["1996", "1994", "1998"], 0],
  ["En quelle année la PlayStation 2 est-elle sortie au Japon ?", ["2000", "1998", "2002"], 0],
  ["En quelle année Minecraft a-t-il quitté officiellement sa version bêta ?", ["2011", "2009", "2013"], 0],
  ["En quelle année Portal 2 est-il sorti ?", ["2011", "2009", "2013"], 0],
  ["Comment s’appelle la cité sous-marine de BioShock ?", ["Rapture", "Columbia", "Dunwall"], 0],
  ["Dans quelle ville fictive se déroule Dishonored ?", ["Dunwall", "Rapture", "Night City"], 0],
  ["Quel studio a développé The Witcher 3: Wild Hunt ?", ["CD Projekt Red", "BioWare", "Remedy"], 0],
  ["Quel personnage est le héros principal de Metal Gear Solid ?", ["Solid Snake", "Big Boss", "Raiden"], 0],
  ["Quelle ville est au cœur de plusieurs épisodes de Resident Evil ?", ["Raccoon City", "Silent Hill", "Liberty City"], 0],
  ["Comment s’appelle la ville inquiétante de la série Silent Hill ?", ["Silent Hill", "Rapture", "Dunwall"], 0],
  ["Quel est le nom de l’aventurière de Tomb Raider ?", ["Lara Croft", "Jill Valentine", "Faith Connors"], 0],
  ["Quel studio a développé le premier Doom ?", ["id Software", "Epic Games", "Bungie"], 0],
  ["Quel concepteur est associé à la série Civilization ?", ["Sid Meier", "Shigeru Miyamoto", "Hideo Kojima"], 0],
  ["Qui a développé Age of Empires II ?", ["Ensemble Studios", "Firaxis Games", "Maxis"], 0],
  ["Quel est le nom du commandant dans la trilogie Mass Effect ?", ["Shepard", "Anderson", "Saren"], 0],
  ["Sur quel continent se trouve le monde de Dragon Age ?", ["Thédas", "Tamriel", "Azeroth"], 0],
  ["Dans quel continent se trouve la province de Bordeciel dans The Elder Scrolls ?", ["Tamriel", "Thedas", "Azeroth"], 0],
  ["Quelle société fictive construit les abris dans Fallout ?", ["Vault-Tec", "Aperture Science", "Arasaka"], 0],
  ["Comment s’appelle le groupe de héros de Persona 5 ?", ["Les Voleurs Fantômes", "Les Lames de l’Aube", "Les Enfants du Chaos"], 0],
  ["Comment s’appellent les habitants humanoïdes de Splatoon ?", ["Les Inklings", "Les Sims", "Les Zoras"], 0],
  ["En quelle année le jeu d’arcade Mario Bros. est-il sorti ?", ["1983", "1981", "1985"], 0],
  ["Quelle entreprise a créé Mega Man ?", ["Capcom", "Konami", "Atlus"], 0],
  ["Quel sous-titre porte Street Fighter II dans sa première version majeure ?", ["The World Warrior", "The Final Fight", "Turbo Legends"], 0],
  ["Quel château est souvent le lieu central des jeux Castlevania ?", ["Le château de Dracula", "Le château d’Hyrule", "Le château de Bowser"], 0],
  ["Quel artiste a conçu les personnages de Chrono Trigger ?", ["Akira Toriyama", "Yoshitaka Amano", "Tetsuya Nomura"], 0],
  ["Sur quelle console Final Fantasy VII est-il d’abord sorti ?", ["PlayStation", "Nintendo 64", "Dreamcast"], 0],
  ["Quel studio a créé la série Fire Emblem ?", ["Intelligent Systems", "Game Freak", "Atlus"], 0],
  ["Sur quelle planète se déroule principalement Metroid Prime ?", ["Tallon IV", "Zebes", "SR388"], 0],
  ["Quel studio a développé Ori and the Blind Forest ?", ["Moon Studios", "Team Cherry", "Playdead"], 0],
  ["Qui a créé le jeu Undertale ?", ["Toby Fox", "Lucas Pope", "Eric Barone"], 0],
  ["Qui a composé la bande originale de Hollow Knight ?", ["Christopher Larkin", "Darren Korb", "C418"], 0],
  ["Quel surnom est associé à la première manette de la Xbox originale ?", ["The Duke", "The Scepter", "The Titan"], 0],
  ["Sur quel type d’ordinateur le premier Marathon de Bungie est-il sorti ?", ["Macintosh", "Amiga", "Atari ST"], 0],
  ["Quel est le nom du héros de la série Ace Attorney ?", ["Phoenix Wright", "Apollo Justice", "Miles Edgeworth"], 0],
  ["Dans quel archipel se déroule Chrono Cross ?", ["El Nido", "Galdin", "Lufia"], 0],
  ["Comment s’appelle le monde de Final Fantasy X ?", ["Spira", "Ivalice", "Gaïa"], 0],
  ["Combien de minutes dure la boucle temporelle d’Outer Wilds ?", ["22 minutes", "18 minutes", "30 minutes"], 0],
  ["Comment s’appelle le protagoniste de Shadow of the Colossus ?", ["Wander", "Ico", "Dormin"], 0],
  ["Qui a créé le jeu original Prince of Persia ?", ["Jordan Mechner", "John Romero", "Will Wright"], 0],
  ["Dans quelle ville se déroule principalement Yakuza 0 ?", ["Kamurocho", "Raccoon City", "Los Santos"], 0],
  ["Quel personnage est le protagoniste de NieR:Automata ?", ["2B", "A2", "Kainé"], 0],
  ["Quel studio a développé Xenoblade Chronicles ?", ["Monolith Soft", "Level-5", "Mistwalker"], 0],
  ["Quel est le nom du royaume exploré dans Dragon Quest XI ?", ["Erdrea", "Hyrule", "Spira"], 0],
  ["Dans quel jeu incarne-t-on l’agent secret Sam Fisher ?", ["Splinter Cell", "Metal Gear Solid", "Hitman"], 0],
  ["Quel studio a développé le premier Crash Bandicoot ?", ["Naughty Dog", "Insomniac Games", "Rare"], 0],
  ["Comment s’appelle la ville principale de BioShock Infinite ?", ["Columbia", "Rapture", "Dunwall"], 0]
];

const expert = [
  ["Qui a réalisé Ico ?", ["Fumito Ueda", "Hideo Kojima", "Shinji Mikami"], 0],
  ["Quel studio a développé Okami ?", ["Clover Studio", "Team Ico", "PlatinumGames"], 0],
  ["Quel studio a développé Baldur’s Gate 3 ?", ["Larian Studios", "Obsidian Entertainment", "BioWare"], 0],
  ["Quel studio est à l’origine de Disco Elysium ?", ["ZA/UM", "Remedy Entertainment", "Supergiant Games"], 0],
  ["Quel studio a développé Outer Wilds ?", ["Mobius Digital", "Campo Santo", "Housemarque"], 0],
  ["Qui a créé Return of the Obra Dinn ?", ["Lucas Pope", "Jonathan Blow", "Toby Fox"], 0],
  ["Quel studio a développé Journey ?", ["Thatgamecompany", "Naughty Dog", "Quantic Dream"], 0],
  ["Qui a créé Papers, Please ?", ["Lucas Pope", "LucasArts", "Tim Schafer"], 0],
  ["Quel studio a développé Hades ?", ["Supergiant Games", "Motion Twin", "Klei Entertainment"], 0],
  ["Quel réalisateur est particulièrement associé à la série Dark Souls ?", ["Hidetaka Miyazaki", "Fumito Ueda", "Yoko Taro"], 0]
];

function prepareQuestions(questions, difficulty, special = false) {
  return questions.map(([text, options, correctIndex], index) => {
    const correctAnswer = options[correctIndex];
    const otherAnswers = options.filter((_answer, answerIndex) => answerIndex !== correctIndex);
    const answerIndex = index % options.length;
    otherAnswers.splice(answerIndex, 0, correctAnswer);
    return [text, otherAnswers, answerIndex, special, difficulty];
  });
}

export const videoGameQuestions = [
  ...prepareQuestions(easy, "easy"),
  ...prepareQuestions(medium, "medium"),
  ...prepareQuestions(hard, "hard"),
  ...prepareQuestions(expert, "expert", true)
];
