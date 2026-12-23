# GAME-DOCK — V1.6.44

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

## Synchronisation automatique

Quatre workflows GitHub Actions surveillent les six dépôts sources :

| Workflow | Source(s) | Fréquence |
|---|---|---|
| Sync SQUADRON / LOWLIGHT | SQUADRON, LOWLIGHT Worlds, Asteroid Belt 3D | Toutes les 15 min |
| Sync PAU OVERDRIVE | PAU OVERDRIVE | Toutes les 15 min |
| Sync TAILFIN | TAILFIN | Toutes les 15 min |
| Sync AZURE RUSH | AZURE RUSH | Toutes les 15 min |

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

- **PLAY** : catalogue, favoris, historique, filtres et lecteur intégré ; la permission WebGPU est explicitement transmise à TAILFIN.
- **EXPLORE** : sélection de projets externes, proposés par liens uniquement ; destinations revues, avec correction du lien BLACK RAIN / REQUIEM.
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

EXPLORE regroupe les productions tierces, dont SORPASSO (ordinateur de bureau uniquement) et RINGS OF CRONUS (clavier, tactile et manette). Elles sont proposées par liens vers leurs sites d’origine, sans copie, intégration dans le lecteur GAME-DOCK ni mise en cache hors connexion. Le catalogue PLAY reste réservé aux six jeux développés dans les dépôts personnels.

## Licence et attribution

Les licences des jeux restent dans leurs répertoires respectifs. Les données cartographiques de PAU OVERDRIVE conservent leur attribution OpenStreetMap et leur licence ODbL. Les crédits complémentaires sont accessibles depuis le portail.


## Synchronisation des projets personnels
PAU OVERDRIVE est importé automatiquement depuis FFF3347/PAU-OVERDRIVE (branche main) toutes les 15 minutes et à la demande via GitHub Actions. L'import vérifie le snapshot OSM, reconstruit la distribution autonome, exécute les tests de modèle et renouvelle le cache hors connexion. Le commit source importé est conservé dans games/pau-overdrive/source-commit.txt. Les projets externes restent de simples liens ; cette synchronisation concerne uniquement les dépôts personnels explicitement configurés.

## V1.6.21
- EXPLORE : ajout de Swingverse (earthtojake), lien vers le jeu original et son dépôt MIT.


## V1.6.28
- Menus : ajout d'une ambiance Jazz lounge générative, sans fichier musical externe ni dépendance réseau. Activation volontaire via le bouton « Jazz » ; préférence conservée sur l'appareil. La musique s'interrompt pendant le lancement d'un jeu et reprend au retour au portail.


## Synchronisation automatique des jeux PLAY
SQUADRON — Mission Mars, LOWLIGHT — Worlds et LOWLIGHT — Asteroid Belt 3D sont synchronisés depuis leurs dépôts source (branche main) toutes les 15 minutes et à la demande via GitHub Actions. Chaque import vérifie le commit source, copie le HTML autonome et sa licence MIT, puis renouvelle la version du portail et le cache hors connexion. Les commits importés sont conservés dans `games/<jeu>/source-commit.txt`. Les six dépôts sources sont publics au 23 décembre 2026 : les workflows de synchronisation n'ont donc pas besoin de secret d'accès.


## Contrôle de cohérence — 23 décembre 2026

- Les six distributions PLAY ont été comparées à la tête de leur dépôt source : les six marqueurs `source-commit.txt` correspondent aux derniers commits observés.
- Les workflows surveillent les six sources ; les synchronisations sont déclenchables manuellement depuis GitHub Actions.
- Le détail des commits vérifiés, des règles d'import et des limites de validation est conservé dans [le rapport d'audit](docs/AUDIT-2026-12-23.md).
