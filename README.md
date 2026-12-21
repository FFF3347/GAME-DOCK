# GAME-DOCK — V1.6.26

Portail de jeux web statique, installable et utilisable hors connexion. Aucun serveur applicatif, compte utilisateur ou service backend n'est requis.

**Portail :** https://fff3347.github.io/GAME-DOCK/

## PLAY — les cinq jeux locaux + jeux externes

RINGS OF CRONUS est proposé comme lien externe vers [son site officiel](https://jasonmichalas.github.io/rings-of-cronus/), avec un accès à son [dépôt GitHub](https://github.com/JasonMichalas/rings-of-cronus). Le jeu prend en charge clavier et écran tactile et requiert WebGL 2. Le jeu reste hébergé par son auteur : aucun fichier n'est copié, intégré ou mis en cache hors connexion. Le README source ne fournit pas de licence générale pour le jeu ; la mention MIT concerne Three.js uniquement. SORPASSO reste également référencé comme jeu externe PC uniquement.

## PLAY — les cinq jeux locaux + SORPASSO externe

SORPASSO est proposé dans PLAY comme expérience externe PC uniquement : [ouvrir sorpasso.club](https://sorpasso.club/). Le jeu reste hébergé par son éditeur ; il n'est ni copié dans le dépôt, ni chargé dans le lecteur intégré, ni mis en cache hors connexion. Le site d'origine affiche un avertissement « Desktop only » sur les appareils mobiles.

## PLAY — les cinq jeux locaux

| Jeu | Dépôt source | Distribution locale |
|---|---|---|
| SQUADRON — Mission Mars | [SQUADRON-Mission-Mars](https://github.com/FFF3347/SQUADRON-Mission-Mars) | `games/squadron-mission-mars/` |
| LOWLIGHT — Worlds | [lowlight-worlds](https://github.com/FFF3347/lowlight-worlds) | `games/lowlight-worlds/` |
| LOWLIGHT — Asteroid Belt 3D | [LOWLIGHT-ASTEROID-BELT-3D](https://github.com/FFF3347/LOWLIGHT-ASTEROID-BELT-3D) | `games/lowlight-asteroid-belt-3d/` |
| PAU OVERDRIVE | [PAU-OVERDRIVE](https://github.com/FFF3347/PAU-OVERDRIVE) | `games/pau-overdrive/` |
| TAILFIN | [tailfin](https://github.com/FFF3347/tailfin) | `games/tailfin/` |

Les dépôts sources sont les références de développement. GAME-DOCK héberge uniquement les distributions destinées au portail. Chaque jeu conserve sa licence et, lorsqu'il est synchronisé automatiquement, un fichier `source-commit.txt` identifie exactement le commit importé.

## Synchronisation automatique

Quatre workflows GitHub Actions surveillent les cinq dépôts sources :

| Workflow | Source(s) | Fréquence |
|---|---|---|
| Sync SQUADRON / LOWLIGHT | SQUADRON, LOWLIGHT Worlds, Asteroid Belt 3D | Toutes les 15 min |
| Sync PAU OVERDRIVE | PAU OVERDRIVE | Toutes les 15 min |
| Sync TAILFIN | TAILFIN | Toutes les 15 min |

Les dépôts sources sont publics : aucun secret d'accès n'est nécessaire. Les workflows vérifient les commits, importent ou reconstruisent uniquement lorsqu'une source évolue, lancent les contrôles prévus puis publient les changements sur `main`. Les horaires sont décalés pour limiter les conflits. Ils peuvent aussi être lancés manuellement depuis l'onglet **Actions**.

Détails des sources, scripts, règles d'import et contrôles : [Documentation technique et maintenance](docs/REPOSITORY.md).

## Démarrer en local

Depuis la racine du dépôt :

```bash
python3 -m http.server 8000
```

Ouvrir ensuite http://localhost:8000. Un serveur HTTP local est préférable à l'ouverture directe du fichier pour tester les iframes, le Service Worker et les fonctions hors connexion.

## Structure du dépôt

- `index.html` : coque du portail.
- `assets/` : styles, scripts, identité visuelle et captures validées.
- `data/games.js` : catalogue PLAY et projets externes.
- `games/<id>/` : distributions locales des jeux et licences.
- `scripts/` : synchronisation, tests et scénarios navigateur.
- `.github/workflows/` : qualité, publication et synchronisation.
- `docs/` : documentation d'architecture et d'exploitation.

## Services du portail

- **PLAY** : catalogue, favoris, historique, filtres et lecteur intégré.
- **EXPLORE** : sélection de projets externes, proposés par liens uniquement.
- **LAB** : prototypes, journal et carnet de test local.
- **KIDS** : sélection famille et commandes simplifiées ; ce n'est pas un contrôle parental.
- **ARENA** : défis locaux et records saisis manuellement, sans classement mondial authentifié.
- **OFFLINE** : mise en cache et téléchargement lorsque le navigateur le permet.
- **STUDIO** : informations de version, dépôts source, statistiques locales et sauvegarde JSON.

## PWA, données et confidentialité

Le portail est installable via son manifeste et ses icônes. Le Service Worker met en cache les ressources du portail et les distributions de jeux après une première connexion réussie. HTTPS ou localhost est nécessaire.

Profils, favoris, historique et préférences restent stockés dans le navigateur. L'export et la restauration JSON sont accessibles depuis STUDIO. Aucun compte, synchronisation en ligne ou collecte distante n'est mis en place par GAME-DOCK.

## Tests et publication

Les tests unitaires et scénarios navigateur sont dans `scripts/`. Le workflow QA contrôle notamment les modèles de services, profils et interactions tactiles, puis exécute des tests Chromium. Les workflows de synchronisation disposent également de leurs propres contrôles avant import/publication.

Le déploiement public est assuré par GitHub Pages depuis `main` (racine).

## Projets externes

Les entrées EXPLORE sont des liens vers des expériences indépendantes. Elles ne sont ni copiées dans le dépôt, ni chargées dans le lecteur GAME-DOCK, ni mises en cache. Les conditions de redistribution sont vérifiées avant toute intégration locale.

## Licence et attribution

Les licences des jeux restent dans leurs répertoires respectifs. Les données cartographiques de PAU OVERDRIVE conservent leur attribution OpenStreetMap et leur licence ODbL. Les crédits complémentaires sont accessibles depuis le portail.


## Synchronisation des projets personnels
PAU OVERDRIVE est importé automatiquement depuis FFF3347/PAU-OVERDRIVE (branche main) toutes les 15 minutes et à la demande via GitHub Actions. L'import vérifie le snapshot OSM, reconstruit la distribution autonome, exécute les tests de modèle et renouvelle le cache hors connexion. Le commit source importé est conservé dans games/pau-overdrive/source-commit.txt. Les projets externes restent de simples liens ; cette synchronisation concerne uniquement les dépôts personnels explicitement configurés.

## V1.6.21
- EXPLORE : ajout de Swingverse (earthtojake), lien vers le jeu original et son dépôt MIT.
