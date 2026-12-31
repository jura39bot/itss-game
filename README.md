# OS Penguin Soccer

**FR** Football arcade 5 contre 5 dans une salle serveur. Onze pingouins, onze systèmes d'exploitation, des caisses piégées et beaucoup d'explosions. Windows est le plus mauvais, évidemment.

**EN** Arcade 5-a-side football in a server room. Eleven penguins, eleven operating systems, crates full of weapons and plenty of explosions. Windows is the worst, obviously.

Jouer / Play: https://jura39bot.github.io/itss-game/

## OS Penguin Rage (`rage/`)

**FR** Beat them all sanglant à un ou deux joueurs, façon arcade : six niveaux, six patrons d'informatique imaginaires, neuf types d'ennemis humains, coup de pied circulaire sauté en une touche, prises, projections, vieux PC Windows à lancer, appel au support, survie. Attaques annoncées : jaune, on contre ; rouge, on esquive puis on riposte. Uppercut et enchaînements en l'air. Le sang se coupe dans le menu. **EN** Gory arcade brawler for one or two players: six stages, six made-up tech CEOs, nine kinds of human enemies, one-button jumping round kick, grabs, throws, old Windows PCs to hurl, support strikes, survival. Announced attacks: counter the yellow ones, dodge the red ones and strike back. Uppercut and air strings. Blood can be switched off.

## Penguin Force (`tower/`)

**FR** Baston en 3D à un ou deux joueurs dans la tour Swissquote de seize étages : atrium, cafétéria au mur végétal, toit-jardin, espaces communs, SQ Lounge, salle du conseil, deux bagarres dans l'ascenseur et terrasse au coucher du soleil. Déplacement libre, caméra qui suit, tout le mobilier se casse, chaises, PC et barres de baby-foot servent d'armes, ennemis jetés par les fenêtres, six patrons. Contres, esquives parfaites, ripostes, uppercut et enchaînements en l'air. L'emblème du hall est `assets/babyfoot.png` : remplacer ce fichier suffit. **EN** 3D brawler for one or two players up a sixteen-floor Swissquote tower: hall, floors, two fights inside the lift and a terrace. Free movement, follow camera, everything breaks, chairs, PCs and football-table rods become weapons, enemies go out of the windows, six bosses. Counters, perfect dodges, ripostes, uppercut and air strings. The emblem in the hall is `assets/babyfoot.png`: replace that file to change it. https://jura39bot.github.io/itss-game/tower/

Tests: `node tools/tower-play.mjs`. Hommage à Fighting Force, sans lien avec ses éditeurs. / A tribute to Fighting Force, not affiliated with its publishers.

## OS Skate (`skate/`)

**FR** Dix skateurs et skateuses, trois modes, quatre vues. Skatepark : flips, grabs, grinds, manuals, reverts et gros sauts dans les courbes, de jour ou de nuit. Pumptrack : deux descentes en bitume dans la montagne, à quatre, avec virages relevés, bosses à pomper, tremplins, saltos et turbo. Descente de rue : quatre rues en pente, six skateurs, des pointes au-delà de 90 km/h, barres, rebords, escaliers et tremplins, circulation dans les deux sens. Aucune bagarre : on gagne par la ligne, la vitesse et les combos. **EN** Ten skaters, women and men, three modes, four views. Skatepark: flips, grabs, grinds, manuals, reverts and big airs, by day or night. Pump track: two tarmac runs down the mountain, four riders, banked turns, bumps to pump, ramps, somersaults and turbo. Street run: four streets that drop through town, six skaters, bursts above 90 km/h, rails, ledges, stairs and ramps, traffic both ways. No fighting: you win with your line, your speed and your combos.

Jouer / Play: https://jura39bot.github.io/itss-game/skate/

Tests: `GPU=gl-egl node tools/skate-play.mjs http://127.0.0.1:8931/skate/ /tmp [menus|park|tricks|pump|road|street|phone|fps]`.

## OS Ski (`ski/`)

**FR** Cinq épreuves de neige et une Coupe qui les enchaîne, dix skieurs et skieuses, un public de pingouins. Descente : six skieurs, falaises, canyons et forêts à plus de 100 km/h, turbo gagné par les figures. Saut à ski : trois tremplins, élan, équilibre en vol, télémark et cinq notes. Freestyle : bosses, barres, vrilles, saltos et grabs. Skicross : cinq au départ. Avalanche : descendre le plus loin possible devant la neige. Jeu, personnages et pistes originaux. **EN** Five snow events and a Cup that links them, ten skiers, a crowd of penguins. Descent: six skiers, cliffs, canyons and woods at over 100 km/h, with boost earned by tricks. Ski jump: three hills, in-run, balance in flight, telemark and five marks. Freestyle: kickers, rails, spins, flips and grabs. Ski cross: five at the start. Avalanche: get as far as you can ahead of the snow. Original game, characters and slopes.

**La Dôle – Les Rousses.** La Descente et le Skicross partent de la Dôle (1 677 m) et arrivent aux Rousses : 6 à 9 km de piste, quatre à cinq minutes, avec grottes, village, animaux du Jura (cerf, chamois, renard, lièvre, vaches, marmotte, aigle, saint-bernard, ours), yétis qui lancent des boules de neige et des meules, panneaux Made in Jura (Comté, Morbier, Mont d'Or…). Décor inventé d'après les vrais lieux. / The Descent and Skicross start at La Dôle (1,677 m) and finish in Les Rousses: 6 to 9 km of piste, four to five minutes, with caves, a village, Jura animals, yetis throwing snowballs and cheese wheels, and Made in Jura signs. An invented landscape inspired by the real places.

Jouer / Play: https://jura39bot.github.io/itss-game/ski/

Tests: `GPU=gl-egl node tools/ski-play.mjs http://127.0.0.1:8931/ski/ /tmp [menus|poses|down|sjump|free|cross|wild|whole|ava|cup|phone|fps]`.

## OS VTT (`vtt/`)

**FR** Descente urbaine à VTT dans de larges rues très raides, avec quelques ruelles : escaliers, virages relevés en bois, passages voûtés, toits, marchés et sauts au-dessus des rues, mais aussi un parc avec ses bosses de terre, un canal à prendre d'un bord à l'autre, un grand looping, un boulevard avec ses voitures, des remparts, une passerelle, une voie haute et une rue où dévalent des tonneaux. Quatre villes : Costa Daemon, Fort-Noyau, Cerro Pixel et Shell City la nuit. Course à six, Coupe des quatre villes, freestyle et contre-la-montre. Saltos, vrilles, superman, can-can, tailwhip, barspin, tabletop, X-up : les figures remplissent le turbo et les réceptions pardonnent beaucoup. Une touche, ↓, pour trois gestes : déraper de la roue arrière pour tenir les virages et être relancé à la sortie, passer derrière la selle dans les escaliers sous peine de basculer par-dessus le guidon, et faire un backflip en l'air. Puis ligne haute sur le bois, impulsion au bord des tremplins, rails dans les escaliers, aspiration derrière un rival. Coups de poing et de pied, rivaux à terre qui veulent leur revanche, vélos qui s'abîment, suspension roue par roue, flaques glissantes. Dix pilotes, trois vues, manette tactile sur téléphone. Jeu, villes et personnages originaux. **EN** Urban downhill mountain biking in wide, very steep streets with a few narrow alleys: stairs, banked wooden corners, vaulted passages, rooftops, markets and jumps over the roads. Districts that all ride differently: a park with dirt jumps, a canal to carve from side to side, a full loop, an avenue with traffic, ramparts, a footbridge, a high road and a street of rolling barrels. Four towns: Costa Daemon, Fort-Noyau, Cerro Pixel and Shell City by night. Six-rider race, four-town Cup, freestyle and time trial. Flips, spins, superman, can-can, tailwhip, barspin, tabletop, X-up: tricks fill the turbo and landings are forgiving. One key, ↓, for three moves: slide the rear wheel to hold a corner and get slung out of it, move behind the saddle on stairs or go over the bars, and backflip in the air. Also high lines on the wood, timed take-offs, rails beside the stairs, slipstream behind a rival. Punches, kicks, takedowns, rivals out for revenge, bikes that wear out, suspension working wheel by wheel, slippery puddles. Ten riders, three views, touch controls on phones. Original game, towns and characters.

Jouer / Play: https://jura39bot.github.io/itss-game/vtt/

Conduite adaptée de / Riding adapted from [Downhill Mayhem](https://github.com/pranshuparmar/downhill-mayhem), Copyright 2026 Pranshu Parmar, Apache License 2.0 (`vtt/licences/downhill-mayhem-LICENSE.txt`). Code modifié / Modified code: `ride.js`, `race.js`, `main.js`. Sans lien avec son auteur / Not affiliated with its author.

Tests: `GPU=gl-egl node tools/vtt-play.mjs http://127.0.0.1:8931/vtt/ /tmp/vtt [menus|tour|gestures|tricks|poses|cover|feel|contact|places|race|rules|phone|fps]`.

## OS Crash Derby (`derby/`)

**FR** Vingt pilotes, sept circuits, quatre arènes, trois villes. Course destruction : fais tourner et détruis les autres pour marquer des points. Stock-car, arène au dernier survivant, contre la montre, championnat de sept courses à quatre divisions. Mode Carnage : portes, rivaux enragés, zombies, chrono et crédits. Les carrosseries se plient zone par zone et le moteur souffre. Clavier, manette ou téléphone. **EN** Twenty drivers, seven tracks, four arenas, three towns. Wrecking race: spin and wreck the others for points. Stock car, last-one-standing arena, time trial, a seven-race championship with four divisions. Carnage mode: gates, furious rivals, zombies, a clock and credits. Bodywork bends zone by zone and the engine suffers. Keyboard, gamepad or phone.

Jeu original dans l'esprit des jeux de destruction des années 90 : circuits, pilotes, noms et images sont à nous. / An original game in the spirit of 90s demolition games: tracks, drivers, names and pictures are our own. Car models: `maison/CREDITS.md`.

Jouer / Play: https://jura39bot.github.io/itss-game/derby/

Tests: `GPU=gl-egl node tools/derby-play.mjs http://127.0.0.1:8931/derby/ /tmp/derby [menu|race|arena|carnage|champ|maps|phone|fps]`.

## Penguin Turbo (`turbo/`)

**FR** Course arcade à l'ancienne : 300 km/h, dérapages, aspiration, turbo, sauts et chrono à prolonger de checkpoint en checkpoint. Le Grand Tour enchaîne cinq étapes parmi quinze, la route se sépare à la fin de chacune et c'est toi qui choisis, avec neuf rivaux et de la circulation. Quatre circuits à quinze rivaux, six voitures, trois niveaux, boîte automatique ou manuelle, tableau des records avec initiales. Clavier, manette ou téléphone. **EN** Old-school arcade racing: 300 km/h, power slides, slipstream, turbo, jumps, and a clock you extend from checkpoint to checkpoint. The Grand Tour runs five stages out of fifteen; the road forks at the end of each one and you choose, with nine rivals and traffic. Four circuits with fifteen rivals, six cars, three levels, automatic or manual gearbox, high scores with initials. Keyboard, gamepad or phone.

Hommage aux bornes de course des années 80 et 90, sans lien avec leurs éditeurs ; code et circuits sont à nous. Les voitures viennent des bibliothèques libres du jeu de la maison (`maison/CREDITS.md`), les textures de sol et de végétation d'OpenRally (MIT, `rally/licences/`). / A tribute to the racing cabinets of the 80s and 90s, not affiliated with their publishers; code and tracks are our own. Car models come from the free libraries of the house game (`maison/CREDITS.md`), ground and foliage textures from OpenRally (MIT, `rally/licences/`).

Tests: `GPU=gl-egl node tools/turbo-play.mjs http://127.0.0.1:8931/turbo/ /tmp/turbo [menu|tour|circuits|drive|phone|fps]`.

## Penguin Stunts (`stunts/`)

**FR** L'ancien jeu de voitures, accessible depuis Penguin Turbo. Simulation de conduite : pneus, suspension et boîte de vitesses calculés 240 fois par seconde, automatique ou manuelle, frein à main, trois niveaux d'aide. Huit voitures, huit circuits (bitume, terre, glace, pavés, loopings, vrilles, tremplins, tubes, ponts), des adversaires et du trafic en face. Trois accidents et la course recommence. L'éditeur construit un circuit en 3D, le ferme tout seul et le partage par un lien. **EN** The earlier car game, reached from Penguin Turbo. Driving simulation with automatic or manual gearbox, handbrake and three levels of help. Eight cars, eight circuits (asphalt, dirt, ice, cobbles, loops, corkscrews, jumps, pipes, bridges), rivals and oncoming traffic. Three crashes and the race starts again. The editor builds a circuit in 3D, closes it by itself and shares it with a link.

Hommage à Stunts / 4D Sports Driving (1990), sans lien avec ses auteurs. Les voitures viennent des bibliothèques libres du jeu de la maison : auteurs et licences dans `maison/CREDITS.md`. / A tribute to Stunts / 4D Sports Driving (1990), not affiliated with its authors. Car models come from the free libraries of the house game: authors and licences in `maison/CREDITS.md`.

Tests: `GPU=gl-egl node tools/stunts-play.mjs http://127.0.0.1:8931/stunts/ [race race2 race3 edit rules phone fps]`.

## Penguin Home (`maison/`)

**FR** On crée la maison comme dans Sweet Home 3D : catalogue, liste des meubles, plan et vue 3D dans la même fenêtre. Murs tracés point par point avec magnétisme et longueurs tapées au clavier, murs en pente ou en arc, pièces en un double-clic, cotes, textes, polylignes, niveaux, image de fond à l'échelle, boussole, alignements, groupes, visite virtuelle. En plus : 1 728 meubles, dix-neuf cuisines complètes, vingt balustrades, un toit automatique, dix paysages où marcher et nager (mer, Marseillan-Plage, Landes, Léman, Jura, Suisse, montagne été et hiver, île), des maisons en containers et des chalets, une télévision à huit chaînes, une chaîne hi-fi avec huit chansons originales ou tes propres fichiers (ils restent sur ton appareil), et une vraie balade dans la maison avec un personnage qui ouvre les portes, monte les escaliers et allume les lampes. **EN** You build the house the way you do in Sweet Home 3D: catalogue, furniture list, plan and 3D view in one window. Walls drawn point by point with magnetism and typed lengths, sloping or curved walls, rooms in a double-click, dimensions, texts, polylines, levels, a background image to scale, a compass, alignment, groups, virtual visit. And more: 1,728 pieces of furniture, nineteen complete kitchens, twenty railings, an automatic roof, ten landscapes to walk and swim in (seaside, Marseillan beach, Landes, Lake Geneva, Jura, Switzerland, mountains in summer and winter, island), container homes and chalets, a television with eight channels, a hi-fi with eight original songs or your own files (they stay on your device), and a real walk through the house as a person who opens doors, climbs stairs and turns lamps on.

**Étages et filets / Floors and nets.** Le bouton « + » ajoute un étage avec ses murs et son sol. Huit filets d'étage sur lesquels on marche, saute et s'assoit, deux ouvertures dans le plancher et deux garde-corps en filet : le trou se fait tout seul. Un bouton (ou R) fait monter ou descendre l'escalier, et les rampes arrêtent le personnage. / The "+" button adds a floor with its walls. Eight floor nets to walk, bounce and sit on, two floor openings and two net railings: the hole is cut by itself. A button (or R) takes the stairs up or down, and hand rails stop the walker.

**Cuisines noires / Black kitchens.** Sept cuisines noires complètes, six finitions noires et un rayon de 42 meubles et objets noirs (tables, chaises, tabourets, buffets, machines, suspensions), tous recolorables. / Seven complete black kitchens, six black finishes and a section of 42 black pieces (tables, chairs, stools, sideboards, machines, pendants), all of which can be recoloured.

**FR** Sept voitures à conduire : Scénic, Twingo, C15, 4L, 2CV, A6 break et Trafic rallongé, modelées pour le jeu, sans logo ni lien avec les constructeurs. Bouton « Voiture » (G) pour en appeler une, E pour monter et descendre ; une route dans chacun des dix paysages. Dix personnages sculptés par le code. **EN** Seven cars to drive, modelled for the game, without logos and not affiliated with their makers. “Car” button (G) to call one, E to get in and out; a road in each of the ten landscapes. Ten people sculpted by code.

1 510 modèles viennent des bibliothèques libres de Sweet Home 3D (Licence Art Libre, CC-BY, CC0) : auteurs et licences dans `maison/CREDITS.md` et `maison/licences/`. Projet sans lien avec Sweet Home 3D. / 1,510 models come from the free Sweet Home 3D libraries (Free Art License, CC-BY, CC0): authors and licences in `maison/CREDITS.md` and `maison/licences/`. Not affiliated with Sweet Home 3D.

Tests: `GPU=gl-egl node tools/maison-play.mjs http://127.0.0.1:8931/ /tmp [draw|modify|three|walk|file|cat|phone|levels|climb|homes|lands|media|cars|fps]`. Vignettes / icons: `node tools/maison-icons.mjs`. Personnages et voitures / people and cars: `node tools/humans.mjs`, `node tools/cars.mjs`.

## Unix Flipper (`flipper/`)

**FR** Flipper : mises à niveau Ubuntu de 18.04 à 26.04 LTS (nouveau décor, mascotte et cadeau à chaque version), rampes, orbites, douze missions, tunnel ssh, lots mystère, mode vidéo, pingouins perdus, un serveur Windows à faire planter pour la multibille, jackpots, ROOT ACCESS, tilt et records à trois lettres. Maj gauche, Maj droite, Espace. **EN** Pinball: Ubuntu upgrades from 18.04 to 26.04 LTS (new scenery, mascot and gift with each release), ramps, orbits, twelve missions, ssh tunnel, mystery prizes, video mode, lost penguins, a Windows server to crash for multiball, jackpots, ROOT ACCESS, tilt and three-letter high scores. Left Shift, right Shift, Space. https://jura39bot.github.io/itss-game/flipper/

## Arkanux (`arkanoid/`)

**FR** Casse-briques : vingt niveaux, quatre boss, dix bonus (superbille, multibille, laser, grande barre...), une amélioration à choisir à chaque niveau. Souris, flèches ou doigt. **EN** Brick breaker: twenty levels, four bosses, ten bonuses (superball, multiball, laser, wide bar...), one upgrade to pick after every level. Mouse, arrows or finger. https://jura39bot.github.io/itss-game/arkanoid/

Tests: `node tools/arcade-play.mjs`, `node tools/rage-balance.mjs`, `node tools/flipper-balance.mjs`, `node tools/flipper-shots.mjs`, `node tools/ark-balance.mjs`.

## OS Penguin Rash (`moto/`)

**FR** Course de motos avec objets, sur six circuits, à dix pilotes : bananes, carapaces, bombe, batte, drone, écran bleu, coup de pied qui vole l'objet, glisse avec mini-turbo, figures, garage. **EN** Motorbike racing with items, on six circuits, ten riders: bananas, shells, bomb, bat, drone, blue screen, a kick that steals items, slides with mini-turbo, tricks, garage.

**FR** Quatre modes : arcade (trois circuits avec loopings, virages relevés et sauts, sans chute), motocross (cinq terrains, dix figures en l'air), route, et freestyle au score. **EN** Four modes: arcade (three tracks with loops, banked bends and jumps, no falls), motocross (five dirt tracks, ten tricks in the air), road, and freestyle for points.

Jouer / Play: https://jura39bot.github.io/itss-game/moto/

Tests: `node tools/moto-play.mjs`, `node tools/moto-balance.mjs`. Motos / Bikes: Scopia, Kator Legaz (CC-BY, `maison/CREDITS.md`). Jeu original, sans lien avec Electronic Arts ni Nintendo. / An original game, not affiliated with Electronic Arts or Nintendo.

## Lancer en local / Run locally

    python3 -m http.server 8000

Pas d'étape de build. / No build step.

## Code

- `js/sim.js` : simulation du match, sans rendu / match simulation, no rendering
- `js/roster.js` : joueurs, statistiques, pouvoirs / players, stats, powers
- `js/penguin.js`, `js/arena.js` : modèles 3D / 3D models
- `tools/balance.mjs` : équilibrage sur N matchs / balance over N matches (`node tools/balance.mjs 100`)
- `tools/play.mjs` : tests dans Chrome / browser tests

### Modèles Tripo / Tripo models

Déposer `assets/models/<id>.glb` et ajouter l'id à `assets/models/manifest.json`, par exemple `["ubuntu"]`. / Drop `assets/models/<id>.glb` and add the id to `assets/models/manifest.json`.

## Crédits / Credits

Le nom et le logo Swissquote appartiennent à Swissquote ; ce projet n'est ni sponsorisé ni approuvé par elle. / The Swissquote name and logo belong to Swissquote; not sponsored or endorsed.

three.js (MIT), Lilita One et Nunito (SIL OFL). Tux d'après Larry Ewing / Tux after Larry Ewing. Projet parodique de fan, sans lien avec les marques citées. / Fan parody, not affiliated with the brands named.

## Root Fighter (`fight/`)

**FR** Baston 1 contre 1 en 2D dans une salle serveur, en trois manches de 99 secondes : huit combattants originaux (Root, Kernel, Daemon, Firewall, Load Balancer, Sysadmin, Stack Overflow et Windows), six coups chacun, trois coups spéciaux et un super aux commandes classiques, garde haute et basse, projections, contres, combos et jauge de super. Arcade avec patron final, versus à deux sur le même clavier, entraînement avec données de frames, boîtes de collision et commandes affichées. Trois décors en sept ambiances. Clavier, manette ou tactile. **EN** One-on-one 2D fighting in a server room, best of three 99-second rounds: eight original fighters, six normals each, three specials and a super on the classic motions, high and low guard, throws, counters, combos and a super gauge. Arcade with a final boss, two-player versus on one keyboard, training with frame data, hit boxes and input display. Three places in seven moods. Keyboard, gamepad or touch.

Jouer / Play: https://jura39bot.github.io/itss-game/fight/

Personnages, dessins (canvas), sons et code originaux, inspirés des moteurs de baston 2D façon Street Fighter ; le fonctionnement de [js-sfa](https://github.com/gamedev8/js-sfa) a été étudié, rien n'en est repris. Sans lien avec Capcom ni avec les marques parodiées. / Original characters, drawings, sounds and code, inspired by Street Fighter style 2D engines; js-sfa was studied, nothing was copied. Not affiliated with Capcom or with the brands being parodied.

Tests: `node tools/fight-balance.mjs [matchs] [0|1|2|rank]`, `node tools/fight-play.mjs http://127.0.0.1:8931/fight/ /tmp/fight [menu|arcade|two|train|moves|stages|touch|pad|fps]`.

## Penguin Rally (`rally/`)

**FR** Rallye arcade : cinq spéciales originales (Haut-Jura, garrigue au bord de la mer, pinède sableuse, nuit sous la neige aux Rousses, et Morez – Les Rousses – Saint-Cergue – Nyon – Gland), un C15 Sport, une Comète WR rouge à toit blanc et quatre autres voitures, championnat contre sept rivaux, spéciale seule contre son fantôme, duel. Chaque spéciale se court de jour ou de nuit, au soleil, sous la pluie ou sous la neige. Arrêté près d'une buvette, on descend de la voiture (F) pour boire une bière avec les pingouins : la vue reste trouble dix secondes au volant. Au départ de Morez, la mairie d'un côté, le Bar des Pingouins de l'autre. Chaque buvette sert bière, Macvin et Pontarlier, plus sa boisson et son plat du pays ; un classement par spéciale retient qui a bu le plus de verres, puis le meilleur temps. Chaque sol a son adhérence : la voiture tient la route, mais arrive trop vite et elle dérape, puis finit dans le décor. Sauts, bottes de paille et piquets qui volent, notes lues par Maeva la copilote (voix française ou anglaise, facultative). Les spéciales du Haut-Jura et du Léman finissent au pied de la tour de seize étages du jeu Penguin Force, la seconde devant le lac, le jet d’eau et le Mont-Blanc ; la Coupe du monde de baby-foot attend le vainqueur. Pas de musique. Clavier, manette, écran tactile. **EN** Arcade rally: five original stages, the last one from Morez over the Jura to Lake Geneva, a sporty van, a red works car with a white roof and four other cars, championship against seven rivals, single stage against your ghost, duel. Every stage by day or by night, in sun, rain or snow. Stop near a beer stand, get out (F) and have a beer with the penguins: the view stays blurred for ten seconds at the wheel. At the start in Morez, the town hall on one side and the Penguins' Bar on the other. Every stand serves beer, Macvin and Pontarlier, plus its own local drink and dish; a ranking for each stage keeps who had the most glasses, then the best time. The car holds the road, but come in too fast and it slides, then leaves it. Jumps, flying hay bales, pace notes read by your co-driver Maeva (French or English voice, optional). The first and last stages end at the foot of the sixteen-floor tower from Penguin Force; the Table Football World Cup goes to the winner. No music. Keyboard, gamepad, touch.

Jouer / Play: https://jura39bot.github.io/itss-game/rally/

Base du modèle de conduite, quatre modèles de voitures, roues et textures de sol et de végétation : [OpenRally](https://github.com/TensorDriftStudio/OpenRally) (MIT, Copyright (c) 2026 OpenRally Contributors), peintures et noms changés. Moteur physique : [Rapier](https://rapier.rs) 0.19.2 (Apache 2.0, Dimforge). Licences dans `rally/licences/`. Pneus, spéciales, décors, menus, C15 et reste du code : originaux. / Driving model, four car models, wheels, ground and foliage textures: OpenRally (MIT), repainted and renamed. Physics engine: Rapier 0.19.2 (Apache 2.0). The tyres, stages, scenery, menus, the van and the rest of the code are original.

Tests: `GPU=gl-egl node tools/rally-play.mjs http://127.0.0.1:8931/rally/ /tmp/rally [menu|jura|sud|pins|nuit|leman|tour|feel|drive|duel|cup|mood|film|bar|morez|rank|phone|fps]`.

## OS Kernel Panic (`panic/`)

**FR** Artillerie au tour par tour sur un terrain qui se détruit. Dix équipes de pingouins et un boss, 19 armes, huit missions, batailles libres jusqu'à quatre équipes contre l'ordinateur ou entre amis. L'équipe Windows n'a que son bazooka, et il plante. Le boss Solaris SPARC se bat à la fourchette. Jeu, personnages et armes originaux. **EN** Turn-based artillery on ground that gets blown away. Ten penguin teams and a boss, 19 weapons, eight missions, free battles with up to four teams against the computer or friends. Team Windows only has its bazooka, and it crashes. The Solaris SPARC boss fights with forks. Original game, characters and weapons.

Jouer / Play: https://jura39bot.github.io/itss-game/panic/

Tests: `GPU=gl-egl node tools/panic-play.mjs http://127.0.0.1:8931/panic/ /tmp [menu|arms|battle|boss|full|phone|fps]`, `node tools/panic-balance.mjs caves arch windows 5`.
