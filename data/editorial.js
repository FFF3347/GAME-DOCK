'use strict';
/* Fiches éditoriales GAME-DOCK V1.7.0 MAGAZINE (lot A) + notes de version (lot C).
   Contenu original GAME-DOCK, principes génériques de magazine de jeux vidéo :
   aucun texte, visuel ni élément d'identité d'un tiers.
   Honnêteté des visuels : "capture" = image en jeu validée, "poster" = image du
   jeu issue du trailer validé, "carte" = carte de partage GAME-DOCK, ASTEROID
   BELT = capture du site d'origine en miniature de présentation (réalisée par
   GAME-DOCK, déjà servie sur sa carte). Sans image réelle validée (REDLINE),
   la fiche affiche le visuel procédural étiqueté de DockShots.
   versionLabel : uniquement quand la version est connue (AZURE V0.6.3,
   SQUADRON V3.13, LOWLIGHT V2.4.1, REDLINE V0.4.0) ; sinon aucun numéro
   n'est affiché dans l'eyebrow de la fiche, rien n'est inventé.
   Notes de version : relevés datés de l'état des productions (menu pause et
   Soutenir généralisés fin décembre 2026, fiche magazine du 1er janvier 2027),
   pas des promesses de contenu futur. Types : Nouveau / Corrigé / Changé. */
window.EDITORIAL = {
  'pau-overdrive': {
    displayTitle: 'WORLD OVERDRIVE',
    hook: 'La conduite arcade sur cartes réelles, en style cartoon : tes rues, tes virages, ton chrono.',
    nouveautes: ['Menu pause complet', 'Toits en pente façon BD TOPO, de l’égout au faîtage', 'Bouton Soutenir facultatif, le jeu reste gratuit'],
    captures: [
      { src: 'assets/trailers/world-overdrive.jpg', label: 'Image du jeu · poster du trailer' },
      { src: 'assets/og/world-overdrive.svg', label: 'Carte de partage GAME-DOCK' }
    ],
    patchNotes: [
      { date: '2027-01-01', version: 'Fiche magazine', items: [
        { type: 'Nouveau', text: 'Fiche éditoriale dans GAME-DOCK : accroche, captures, contrôles et notes de version.' }
      ] },
      { date: '2026-12-30', version: 'Relevé du 30 décembre 2026', items: [
        { type: 'Nouveau', text: 'Menu pause complet et bouton Soutenir via PayPal (facultatif).' },
        { type: 'Corrigé', text: 'Toits en pente recalculés de l’égout au faîtage sur les bâtiments BD TOPO.' }
      ] }
    ]
  },
  'azure-rush': {
    displayTitle: 'AZURE RUSH',
    versionLabel: 'V0.6.3',
    hook: 'Course arcade 3D façon piste jouet : rings, loopings et cinq ambiances insulaires.',
    nouveautes: ['Menu pause complet', 'Solo et 2 joueurs sur PC', 'Bouton Soutenir facultatif, le jeu reste gratuit'],
    captures: [
      { src: 'assets/trailers/azure-rush.jpg', label: 'Image du jeu · poster du trailer' },
      { src: 'assets/og/azure-rush.svg', label: 'Carte de partage GAME-DOCK' }
    ],
    patchNotes: [
      { date: '2027-01-01', version: 'Fiche magazine', items: [
        { type: 'Nouveau', text: 'Fiche éditoriale dans GAME-DOCK : accroche, captures, contrôles et notes de version.' }
      ] },
      { date: '2026-12-30', version: 'Relevé du 30 décembre 2026', items: [
        { type: 'Nouveau', text: 'Menu pause complet et bouton Soutenir via PayPal (facultatif).' },
        { type: 'Changé', text: 'Accès direct à la dernière version depuis la bibliothèque PLAY, nouvel onglet.' }
      ] }
    ]
  },
  'squadron-mission-mars': {
    displayTitle: 'SQUADRON — Mission Mars',
    versionLabel: 'V3.13',
    hook: 'Six missions à travers le système solaire, des boss à la clé et un mode enfant pour embarquer en famille.',
    nouveautes: ['Menu pause complet', 'Mode enfant', 'Musique générative'],
    captures: [
      { src: 'assets/captures/squadron-mission-mars.jpg', label: 'Capture en jeu' },
      { src: 'assets/trailers/squadron.jpg', label: 'Image du jeu · poster du trailer' },
      { src: 'assets/og/squadron.svg', label: 'Carte de partage GAME-DOCK' }
    ],
    patchNotes: [
      { date: '2027-01-01', version: 'Fiche magazine', items: [
        { type: 'Nouveau', text: 'Fiche éditoriale dans GAME-DOCK, avec la capture en jeu validée en pleine largeur.' }
      ] },
      { date: '2026-12-30', version: 'Relevé du 30 décembre 2026', items: [
        { type: 'Nouveau', text: 'Menu pause complet et bouton Soutenir via PayPal (facultatif).' },
        { type: 'Changé', text: 'Accès direct à la dernière version depuis la bibliothèque PLAY, nouvel onglet.' }
      ] }
    ]
  },
  'lowlight-worlds': {
    displayTitle: 'LOWLIGHT Worlds',
    versionLabel: 'V2.4.1',
    hook: 'Treize univers de vol procéduraux à explorer librement, entre constellations et paysages de lumière basse.',
    nouveautes: ['Menu pause complet', '13 univers, 4 modes', 'Exploration libre'],
    captures: [
      { src: 'assets/trailers/lowlight.jpg', label: 'Image du jeu · poster du trailer' },
      { src: 'assets/og/lowlight.svg', label: 'Carte de partage GAME-DOCK' }
    ],
    patchNotes: [
      { date: '2027-01-01', version: 'Fiche magazine', items: [
        { type: 'Nouveau', text: 'Fiche éditoriale dans GAME-DOCK : accroche, captures, contrôles et notes de version.' }
      ] },
      { date: '2026-12-30', version: 'Relevé du 30 décembre 2026', items: [
        { type: 'Nouveau', text: 'Menu pause complet et bouton Soutenir via PayPal (facultatif).' },
        { type: 'Changé', text: 'Crédits Kevin Ngo (MIT) rappelés dans le pied de page du portail.' }
      ] }
    ]
  },
  'lowlight-asteroid-belt-3d': {
    displayTitle: 'ASTEROID BELT 3D',
    hook: 'Six secteurs à naviguer au milieu des astéroïdes, bande-son générative en soute.',
    nouveautes: ['6 secteurs, 4 modes', 'Musique générative', 'Statut laboratoire : prototype en test'],
    captures: [], /* hero = miniature shots-data étiquetée capture du site d’origine */
    patchNotes: [
      { date: '2027-01-01', version: 'Fiche magazine', items: [
        { type: 'Nouveau', text: 'Fiche éditoriale dans GAME-DOCK. Visuel : capture du site d’origine en miniature de présentation, étiquetée comme telle.' }
      ] },
      { date: '2026-12-30', version: 'Relevé du 30 décembre 2026', items: [
        { type: 'Changé', text: 'Présenté comme laboratoire dans la bibliothèque, accès direct nouvel onglet.' }
      ] }
    ]
  },
  'tailfin': {
    displayTitle: 'TAILFIN — Flight Simulator',
    hook: 'Simulateur de vol WebGPU : quatre avions, météo dynamique et de vrais nuages cotonneux.',
    nouveautes: ['Vrais nuages cotonneux corrigés', 'Menu pause complet', 'Soutenir via GAME-DOCK (PayPal de Fred), facultatif'],
    captures: [
      { src: 'assets/trailers/tailfin.jpg', label: 'Image du jeu · poster du trailer' },
      { src: 'assets/og/tailfin.svg', label: 'Carte de partage GAME-DOCK' }
    ],
    patchNotes: [
      { date: '2027-01-01', version: 'Fiche magazine', items: [
        { type: 'Nouveau', text: 'Fiche éditoriale dans GAME-DOCK : accroche, captures, contrôles et notes de version.' }
      ] },
      { date: '2026-12-30', version: 'Relevé du 30 décembre 2026', items: [
        { type: 'Corrigé', text: 'Nuages cotonneux : artefacts, pause, son réacteur, tuiles et saccades corrigés, production vérifiée.' },
        { type: 'Nouveau', text: 'Menu pause complet. Soutenir proposé sur la fiche GAME-DOCK via le PayPal de Fred (facultatif, le jeu reste gratuit) ; aucun lien Soutenir dans le jeu n’est affirmé ici.' }
      ] }
    ]
  },
  'redline-descent': {
    displayTitle: 'REDLINE DESCENT',
    versionLabel: 'V0.4.0',
    hook: 'Wingsuit photoréaliste : saut depuis un avion, sac parachute rouge à rattraper, ouverture du parachute à décider en vol.',
    nouveautes: ['Départ depuis un avion de largage', '6 défis, certifications et cible d’atterrissage', 'En Lab : preview épinglée en test'],
    captures: [],
    patchNotes: [
      { date: '2027-01-01', version: 'Fiche magazine', items: [
        { type: 'Nouveau', text: 'Fiche éditoriale dans le Lab GAME-DOCK. Visuel procédural étiqueté « pas une capture du jeu », en attendant une capture validée.' }
      ] },
      { date: '2026-12-30', version: 'Relevé du 30 décembre 2026', items: [
        { type: 'Changé', text: 'Conservé en Lab GAME-DOCK tant que l’arbitrage d’ouverture du parachute n’est pas tranché.' }
      ] }
    ]
  }
};
