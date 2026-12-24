# OS Penguin Soccer

**FR** Football arcade 5 contre 5 dans une salle serveur. Dix pingouins, dix systèmes d'exploitation, des caisses piégées et beaucoup d'explosions. Windows est le plus mauvais, évidemment.

**EN** Arcade 5-a-side football in a server room. Ten penguins, ten operating systems, crates full of weapons and plenty of explosions. Windows is the worst, obviously.

Jouer / Play: https://jura39bot.github.io/itss-game/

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
