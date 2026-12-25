const D = {
  fr: {
    tagline: 'Onze systèmes, un ballon, zéro sauvegarde.', play: 'Jouer', two: '2 joueurs', players: 'Les joueurs', help: 'Comment jouer', moto: 'Jeu de moto', loading: 'Démarrage des serveurs',
    speed: 'Vitesse', shot: 'Frappe', pass: 'Passe', defense: 'Défense', uptime: 'Stabilité', chaos: 'Chaos',
    gk: 'Gardien', def: 'Défenseur', mid: 'Milieu', att: 'Attaquant', back: 'Retour', kickoff: 'Coup d\'envoi',
    pick: 'Compose ton cinq', pickHelp: 'Clique sur un joueur pour le prendre ou le rendre. Cinq des autres jouent contre toi.', pickHelp2: 'Le joueur 1 compose son équipe, le joueur 2 prend les cinq autres.', auto: 'Au hasard', add: 'Prendre', remove: 'Rendre', special: 'Pouvoir',
    easy: 'Facile', normal: 'Normal', hard: 'Difficile', level: 'Niveau', length: 'Durée', home: 'FC Uptime', away: 'Kernel Panic',
    pause: 'Pause', resume: 'Reprendre', quit: 'Quitter le match', rematch: 'Revanche', menu: 'Menu',
    win: 'Victoire !', lose: 'Défaite...', win1: 'Le joueur 1 gagne !', win2: 'Le joueur 2 gagne !', golden: 'But en or !', goldenSub: 'Le prochain but gagne',
    goal: 'BUUUT !', own: 'CONTRE SON CAMP !', go: 'ping !', shots: 'Tirs', tackles: 'Tacles', booms: 'Explosions', crashes: 'Plantages', mvp: 'Joueur du match', possession: 'Possession',
    item_rmrf: 'rm -rf', item_kill9: 'kill -9', item_fork: 'Fork bomb', item_coffee: 'Café', item_ddos: 'DDoS', noitem: 'Aucun objet',
    move: 'Se déplacer', doShoot: 'Tirer (maintenir pour charger) / tacle propre', doPass: 'Passer / changer de joueur', doSpecial: 'Pouvoir spécial (jauge pleine)', doItem: 'Utiliser l\'objet', doPause: 'Pause', p1: 'Joueur 1', p2: 'Joueur 2', pad: 'Les manettes marchent aussi : A tir, B passe, X tacle, RB courir, Y pouvoir, LB objet, LT changer de joueur, sticks cliqués : insulte et crachat.',
    crates: 'Les caisses', d_rmrf: 'Une grenade qui efface tout autour d\'elle.', d_kill9: 'Un missile qui suit un adversaire.', d_fork: 'Des faux ballons partout.', d_coffee: 'Ton joueur court beaucoup plus vite.', d_ddos: 'Toute l\'équipe adverse rame.',
    bTir: 'Tir', bPasse: 'Passe', bPow: 'Pouvoir', bObj: 'Objet', sound: 'Son', lang: 'English',
    l_start: 'match.service démarré', l_goal: '{p} : écriture réussie dans /dev/but', l_crash: '{p} a rencontré un problème et doit redémarrer', l_tackle: '{p} termine le processus {q}', l_save: '{p} : connexion refusée', l_crate: 'nouveau paquet disponible', l_boom: 'segfault dans la salle machine', l_special: '{p} lance {s}', l_pick: '{p} installe {s}',
    doNasty: 'Tacle méchant : blesse, mais gare aux cartons', bNasty: 'Méchant', yellow: 'CARTON JAUNE', red: 'CARTON ROUGE', freekick: 'Coup franc', bar: 'TRANSVERSALE !', post: 'POTEAU !', topbin: 'LUCARNE !', offbar: 'avec l\'aide du poteau', cards: 'Cartons', hurt: 'Dégâts infligés', fouls: 'Brutalité', fouls1: 'Un tacle méchant touche le joueur même sans ballon. La victime saigne, boite, et finit K.-O. si sa barre de vie tombe à zéro.', fouls2: 'L\'arbitre siffle souvent, pas toujours. Deux jaunes ou un attentat valent un rouge : le joueur est exclu jusqu\'à la fin.', fouls3: 'Frappe de loin relâchée dans le vert : elle vise la lucarne. Si elle rentre, le but prend feu. Sinon, gare à la transversale.',
    l_card: '{p} : avertissement, signal 15', l_red: '{p} : kill -9, session terminée', l_nofoul: 'arbitre : 0 erreur, 0 avertissement', l_ko: '{p} ne répond plus au ping', l_golazo: '{p} met le feu au serveur', 
    kTackle: 'Tacle glissé', kSlide: 'Tacle', kPass: 'Prendre / passe', kTake: 'Prendre', kSwap: 'Changer', kStam: 'Course', kShoot: 'Tir', kRun: 'Courir', kInsult: 'Insulte', kSpit: 'Crachat', kPrice: 'Bourse', kPower: 'Pouvoir', kItem: 'Objet', kMove: 'Bouger', keys: 'Les touches', letsgo: 'C\'est parti !', perfect: 'PARFAIT !', noquote: 'indisponible', quoteNote: 'SQN différé d\'au moins 15 min. BTC : Coinbase, variation 24 h.',
    tip2t: 'Sans le ballon, le bouton Passe devient Prendre : il prend le ballon proprement. Tacle glisse et renverse. En courant il blesse, et peut coûter un carton.', tip3t: 'Avec le ballon, l\'anneau blanc montre à qui tu vas passer. Touche Courir une fois pour sprinter, encore une fois pour arrêter.', tip1: 'Maintiens Tir : la jauge monte. Relâche dans le vert pour une frappe parfaite.', tip2: 'S prend le ballon proprement. Q glisse et renverse. Q en courant blesse, et peut coûter un carton.', tip3: 'Avec le ballon, l\'anneau blanc montre à qui S va passer. Courir vide la jauge : elle remonte quand tu marches.', l_insult: '{p} insulte {q}', l_spit: '{p} crache sur {q}',
    webgl: 'Ce jeu a besoin de WebGL. Active l\'accélération graphique ou essaie un autre navigateur.',
  },
  en: {
    tagline: 'Eleven systems, one ball, zero backups.', play: 'Play', two: '2 players', players: 'The players', help: 'How to play', moto: 'Motorbike game', loading: 'Booting the servers',
    speed: 'Speed', shot: 'Shot', pass: 'Pass', defense: 'Defence', uptime: 'Stability', chaos: 'Chaos',
    gk: 'Goalkeeper', def: 'Defender', mid: 'Midfielder', att: 'Forward', back: 'Back', kickoff: 'Kick off',
    pick: 'Pick your five', pickHelp: 'Click a player to take or return them. Five of the others play against you.', pickHelp2: 'Player 1 picks a team, player 2 gets the other five.', auto: 'Random', add: 'Take', remove: 'Return', special: 'Power',
    easy: 'Easy', normal: 'Normal', hard: 'Hard', level: 'Level', length: 'Length', home: 'Uptime FC', away: 'Kernel Panic',
    pause: 'Paused', resume: 'Resume', quit: 'Quit match', rematch: 'Rematch', menu: 'Menu',
    win: 'You win!', lose: 'You lose...', win1: 'Player 1 wins!', win2: 'Player 2 wins!', golden: 'Golden goal!', goldenSub: 'Next goal wins',
    goal: 'GOOOAL!', own: 'OWN GOAL!', go: 'ping!', shots: 'Shots', tackles: 'Tackles', booms: 'Explosions', crashes: 'Crashes', mvp: 'Player of the match', possession: 'Possession',
    item_rmrf: 'rm -rf', item_kill9: 'kill -9', item_fork: 'Fork bomb', item_coffee: 'Coffee', item_ddos: 'DDoS', noitem: 'No item',
    move: 'Move', doShoot: 'Shoot (hold to charge) / clean tackle', doPass: 'Pass / switch player', doSpecial: 'Special power (full gauge)', doItem: 'Use item', doPause: 'Pause', p1: 'Player 1', p2: 'Player 2', pad: 'Gamepads work too: A shoot, B pass, X tackle, RB run, Y power, LB item, LT switch player, stick clicks: insult and spit.',
    crates: 'The crates', d_rmrf: 'A grenade that deletes everything around it.', d_kill9: 'A missile that chases an opponent.', d_fork: 'Fake balls everywhere.', d_coffee: 'Your player runs much faster.', d_ddos: 'The whole other team lags.',
    bTir: 'Shoot', bPasse: 'Pass', bPow: 'Power', bObj: 'Item', sound: 'Sound', lang: 'Français',
    l_start: 'match.service started', l_goal: '{p}: write to /dev/goal succeeded', l_crash: '{p} ran into a problem and needs to restart', l_tackle: '{p} terminated process {q}', l_save: '{p}: connection refused', l_crate: 'new package available', l_boom: 'segfault in the server room', l_special: '{p} runs {s}', l_pick: '{p} installs {s}',
    doNasty: 'Nasty tackle: injures, but mind the cards', bNasty: 'Nasty', yellow: 'YELLOW CARD', red: 'RED CARD', freekick: 'Free kick', bar: 'OFF THE BAR!', post: 'OFF THE POST!', topbin: 'TOP CORNER!', offbar: 'in off the woodwork', cards: 'Cards', hurt: 'Damage dealt', fouls: 'Brutality', fouls1: 'A nasty tackle hits the player even without the ball. Victims bleed, limp, and are knocked out when their health bar is empty.', fouls2: 'The referee often sees it, not always. Two yellows or an outrageous foul mean red: the player is off until the end.', fouls3: 'A long shot released in the green aims for the top corner. If it goes in, the goal catches fire. If not, mind the crossbar.',
    l_card: '{p}: warning, signal 15', l_red: '{p}: kill -9, session closed', l_nofoul: 'referee: 0 errors, 0 warnings', l_ko: '{p} no longer answers ping', l_golazo: '{p} set the server on fire', 
    kTackle: 'Slide', kSlide: 'Slide', kPass: 'Take / pass', kTake: 'Take', kSwap: 'Switch', kStam: 'Stamina', kShoot: 'Shoot', kRun: 'Run', kInsult: 'Insult', kSpit: 'Spit', kPrice: 'Stocks', kPower: 'Power', kItem: 'Item', kMove: 'Move', keys: 'Controls', letsgo: 'Let\'s go!', perfect: 'PERFECT!', noquote: 'unavailable', quoteNote: 'SQN delayed by at least 15 min. BTC: Coinbase, 24 h change.',
    tip2t: 'Without the ball, the Pass button becomes Take: it wins the ball cleanly. Slide knocks over. While running it injures, and may cost a card.', tip3t: 'With the ball, the white ring shows who you will pass to. Tap Run once to sprint, once more to stop.', tip1: 'Hold Shoot: the gauge rises. Release in the green for a perfect strike.', tip2: 'S takes the ball cleanly. Q slides and knocks over. Q while running injures, and may cost a card.', tip3: 'With the ball, the white ring shows who S will pass to. Running drains the gauge: it refills when you walk.', l_insult: '{p} insults {q}', l_spit: '{p} spits on {q}',
    webgl: 'This game needs WebGL. Turn on graphics acceleration or try another browser.',
  },
};
export const extend = o => { for (const l in o) Object.assign(D[l], o[l]); }; // other games add their own texts
const mem = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } } };
export let lang = mem.get('itss-lang') || (/^fr/i.test(globalThis.navigator?.language || '') ? 'fr' : 'en');
export const t = (k, v = {}) => (D[lang][k] ?? k).replace(/\{(\w)\}/g, (_, x) => v[x] ?? '');
export function setLang(l) { lang = l; mem.set('itss-lang', l); apply(); }
export function apply() {
  document.documentElement.lang = lang;
  for (const e of document.querySelectorAll('[data-t]')) e.textContent = t(e.dataset.t);
}
export const store = mem;
