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
  var current = 0, soundOn = false, visible = true;

  root.innerHTML =
    '<div class="bato-head"><h2>🎬 Trailers</h2><span class="bato-badge">V1.6.60 · PARTAGE OG</span></div>' +
    '<div class="bato-stage">' +
      '<video id="bato-video" muted loop playsinline preload="none" aria-label="Trailer du jeu sélectionné"></video>' +
      '<div class="bato-meta"><strong id="bato-title"></strong><span id="bato-genre"></span></div>' +
      '<div class="bato-actions">' +
        '<button id="bato-prev" aria-label="Jeu précédent">◀</button>' +
        '<a id="bato-play" class="action primary" target="_blank" rel="noopener noreferrer">▶ JOUER ↗</a>' +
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
  var thumbs = Array.prototype.slice.call(root.querySelectorAll('.bato-thumb'));

  function select(i, focus) {
    current = (i + ITEMS.length) % ITEMS.length;
    var it = ITEMS[current];
    title.textContent = it.title;
    genre.textContent = it.genre;
    video.poster = base + it.trailer + '.jpg';
    video.src = base + it.trailer + '.mp4';
    video.muted = !soundOn;
    if (it.play) { play.href = it.play; play.hidden = false; } else { play.hidden = true; }
    thumbs.forEach(function (t, j) {
      t.classList.toggle('selected', j === current);
      t.setAttribute('aria-selected', String(j === current));
    });
    if (focus) thumbs[current].focus();
    if (visible) video.play().catch(function () {});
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
  soundBtn.addEventListener('click', function () {
    soundOn = !soundOn;
    video.muted = !soundOn;
    soundBtn.textContent = soundOn ? '🔊 Son' : '🔇 Son';
    soundBtn.setAttribute('aria-pressed', String(soundOn));
    if (soundOn) video.play().catch(function () {});
  });
  root.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') { e.preventDefault(); select(current + 1, true); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); select(current - 1, true); }
  });
  /* Pause hors écran, reprise au retour. */
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      if (visible) video.play().catch(function () {}); else video.pause();
    }, { threshold: 0.25 }).observe(root);
  }
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) video.pause();
    else if (visible) video.play().catch(function () {});
  });

  select(0);
})();
