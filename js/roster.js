// The ten players. Stats run from 0 to 10. Every OS is also a Tripo model in assets/models/<id>.glb
export const AXES = ['speed', 'shot', 'pass', 'defense', 'uptime', 'chaos'];
const P = (id, name, c1, c2, s, special, bio, quips) =>
  ({ id, name, c1, c2, stats: Object.fromEntries(AXES.map((a, i) => [a, s[i]])), special, bio, quips });

export const ROSTER = [
  P('ubuntu', 'Ubuntu', '#f2622e', '#7a2a5c', [8, 7, 8, 6, 7, 5],
    { id: 'turbo', name: 'apt install turbo', fr: 'Toute l\'équipe accélère pendant 5 s.', en: 'The whole team speeds up for 5 s.' },
    { fr: 'Le chouchou du vestiaire. Passe la balle à tout le monde, même aux adversaires si on lui demande gentiment.', en: 'The locker-room favourite. Passes to everyone, even opponents if they ask nicely.' },
    { fr: ['LTS, mon ami !', 'sudo marque un but', 'Snap !'], en: ['LTS, my friend!', 'sudo score a goal', 'Snap!'] }),
  P('debian', 'Debian', '#d1104f', '#ffffff', [5, 6, 7, 9, 10, 2],
    { id: 'stable', name: 'Stable release', fr: 'Géant et intouchable pendant 6 s.', en: 'Giant and untouchable for 6 s.' },
    { fr: 'N\'a pas trébuché depuis 1993. Sa prochaine feinte sortira quand elle sera prête.', en: 'Has not tripped since 1993. The next dribble ships when it is ready.' },
    { fr: ['Stable.', 'Prêt quand c\'est prêt', 'Rien à signaler'], en: ['Stable.', 'Ready when ready', 'Nothing to report'] }),
  P('solaris', 'Solaris', '#ffa51f', '#e2482d', [6, 8, 7, 7, 9, 4],
    { id: 'flare', name: 'Solar flare', fr: 'Éblouit tous les adversaires proches.', en: 'Dazzles every nearby opponent.' },
    { fr: 'Une star des années 90 qui porte encore ses lunettes à l\'intérieur. Observe tout avec DTrace.', en: 'A 90s star who still wears shades indoors. Watches everything with DTrace.' },
    { fr: ['Le soleil se lève !', 'ZFS l\'avait prévu', 'Vu à la DTrace'], en: ['Here comes the sun!', 'ZFS saw it coming', 'DTraced you'] }),
  P('aix', 'AIX', '#2f6fdb', '#dfe9ff', [4, 9, 5, 9, 9, 3],
    { id: 'bigblue', name: 'Big Blue', fr: 'Devient énorme et renverse tout sur son passage.', en: 'Turns huge and flattens everyone in the way.' },
    { fr: 'Costume, cravate et 800 kg de POWER. Facture chaque tacle à l\'heure.', en: 'Suit, tie and 800 kg of POWER. Bills every tackle by the hour.' },
    { fr: ['Voyez ça avec smitty', 'C\'est facturé', 'POWER !'], en: ['Ask smitty', 'That is billable', 'POWER!'] }),
  P('hpux', 'HP-UX', '#0fa3c7', '#e8f6fa', [3, 9, 6, 8, 8, 5],
    { id: 'itanium', name: 'Itanium drop', fr: 'Trois serveurs Itanium tombent du plafond.', en: 'Three Itanium servers fall from the ceiling.' },
    { fr: 'Le doyen. Lent à démarrer, mais quand la frappe part, on évacue la salle.', en: 'The elder. Slow to boot, but when the shot leaves, evacuate the room.' },
    { fr: ['De mon temps...', 'Je boote, je boote', 'Encore sous contrat !'], en: ['Back in my day...', 'Booting, booting', 'Still supported!'] }),
  P('suse', 'SUSE', '#66c430', '#0c4a3b', [8, 6, 8, 6, 8, 5],
    { id: 'cloak', name: 'Caméléon', fr: 'Presque invisible et impossible à tacler pendant 6 s.', en: 'Almost invisible and impossible to tackle for 6 s.' },
    { fr: 'Un caméléon dans la surface. Configure ses dribbles avec YaST.', en: 'A chameleon in the box. Configures dribbles with YaST.' },
    { fr: ['Tu me vois ?', 'YaST fait le reste', 'Have a lot of fun!'], en: ['See me?', 'YaST does the rest', 'Have a lot of fun!'] }),
  P('redhat', 'Red Hat', '#d8232a', '#1d1d1f', [6, 8, 8, 7, 9, 3],
    { id: 'support', name: 'Support 24/7', fr: 'Relève l\'équipe et rapatrie le ballon.', en: 'Picks the team up and brings the ball back.' },
    { fr: 'Chapeau vissé, contrat signé. Le ballon est inclus dans l\'abonnement.', en: 'Hat on, contract signed. The ball is included in the subscription.' },
    { fr: ['Ticket ouvert', 'Chapeau bas', 'Certifié !'], en: ['Ticket opened', 'Hats off', 'Certified!'] }),
  P('arch', 'Arch', '#25a7ea', '#26313d', [10, 8, 6, 4, 3, 8],
    { id: 'fire', name: 'pacman -Syu', fr: 'Sa prochaine frappe est une boule de feu.', en: 'The next shot is a fireball.' },
    { fr: 'Le plus rapide du terrain. Vous le saurez, il vous l\'a déjà dit deux fois.', en: 'Fastest on the pitch. You know, because you have been told twice.' },
    { fr: ['J\'utilise Arch, au fait', 'Lis le wiki', 'Compilé main'], en: ['I use Arch, btw', 'Read the wiki', 'Hand compiled'] }),
  P('freebsd', 'FreeBSD', '#a3162a', '#ffcf4d', [7, 7, 6, 8, 9, 6],
    { id: 'jail', name: 'jail(8)', fr: 'Enferme les deux adversaires les plus proches.', en: 'Locks up the two nearest opponents.' },
    { fr: 'Un petit diable qui range ses adversaires en cage, proprement isolés.', en: 'A little devil who keeps opponents in cages, properly isolated.' },
    { fr: ['En prison !', 'Je ne suis pas Linux', 'Diablement libre'], en: ['Go to jail!', 'Not a Linux', 'Devilishly free'] }),
  P('windows', 'Windows', '#38a9f0', '#ffd23f', [3, 2, 2, 2, 1, 10],
    { id: 'update', name: 'Windows Update', fr: 'Redémarre... lui-même. Rarement, tous les autres.', en: 'Reboots... itself. On rare occasions, everyone else.' },
    { fr: 'Le plus mauvais, évidemment. Plante balle au pied, puis demande si vous voulez envoyer un rapport.', en: 'The worst one, obviously. Crashes on the ball, then asks to send a report.' },
    { fr: ['Ne pas éteindre...', 'Ça marchait hier', 'Redémarrage requis'], en: ['Do not turn off...', 'It worked yesterday', 'Restart required'] }),
  P('sparc', 'Solaris SPARC', '#4d3f94', '#ffa51f', [7, 8, 6, 8, 9, 9],
    { id: 'flare', name: 'Fork bomb', fr: 'Éblouit tous les adversaires proches avec ses fourchettes.', en: 'Dazzles every nearby opponent with his forks.' },
    { fr: 'Casquette vissée, deux fourchettes en guise de lunettes. Le seul processus qui forke à l\'heure du repas.', en: 'Cap on tight, two forks for glasses. The only process that forks at lunchtime.' },
    { fr: ['fork() !', 'À table !', '64 bits, 8 dents'], en: ['fork()!', 'Dinner time!', '64 bits, 8 prongs'] }),
];
export const byId = id => ROSTER.find(p => p.id === id);
export const ROLES = ['gk', 'def', 'mid', 'att', 'att'];
export const INSULTS = {
  fr: ['Espèce de fichier temporaire !', 'Retourne sur Vista !', 'T\'as été codé en VBA !', 'Face de pop-up !', 'Même Clippy joue mieux !', 'Ton uptime fait pitié !', 'Vieux driver d\'imprimante !', 'Tu pues le Java 6 !', 'Sac à cookies !', 'Va te faire défragmenter !', 'T\'es un ticket sans réponse !', 'Ta mère est en RAID 0 !'],
  en: ['You temporary file!', 'Go back to Vista!', 'You were written in VBA!', 'Pop-up face!', 'Clippy plays better!', 'Your uptime is a joke!', 'You old printer driver!', 'You smell like Java 6!', 'Bag of cookies!', 'Go defrag yourself!', 'You unanswered ticket!', 'Your mum runs RAID 0!'],
};
