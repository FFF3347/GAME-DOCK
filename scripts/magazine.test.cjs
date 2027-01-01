'use strict';
/* V1.7.0 MAGAZINE — validation des fiches éditoriales (A) et notes (C). */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const sandbox = { window: {} };
vm.createContext(sandbox);
for (const file of ['data/games.js', 'data/editorial.js']) {
  vm.runInContext(fs.readFileSync(path.join(root, file), 'utf8'), sandbox, { filename: file });
}
const { GAMES, PLAY_EXTERNAL_GAMES, LAB_GAMES, EDITORIAL } = sandbox.window;
const productions = [...GAMES, ...PLAY_EXTERNAL_GAMES, ...LAB_GAMES];
const TYPES = new Set(['Nouveau', 'Corrigé', 'Changé']);

assert.equal(productions.length, 7, '6 productions PLAY + REDLINE en Lab');
for (const g of productions) {
  const ed = EDITORIAL[g.id];
  assert.ok(ed, 'fiche éditoriale manquante : ' + g.id);
  assert.ok(ed.hook && ed.hook.length > 30, 'accroche : ' + g.id);
  assert.ok(Array.isArray(ed.nouveautes) && ed.nouveautes.length >= 2, 'nouveautés : ' + g.id);
  assert.ok(Array.isArray(ed.captures), 'captures : ' + g.id);
  for (const c of ed.captures) {
    assert.ok(c.label, 'étiquette visuel : ' + g.id);
    assert.ok(fs.existsSync(path.join(root, c.src)), 'visuel présent dans le dépôt : ' + c.src);
  }
  assert.ok(Array.isArray(ed.patchNotes) && ed.patchNotes.length >= 1, 'notes : ' + g.id);
  let previous = '9999-99-99';
  for (const note of ed.patchNotes) {
    assert.match(note.date, /^\d{4}-\d{2}-\d{2}$/, 'date ISO : ' + g.id);
    assert.ok(note.date <= previous, 'notes triées de la plus récente à la plus ancienne : ' + g.id);
    previous = note.date;
    assert.ok(note.items.length >= 1, 'items : ' + g.id);
    for (const item of note.items) {
      assert.ok(TYPES.has(item.type), 'type Nouveau/Corrigé/Changé : ' + g.id + ' / ' + item.type);
      assert.ok(item.text.length > 20, 'texte de note : ' + g.id);
    }
  }
  assert.ok(g.play.startsWith('https://'), 'lien Jouer direct : ' + g.id);
}
/* Les trois types de badge sont représentés dans l'ensemble. */
const seen = new Set(Object.values(EDITORIAL).flatMap(ed => ed.patchNotes.flatMap(n => n.items.map(i => i.type))));
assert.deepEqual([...seen].sort(), ['Changé', 'Corrigé', 'Nouveau']);
/* Visuels alignés image/note : ASTEROID = capture du site d'origine en
   miniature étiquetée (fichier présent), REDLINE = procédural étiqueté. */
assert.equal(EDITORIAL['lowlight-asteroid-belt-3d'].captures.length, 0); /* miniature embarquée shots-data, aucun binaire nouveau */
assert.match(JSON.stringify(EDITORIAL['lowlight-asteroid-belt-3d'].patchNotes), /capture du site d’origine en miniature de présentation, étiquetée comme telle/);
assert.doesNotMatch(JSON.stringify(EDITORIAL['lowlight-asteroid-belt-3d']), /[Vv]isuel procédural/);
assert.equal(EDITORIAL['redline-descent'].captures.length, 0);
assert.match(JSON.stringify(EDITORIAL['redline-descent'].patchNotes), /Visuel procédural étiqueté « pas une capture du jeu »/);
/* Versions connues seulement dans l'eyebrow, rien d'inventé pour les autres. */
assert.equal(EDITORIAL['azure-rush'].versionLabel, 'V0.6.3');
assert.equal(EDITORIAL['squadron-mission-mars'].versionLabel, 'V3.13');
assert.equal(EDITORIAL['lowlight-worlds'].versionLabel, 'V2.4.1');
assert.equal(EDITORIAL['redline-descent'].versionLabel, 'V0.4.0');
for (const id of ['pau-overdrive', 'lowlight-asteroid-belt-3d', 'tailfin']) {
  assert.equal(EDITORIAL[id].versionLabel, undefined, 'pas de version inventée : ' + id);
}
assert.equal(GAMES.find(g => g.id === 'azure-rush').version, 'V0.6.3');
assert.equal(GAMES.find(g => g.id === 'squadron-mission-mars').version, 'V3.13');
assert.equal(GAMES.find(g => g.id === 'lowlight-worlds').version, 'V2.4.1');
/* Tailfin : Soutenir = fiche GAME-DOCK / PayPal de Fred, pas d'affirmation in-game. */
const tailfinText = JSON.stringify(EDITORIAL['tailfin']);
assert.match(tailfinText, /Soutenir via GAME-DOCK \(PayPal de Fred\)/);
assert.match(tailfinText, /fiche GAME-DOCK via le PayPal de Fred/);
assert.doesNotMatch(tailfinText, /bouton Soutenir via PayPal/);
/* Manifest id préservé, badge version, aucun contenu tiers nommé. */
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'manifest.webmanifest'), 'utf8'));
assert.equal(manifest.id, './');
const index = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
assert.match(index, /V1\.7\.0 · MAGAZINE/);
const magazineJs = fs.readFileSync(path.join(root, 'assets/magazine.js'), 'utf8');
const magazineCss = fs.readFileSync(path.join(root, 'assets/magazine.css'), 'utf8');
const appJs = fs.readFileSync(path.join(root, 'assets/app.js'), 'utf8');
const servicesJs = fs.readFileSync(path.join(root, 'assets/services.js'), 'utf8');
assert.doesNotMatch(index + magazineJs, /nintendo/i);
/* Majeurs relecture : eyebrow versionLabel, aria-labelledby fiche, compteur
   EXPLORE dérivé, hero 100% (pas 100vw), scroll-margin ancre, subtitle fallback. */
assert.match(magazineJs, /ed\.versionLabel/);
assert.doesNotMatch(magazineJs, /esc\(g\.version\)/);
assert.match(magazineJs, /id="fiche-title"/);
assert.match(magazineJs, /setAttribute\('aria-labelledby', 'fiche-title'\)/);
assert.match(index, /<dialog id="details" aria-labelledby="fiche-title">/);
assert.match(magazineJs, /\(window\.EXTERNAL_GAMES \|\| \[\]\)\.length \+ ' productions externes/);
assert.doesNotMatch(magazineJs, /34 productions externes/);
assert.match(magazineCss, /\.magazine-hero\{[^}]*width:100%;/);
assert.doesNotMatch(magazineCss, /100vw/);
assert.match(magazineCss, /#library-anchor\{scroll-margin-top:/);
assert.match(appJs, /\(g\.subtitle\|\|''\)/);
assert.doesNotMatch(appJs, /<small>'\+g\.subtitle\+'</);
assert.match(servicesJs, /g\.subtitle\?' '\+g\.subtitle:''/);
console.log('PASS magazine editorial fiches, patch-note badges/dates, honest captures, manifest id ./');
