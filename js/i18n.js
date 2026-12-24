const D = {
  fr: {
    tagline: 'Dix systèmes, un ballon, zéro sauvegarde.', play: 'Jouer', two: '2 joueurs', players: 'Les joueurs', help: 'Comment jouer', loading: 'Démarrage des serveurs',
    speed: 'Vitesse', shot: 'Frappe', pass: 'Passe', defense: 'Défense', uptime: 'Stabilité', chaos: 'Chaos',
    gk: 'Gardien', def: 'Défenseur', mid: 'Milieu', att: 'Attaquant', back: 'Retour', kickoff: 'Coup d\'envoi',
    pick: 'Compose ton cinq', pickHelp: 'Clique sur un joueur pour le prendre ou le rendre. Les cinq autres jouent contre toi.', pickHelp2: 'Le joueur 1 compose son équipe, le joueur 2 prend les cinq autres.', auto: 'Au hasard', add: 'Prendre', remove: 'Rendre', special: 'Pouvoir',
    easy: 'Facile', normal: 'Normal', hard: 'Difficile', level: 'Niveau', length: 'Durée', home: 'FC Uptime', away: 'Kernel Panic',
    pause: 'Pause', resume: 'Reprendre', quit: 'Quitter le match', rematch: 'Revanche', menu: 'Menu',
    win: 'Victoire !', lose: 'Défaite...', win1: 'Le joueur 1 gagne !', win2: 'Le joueur 2 gagne !', golden: 'But en or !', goldenSub: 'Le prochain but gagne',
    goal: 'BUUUT !', own: 'CONTRE SON CAMP !', go: 'ping !', shots: 'Tirs', tackles: 'Tacles', booms: 'Explosions', crashes: 'Plantages', mvp: 'Joueur du match', possession: 'Possession',
    item_rmrf: 'rm -rf', item_kill9: 'kill -9', item_fork: 'Fork bomb', item_coffee: 'Café', item_ddos: 'DDoS', noitem: 'Aucun objet',
    move: 'Se déplacer', doShoot: 'Tirer (maintenir pour charger) / tacler', doPass: 'Passer / changer de joueur', doSpecial: 'Pouvoir spécial (jauge pleine)', doItem: 'Utiliser l\'objet', doPause: 'Pause', p1: 'Joueur 1', p2: 'Joueur 2', pad: 'Les manettes marchent aussi : A tirer, B passer, Y pouvoir, RB objet.',
    crates: 'Les caisses', d_rmrf: 'Une grenade qui efface tout autour d\'elle.', d_kill9: 'Un missile qui suit un adversaire.', d_fork: 'Des faux ballons partout.', d_coffee: 'Ton joueur court beaucoup plus vite.', d_ddos: 'Toute l\'équipe adverse rame.',
    bTir: 'Tir', bPasse: 'Passe', bPow: 'Pouvoir', bObj: 'Objet', rotate: 'Tourne ton téléphone pour jouer', sound: 'Son', lang: 'English',
    l_start: 'match.service démarré', l_goal: '{p} : écriture réussie dans /dev/but', l_crash: '{p} a rencontré un problème et doit redémarrer', l_tackle: '{p} termine le processus {q}', l_save: '{p} : connexion refusée', l_crate: 'nouveau paquet disponible', l_boom: 'segfault dans la salle machine', l_special: '{p} lance {s}', l_pick: '{p} installe {s}',
    webgl: 'Ce jeu a besoin de WebGL. Active l\'accélération graphique ou essaie un autre navigateur.',
  },
  en: {
    tagline: 'Ten systems, one ball, zero backups.', play: 'Play', two: '2 players', players: 'The players', help: 'How to play', loading: 'Booting the servers',
    speed: 'Speed', shot: 'Shot', pass: 'Pass', defense: 'Defence', uptime: 'Stability', chaos: 'Chaos',
    gk: 'Goalkeeper', def: 'Defender', mid: 'Midfielder', att: 'Forward', back: 'Back', kickoff: 'Kick off',
    pick: 'Pick your five', pickHelp: 'Click a player to take or return them. The other five play against you.', pickHelp2: 'Player 1 picks a team, player 2 gets the other five.', auto: 'Random', add: 'Take', remove: 'Return', special: 'Power',
    easy: 'Easy', normal: 'Normal', hard: 'Hard', level: 'Level', length: 'Length', home: 'Uptime FC', away: 'Kernel Panic',
    pause: 'Paused', resume: 'Resume', quit: 'Quit match', rematch: 'Rematch', menu: 'Menu',
    win: 'You win!', lose: 'You lose...', win1: 'Player 1 wins!', win2: 'Player 2 wins!', golden: 'Golden goal!', goldenSub: 'Next goal wins',
    goal: 'GOOOAL!', own: 'OWN GOAL!', go: 'ping!', shots: 'Shots', tackles: 'Tackles', booms: 'Explosions', crashes: 'Crashes', mvp: 'Player of the match', possession: 'Possession',
    item_rmrf: 'rm -rf', item_kill9: 'kill -9', item_fork: 'Fork bomb', item_coffee: 'Coffee', item_ddos: 'DDoS', noitem: 'No item',
    move: 'Move', doShoot: 'Shoot (hold to charge) / tackle', doPass: 'Pass / switch player', doSpecial: 'Special power (full gauge)', doItem: 'Use item', doPause: 'Pause', p1: 'Player 1', p2: 'Player 2', pad: 'Gamepads work too: A shoot, B pass, Y power, RB item.',
    crates: 'The crates', d_rmrf: 'A grenade that deletes everything around it.', d_kill9: 'A missile that chases an opponent.', d_fork: 'Fake balls everywhere.', d_coffee: 'Your player runs much faster.', d_ddos: 'The whole other team lags.',
    bTir: 'Shoot', bPasse: 'Pass', bPow: 'Power', bObj: 'Item', rotate: 'Turn your phone to play', sound: 'Sound', lang: 'Français',
    l_start: 'match.service started', l_goal: '{p}: write to /dev/goal succeeded', l_crash: '{p} ran into a problem and needs to restart', l_tackle: '{p} terminated process {q}', l_save: '{p}: connection refused', l_crate: 'new package available', l_boom: 'segfault in the server room', l_special: '{p} runs {s}', l_pick: '{p} installs {s}',
    webgl: 'This game needs WebGL. Turn on graphics acceleration or try another browser.',
  },
};
const mem = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } } };
export let lang = mem.get('itss-lang') || (/^fr/i.test(navigator.language || '') ? 'fr' : 'en');
export const t = (k, v = {}) => (D[lang][k] ?? k).replace(/\{(\w)\}/g, (_, x) => v[x] ?? '');
export function setLang(l) { lang = l; mem.set('itss-lang', l); apply(); }
export function apply() {
  document.documentElement.lang = lang;
  for (const e of document.querySelectorAll('[data-t]')) e.textContent = t(e.dataset.t);
}
export const store = mem;
