# GAME-DOCK — architecture et maintenance

Dernière révision : 23 décembre 2026  
Portail : https://fff3347.github.io/GAME-DOCK/  
Dépôt : https://github.com/FFF3347/GAME-DOCK

## 1. Principes d'architecture

GAME-DOCK est un portail statique. Le dépôt contient le shell du portail, ses ressources, ses tests et les distributions web nécessaires au lancement intégré/hors connexion.

Les dépôts indépendants sont les sources de vérité pour le développement des jeux. Ne pas modifier le gameplay directement dans GAME-DOCK : corriger le dépôt source, puis laisser le workflow importer une nouvelle révision.

Chaque distribution doit conserver :
- ses fichiers exécutables et ressources réellement nécessaires ;
- sa licence et ses attributions ;
- `source-commit.txt` lorsqu'elle est synchronisée depuis un dépôt Git ;
- les fichiers de précache requis pour TAILFIN et AZURE RUSH.

## 2. Dépôts sources et destinations

| Identifiant GAME-DOCK | Dépôt source | Traitement |
|---|---|---|
| `squadron-mission-mars` | `FFF3347/SQUADRON-Mission-Mars` | Copie de `index.html` et `LICENSE` |
| `lowlight-worlds` | `FFF3347/lowlight-worlds` | Copie de `index.html` et `LICENSE` |
| `lowlight-asteroid-belt-3d` | `FFF3347/LOWLIGHT-ASTEROID-BELT-3D` | Copie de `index.html` et `LICENSE` |
| `pau-overdrive` | `FFF3347/PAU-OVERDRIVE` | Import de l'application et des données OSM locales (routes, bâtiments et manifeste de territoire) |
| `tailfin` | `FFF3347/tailfin` | Installation/build Vite public preview, filtrage des éléments non redistribués, précache |
| `azure-rush` | `FFF3347/AZURE-RUSH` | Installation npm, build Vite Three.js, copie de `dist/` et précache |

Tous les dépôts sont actuellement publics. Aucun secret GitHub n'est requis pour les synchronisations décrites ici.

## 3. Workflows GitHub Actions

Les workflows sont dans `.github/workflows/`.

| Workflow | Déclenchement planifié | Script / rôle |
|---|---|---|
| `sync-lowlight-games.yml` | Minutes 05, 20, 35 et 50 | `scripts/sync-lowlight-games.py` |
| `sync-pau-overdrive.yml` | Toutes les 15 minutes | `scripts/sync-pau-source.py` |
| `sync-tailfin.yml` | Minutes 07, 22, 37 et 52 | `scripts/sync-tailfin.py` |
| `sync-azure-rush.yml` | Minutes 09, 24, 39 et 54 | `scripts/sync-azure-rush.py` |
| `qa.yml` | Push sur les chemins surveillés et lancement manuel | Tests Node.js et Chromium |
| `pau-map.yml` | Branche QA dédiée uniquement | Snapshot cartographique de test |

Les quatre workflows de synchronisation sont également déclenchables manuellement depuis **GitHub > Actions**. Ils partagent le groupe de concurrence `sync-personal-games` afin d'éviter que plusieurs imports écrivent simultanément sur `main`.

### Cycle d'une synchronisation

1. Checkout de GAME-DOCK et des dépôts sources.
2. Lecture du commit source.
3. Comparaison avec `games/<id>/source-commit.txt`.
4. Si la source n'a pas changé : arrêt sans commit.
5. Si elle a changé : import ou build de la distribution.
6. Exécution des contrôles prévus par le workflow.
7. Mise à jour du catalogue/cache/journal/version si nécessaire.
8. Commit et push sur `main`.
9. GitHub Pages publie la nouvelle version.

Les workflows ne doivent pas créer de commit lorsque les sources sont inchangées.

## 4. Fichiers importants

| Chemin | Responsabilité |
|---|---|
| `index.html` | Shell, navigation, lecteur et version affichée |
| `data/games.js` | Métadonnées du catalogue PLAY et liens externes |
| `assets/app.js` | Navigation et expérience principale |
| `assets/services*.js` | Modules du portail et journal de versions |
| `assets/profiles*.js` | Profils locaux |
| `sw.js` | Cache hors connexion et version du cache |
| `scripts/sync-*.py` | Import et reconstruction des jeux |
| `scripts/*.test.cjs` | Tests ciblés |
| `scripts/*browser.cjs`, `scripts/smoke.cjs` | Scénarios Chromium |
| `games/*/LICENSE` | Licences conservées avec les distributions |

Lorsqu'une version du portail évolue, vérifier la cohérence entre la version affichée dans `index.html`, les paramètres de cache des ressources, le nom du cache et le marqueur offline dans `sw.js` et `assets/services.js`. Les scripts de synchronisation gèrent ces mises à jour pour les imports concernés.

AZURE RUSH est un jeu personnel intégré localement dans `games/azure-rush/`. Le build Vite est synchronisé depuis `FFF3347/AZURE-RUSH`, avec son `LICENSE` MIT et le commit source importé.

## 5. Catalogue

RINGS OF CRONUS est référencé dans `window.EXTERNAL_GAMES` de `data/games.js`. Sa fiche EXPLORE ouvre le site d’origine dans un nouvel onglet. Le jeu reste hébergé par son auteur ; aucun fichier n’est copié, intégré en iframe ou ajouté au cache hors connexion.



SORPASSO est référencé séparément dans `window.EXTERNAL_GAMES` de `data/games.js` afin de ne pas l'ajouter aux jeux locaux. Sa fiche EXPLORE ouvre `https://sorpasso.club/` dans un nouvel onglet. Le site annonce « Desktop only » : la compatibilité mobile n'est pas prise en charge. Aucun fichier du jeu n'est copié, intégré en iframe ou ajouté au cache hors connexion. Les statistiques de jeux locaux, favoris, téléchargements et distributions ne sont donc pas affectés.



Pour modifier le titre, la description, la catégorie, le statut ou les commandes d'un jeu, éditer `data/games.js`. Les identifiants doivent correspondre aux répertoires sous `games/`.

Ne pas modifier manuellement une version de jeu importée pour corriger son gameplay : la synchronisation suivante écraserait ces changements. Les projets externes de EXPLORE restent des liens uniquement ; ne pas les copier sans licence de redistribution explicite.

## 6. Qualité et tests

Contrôles unitaires :
```bash
node scripts/services.test.cjs
node scripts/profiles.test.cjs
node scripts/touch.test.cjs
node scripts/pau-model.cjs
```

Contrôles navigateur (environnement CI avec Playwright/Chromium) :
```bash
python3 -m http.server 8080
node scripts/pau-browser.cjs
node scripts/touch-browser.cjs
node scripts/smoke.cjs
```

Le workflow QA installe Playwright et Chromium, démarre un serveur HTTP local et exécute les scénarios. Les captures ne doivent être considérées comme validées qu'après examen visuel.

## 7. Empreinte et stratégie de compression

Les principaux postes de poids repérés dans le dépôt sont :
- modèles 3D GLB de TAILFIN (dont AN-225 et C-17) ;
- textures WebP, moteurs JavaScript vendor et décodeurs Draco de TAILFIN ;
- application et données cartographiques de PAU OVERDRIVE sont importées comme fichiers runtime distincts (manifeste, routes et bâtiments) pour permettre le chargement de la carte réelle hors connexion.

Ces fichiers sont des ressources de runtime, parfois générées ou synchronisées depuis les dépôts sources. Les supprimer, les recomprimer avec perte ou les minifier à l'aveugle risquerait de casser les jeux ou de rendre les imports non reproductibles.

Règles de maintenance :
- conserver les GLB, textures, sons, bundles et décodeurs effectivement référencés ;
- ne pas archiver en ZIP les ressources chargées directement par le navigateur ;
- ne pas minifier les fichiers de distribution indépendants dans GAME-DOCK : le prochain import les remplacerait ;
- privilégier la compression HTTP fournie par GitHub Pages/CDN (Brotli/Gzip) pour les ressources textuelles ;
- optimiser les images sources uniquement dans le dépôt qui les produit, puis reconstruire/importer ;
- éviter les duplications de fichiers de données seulement après vérification de tous les chemins de chargement, du Service Worker et du mode hors connexion.

Aucun binaire de jeu ni donnée cartographique n'a été supprimé dans le cadre de la remise à plat documentaire.

## 8. Procédure de maintenance courante

1. Développer et tester dans le dépôt source du jeu.
2. Pousser sur sa branche `main`.
3. Attendre le prochain cycle (maximum environ 15 minutes) ou lancer le workflow correspondant manuellement.
4. Vérifier la réussite du workflow et le commit `source-commit.txt`.
5. Vérifier les tests QA et le déploiement GitHub Pages.
6. Tester le jeu depuis le portail, puis tester le cache hors connexion si la distribution ou le Service Worker a changé.

## 9. Sécurité et licences

Ne jamais intégrer de clé API, token, mot de passe ou donnée personnelle dans le dépôt ou une distribution publique. Les dépôts sources sont publics : l'historique Git est lui aussi publiquement consultable.

Conserver chaque fichier de licence et les crédits correspondants. PAU OVERDRIVE utilise des données OpenStreetMap : l'attribution et les obligations ODbL doivent rester visibles dans la distribution.


## 10. État de synchronisation vérifié — 23 décembre 2026

Les six marqueurs `games/<id>/source-commit.txt` ont été comparés au dernier commit de la branche `main` de chaque dépôt source. Les références concordent :

| Distribution | Dépôt source | Commit source vérifié |
|---|---|---|
| SQUADRON — Mission Mars | `FFF3347/SQUADRON-Mission-Mars` | `b8e6ca7071d4b2f6299b79c1b423acad2cd713b0` |
| LOWLIGHT — Worlds | `FFF3347/lowlight-worlds` | `d95f8ff71c9bf5b0660d7d05086745789c3d39c5` |
| LOWLIGHT — Asteroid Belt 3D | `FFF3347/LOWLIGHT-ASTEROID-BELT-3D` | `6cdadc5661b3dbc61c0f484b7919be22ff25fc8b` |
| PAU OVERDRIVE | `FFF3347/PAU-OVERDRIVE` | `40c3f98f910366a16873c876ff81246b3da565cf` |
| TAILFIN | `FFF3347/tailfin` | `0da08db6c975de0ffaa9962b9ceeb9b9e03b9c0d` |
| AZURE RUSH | `FFF3347/AZURE-RUSH` | `2b6dc05183b87ef7c7e868424a9b69834f03630e` |

Les six dépôts sont publics à la date du contrôle. Le workflow SQUADRON récupère donc la source sans secret : toute ancienne mention du secret `SQUADRON_SOURCE_TOKEN` est obsolète.

La cohérence des références de commits ne remplace pas un test de lancement en navigateur. Vérifier séparément le rendu réel de chaque jeu dans le lecteur GAME-DOCK, les interactions tactiles/manette, le cache hors connexion et la disponibilité HTTP de GitHub Pages après chaque publication.


## 11. Validation QA — 23 décembre 2026

Le workflow Chromium [51348961456](https://github.com/FFF3347/GAME-DOCK/actions/runs/51348961456) a terminé avec succès. Les tests de services, profils, tactile, modèle PAU, lancement des trois jeux testés, navigation mobile et préparation hors connexion sont verts.

Deux corrections ont été apportées après les premiers tests :
- le contrôle OFFLINE vérifie désormais le cache et le marqueur de la même version que `sw.js` ;
- les URL de captures sont calculées depuis l'URL de `assets/app.js`, ce qui évite les chemins doublés `/assets/assets/...`.

La version **V1.6.40** est publiée sur GitHub Pages (déploiement réussi, run 51349040629). À chaque changement de version, garder synchronisés : pied de page/version, paramètres de ressources, nom du cache, marqueur offline et contrôle `offlineReady()`. Les tests TAILFIN et AZURE RUSH couvrent les manifestes et fichiers d'entrée, mais pas encore un lancement interactif automatisé de ces deux jeux.


## 12. TAILFIN et le lecteur intégré (V1.6.42)

TAILFIN utilise Three.js WebGPU et exige un adaptateur WebGPU réel ; son moteur refuse de continuer si Three.js bascule sur le backend WebGL2. Le lecteur principal est un iframe same-origin. Son attribut `allow` doit explicitement inclure `webgpu` en plus de `fullscreen`, `autoplay` et `gamepad`. Ne pas retirer cette permission lors d'une refonte du lecteur. Le test `scripts/services.test.cjs` contrôle ce contrat.

Si TAILFIN affiche « Le vol a été interrompu », consulter la console du cadre et vérifier `navigator.gpu`, `navigator.gpu.requestAdapter()` et l'état de l'accélération graphique dans Chrome. Le lancement autonome permet de distinguer un problème de délégation iframe d'un problème de GPU/pilote.
