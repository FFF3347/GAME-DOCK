'use strict';
/* GAME-DOCK V1.7.0 MAGAZINE — lots A (fiches éditoriales), B (accueil magazine),
   C (notes de version). Couche additive : PLAY / EXPLORE / LAB / ARENA / OFFLINE /
   STUDIO, Install Web, manifest id ./ et Soutenir existants sont préservés.
   Le lien Soutenir est relu depuis le pied de page (QR PayPal de Fred déjà
   présent), jamais recopié ici. */
(() => {
  const editorial = window.EDITORIAL || {};
  const productions = [
    ...(window.GAMES || []),
    ...(window.PLAY_EXTERNAL_GAMES || []),
    ...(window.LAB_GAMES || [])
  ];
  const byId = id => productions.find(g => g.id === id);
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const supportHref = () => document.querySelector('footer .support-link')?.href || '';
  const fmtDate = iso => {
    const d = new Date(iso + 'T12:00:00');
    return Number.isNaN(d) ? iso : d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
  };
  const badge = type => '<span class="patch-badge patch-' + esc(type.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')) + '">' + esc(type) + '</span>';
  const latestNote = ed => (ed.patchNotes || [])[0] || null;

  function controlsOf(g) {
    return g.controls || 'Commandes détaillées dans le jeu · En mobilité · Tactile';
  }
  function playLink(g, label) {
    return '<a class="action primary magazine-play" data-recent="' + esc(g.id) + '" target="_blank" rel="noopener noreferrer" href="' + esc(g.play) + '">▶ ' + esc(label || 'Jouer') + ' ↗</a>';
  }
  function supportLink(extraClass) {
    const href = supportHref();
    if (!href) return '';
    return '<a class="magazine-support ' + (extraClass || '') + '" target="_blank" rel="noopener noreferrer" href="' + esc(href) + '" title="Facultatif. Le jeu reste gratuit.">♥ Soutenir via PayPal</a>' +
      '<small class="magazine-support-note">Facultatif. Le jeu reste gratuit.</small>';
  }

  /* ---------- Lot A + C : fiche éditoriale ---------- */
  function ficheHtml(g) {
    const ed = editorial[g.id] || {};
    const title = ed.displayTitle || (g.title + (g.subtitle ? ' ' + g.subtitle : ''));
    const captures = ed.captures || [];
    const hero = captures.length
      ? '<figure class="fiche-hero"><img id="fiche-hero-img" src="' + esc(captures[0].src) + '" alt="' + esc(captures[0].label + ' — ' + title) + '">' +
        '<figcaption id="fiche-hero-label">' + esc(captures[0].label) + '</figcaption></figure>'
      : '<div class="fiche-hero fiche-hero-procedural">' + (window.DockShots ? window.DockShots.html(g).replace('<figcaption>', '<figcaption id="fiche-hero-label">') : '') + '</div>';
    const gallery = captures.length > 1
      ? '<div class="fiche-gallery" role="group" aria-label="Captures et visuels">' + captures.map((c, i) =>
          '<button type="button" class="fiche-thumb' + (i === 0 ? ' selected' : '') + '" data-capture="' + esc(c.src) + '" data-label="' + esc(c.label) + '" aria-pressed="' + (i === 0) + '">' +
          '<img loading="lazy" src="' + esc(c.src) + '" alt=""><span>' + esc(c.label) + '</span></button>').join('') + '</div>'
      : '';
    const nouveautes = (ed.nouveautes || g.features || []).map(n => '<li>' + esc(n) + '</li>').join('');
    const notes = (ed.patchNotes || []).map(n =>
      '<article class="patch-note"><header><time datetime="' + esc(n.date) + '">' + esc(fmtDate(n.date)) + '</time>' +
      '<strong>' + esc(n.version || '') + '</strong></header><ul>' +
      n.items.map(it => '<li>' + badge(it.type) + '<span>' + esc(it.text) + '</span></li>').join('') +
      '</ul></article>').join('');
    return hero +
      '<p class="eyebrow">FICHE ÉDITORIALE · ' + esc(g.category || '') + (ed.versionLabel ? ' · ' + esc(ed.versionLabel) : '') + '</p>' +
      '<h2 class="fiche-title" id="fiche-title">' + esc(title) + '</h2>' +
      '<p class="fiche-hook">' + esc(ed.hook || g.description || g.desc || '') + '</p>' +
      '<p>' + esc(g.description || g.desc || '') + '</p>' +
      '<div class="row fiche-actions">' + playLink(g, 'Jouer maintenant') +
      (window.DockInstall ? window.DockInstall.buttonHtml(g) : '') + supportLink() + '</div>' +
      '<section class="fiche-section"><h3>Contrôles</h3><p>' + esc(controlsOf(g)) + '</p></section>' +
      '<section class="fiche-section"><h3>Nouveautés</h3><ul class="fiche-news">' + nouveautes + '</ul></section>' +
      (gallery ? '<section class="fiche-section"><h3>Captures et visuels</h3>' + gallery + '</section>' : '') +
      '<section class="fiche-section"><h3>Notes de version</h3>' + notes + '</section>';
  }

  function openFiche(id) {
    const g = byId(id);
    const dialog = document.getElementById('details');
    const content = document.getElementById('detailcontent');
    if (!g || !dialog || !content) return false;
    content.innerHTML = ficheHtml(g);
    dialog.setAttribute('aria-labelledby', 'fiche-title');
    if (!dialog.open) dialog.showModal();
    document.getElementById('detailclose')?.focus();
    return true;
  }

  /* ---------- Lot B : accueil magazine ---------- */
  function buildHero() {
    const area = document.getElementById('play-area');
    const g = byId('pau-overdrive');
    if (!area || !g || document.getElementById('magazine-hero')) return;
    const ed = editorial[g.id] || {};
    const note = latestNote(ed);
    const hero = document.createElement('section');
    hero.id = 'magazine-hero';
    hero.className = 'magazine-hero';
    hero.setAttribute('aria-label', 'Production à la une');
    hero.innerHTML =
      '<img class="magazine-hero-img" src="assets/trailers/world-overdrive.jpg" width="540" height="675" fetchpriority="high" decoding="async" alt="Image du jeu · poster du trailer — WORLD OVERDRIVE">' +
      '<div class="magazine-hero-shade"></div>' +
      '<div class="magazine-hero-content">' +
      '<p class="eyebrow">À LA UNE · V1.7.1 OPTIMISÉ</p>' +
      '<h2>' + esc(ed.displayTitle || g.title) + '</h2>' +
      '<p class="magazine-hero-hook">' + esc(ed.hook || g.desc || '') + '</p>' +
      (note ? '<p class="magazine-hero-note">' + badge(note.items[0].type) + ' ' + esc(note.items[0].text) + ' <time datetime="' + esc(note.date) + '">(' + esc(fmtDate(note.date)) + ')</time></p>' : '') +
      '<div class="row magazine-hero-actions">' + playLink(g, 'Jouer') +
      '<button type="button" class="magazine-fiche-btn" data-fiche="' + esc(g.id) + '">Lire la fiche</button></div>' +
      '<a class="magazine-scroll" href="#library-anchor">↓ Bibliothèque PLAY</a>' +
      '</div>';
    const intro=area.querySelector('.intro');if(intro)intro.after(hero);else area.prepend(hero); /* h1 avant h2 dans le DOM, hero remonté visuellement en CSS */
    const library = area.querySelector('.library');
    if (library && !library.id) library.id = 'library-anchor';
  }

  function buildMore() {
    const area = document.getElementById('play-area');
    if (!area || document.getElementById('magazine-more')) return;
    const section = document.createElement('section');
    section.id = 'magazine-more';
    section.className = 'magazine-more';
    section.setAttribute('aria-label', 'Explorer et laboratoire');
    section.innerHTML =
      '<div class="section-head"><h2>Plus loin dans le dock</h2></div>' +
      '<div class="magazine-more-grid">' +
      '<article class="magazine-more-card magazine-more-explore"><p class="eyebrow">EXPLORE</p>' +
      '<h3>' + (window.EXTERNAL_GAMES || []).length + ' productions externes à découvrir</h3><p>Une sélection de jeux créés par d’autres développeurs indépendants, par lien uniquement vers le site d’origine.</p>' +
      '<button type="button" class="primary" data-service="discover">Ouvrir EXPLORE</button></article>' +
      '<article class="magazine-more-card magazine-more-lab"><p class="eyebrow">LAB</p>' +
      '<h3>REDLINE DESCENT en test</h3><p>Prototype wingsuit photoréaliste : départ depuis un avion, sac rouge à rattraper. Preview épinglée, nouvel onglet.</p>' +
      '<div class="row"><button type="button" class="primary" data-service="lab">Ouvrir le Lab</button>' +
      '<button type="button" class="magazine-fiche-btn" data-fiche="redline-descent">Lire la fiche</button></div></article>' +
      '<article class="magazine-more-card magazine-more-support"><p class="eyebrow">SOUTENIR</p>' +
      '<h3>Un coup de pouce au dock</h3><p>Les jeux restent gratuits. Un soutien PayPal aide simplement à continuer.</p>' +
      '<div class="row">' + supportLink('magazine-support-big') + '</div></article>' +
      '</div>';
    area.append(section);
  }

  function buildBottomNav() {
    if (document.getElementById('mobile-nav')) return;
    const items = [['play', 'PLAY'], ['discover', 'EXPLORE'], ['lab', 'LAB'], ['arena', 'ARENA'], ['offline', 'OFFLINE'], ['studio', 'STUDIO']];
    const nav = document.createElement('nav');
    nav.id = 'mobile-nav';
    nav.className = 'mobile-nav';
    nav.setAttribute('aria-label', 'Navigation principale mobile');
    nav.innerHTML = items.map(([name, label]) =>
      '<button type="button" data-service="' + name + '"' + (name === 'play' ? ' aria-current="page"' : '') + '>' + label + '</button>').join('');
    document.body.append(nav);
  }

  /* Grandes cartes PLAY + bouton fiche (réappliqué après chaque rendu du catalogue) */
  function enhanceCards() {
    document.querySelectorAll('#cards .game').forEach(card => {
      if (card.dataset.magazine) return;
      const fav = card.querySelector('[data-fav]');
      const id = fav?.dataset.fav;
      const ed = id && editorial[id];
      if (!ed) return;
      card.dataset.magazine = '1';
      card.classList.add('magazine-card');
      const body = card.querySelector('.game-body');
      const title = card.querySelector('.game-title');
      const note = latestNote(ed);
      if (body && title) {
        const hook = document.createElement('p');
        hook.className = 'magazine-hook';
        hook.textContent = ed.hook || '';
        title.after(hook);
        if (note) {
          const line = document.createElement('p');
          line.className = 'magazine-card-note';
          line.innerHTML = badge(note.items[0].type) + ' <time datetime="' + esc(note.date) + '">' + esc(fmtDate(note.date)) + '</time>';
          hook.after(line);
        }
      }
      const row = card.querySelector('.row');
      if (row && !row.querySelector('[data-fiche]')) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'magazine-fiche-btn';
        btn.dataset.fiche = id;
        btn.textContent = 'Fiche éditoriale';
        row.append(btn);
      }
    });
    /* Fiche aussi depuis le Lab (REDLINE) */
    document.querySelectorAll('[data-lab]').forEach(card => {
      const id = card.dataset.lab;
      if (!editorial[id] || card.querySelector('[data-fiche]')) return;
      const row = card.querySelector('.row');
      if (!row) return;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'magazine-fiche-btn';
      btn.dataset.fiche = id;
      btn.textContent = 'Fiche éditoriale';
      row.append(btn);
    });
  }

  document.addEventListener('click', e => {
    const ficheBtn = e.target.closest('[data-fiche]');
    if (ficheBtn) { openFiche(ficheBtn.dataset.fiche); return; }
    const thumb = e.target.closest('.fiche-thumb');
    if (thumb) {
      const img = document.getElementById('fiche-hero-img');
      const label = document.getElementById('fiche-hero-label');
      if (img) { img.src = thumb.dataset.capture; img.alt = thumb.dataset.label; }
      if (label) label.textContent = thumb.dataset.label;
      document.querySelectorAll('.fiche-thumb').forEach(t => {
        t.classList.toggle('selected', t === thumb);
        t.setAttribute('aria-pressed', String(t === thumb));
      });
    }
  });

  buildHero();
  buildMore();
  buildBottomNav();
  enhanceCards();
  const observer = new MutationObserver(() => enhanceCards());
  const cards = document.getElementById('cards');
  const service = document.getElementById('service-content');
  if (cards) observer.observe(cards, { childList: true });
  if (service) observer.observe(service, { childList: true });

  const wanted = new URLSearchParams(location.search).get('fiche');
  if (wanted && editorial[wanted]) openFiche(wanted);

  window.DockMagazine = { openFiche, version: '1.7.1' };
})();
