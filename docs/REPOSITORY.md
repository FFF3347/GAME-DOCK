# GAME-DOCK — architecture et maintenance

Dernière révision : 24 décembre 2026 — V1.6.54  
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

Le cache courant est `game-dock-v1.6.54`, avec marqueur `offline-ready-v1654`. Le bump de version se fait en une fois avec `python3 scripts/release.py X.Y.Z`. Les ressources versionnées du shell doivent rester alignées avec la version affichée dans `index.html`.

## 4. Workflows

Les workflows de synchronisation qui recopiaient les productions personnelles dans GAME-DOCK ont été supprimés. Chaque dépôt source gère désormais son propre build et son propre déploiement GitHub Pages. GAME-DOCK conserve uniquement les workflows nécessaires à ses contrôles et à sa publication. Le workflow QA ne teste plus que le portail (modèles, profils, smoke Chromium) ; un workflow hebdomadaire contrôle les liens externes du catalogue.

## 5. Fichiers importants

| Chemin | Responsabilité |
|---|---|
| `index.html` | Shell, navigation, lecteur générique et version |
| `data/games.js` | Catalogue PLAY et liens directs |
| `assets/app.js` | Rendu des cartes et ouverture des liens externes |
| `assets/services.js` | Espaces PLAY, EXPLORE, LAB, KIDS, ARENA, OFFLINE et STUDIO |
| `assets/profiles*.js` | Profils, favoris et préférences locales |
| `sw.js` | Cache hors connexion des seules ressources du portail |
| `scripts/*.test.cjs` | Tests ciblés |
| `docs/` | Documentation technique et audits |

Les espaces LAB, KIDS, ARENA, OFFLINE et STUDIO ne doivent pas tenter de lancer les productions externes depuis le lecteur intégré. Les statistiques de lancement restent limitées aux jeux réellement exécutés dans le portail.

## 6. Tests

Depuis la racine du dépôt :

```bash
node scripts/services.test.cjs
node scripts/profiles.test.cjs
```

Le workflow QA ajoute les tests Chromium. Le test `services.test.cjs` vérifie la délégation WebGPU historique du lecteur générique, la présence des six liens directs, l'ouverture en nouvel onglet et l'absence de précache des productions personnelles.

## 7. Licences et sécurité

Le portail GAME-DOCK est sous licence MIT (`LICENSE` à la racine). Les licences et crédits des jeux restent dans leurs dépôts sources respectifs. Ne jamais intégrer de clé API, token ou donnée personnelle dans le portail public. PAU OVERDRIVE conserve ses attributions cartographiques OpenStreetMap sur son site source.
