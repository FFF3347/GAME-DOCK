'use strict';
/* Aperçu vidéo façon Batocera : le jeu sélectionné joue son trailer. */
(function () {
  var ITEMS = [
    { id: 'game-dock', title: 'GAME-DOCK', genre: 'Le portail · tes jeux, un seul dock', trailer: 'game-dock', play: null },
    { id: 'pau-overdrive', title: 'WORLD OVERDRIVE', genre: 'Conduite arcade · cartes réelles', trailer: 'world-overdrive', play: 'https://fff3347.github.io/PAU-OVERDRIVE/' },
    { id: 'azure-rush', title: 'AZURE-RUSH', genre: 'Course arcade · piste jouet', trailer: 'azure-rush', play: 'https://fff3347.github.io/AZURE-RUSH/' },
    { id: 'squadron-mission-mars', title: 'SQUADRON', genre: 'Shoot-em-up · Mission Mars', trailer: 'squadron', play: 'https://fff3347.github.io/SQUADRON-Mission-Mars/' },
    { id: 'lowlight-worlds', title: 'LOWLIGHT Worlds', genre: 'Exploration · constellations réelles', trailer: 'lowlight', play: 'https://fff3347.github.io/lowlight-worlds/' },
    { id: 'tailfin', title: 'Tailfin', genre: 'Simulateur de vol · Pau et Pyrénées', trailer: 'tailfin', play: 'https://fff3347.github.io/tailfin/' }
  ];
  var root = document.getElementById('batocera');
  if (!root) return;
  var base = new URL('trailers/', document.currentScript.src).href;
  var current = 0, soundOn = false, visible = false, loadedTrailer = null;
  var motionQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var reducedMotion = !!(motionQuery && motionQuery.matches);
  /* reduced-motion = pause initiale : poster seul, lecture manuelle possible
     via le bouton Lecture (qui lève cette pause pour la session). */
  var userPaused = reducedMotion;

  root.innerHTML =
    '<div class="bato-head"><h2>🎬 Trailers</h2><span class="bato-badge">Lecture automatique</span></div>' +
    '<div class="bato-stage">' +
      '<video id="bato-video" muted loop playsinline preload="none" width="960" height="600" aria-label="Trailer du jeu sélectionné, lecture automatique muette en boucle, pause possible"></video>' +
      '<div class="bato-meta"><strong id="bato-title"></strong><span id="bato-genre"></span></div>' +
      '<div class="bato-actions">' +
        '<button id="bato-prev" aria-label="Jeu précédent">◀</button>' +
        '<a id="bato-play" class="action primary" target="_blank" rel="noopener noreferrer">▶ JOUER ↗</a>' +
        '<button id="bato-pause" aria-pressed="false" aria-label="Mettre le trailer en pause">⏸ Pause</button>' +
        '<button id="bato-sound" aria-pressed="false">🔇 Son</button>' +
        '<button id="bato-share">📤 Partager</button>' +
        '<button id="bato-next" aria-label="Jeu suivant">▶</button>' +
      '</div>' +
    '</div>' +
    '<p id="bato-share-status" class="bato-share-status" role="status" aria-live="polite"></p>' +
    '<div class="bato-rail" role="tablist" aria-label="Productions">' +
      ITEMS.map(function (it, i) {
        return '<button class="bato-thumb" role="tab" data-i="' + i + '" aria-selected="false">' +
          '<img loading="lazy" alt="" src="' + base + it.trailer + '.jpg">' +
          '<span>' + it.title + '</span></button>';
      }).join('') +
    '</div>';

  var video = root.querySelector('#bato-video');
  var title = root.querySelector('#bato-title');
  var genre = root.querySelector('#bato-genre');
  var play = root.querySelector('#bato-play');
  var soundBtn = root.querySelector('#bato-sound');
  var pauseBtn = root.querySelector('#bato-pause');
  function syncPause(){pauseBtn.textContent=userPaused?'▶ Lecture':'⏸ Pause';pauseBtn.setAttribute('aria-pressed',String(userPaused));pauseBtn.setAttribute('aria-label',userPaused?'Reprendre le trailer':'Mettre le trailer en pause');}
  /* Aucun autoplay (ni attribut, ni dynamique) : la lecture automatique par
     défaut passe uniquement par maybePlay(), quand la section est à l'écran,
     l'onglet visible et ni pause utilisateur ni reduced-motion en cours.
     Le fichier vidéo n'est chargé qu'au moment de jouer : hors écran ou en
     pause, seul le poster est affiché, aucun trailer n'est téléchargé. */
  function loadCurrent(){
    var trailer = ITEMS[current].trailer;
    if (loadedTrailer !== trailer) { loadedTrailer = trailer; video.src = base + trailer + '.mp4'; }
    video.muted = !soundOn;
  }
  function unload(){
    if (loadedTrailer !== null) { loadedTrailer = null; video.removeAttribute('src'); video.load(); }
  }
  function maybePlay(){
    if (!visible || userPaused || document.hidden) return;
    loadCurrent();
    video.play().catch(function () {});
  }
  var thumbs = Array.prototype.slice.call(root.querySelectorAll('.bato-thumb'));

  function select(i, focus) {
    current = (i + ITEMS.length) % ITEMS.length;
    var it = ITEMS[current];
    title.textContent = it.title;
    genre.textContent = it.genre;
    video.poster = base + it.trailer + '.jpg';
    video.muted = !soundOn;
    if (it.play) { play.href = it.play; play.hidden = false; play.dataset.recent = it.id; } else { play.hidden = true; delete play.dataset.recent; }
    thumbs.forEach(function (t, j) {
      t.classList.toggle('selected', j === current);
      t.setAttribute('aria-selected', String(j === current));
    });
    if (focus) thumbs[current].focus();
    /* Pause utilisateur / reduced-motion / hors écran : changer de trailer
       reste en pause sur le nouveau poster, sans charger la vidéo. */
    if (visible && !userPaused && !document.hidden) maybePlay();
    else { video.pause(); unload(); }
  }

  thumbs.forEach(function (t) {
    t.addEventListener('click', function () { select(Number(t.dataset.i)); });
    t.addEventListener('focus', function () { if (Number(t.dataset.i) !== current) select(Number(t.dataset.i)); });
  });
  root.querySelector('#bato-prev').addEventListener('click', function () { select(current - 1); });
  root.querySelector('#bato-next').addEventListener('click', function () { select(current + 1); });
  root.querySelector('#bato-share').addEventListener('click', function () {
    var status = root.querySelector('#bato-share-status');
    status.textContent = 'Génération de la carte postale 1200×630…';
    window.DockShare.share(ITEMS[current]).then(function (msg) { status.textContent = msg; });
  });
  pauseBtn.addEventListener('click', function () {
    userPaused = !userPaused;
    if (userPaused) video.pause();
    else { loadCurrent(); video.play().catch(function () {}); } /* lecture manuelle : autorisée même en reduced-motion */
    syncPause();
  });
  soundBtn.addEventListener('click', function () {
    soundOn = !soundOn;
    video.muted = !soundOn;
    soundBtn.textContent = soundOn ? '🔊 Son' : '🔇 Son';
    soundBtn.setAttribute('aria-pressed', String(soundOn));
    if (soundOn && !userPaused && visible) { loadCurrent(); video.play().catch(function () {}); }
  });
  root.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') { e.preventDefault(); select(current + 1, true); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); select(current - 1, true); }
  });
  /* Pause hors écran, reprise au retour. visible démarre à false : rien ne
     se charge ni ne joue avant le premier passage à l'écran. Sans
     IntersectionObserver, repli : section considérée visible. */
  if (typeof IntersectionObserver === 'function') {
    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      if (visible) maybePlay(); else video.pause();
    }, { threshold: 0.25 }).observe(root);
  } else {
    visible = true;
  }
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) video.pause();
    else maybePlay();
  });
  if (motionQuery && motionQuery.addEventListener) {
    motionQuery.addEventListener('change', function (e) {
      reducedMotion = e.matches;
      if (reducedMotion) { userPaused = true; video.pause(); syncPause(); }
    });
  }

  syncPause();
  select(0); /* trailers automatiques par défaut, à l'arrivée à l'écran seulement */
})();
