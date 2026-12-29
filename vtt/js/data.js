// Every text of the game, in French and in English.
import { extend } from '../../js/i18n.js';
export const MODES = ['race', 'free', 'time'], GOLD = { free: [16000, 11000, 6500], time: { costa: [130, 142, 160], fort: [138, 151, 170], cerro: [148, 162, 182], shell: [146, 159, 180] } }, POINTS = [10, 7, 5, 4, 3, 2];
extend({
  fr: {
    v_tag: 'Des ruelles à pic, des escaliers, des toits. Deux roues, pas de freins inutiles.', v_race: 'La Descente', v_free: 'Freestyle', v_time: 'Contre-la-montre', v_cup: 'Coupe : les 4 villes', v_go: 'Dévaler', v_menu: 'Changer', v_again: 'Recommencer', v_boost: 'Turbo', v_view: 'Vue', v_bjump: 'Saut', v_bgrab: 'Figure', v_bstyle: 'Vélo', v_shove: 'Épaule', v_start: 'DÉPART', v_finish: 'ARRIVÉE',
    v_best: 'Record', v_none: 'Pas encore de record', v_place: 'Place', v_score: 'Score', v_timeL: 'Temps', v_new: 'Nouveau record !', v_next: 'Ville suivante', v_total: 'Total', v_final: 'Classement de la Coupe', v_golive: 'GO !', v_medal: 'Or|Argent|Bronze|Sans médaille', v_combo: 'Meilleure figure', v_falls: 'Chutes', v_cogs: 'Pignons dorés', v_top: 'Vitesse maxi',
    a_speed: 'Vitesse', a_turn: 'Virage', a_air: 'Détente', a_bal: 'Équilibre', a_style: 'Style', a_tough: 'Solidité',
    c_costa: 'Costa Daemon', c_fort: 'Fort-Noyau', c_cerro: 'Cerro Pixel', c_shell: 'Shell City',
    z_start: 'Le belvédère', z_alley: 'Les ruelles', z_stairs: 'Les grands escaliers', z_pins: 'Les épingles', z_roofs: 'Sur les toits', z_market: 'Le marché', z_pass: 'Les passages', z_cross: 'Saut du boulevard', z_walls: 'Les murs', z_view: 'La corniche', z_waves: 'Les vagues', z_end: 'Dernière ligne droite',
    w_view0: 'Vue large', w_view1: 'Vue rapprochée', w_view2: 'Vue casque', w_close: 'Frôlé !', w_clean: 'Propre !', w_wall: 'Virage parfait !', w_ring: 'Anneau !', w_perfect: 'Impulsion parfaite !', w_bonk: 'BONK !', w_scrape: 'Aïe, le mur !', w_fell: 'Chute !|Aïe !|Segfault !|Kernel panic !|Ça pique !', w_hole: 'Trop court !',
    k_ride: 'Diriger, pédaler, freiner', k_pop: 'Saut (maintenir, lâcher au bord)', k_boost: 'Turbo', k_grab: 'Figure tenue / épaule', k_style: 'Figure du vélo', k_view: 'Vue',
    h_race: 'Six riders, trois kilomètres de ruelles à pic. La rue te guide toute seule : ← → choisissent ta ligne. Reste haut sur les virages relevés, ils te lancent.', h_free: 'Seul dans la ville : enchaîne les figures. Changer de figure rapporte plus que répéter la même.', h_time: 'Seul contre la montre. À chaque quartier, ton avance ou ton retard sur ton record.',
    h_tricks: 'En l\'air : ↑ ↓ pour les saltos, ← → pour les 360. Tiens D pour une figure du corps, tape S pour faire tourner le vélo ; une flèche change la figure. Lâche tout avant le sol : le vélo se redresse seul.', h_flow: 'Figures, pignons dorés, anneaux et obstacles frôlés remplissent la jauge. Maj la brûle en turbo.',
    t_play: 'Le stick choisit ta ligne ; vers le haut tu pédales, vers le bas tu freines. En l\'air, il fait les saltos et les 360. Figure et Vélo changent selon le stick. Turbo brûle la jauge.', h_pad: 'Manette : stick, A saut, X figure ou épaule, B vélo, RT turbo, Y vue.',
  },
  en: {
    v_tag: 'Sheer alleys, stairways, rooftops. Two wheels, no needless brakes.', v_race: 'The Descent', v_free: 'Freestyle', v_time: 'Time trial', v_cup: 'Cup: all 4 towns', v_go: 'Drop in', v_menu: 'Change', v_again: 'Try again', v_boost: 'Boost', v_view: 'View', v_bjump: 'Jump', v_bgrab: 'Trick', v_bstyle: 'Bike', v_shove: 'Shove', v_start: 'START', v_finish: 'FINISH',
    v_best: 'Best', v_none: 'No record yet', v_place: 'Place', v_score: 'Score', v_timeL: 'Time', v_new: 'New record!', v_next: 'Next town', v_total: 'Total', v_final: 'Cup standings', v_golive: 'GO!', v_medal: 'Gold|Silver|Bronze|No medal', v_combo: 'Best trick', v_falls: 'Falls', v_cogs: 'Golden cogs', v_top: 'Top speed',
    a_speed: 'Speed', a_turn: 'Turning', a_air: 'Spring', a_bal: 'Balance', a_style: 'Style', a_tough: 'Toughness',
    c_costa: 'Costa Daemon', c_fort: 'Fort-Noyau', c_cerro: 'Cerro Pixel', c_shell: 'Shell City',
    z_start: 'The lookout', z_alley: 'The alleys', z_stairs: 'The great stairs', z_pins: 'The hairpins', z_roofs: 'Over the roofs', z_market: 'The market', z_pass: 'The passages', z_cross: 'Boulevard jump', z_walls: 'The walls', z_view: 'The corniche', z_waves: 'The waves', z_end: 'Final straight',
    w_view0: 'Wide view', w_view1: 'Close view', w_view2: 'Helmet view', w_close: 'Close one!', w_clean: 'Clean!', w_wall: 'Perfect corner!', w_ring: 'Ring!', w_perfect: 'Perfect take-off!', w_bonk: 'BONK!', w_scrape: 'Ouch, the wall!', w_fell: 'Down!|Ouch!|Segfault!|Kernel panic!|That stings!', w_hole: 'Too short!',
    k_ride: 'Steer, pedal, brake', k_pop: 'Jump (hold, let go at the edge)', k_boost: 'Boost', k_grab: 'Held trick / shove', k_style: 'Bike trick', k_view: 'View',
    h_race: 'Six riders, three kilometres of sheer alleys. The street guides you by itself: ← → choose your line. Stay high on the banked corners, they fling you out.', h_free: 'Alone in town: chain your tricks. Changing tricks pays more than repeating one.', h_time: 'Alone against the clock. In each district you see how far ahead or behind your record you are.',
    h_tricks: 'In the air: ↑ ↓ flip, ← → spin a 360. Hold D for a body trick, tap S to spin the bike; an arrow changes the trick. Let go before the ground: the bike straightens by itself.', h_flow: 'Tricks, golden cogs, rings and near misses fill the gauge. Shift burns it as boost.',
    t_play: 'The stick chooses your line; up pedals, down brakes. In the air it flips and spins. Trick and Bike change with the stick. Boost burns the gauge.', h_pad: 'Gamepad: stick, A jump, X trick or shove, B bike, RT boost, Y view.',
  },
});
