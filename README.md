# GAME-DOCK — V1.6.11

Portail de jeux web statique, sans dépendance d'exécution ni serveur applicatif.
Les trois jeux SQUADRON/LOWLIGHT sont développés dans leurs dépôts indépendants : LOWLIGHT Worlds et Asteroid Belt 3D sont synchronisés automatiquement ; SQUADRON, dont le dépôt est privé, sera synchronisé dès que le secret d'accès requis sera configuré. PAU OVERDRIVE et TAILFIN sont également maintenus dans leurs dépôts indépendants : [PAU-OVERDRIVE](https://github.com/FFF3347/PAU-OVERDRIVE) et [tailfin](https://github.com/FFF3347/tailfin).
GAME-DOCK ne contient que sa distribution web validée, nécessaire au lancement intégré et au fonctionnement hors connexion. Les dépôts sources restent indépendants. Les licences originales sont conservées avec chaque distribution.

## Démarrer
Ouvrir index.html ou, depuis la racine du dossier, lancer `python3 -m http.server 8000` puis ouvrir http://localhost:8000. Le serveur local est conseillé pour le comportement des favoris et iframes.

## Déployer sur GitHub
1. Créer le dépôt public FFF3347/GAME-DOCK.
2. Ajouter le contenu de ce dossier à la racine de main.
3. Dans Settings > Pages, choisir Deploy from a branch, main, / (root).
4. Attendre le premier déploiement et vérifier l'adresse affichée par GitHub Pages.

## Versions importées
| Jeu | Dépôt source | Distribution |
|---|---|---|
| LOWLIGHT Worlds 2.0.1 | [FFF3347/lowlight-worlds](https://github.com/FFF3347/lowlight-worlds) | `games/lowlight-worlds/` |
| Asteroid Belt 3D | [FFF3347/LOWLIGHT-ASTEROID-BELT-3D](https://github.com/FFF3347/LOWLIGHT-ASTEROID-BELT-3D) | `games/lowlight-asteroid-belt-3d/` |
| SQUADRON 1.6.1 | [FFF3347/SQUADRON-Mission-Mars](https://github.com/FFF3347/SQUADRON-Mission-Mars) | `games/squadron-mission-mars/` |
| PAU OVERDRIVE | [FFF3347/PAU-OVERDRIVE](https://github.com/FFF3347/PAU-OVERDRIVE) | `games/pau-overdrive/` |
| TAILFIN — public preview | [FFF3347/tailfin](https://github.com/FFF3347/tailfin) | `games/tailfin/` |

Les versions distribuées sont des instantanés validés, identifiés par leurs commits sources et accompagnés de leurs licences et attributions. PAU OVERDRIVE et TAILFIN sont synchronisés automatiquement depuis leurs dépôts publics ; TAILFIN est compilé en mode public preview avec ses ressources WebGPU locales, sans atlas d’images ni visuel promotionnel non validé. Les modifications du gameplay doivent être réalisées dans les dépôts sources.

## Maintenance
Modifier `data/games.js` pour le catalogue. Copier uniquement les versions de jeu validées et leur licence dans `games/<identifiant>/`.
Les favoris et jeux récents sont conservés dans le navigateur, sans synchronisation.

## Projets externes référencés
- BLAZE FORMULA : [page du jeu sur itch.io](https://chapter01.itch.io/astororacer). Course arcade 3D par Chapter01 ; 21 voitures et 12 circuits annoncés. Les deux notifications reçues correspondent à des mises à jour du même jeu.
- Living Trees : [jeu en ligne](https://fff3347.github.io/living-trees/) · [fork](https://github.com/FFF3347/living-trees) · [dépôt original](https://github.com/lovisdotio/living-trees). Référencé dans EXPLORE uniquement : aucune licence de réutilisation n’étant déclarée dans le dépôt, ses fichiers ne sont pas redistribués dans GAME-DOCK.

## Ambiance saisonnière
- Édition de Noël V1.6.3 : bandeau festif et neige animée sur le portail, activés automatiquement du 15 décembre au 6 janvier inclus (date locale de l’appareil). Aucun effet dans les jeux intégrés ; respect de la préférence de réduction des animations.

## Services du portail
- PLAY : catalogue, favoris, historique, filtres et lecteur intégré.
- EXPLORE : projets externes présentés par liens, sans intégration au lecteur ni mise en cache.
- LAB : versions bêta/prototypes, journal du portail et carnet de test local.
- KIDS : sélection famille et commandes simplifiées du catalogue ; ce n'est pas un contrôle parental.
- ARENA : défis basés sur les lancements et records saisis manuellement (aucun score authentifié, ni classement mondial).
- OFFLINE : téléchargement du jeu HTML et de sa licence ; cache facultatif du portail (Service Worker, HTTPS ou localhost, première connexion indispensable).
- STUDIO : versions, dépôts source, statistiques locales et export JSON des données utilisateur.
- Stockage local navigateur uniquement ; pas de compte, serveur, synchronisation ou collecte distante.

## PWA et stockage
Le portail est installable (manifest, icônes et mode standalone). Le Service Worker prépare le portail et les jeux lorsque le navigateur le permet. Sur iOS : Safari > Partager > Sur l’écran d’accueil.
Les profils, favoris, historiques et préférences sont stockés localement. Export JSON et restauration sont disponibles depuis STUDIO. Aucun compte ni synchronisation en ligne.

## Tests et validation
Les scripts automatisés sont dans `scripts/`. Les workflows GitHub Actions exécutent les tests de modèles, de profils, de tactile et les tests navigateur Chromium. Les captures ne sont publiées qu'après validation visuelle.


## Catalogue externe — V1.6.4
Les liens externes sont des destinations web indépendantes. L’entrée LIVING LEAVES a été retirée après constat d’une URL source en 404 ; Sprite Stacking renvoie désormais vers sa galerie interactive officielle. Le catalogue ne charge ni n’héberge ces projets.


## Liens externes — V1.6.5
Correction des destinations d’AFTERSHOCK, OPEN SHANSHUI, EMBERFALL — THE HOLLOW BELOW et KOHARU VILLAGE. Les liens « Jouer » pointent vers les expériences web et non vers les dépôts sources.


## Synchronisation des projets personnels
PAU OVERDRIVE est importé automatiquement depuis FFF3347/PAU-OVERDRIVE (branche main) toutes les 15 minutes et à la demande via GitHub Actions. L'import vérifie le snapshot OSM, reconstruit la distribution autonome, exécute les tests de modèle et renouvelle le cache hors connexion. TAILFIN est compilé depuis FFF3347/tailfin (branche main) en mode `VITE_PUBLIC_PREVIEW=1`, puis ses fichiers WebGPU et sa licence MIT sont intégrés au catalogue PLAY et au cache hors connexion. Les deux synchronisations conservent le commit source importé dans `games/<jeu>/source-commit.txt`.


## Synchronisation automatique des jeux PLAY
SQUADRON — Mission Mars, LOWLIGHT — Worlds et LOWLIGHT — Asteroid Belt 3D sont synchronisés depuis leurs dépôts source (branche main) toutes les 15 minutes et à la demande via GitHub Actions. Chaque import vérifie le commit source, copie le HTML autonome et sa licence MIT, puis renouvelle la version du portail et le cache hors connexion. Les commits importés sont conservés dans `games/<jeu>/source-commit.txt`. SQUADRON étant privé, le workflow nécessite le secret GitHub `SQUADRON_SOURCE_TOKEN` (accès Contents: read) dans GAME-DOCK ; les deux dépôts LOWLIGHT publics sont synchronisés sans secret.
