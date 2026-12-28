# GAME-DOCK — architecture et maintenance

Dernière révision : 28 décembre 2026 — V1.6.64 (soutien PayPal discret, après EXPLORE catégories/captures et retrait LAB/KIDS en V1.6.61–V1.6.63)  
Portail : https://fff3347.github.io/GAME-DOCK/  
Dépôt : https://github.com/FFF3347/GAME-DOCK

## 1. Architecture

GAME-DOCK est un portail statique. Il héberge son interface, les profils locaux, les outils de catalogue et les tests. Les six productions FFF3347 sont publiées indépendamment sur leurs propres sites GitHub Pages. PLAY ne les embarque plus dans une iframe : chaque fiche ouvre le site source dans un nouvel onglet pour utiliser la dernière version publiée.

## 2. Productions de PLAY

| Production | Dépôt source | Site direct |
|---|---|---|
| SQUADRON — Mission Mars | [FFF3347/SQUADRON-Mission-Mars](https://github.com/FFF3347/SQUADRON-Mission-Mars) | https://fff3347.github.io/SQUADRON-Mission-Mars/ |
| LOWLIGHT — Worlds | [FFF3347/lowlight-worlds](https://github.com/FFF3347/lowlight-worlds) | https://fff3347.github.io/lowlight-worlds/ |
| LOWLIGHT — Asteroid Belt 3D | [FFF3347/LOWLIGHT-ASTEROID-BELT-3D](https://github.com/FFF3347/LOWLIGHT-ASTEROID-BELT-3D) | https://fff3347.github.io/LOWLIGHT-ASTEROID-BELT-3D/ |
| PAU OVERDRIVE | [FFF3347/PAU-OVERDRIVE](https://github.com/FFF3347/PAU-OVERDRIVE) | https://fff3347.github.io/PAU-OVERDRIVE/ |
| AZURE RUSH | [FFF3347/AZURE-RUSH](https://github.com/FFF3347/AZURE-RUSH) | https://fff3347.github.io/AZURE-RUSH/ |
| TAILFIN | [FFF3347/tailfin](https://github.com/FFF3347/tailfin) | https://fff3347.github.io/tailfin/ |

Les fiches sont définies dans `data/games.js`. Les cinq entrées de `window.GAMES` sont marquées `externalPlay:true`; TAILFIN est défini dans `window.PLAY_EXTERNAL_GAMES`. Les cartes utilisent `target="_blank"` et `rel="noopener noreferrer"`. Les favoris et filtres du catalogue continuent de fonctionner dans PLAY.

## 3. Cache et anciennes distributions

Le Service Worker (`sw.js`) ne met en cache que les ressources de GAME-DOCK. Il ne précharge plus les répertoires de jeux, les manifestes TAILFIN/AZURE RUSH ni les données PAU OVERDRIVE. Les anciens dossiers `games/*` ont été supprimés lors du nettoyage V1.6.52 : plus aucun instantané de jeu n'est hébergé ni publié par GAME-DOCK.

Le cache courant est `game-dock-v1.6.64`. Le bump de version se fait en une fois avec `python3 scripts/release.py X.Y.Z`. Les ressources versionnées du shell doivent rester alignées avec la version affichée dans `index.html`.

## 4. Workflows

Les workflows de synchronisation qui recopiaient les productions personnelles dans GAME-DOCK ont été supprimés. Chaque dépôt source gère désormais son propre build et son propre déploiement GitHub Pages. GAME-DOCK conserve uniquement les workflows nécessaires à ses contrôles et à sa publication. Le workflow QA ne teste plus que le portail (modèles, profils, smoke Chromium) ; le workflow hebdomadaire `.github/workflows/link-check.yml` contrôle les liens externes du catalogue via `scripts/check-links.py`.

## 5. Fichiers importants

| Chemin | Responsabilité |
|---|---|
| `index.html` | Shell, navigation, lecteur générique et version |
| `data/games.js` | Catalogue PLAY et EXPLORE, liens directs `play`/`repo` |
| `scripts/check-links.py` | Contrôle HTTP des URL externes du catalogue |
| `assets/app.js` | Rendu des cartes et ouverture des liens externes |
| `assets/batocera.js` | Section Trailers façon Batocera : aperçu vidéo au focus, vignettes, son, JOUER |
| `assets/trailers/` | 6 trailers web mobile (720×900, ~6,8 Mo au total) et leurs posters |
| `share/` + `assets/og/` | Pages de partage et images OG 1200×630 (SVG texte) par production, générées par `scripts/generate-og.py` |
| `assets/share.js` | Carte postale PNG 1200×630 générée sur l’appareil (canvas) + partage natif/repli téléchargement |
| `assets/services.js` | Espaces PLAY, EXPLORE, ARENA, OFFLINE et STUDIO (LAB et KIDS retirés en V1.6.63) |
| `assets/system-panel.js` | Panneau système plein écran (Catalogue / Contrôles / Réglages / Sortie) |
| `assets/shots.js` + `assets/shots-data.js` | Captures et visuels étiquetés PLAY/EXPLORE, données chargées à la demande |
| `assets/profiles*.js` | Profils, favoris et préférences locales |
| `sw.js` | Cache hors connexion des seules ressources du portail |
| `scripts/*.test.cjs` | Tests ciblés |
| `docs/` | Documentation technique et audits |

Les anciennes sections LAB et KIDS ont été retirées en V1.6.63 (en-tête et panneau système) ; les anciens liens `#lab` et `#kids` retombent sur PLAY. Les espaces ARENA, OFFLINE et STUDIO ne doivent pas tenter de lancer les productions externes depuis le lecteur intégré. Les statistiques de lancement restent limitées aux jeux réellement exécutés dans le portail.

## 6. Tests

Depuis la racine du dépôt :

```bash
node scripts/services.test.cjs
node scripts/profiles.test.cjs
python3 scripts/check-links.py
```

Le workflow QA ajoute les tests Chromium. Le test `services.test.cjs` vérifie la délégation WebGPU historique du lecteur générique, la présence des six liens directs, l'ouverture en nouvel onglet et l'absence de précache des productions personnelles.

`scripts/check-links.py` contrôle chaque URL `play`/`repo`/`fork` de `data/games.js` (PLAY et EXPLORE), clés nues (`play:`) ou JSON entre guillemets (`"play":`, fiche Swingverse) : 404/410, erreur DNS/TLS ou timeout = échec ; 401/403/429 = avertissement (mur anti-bot possible, à vérifier manuellement). À relancer après chaque ajout ou correction de fiche EXPLORE, et avant toute fusion de branche catalogue. Dernier contrôle : 28 décembre 2026, 48 URL externes, 43 en HTTP 200, 2 avertissements 403 anti-bot (pages itch.io BLAZE ZERO et BLAZE FORMULA) et 3 sans réponse au contrôleur automatisé (DUCK SIMULATOR, signalé en 404 lors des captures du 28 décembre ; MIETTES ; AFTERSHOCK, page vérifiée en ligne le même jour).

## 6bis. EXPLORE et fiches externes

EXPLORE ne contient que des liens vers les sites d'origine : aucune copie, aucune intégration dans le lecteur, aucune mise en cache hors connexion des jeux tiers. État au 28 décembre 2026 : 34 fiches classées en 6 catégories filtrables avec recherche — Conduite & course (10), Exploration & mondes (6), Action & combat (7), Art & expériences (4), Simulation & vie (4), Réflexion & énigmes (3) — chacune avec un grand bouton « ▶ Jouer / Ouvrir le jeu » sous son titre (nouvel onglet) et une capture ou un visuel étiqueté (33/34 réelles : 4 images officielles MIT depuis le dépôt d’origine épinglé et 29 captures réalisées par GAME-DOCK le 28 décembre 2026 sur les sites d’origine, `assets/shots-data.js` chargé à la demande ; DUCK SIMULATOR en 404 ce jour-là, visuel procédural conservé et signalé). Derniers ajouts : Amsterdam Schaatsen (V1.6.53), Super Dario — The Crown Conduit (V1.6.54), BLAZE ZERO (V1.6.55, Chapter01, page publique https://chapter01.itch.io/blaze-zero ; ne jamais publier de lien personnel de type email2game), Mud Wheels (V1.6.56, alibaisuak, https://mud-wheels.mindblown.ai/, aucune licence de réutilisation identifiée), Rain Stage VIII — Apex Trails (V1.6.57, https://rain.dhruvsaroha.space, aucune licence de réutilisation identifiée ; adresse de secours consignée au Vivier sources jeux uniquement, pas dans le portail), SHIFT RIOT — World Tour (V1.6.61, @CaffinatedAK, https://shift-riot.vercel.app/, aucune licence de réutilisation identifiée), FREUDIX.GAMES et MIETTES (V1.6.63, https://freudix.games/ et https://miettes.jeux/). Chaque fiche EXPLORE affiche la notice honnête généralisée (lien uniquement, aucun fichier copié ni mis en cache, auteur/licence identifiés ou signalés non précisés/non identifiés) en plus de sa notice spécifique éventuelle. Le test doit afficher le badge V1.6.64 · SOUTIEN PAYPAL, la navigation PLAY / EXPLORE / ARENA / OFFLINE / STUDIO sans LAB ni KIDS, les catégories et captures EXPLORE, le panneau système et le bouton PayPal en pied de page et dans l’onglet Sortie (fermer l'ancien onglet si le Service Worker sert l'ancienne version).

## 7. Licences et sécurité

Le portail GAME-DOCK est sous licence MIT (`LICENSE` à la racine). Les licences et crédits des jeux restent dans leurs dépôts sources respectifs. Ne jamais intégrer de clé API, token ou donnée personnelle dans le portail public. PAU OVERDRIVE conserve ses attributions cartographiques OpenStreetMap sur son site source.

Cas particulier EXPLORE : Super Dario — The Crown Conduit (ChetasLua) est un fan game non officiel et non commercial, sans aucune licence de réutilisation accordée (`LEGAL.md` du dépôt source) et avec une propriété intellectuelle tierce non autorisée. GAME-DOCK ne fait que lier vers le site d'origine : ne jamais copier son code, ses visuels, ses sons, ses captures ni son nom d'univers, et retirer la fiche si le lien meurt ou si un ayant droit le demande. Même règle pour toute fiche EXPLORE dont la licence est « non identifiée » ou absente : lien uniquement, revérifier la licence à la source avant tout réemploi.

## 8. Trailers Batocera (V1.6.59)

Section « Trailers » au-dessus de « À la une » : grande vidéo du jeu sélectionné, rail de 6 vignettes tactiles (WORLD OVERDRIVE, AZURE-RUSH, SQUADRON, LOWLIGHT, Tailfin, GAME-DOCK), sélection au tap et au focus, flèches et navigation clavier, bouton JOUER vers le jeu (masqué pour GAME-DOCK), muet par défaut avec bouton Son, boucle, pause hors écran et onglet masqué. Vidéos originales de Fred, musique 32 bits PlayStation, compressées pour le web mobile (720×900, posters JPG) dans `assets/trailers/`. Badge orange V1.6.59 · TRAILERS dans l'en-tête. Validé par Fred le 27 décembre 2026 (« C'est parfait »), fusionné et publié le même jour (PR n°25).

## 9. Partage OG (V1.6.60)

Une page de partage par production personnelle (`share/world-overdrive.html`, `share/azure-rush.html`, `share/squadron.html`, `share/lowlight.html`, `share/tailfin.html`, `share/game-dock.html`) : métadonnées Open Graph et Twitter Card complètes (titre, description, URL canonique, image 1200×630 avec type et texte alternatif), grande carte, bouton JOUER vers le site source et retour au portail. Les images `assets/og/<production>.svg` sont du SVG texte 1200×630 dessiné par code (`scripts/generate-og.py`, aucun asset copié) : régénérer avec ce script après tout changement de titre ou d'accroche, ne pas éditer les SVG à la main. Limite honnête : certains réseaux sociaux n'affichent pas les `og:image` en SVG ; le bouton « 📤 Partager » de la section Trailers génère donc sur l'appareil une vraie carte postale PNG 1200×630 (`assets/share.js`, canvas, mêmes motifs) partagée avec le lien de la page `share/` via le partage natif, ou téléchargée avec lien copié en repli. Aucun fichier binaire n'est ajouté au dépôt pour cette fonction. Badge orange V1.6.60 · PARTAGE OG dans l'en-tête et la section Trailers. Le marqueur offline de `assets/services.js` (resté V1.6.56) et l'assertion de version de `scripts/smoke.cjs` (restée V1.6.55) sont réalignés sur V1.6.60 dans ce lot.

## 10. EXPLORE catégories, panneau système, captures (V1.6.61–V1.6.63)

V1.6.61 : SHIFT RIOT — World Tour en EXPLORE (lien externe, licence non identifiée) et catégories/filtres EXPLORE avec recherche sur l’ensemble des fiches. V1.6.62 : panneau système plein écran depuis l’en-tête (Catalogue / Contrôles / Réglages / Sortie, Reprendre/Retour permanents), branché sur les réglages réels du portail, et captures/visuels étiquetés sur PLAY et EXPLORE. V1.6.63 : grand bouton « ▶ Jouer / Ouvrir le jeu » sur chaque fiche EXPLORE, captures réelles réalisées par GAME-DOCK sur les sites d’origine (29 fiches EXPLORE + ASTEROID BELT en PLAY), fiches FREUDIX.GAMES et MIETTES, et retrait des sections LAB et KIDS de la navigation et du panneau système (anciens liens `#lab`/`#kids` vers PLAY). Fusionnées le 28 décembre 2026 (PR n°29), badge V1.6.63 alors visible.

## 11. Soutien PayPal (V1.6.64)

Bouton discret « ♥ Soutenir via PayPal » en pied de page d’accueil et dans l’onglet Sortie du panneau système, nouvel onglet (`target="_blank"`, `rel="noopener noreferrer"`), mention « Facultatif. Le jeu reste gratuit. » aux deux endroits. Cache Service Worker et ressources versionnées renouvelés (V1.6.64), badge V1.6.64 · SOUTIEN PAYPAL. Fusionnée le 28 décembre 2026 (PR n°30, merge `2483298`).
