# GAME-DOCK — V1.6.0

Portail de jeux web statique, sans dépendance d'exécution ni serveur applicatif.
Les trois jeux LOWLIGHT conservent leurs distributions précédentes. PAU OVERDRIVE est le quatrième jeu, développé indépendamment.
Les dépôts sources restent indépendants. Les licences MIT originales LOWLIGHT sont incluses.

## Démarrer
Ouvrir index.html ou, depuis la racine du dossier, lancer `python3 -m http.server 8000` puis ouvrir http://localhost:8000. Le serveur local est conseillé pour le comportement des favoris et iframes.

## Déployer sur GitHub
1. Créer le dépôt public FFF3347/GAME-DOCK.
2. Ajouter le contenu de ce dossier à la racine de main.
3. Dans Settings > Pages, choisir Deploy from a branch, main, / (root).
4. Attendre le premier déploiement et vérifier l'adresse affichée par GitHub Pages.

## Versions importées
| Jeu | Dépôt source | Blob Git index.html |
|---|---|---|
| LOWLIGHT Worlds 2.0.1 | FFF3347/lowlight-worlds | 7b8b9931049775df79aeda76d9ce256acf0cbb98 |
| Asteroid Belt 3D | FFF3347/LOWLIGHT-ASTEROID-BELT-3D | 3ecdabb718fbc5685a76d44f9e3b5c09770f923b |
| SQUADRON 1.6.1 | FFF3347/SQUADRON-Mission-Mars | 6ece968a0bffc6f558cf2c27010a020515709e44 |

Les fiches indiquent Bêta/Laboratoire car la validation visuelle n'a pas été achevée. La fiche SQUADRON dispose d’une capture réelle du lancement ; les autres visuels restent des compositions abstraites. Mode famille : filtre informatif, non contrôle parental.

## Maintenance
Modifier data/games.js pour le catalogue. Copier uniquement les versions de jeu validées et leur licence dans games/<identifiant>/.
Les favoris et jeux récents sont conservés dans le navigateur, sans synchronisation.

## V1.1 Premium
- Interface remaniée, mode TV, détails et retour au dernier jeu utilisé.
- Diagnostic WebGL, indicateur de manette standard, navigation directionnelle au clavier ou à la manette (A : valider, B : retour dans le catalogue).
- Les contrôles dans chaque jeu restent indépendants.
- Le workflow QA lance Chromium avec WebGL logiciel, vérifie le portail et produit des captures en artefact ; publier les images validées dans assets/captures/<id>.jpg et ajouter les identifiants dans window.CAPTURES (data/games.js) pour les afficher dans le catalogue.
- Une reprise de partie signifie uniquement relancer le dernier jeu, pas restaurer sa progression.

## V1.2 — Orbital
- Logo vectoriel, slogan officiel, favicon, icône iOS, image de partage et écran de chargement du portail.
- Kit de marque dans assets/brand/ et page brand.html. Les pistes de sous-marques ne constituent pas des services déjà lancés.
- Les trois fichiers HTML des jeux et leurs licences restent inchangés.


## V1.3 — SERVICES
- PLAY : catalogue, favoris, historique, filtres et lecteur intégré.
- LAB : versions bêta/prototypes, journal du portail et carnet de test local.
- KIDS : sélection famille et commandes simplifiées du catalogue ; le mode enfant doit être activé dans le jeu. Aucun contrôle parental.
- ARENA : défis basés sur les lancements et records saisis manuellement (aucun score authentifié, ni classement mondial).
- OFFLINE : téléchargement du jeu HTML et de sa licence ; cache facultatif du portail (Service Worker, HTTPS ou localhost, première connexion indispensable).
- STUDIO : versions, dépôts source, statistiques locales et export JSON des données utilisateur.
- Stockage local navigateur uniquement ; pas de compte, serveur, synchronisation ou collecte distante. Les compteurs démarrent en V1.3.
- Les trois jeux et licences sont inchangés. Pour reproduire les tests : `node scripts/services.test.cjs` puis le workflow QA Chromium.

## V1.4 — EXPERIENCE
- Application web installable (manifest, icônes 192/512 et maskable, mode standalone). Le service worker prépare automatiquement le portail et les jeux lorsque le navigateur le permet. Sur iOS : Safari > Partager > Sur l’écran d’accueil.
- Jusqu’à 12 profils locaux : nom, avatar, thème Orbital/Aurora/Retro/Solar, favoris, historique, notes LAB, records ARENA, mode famille et TV distincts.
- Les données V1.3 sont migrées vers Joueur 1 au premier lancement. Les anciennes clés locales restent intactes.
- Export JSON complet et restauration V1.3/V1.4 : aperçu et remplacement explicite, validation du format et des valeurs. Le fichier ne contient pas les sauvegardes internes des jeux.
- Le stockage est propre au navigateur/appareil (pas de compte, ni synchronisation en ligne, ni contrôle parental).
- Les fichiers de jeu et licences sont inchangés. Validation automatique : scripts/services.test.cjs, scripts/profiles.test.cjs, scripts/smoke.cjs.


## V1.4.1 — ORBITAL TOUCH
- Joystick analogique issu d’ASTEROID BELT : SQUADRON 1.6.1 (tir, boost et pause) et LOWLIGHT Worlds 2.0.1 (boost et pause), pour les 13 mondes.
- Affichage sur écran tactile ou étroit ; commandes simultanées par pointeurs indépendants, retour au neutre au relâchement/annulation.
- Clavier et manette physique inchangés quand le joystick n’est pas utilisé. Les moteurs, niveaux et musiques restent inchangés.
- Les deux versions sont distribuées sous leur licence d’origine ; ASTEROID BELT est inchangé. Le cache PWA est renouvelé pour servir les nouveaux fichiers.

Versions sources validées : SQUADRON [5467d0c](https://github.com/FFF3347/SQUADRON-Mission-Mars/commit/5467d0c71877bae7996b287169b92dd174117a3a), LOWLIGHT Worlds [d95f8ff](https://github.com/FFF3347/lowlight-worlds/commit/d95f8ff71c9bf5b0660d7d05086745789c3d39c5).

## V1.5 — EXPLORE
- Septième espace : productions externes, séparées des trois jeux distribués.
- Rolling Start (takJohn) : lien vers le jeu officiel en ligne et dépôt.
- Tailfin (Felix Yang) : lien vers le dépôt et le guide local. Démonstration publique sur https://fff3347.github.io/tailfin/ (fork indépendant), sans services cartographiques distants. La version d’origine complète reste disponible en local.
- Catalogue externe modifiable dans `window.EXTERNAL_GAMES` de `data/games.js`. Les liens vers le site original ou le fork s’ouvrent dans un nouvel onglet isolé et ne sont ni intégrés au lecteur ni mis en cache. Les profils et les trois jeux locaux sont inchangés.

## V1.6 — PAU OVERDRIVE
- Quatrième jeu local : conduite arcade, quatre modes, garage, météo, sauvegarde locale, vue 2,5D, clavier/tactile/manette.
- Carte du centre de Pau issue d’OpenStreetMap, intégrée au HTML pour jouer hors connexion. Données sources dans games/pau-overdrive/pau-map.json, sous ODbL 1.0, attribution © OpenStreetMap contributors. Les routes et règles du jeu ne reproduisent pas les conditions de circulation réelles.
- PAU OVERDRIVE est exclu de la sélection KIDS ; ses records ARENA sont déclaratifs. La progression interne du jeu n’est pas synchronisée avec les profils du portail.
- Les trois autres jeux, profils et les sept espaces sont conservés. Le cache PWA est renouvelé.
- Le HTML distribué est identifiable par son blob Git. Le dépôt de développement distinct n’existe pas encore ; aucun code des autres jeux n’est modifié.
