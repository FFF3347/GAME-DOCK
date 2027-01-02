# GAME-DOCK — V1.7.1

## V1.7.1 OPTIMISÉ (branche, à valider — pas en production)

- **Perf** : `assets/shots-data.js` (813 Ko gzip, miniatures EXPLORE) n’est plus chargé ni précaché sur PLAY ; seule la miniature ASTEROID BELT est découpée dans `assets/shots-play.js` (~31 Ko) pour garder 6/6 visuels réels PLAY. Le gros fichier se charge uniquement en ouvrant EXPLORE. Hero WORLD OVERDRIVE : poster préchargé (`preload` + `fetchpriority`), dimensions déclarées. Aucun asset WebP/AVIF existant dans le dépôt et la route de push texte ne transporte pas de binaire : pas de nouveau format d’image dans ce lot (limite documentée).
- **Trailers automatiques conservés** : lecture auto muette en boucle par défaut, sans attribut `autoplay` — uniquement via `maybePlay()` quand la section arrive à l’écran (aucun fichier vidéo téléchargé hors écran, poster seul avant), pause hors écran/onglet caché, bouton Pause/Lecture accessible (changer de trailer en pause reste en pause sur le nouveau poster), respect de `prefers-reduced-motion` (poster seul, lecture manuelle possible) sans désactiver l’auto par défaut.
- **Vérité catalogue** : Récents et compteurs ARENA/STUDIO réparés (les lancements externes PLAY sont enfin enregistrés localement) ; filtre Simulation inclut TAILFIN ; recherche « WORLD » trouve PAU/WORLD OVERDRIVE ; badges de version périmés retirés (trailers, brand, share) ; BLAZE ZERO déchiffré (contenu exact renvoyé à la page auteur, aucun chiffre périmé) ; ASTEROID BELT étiqueté prototype/statut laboratoire dans PLAY ; REDLINE : libellé d’ouverture du parachute neutralisé (« à décider en vol »), sans trancher l’arbitrage.
- **PWA/partage/SEO/a11y** : Service Worker en précache léger (noyau coque/CSS/JS obligatoire pour déclarer le portail prêt hors connexion, posters/pages share tolérants), cache runtime réponses OK seulement, vidéos/Range en réseau direct jamais en cache, page `offline.html` en `noindex`, poster game-dock ajouté ; pages share : `og:image` JPEG poster existant (540×675, libellé « poster du trailer ») au lieu du SVG ignoré par plusieurs réseaux — limite : pas de PNG 1200×630 par production sans route binaire, l’accueil garde `social.png` 1200×630 et la carte PNG canvas à la demande ; canonical, `robots.txt`, `sitemap.xml`, JSON-LD ; navigation mobile non doublée ; un seul h1, hero après le h1 dans le DOM ; alt/dimensions d’images. EXPLORE : échec de chargement des miniatures réessayé au passage suivant, focus recherche/catégories préservé au re-rendu.
- Préservés : 41 fiches jouables (PLAY 6, EXPLORE 34, Lab REDLINE 1), REDLINE en Lab pas en PLAY, Soutenir PayPal QR de Fred + mention « Facultatif. Le jeu reste gratuit. », manifest `id: "./"`, Install Web, sections PLAY/EXPLORE/ARENA/OFFLINE/STUDIO/Lab.

## V1.7.0 MAGAZINE (lots A+B+C, en production)

- **A — Fiches éditoriales** (`data/editorial.js`, `assets/magazine.js`) : chaque production PLAY (6) et REDLINE en Lab a une fiche pleine largeur — capture ou poster validé en hero (ASTEROID BELT : capture du site d’origine en miniature de présentation étiquetée ; REDLINE : visuel procédural étiqueté « pas une capture du jeu », sans capture validée), accroche, bouton Jouer direct nouvel onglet, contrôles, nouveautés, galerie de captures/visuels étiquetés, Soutenir via PayPal (lien QR de Fred relu depuis le pied de page, facultatif, le jeu reste gratuit) et bouton Installer conditionnel Install Web inchangé.
- **B — Accueil magazine** : vedette WORLD OVERDRIVE pleine largeur du contenu (poster du trailer, accroche, Jouer / Lire la fiche), grandes cartes PLAY avec accroche et badge de dernière note, cartes EXPLORE / Lab / Soutenir plus bas, navigation mobile basse fixe 6 services avec zone sûre (`env(safe-area-inset-bottom)`), en-tête collant.
- **C — Notes de version** : par jeu, relevés datés (1er janvier 2027 fiche magazine ; 30 décembre 2026 menu pause / Soutenir / correctifs connus) avec badges Nouveau / Corrigé / Changé, affichés dans la fiche et en résumé sur la carte.
- Préservés : PLAY / EXPLORE / LAB (REDLINE) / ARENA / OFFLINE / STUDIO, Install Web (`navigator.install`, bouton fiche conditionnel), manifest `id: "./"`, Soutenir pied de page et panneau système. Principes génériques de magazine seulement : aucun texte, visuel ni élément d'identité d'un tiers.
- Tests : `node scripts/magazine.test.cjs` (fiches, dates, badges, visuels présents, manifest id), smoke Playwright mis à jour (hero, fiche, navigation mobile, services, offline).


Portail de jeux web statique, installable et utilisable hors connexion. Aucun serveur applicatif, compte utilisateur ou service backend n'est requis.

**Portail :** https://fff3347.github.io/GAME-DOCK/

## PLAY — productions FFF3347 (liens directs)

Les six productions du catalogue restent dans PLAY, mais s'ouvrent dans un nouvel onglet sur leur propre site GitHub Pages. GAME-DOCK ne copie plus leurs distributions et ne les met plus en cache : chaque lancement utilise ainsi la version publiée sur le site source.

| Production | Dépôt source | Site de lancement |
|---|---|---|
| SQUADRON — Mission Mars | [SQUADRON-Mission-Mars](https://github.com/FFF3347/SQUADRON-Mission-Mars) | [Ouvrir](https://fff3347.github.io/SQUADRON-Mission-Mars/) |
| LOWLIGHT — Worlds | [lowlight-worlds](https://github.com/FFF3347/lowlight-worlds) | [Ouvrir](https://fff3347.github.io/lowlight-worlds/) |
| LOWLIGHT — Asteroid Belt 3D | [LOWLIGHT-ASTEROID-BELT-3D](https://github.com/FFF3347/LOWLIGHT-ASTEROID-BELT-3D) | [Ouvrir](https://fff3347.github.io/LOWLIGHT-ASTEROID-BELT-3D/) |
| PAU OVERDRIVE | [PAU-OVERDRIVE](https://github.com/FFF3347/PAU-OVERDRIVE) | [Ouvrir](https://fff3347.github.io/PAU-OVERDRIVE/) |
| AZURE RUSH | [AZURE-RUSH](https://github.com/FFF3347/AZURE-RUSH) | [Ouvrir](https://fff3347.github.io/AZURE-RUSH/) |
| TAILFIN | [tailfin](https://github.com/FFF3347/tailfin) | [Ouvrir](https://fff3347.github.io/tailfin/) |

## Publications indépendantes

Chaque production est construite et publiée depuis son propre dépôt GitHub Pages. GAME-DOCK ne synchronise plus leurs fichiers : les liens de PLAY ouvrent le site source dans un nouvel onglet et affichent la version publiée la plus récente.

## Démarrer en local

Depuis la racine du dépôt :

```bash
python3 -m http.server 8000
```

Ouvrir ensuite http://localhost:8000. Un serveur HTTP local est préférable à l'ouverture directe du fichier pour tester les iframes, le Service Worker et les fonctions hors connexion.

## Structure du dépôt

- `index.html` : coque du portail.
- `assets/` : styles, scripts, identité visuelle, captures validées et trailers Batocera (`assets/trailers/`, vidéos web mobile + posters).
- `data/games.js` : catalogue PLAY et projets externes.
- `scripts/` : tests, scénarios navigateur et script de release (`release.py`).
- `.github/workflows/` : contrôles qualité et publication du portail.
- `docs/` : documentation d'architecture et d'exploitation.

## Services du portail

- **PLAY** : catalogue des six productions personnelles, filtres et liens directs ouverts dans un nouvel onglet ; aucun jeu personnel n'est chargé dans le lecteur intégré.
- **Trailers Batocera** (V1.6.59) : aperçu vidéo au focus de chaque production, rail de vignettes tactiles, lecture muette en boucle, bouton Son, bouton JOUER, pause hors écran.
- **Partage OG** (V1.6.60) : une page de partage par production personnelle (`share/<production>.html`) avec métadonnées Open Graph/Twitter et image dédiée 1200×630 générée par code (`assets/og/<production>.svg`, `scripts/generate-og.py`, aucun asset copié) ; bouton « 📤 Partager » dans les Trailers qui génère sur l’appareil une carte postale PNG 1200×630 (canvas) et la partage avec le lien, ou la télécharge en repli. Limite honnête : certains réseaux n’affichent pas les `og:image` SVG, d’où la carte PNG générée à la demande ; aucun binaire n’est ajouté au dépôt.
- **Panneau système** (V1.6.62) : bouton « ☰ Système » dans l’en-tête, menu plein écran original inspiré des menus pause (onglets Catalogue / Contrôles / Réglages / Sortie, actions permanentes « ▶ Reprendre » mis en avant et « ← Retour » en bas, résumé de session local). Les réglages pilotent les contrôles existants (musique d’ambiance, mode famille, mode TV, profils, installation, hors connexion) ; la Sortie est honnête : aucun compte ni session à fermer, crédits et licences accessibles. Aucun asset ni texte copié d’un autre jeu.
- **Captures et visuels** (V1.6.63) : chaque fiche PLAY et EXPLORE affiche une image étiquetée. PLAY : 6/6 réelles (capture Squadron, posters des trailers WORLD OVERDRIVE, AZURE-RUSH, LOWLIGHT, Tailfin, capture ASTEROID BELT réalisée par GAME-DOCK). EXPLORE : 33/34 réelles — 4 images officielles MIT chargées depuis le dépôt d’origine épinglé (Rolling Start, SWINGVERSE, OPEN SHANSHUI, SPRITE STACKING) et 29 captures réalisées par GAME-DOCK le 28 décembre 2026 sur les sites d’origine, réduites en miniatures de présentation étiquetées avec leur source (`assets/shots-data.js`, chargé à la demande) ; aucun asset de jeu réutilisé dans le portail. DUCK SIMULATOR répondait 404 le 28 décembre 2026 : visuel procédural conservé et signalé. Quelques captures montrent l’écran d’accueil ou de chargement du jeu quand la partie ne démarrait pas dans le navigateur de capture.
- **EXPLORE** (V1.6.63) : 34 fiches de projets externes, liens uniquement vers les sites d’origine, classées en 6 catégories filtrables avec recherche — Conduite & course (10), Exploration & mondes (6), Action & combat (7), Art & expériences (4), Simulation & vie (4), Réflexion & énigmes (3). Chaque fiche porte un grand bouton « ▶ Jouer / Ouvrir le jeu » bien visible sous son titre, ouvrant le site d’origine dans un nouvel onglet. Derniers ajouts : SHIFT RIOT — World Tour (V1.6.61), FREUDIX.GAMES et MIETTES (V1.6.63), après Amsterdam Schaatsen (V1.6.53), Super Dario — The Crown Conduit (V1.6.54), BLAZE ZERO (V1.6.55), Mud Wheels (V1.6.56) et Rain Stage VIII — Apex Trails (V1.6.57). Contrôle des liens du catalogue le 28 décembre 2026 : 48 URL externes, 43 en HTTP 200, 2 pages itch.io en 403 anti-bot (BLAZE ZERO, BLAZE FORMULA) et 3 sans réponse au contrôleur automatisé (DUCK SIMULATOR, déjà signalé en 404 lors des captures du 28 décembre, MIETTES et AFTERSHOCK, dont la page a été vérifiée en ligne le même jour) ; aucun lien confirmé mort hors DUCK SIMULATOR.
- **ARENA** : défis locaux et records saisis manuellement, sans classement mondial authentifié.
- **OFFLINE** : mise en cache et téléchargement lorsque le navigateur le permet.
- **Soutien** (V1.6.64) : bouton discret « ♥ Soutenir via PayPal » dans le pied de page d’accueil et dans l’onglet Sortie du panneau système, nouvel onglet. Facultatif. Le jeu reste gratuit.
- **STUDIO** : informations de version, dépôts source, statistiques locales et sauvegarde JSON.
- **LAB** (V1.6.65) : section recréée (en-tête et panneau système) pour les prototypes personnels en test. Première fiche : REDLINE DESCENT V0.4.0 AVION GLB CC0 (six défis), bouton « ▶ Jouer » vers la version fusionnée épinglée au SHA de main, nouvel onglet, visuel étiqueté ; aucun prototype intégré au lecteur ni mis en cache. KIDS reste retirée ; l’ancien lien `#kids` retombe sur PLAY.
- **INSTALL WEB** (V1.6.66) : le bouton « Installer » de l'en-tête appelle directement `navigator.install({manifest})` quand l'API est disponible, sans `manifestId` (le navigateur lit l'id du manifeste ; un id non correspondant provoque une `DataError`). Limite honnête : `navigator.install` n'existe pour l'instant que sur ordinateur, Chrome/Edge 158+ ; ailleurs, repli inchangé — `beforeinstallprompt` sur Android, aide Safari « Partager → Sur l'écran d'accueil » en mobilité tactile. Une annulation (`AbortError`) ne relance aucune pop-up. Les fiches PLAY et LAB portent un mécanisme data-driven `install:{manifest,manifestId?}` (`data/games.js`) : le bouton « Installer » d'une fiche n'apparaît que si un manifeste vérifié est déclaré ET si l'API est disponible ; aucune production propre n'a de manifeste installable aujourd'hui (404 vérifié), donc aucun bouton de fiche n'est visible. Quand une production aura son manifeste, lui donner un `id` distinct du type `/NOM-DU-REPO/` pour éviter les collisions entre applications sous la même origine GitHub Pages ; l'id actuel de GAME-DOCK (`./`) est conservé tel quel, le changer créerait une nouvelle identité d'application.
- Navigation : PLAY, EXPLORE, LAB, ARENA, OFFLINE et STUDIO.

## PWA, données et confidentialité

Le portail est installable via son manifeste et ses icônes. Le Service Worker met en cache les ressources du portail. Les jeux personnels sont hébergés séparément et ne sont pas inclus dans le cache hors connexion de GAME-DOCK. HTTPS ou localhost est nécessaire.

Profils, favoris, historique et préférences restent stockés dans le navigateur. L'export et la restauration JSON sont accessibles depuis STUDIO. Aucun compte, synchronisation en ligne ou collecte distante n'est mis en place par GAME-DOCK.

## Tests et publication

Les tests unitaires et scénarios navigateur sont dans `scripts/`. Le workflow QA contrôle notamment le catalogue, les modèles de services, profils et interactions tactiles, puis exécute des tests Chromium.

Contrôle des liens externes du catalogue (PLAY et EXPLORE), à relancer après chaque ajout de fiche :

```bash
python3 scripts/check-links.py
```

Le script vérifie chaque URL `play`/`repo`/`fork` de `data/games.js`, clés nues (`play:`) ou JSON entre guillemets (`"play":`) ; un 404/410, une erreur DNS/TLS ou un timeout fait échouer le contrôle, les murs anti-bot (401/403/429) sont signalés en avertissement. Dernier contrôle : 28 décembre 2026, 48 URL, 43 en HTTP 200, 2 avertissements 403 anti-bot (pages itch.io BLAZE ZERO et BLAZE FORMULA) et 3 sans réponse au contrôleur automatisé (DUCK SIMULATOR, signalé en 404 lors des captures du 28 décembre ; MIETTES ; AFTERSHOCK, page vérifiée en ligne le même jour).

Le déploiement public est assuré par GitHub Pages depuis `main` (racine).

## Projets externes

EXPLORE regroupe 34 productions tierces, dont SORPASSO (ordinateur de bureau uniquement), RINGS OF CRONUS (clavier, tactile et manette), Amsterdam Schaatsen, Super Dario — The Crown Conduit, SHIFT RIOT — World Tour, FREUDIX.GAMES et MIETTES. Elles sont proposées par liens vers leurs sites d’origine, sans copie, intégration dans le lecteur GAME-DOCK ni mise en cache hors connexion. Le catalogue PLAY présente les six productions personnelles par liens directs ; EXPLORE reste réservé aux projets tiers. Super Dario est un fan game non officiel sans licence de réutilisation : lien externe uniquement, aucun code, visuel, son ou élément d’univers tiers copié.

## Licence et attribution

Le portail GAME-DOCK est distribué sous licence MIT (voir `LICENSE`). Les licences des jeux restent dans leurs dépôts sources respectifs. Les données cartographiques de PAU OVERDRIVE conservent leur attribution OpenStreetMap et leur licence ODbL. Les crédits complémentaires sont accessibles depuis le portail.



## V1.6.21

- EXPLORE : ajout de Swingverse (earthtojake), lien vers le jeu original et son dépôt MIT.

## V1.6.28

- Menus : ajout d'une ambiance Jazz lounge générative, sans fichier musical externe ni dépendance réseau. Activation volontaire via le bouton « Jazz » ; préférence conservée sur l'appareil. La musique s'interrompt pendant le lancement d'un jeu et reprend au retour au portail.

## V1.6.44

- PLAY : les six productions personnelles ouvrent leur site GitHub Pages dans un nouvel onglet.
- Cache : retrait des instantanés TAILFIN, AZURE RUSH et PAU OVERDRIVE du précache du portail ; aucune distribution personnelle n'est désormais chargée dans le lecteur.
- Maintenance : suppression des workflows et scripts qui recopiaient automatiquement les productions dans GAME-DOCK.

## V1.6.45

- PLAY : correction du rendu des cartes externes et des favoris pour les six liens directs.
- Cache : renouvellement du Service Worker et des ressources versionnées.

## V1.6.46

- PLAY : ajout et validation des favoris sur les six fiches externes.
- Cache : renouvellement du Service Worker et des ressources versionnées.

## V1.6.52

- Maintenance : suppression des anciens instantanés `games/` (43 Mo) et des scripts/workflows de synchronisation devenus morts ; PLAY reste en liens directs vers les sites sources.
- Version : source unique via `python3 scripts/release.py X.Y.Z` (index, Service Worker, marqueur offline, README, documentation).
- QA : contrôle hebdomadaire des liens externes EXPLORE/PLAY.
- Licence : portail sous MIT ; retrait du lien EXPLORE ERS — REQUIEM, destination morte.

## V1.6.53

- EXPLORE : ajout d'Amsterdam Schaatsen (Gijs Ooijen), patinage 3D sur les canaux gelés du centre d'Amsterdam reconstruit depuis 3DBAG, Kadaster/PDOK et OpenStreetMap ; lien externe uniquement, ordinateur portable recommandé par le créateur.

## V1.6.54

- EXPLORE : ajout de Super Dario — The Crown Conduit (ChetasLua), plateformer 3D complet en un seul fichier HTML sans ressource externe, promu comme « Super Mario 3D par 6.3 Astra » ; fan game non officiel, lien externe uniquement, aucune licence de réutilisation, aucun asset copié.
- QA : contrôle des liens du catalogue le 26 décembre 2026 (`python3 scripts/check-links.py`) : 41 URL externes, toutes en HTTP 200, dont le jeu et le dépôt Super Dario ; aucun lien mort. PR brouillon n°20 empilée sur les PR n°18 et n°19, fusion dans cet ordre seulement après validation iPhone.

## V1.6.55

- EXPLORE : ajout de BLAZE ZERO (Chapter01), course arcade 3D en machines hover, 5 circuits et 49 machines, boost de sortie de virage, fantôme du meilleur tour et pratique par segments ; lien externe uniquement vers la page publique itch.io, aucune licence de réutilisation identifiée, aucun asset copié.

## V1.6.56

- EXPLORE : ajout de Mud Wheels (alibaisuak), conduite tout-terrain 4x4 dans la forêt d'Alder Ridge, boue, rivières, treuil, météo en direct, solo ou entre amis ; lien externe uniquement vers https://mud-wheels.mindblown.ai/, aucune licence de réutilisation identifiée, aucun asset copié.

## V1.6.57

- EXPLORE : ajout de Rain Stage VIII — Apex Trails, spéciale forestière sous la pluie (SS 08) jouable dans le navigateur ; lien externe uniquement vers https://rain.dhruvsaroha.space, aucune licence de réutilisation identifiée, aucun asset copié. PR brouillon empilée sur la PR n°22 (Mud Wheels), fusion dans cet ordre seulement après validation iPhone.

## V1.6.58

- PLAY : versions des fiches personnelles remises à jour — AZURE RUSH v0.5.0, SQUADRON V3.8, LOWLIGHT Worlds V2.2.1.
- QA : `scripts/check-links.py` couvre désormais les clés JSON entre guillemets (`"play":`, `"repo":`, fiche Swingverse) et le champ `fork:` (Living Trees) ; contrôle du 26 décembre 2026 : 47 URL, toutes en HTTP 200, aucun lien mort.
- Cache : renouvellement du Service Worker et des ressources versionnées (V1.6.58).

## V1.6.59

- Trailers façon Batocera : aperçu vidéo au focus de chaque production (WORLD OVERDRIVE, AZURE-RUSH, SQUADRON, LOWLIGHT, Tailfin, GAME-DOCK), rail de vignettes tactiles, trailer muet en boucle, bouton Son, bouton JOUER, pause hors écran, badge V1.6.59 visible.
- Vidéos web mobile compressées (720×900) avec posters, dans `assets/trailers/`.
- Cache : renouvellement du Service Worker et des ressources versionnées (V1.6.59).

## V1.6.60

- Partage OG : pages `share/` et images `assets/og/` 1200×630 par production personnelle (WORLD OVERDRIVE, AZURE-RUSH, SQUADRON, LOWLIGHT, Tailfin, GAME-DOCK), générées par code (`scripts/generate-og.py`), métadonnées Open Graph/Twitter alignées sur le portail et chaque page de partage ; bouton « 📤 Partager » dans les Trailers (carte postale PNG 1200×630 générée sur l’appareil, partage natif ou téléchargement + lien copié).
- EXPLORE : notice honnête généralisée à toutes les fiches (lien uniquement, aucun fichier copié ni mis en cache, auteur et licence indiqués quand identifiés, sinon signalés non précisés/non identifiés).
- Cache : renouvellement du Service Worker et des ressources versionnées (V1.6.60) ; marqueur offline de `assets/services.js` réaligné (était resté V1.6.56) et assertion smoke réalignée (était restée V1.6.55).

## V1.6.61

- EXPLORE : ajout de SHIFT RIOT — World Tour (@CaffinatedAK), course néon sous la pluie ; lien externe uniquement, aucune licence de réutilisation identifiée, aucun asset copié.
- EXPLORE : catégories et filtres sur l’ensemble des fiches (Conduite & course, Exploration & mondes, Action & combat, Art & expériences, Simulation & vie, Réflexion & énigmes) avec recherche.
- Cache : renouvellement du Service Worker et des ressources versionnées (V1.6.61) ; badge V1.6.61 visible.

## V1.6.62

- Captures/visuels étiquetés sur PLAY (5 réelles, 1 procédurale) et EXPLORE (4 réelles MIT depuis le dépôt d’origine, 30 procédurales signalées).
- Panneau système plein écran depuis l’en-tête (Catalogue / Contrôles / Réglages / Sortie, Reprendre/Retour permanents), branché sur les réglages réels du portail ; badge V1.6.62 visible.
- Cache : renouvellement du Service Worker et des ressources versionnées (V1.6.62), `assets/system-panel.js` ajouté au cache hors connexion.

## V1.6.63

- EXPLORE : grand bouton « ▶ Jouer / Ouvrir le jeu » sur chaque fiche externe, sous le titre, nouvel onglet vers le site d’origine.
- Captures réelles : 29 fiches EXPLORE capturées par GAME-DOCK sur les sites d’origine + ASTEROID BELT (PLAY), miniatures étiquetées source site d’origine, `assets/shots-data.js` chargé à la demande ; DUCK SIMULATOR en 404 le 28/12/2026, visuel procédural conservé.
- Navigation : sections LAB et KIDS retirées (en-tête et panneau système) ; anciens liens #lab et #kids retombent sur PLAY.
- EXPLORE : fiches FREUDIX.GAMES et MIETTES ; MIETTES classée en Conduite & course, lien miettes.jeux. État du catalogue : 34 fiches (Conduite & course 10, Exploration & mondes 6, Action & combat 7, Art & expériences 4, Simulation & vie 4, Réflexion & énigmes 3).
- Mentions « En mobilité » à la place de « sur iPhone ».
- Cache : renouvellement du Service Worker et des ressources versionnées (V1.6.63) ; badge V1.6.63 visible.

## V1.6.64

- Soutien PayPal discret : « ♥ Soutenir via PayPal » en pied de page d’accueil et dans le panneau système (onglet Sortie), lien ouvert dans un nouvel onglet, mention « Facultatif. Le jeu reste gratuit. ».
- Cache : renouvellement du Service Worker et des ressources versionnées (V1.6.64) ; badge V1.6.64 visible.

## Autres projets de FFF3347

- [Parrainages & Bons Plans](https://parrainages-bons-plans.fr/) : codes et liens de parrainage vérifiés, primes, conditions et échéances.
