'use strict';
/* Carte postale de partage : PNG 1200x630 généré par code sur l'appareil
   (canvas), aucun asset copié, aucun binaire dans le dépôt.
   Partage natif (fichier + lien) si disponible, sinon téléchargement
   du PNG et copie du lien de la page share/<slug>.html. */
(function () {
  var SCRIPT_SRC = document.currentScript.src;
  var PRODUCTIONS = {
    'world-overdrive': { bg1: '#06231f', bg2: '#0e4a3a', accent: '#6cf2d5', motif: 'road' },
    'azure-rush': { bg1: '#07263d', bg2: '#0d5a86', accent: '#ff8a2a', motif: 'track' },
    'squadron': { bg1: '#160f24', bg2: '#4a2333', accent: '#e88358', motif: 'mars' },
    'lowlight': { bg1: '#050a1c', bg2: '#16283f', accent: '#7ed2f7', motif: 'stars' },
    'tailfin': { bg1: '#0a2138', bg2: '#2c5d84', accent: '#ffd166', motif: 'plane' },
    'game-dock': { bg1: '#080e18', bg2: '#12314a', accent: '#00e5e5', motif: 'dock' }
  };

  function motif(ctx, kind, accent) {
    ctx.save();
    if (kind === 'road') {
      ctx.fillStyle = '#22303a';
      ctx.beginPath(); ctx.moveTo(470, 630); ctx.lineTo(590, 300); ctx.lineTo(650, 300); ctx.lineTo(820, 630); ctx.fill();
      ctx.fillStyle = 'rgba(244,248,255,.8)';
      ctx.beginPath(); ctx.moveTo(612, 630); ctx.lineTo(622, 300); ctx.lineTo(632, 300); ctx.lineTo(660, 630); ctx.fill();
      ctx.fillStyle = '#0b2e26';
      [[60, 300, 120, 200], [210, 250, 100, 250], [880, 270, 130, 230], [1040, 330, 110, 170]]
        .forEach(function (r) { ctx.fillRect(r[0], r[1], r[2], r[3]); });
      ctx.fillStyle = accent;
      [[50, 300, 120, 240, 190, 300], [200, 250, 260, 200, 320, 250],
       [870, 270, 945, 210, 1020, 270], [1030, 330, 1095, 285, 1160, 330]]
        .forEach(function (t) {
          ctx.beginPath(); ctx.moveTo(t[0], t[1]); ctx.lineTo(t[2], t[3]); ctx.lineTo(t[4], t[5]); ctx.fill();
        });
      ctx.fillStyle = '#ffe9a8'; ctx.beginPath(); ctx.arc(980, 130, 58, 0, 7); ctx.fill();
    } else if (kind === 'track') {
      ctx.strokeStyle = accent; ctx.lineWidth = 64; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(120, 520);
      ctx.bezierCurveTo(300, 300, 520, 560, 700, 380);
      ctx.bezierCurveTo(860, 220, 1020, 180, 1120, 300); ctx.stroke();
      ctx.strokeStyle = '#fff3e0'; ctx.lineWidth = 6; ctx.setLineDash([26, 30]);
      ctx.beginPath(); ctx.moveTo(120, 520);
      ctx.bezierCurveTo(300, 300, 520, 560, 700, 380);
      ctx.bezierCurveTo(860, 220, 1020, 180, 1120, 300); ctx.stroke();
      ctx.setLineDash([]); ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 14;
      [[330, 330, 44], [640, 250, 36], [920, 360, 50]].forEach(function (c) {
        ctx.beginPath(); ctx.arc(c[0], c[1], c[2], 0, 7); ctx.stroke();
      });
      ctx.fillStyle = '#c9f3ff'; ctx.beginPath(); ctx.arc(150, 130, 52, 0, 7); ctx.fill();
    } else if (kind === 'mars') {
      ctx.fillStyle = 'rgba(244,248,255,.85)';
      [[90, 90, 3], [240, 160, 2], [420, 70, 3], [700, 110, 2], [880, 70, 3], [1080, 180, 2], [150, 300, 2], [1020, 420, 3]]
        .forEach(function (s) { ctx.beginPath(); ctx.arc(s[0], s[1], s[2], 0, 7); ctx.fill(); });
      ctx.fillStyle = '#c96a45'; ctx.beginPath(); ctx.arc(920, 300, 190, 0, 7); ctx.fill();
      ctx.fillStyle = '#a9512f';
      ctx.beginPath(); ctx.arc(860, 240, 42, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(990, 360, 30, 0, 7); ctx.fill();
      ctx.fillStyle = accent;
      ctx.beginPath(); ctx.moveTo(300, 430); ctx.lineTo(380, 380); ctx.lineTo(360, 470); ctx.fill();
      ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(395, 405); ctx.lineTo(520, 375); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(390, 440); ctx.lineTo(500, 445); ctx.stroke();
    } else if (kind === 'stars') {
      var pts = [[140, 140], [260, 210], [380, 130], [520, 220], [660, 140], [800, 230], [950, 150]];
      ctx.strokeStyle = accent; ctx.globalAlpha = .65; ctx.lineWidth = 2;
      ctx.beginPath();
      pts.forEach(function (p, i) { if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); });
      ctx.stroke(); ctx.globalAlpha = 1; ctx.fillStyle = '#f4f8ff';
      pts.forEach(function (p) { ctx.beginPath(); ctx.arc(p[0], p[1], 6, 0, 7); ctx.fill(); });
      ctx.fillStyle = '#eaf6ff'; ctx.beginPath(); ctx.arc(1040, 130, 46, 0, 7); ctx.fill();
      ctx.fillStyle = '#0a1830'; ctx.beginPath(); ctx.arc(1022, 118, 40, 0, 7); ctx.fill();
      [['#0d1c2e', 0, 260, 470], ['#10253c', 380, 700, 1020], ['#0d1c2e', 820, 1060, 1200]]
        .forEach(function (m) {
          ctx.fillStyle = m[0];
          ctx.beginPath(); ctx.moveTo(m[1], 630); ctx.lineTo(m[2], m[2] === 700 ? 400 : 450); ctx.lineTo(m[3], 630); ctx.fill();
        });
    } else if (kind === 'plane') {
      ctx.fillStyle = '#173c55';
      ctx.beginPath(); ctx.moveTo(0, 630); ctx.lineTo(300, 360); ctx.lineTo(560, 630); ctx.fill();
      ctx.fillStyle = '#1d4a68';
      ctx.beginPath(); ctx.moveTo(420, 630); ctx.lineTo(760, 320); ctx.lineTo(1100, 630); ctx.fill();
      ctx.fillStyle = '#f4f8ff';
      ctx.beginPath(); ctx.moveTo(700, 375); ctx.lineTo(760, 320); ctx.lineTo(822, 375);
      ctx.lineTo(786, 360); ctx.lineTo(760, 382); ctx.lineTo(734, 360); ctx.fill();
      ctx.fillStyle = accent;
      ctx.save(); ctx.translate(300, 190); ctx.rotate(-0.14);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(190, 26); ctx.lineTo(60, 44);
      ctx.lineTo(30, 90); ctx.lineTo(6, 88); ctx.lineTo(22, 40); ctx.lineTo(-60, 26); ctx.fill();
      ctx.restore();
      ctx.fillStyle = '#ffe9a8'; ctx.beginPath(); ctx.arc(1020, 120, 50, 0, 7); ctx.fill();
    } else { /* dock */
      ctx.strokeStyle = '#1b3b50'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(600, 250, 170, 0, 7); ctx.stroke();
      ctx.beginPath(); ctx.arc(600, 250, 225, 0, 7); ctx.stroke();
      ctx.strokeStyle = accent; ctx.lineWidth = 10;
      ctx.beginPath(); ctx.arc(600, 250, 86, 0, 7); ctx.stroke();
      ctx.fillStyle = accent; ctx.beginPath(); ctx.arc(770, 250, 16, 0, 7); ctx.fill();
      ctx.fillStyle = '#f59e0b'; ctx.beginPath(); ctx.arc(600, 80, 12, 0, 7); ctx.fill();
      for (var i = 0; i < 6; i++) {
        ctx.fillStyle = '#10253c'; ctx.strokeStyle = accent; ctx.lineWidth = 3;
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(150 + i * 160, 430, 120, 84, 16);
        else ctx.rect(150 + i * 160, 430, 120, 84);
        ctx.fill(); ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawCard(item) {
    var p = PRODUCTIONS[item.trailer] || PRODUCTIONS['game-dock'];
    var canvas = document.createElement('canvas');
    canvas.width = 1200; canvas.height = 630;
    var ctx = canvas.getContext('2d');
    var grad = ctx.createLinearGradient(0, 0, 1200, 630);
    grad.addColorStop(0, p.bg1); grad.addColorStop(1, p.bg2);
    ctx.fillStyle = grad; ctx.fillRect(0, 0, 1200, 630);
    motif(ctx, p.motif, p.accent);
    ctx.fillStyle = p.accent;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(64, 52, 440, 44, 22); else ctx.rect(64, 52, 440, 44);
    ctx.fill();
    ctx.fillStyle = '#0b1220'; ctx.textAlign = 'center';
    ctx.font = 'bold 24px system-ui, sans-serif';
    ctx.fillText('JOUABLE DANS LE NAVIGATEUR', 284, 82);
    ctx.textAlign = 'left'; ctx.fillStyle = '#f4f8ff';
    ctx.font = 'bold 92px system-ui, sans-serif';
    ctx.fillText(item.title, 64, 210, 1070);
    ctx.fillStyle = p.accent; ctx.font = '40px system-ui, sans-serif';
    ctx.fillText(item.genre, 68, 272, 1070);
    ctx.fillStyle = 'rgba(244,248,255,.92)'; ctx.font = '30px system-ui, sans-serif';
    ctx.fillText('GAME-DOCK · fff3347.github.io/GAME-DOCK', 64, 586);
    return canvas;
  }

  function sharePageUrl(item) {
    return new URL('../share/' + item.trailer + '.html', SCRIPT_SRC).href
      .replace(/raw\.githack\.com\/FFF3347\/GAME-DOCK\/[0-9a-f]{40}\//,
               'fff3347.github.io/GAME-DOCK/');
  }

  /* Retourne une promesse de message à afficher à l'utilisateur. */
  function share(item) {
    var url = sharePageUrl(item);
    var text = item.title + ' — ' + item.genre + ' · à jouer dans le navigateur via GAME-DOCK';
    var canvas = drawCard(item);
    return new Promise(function (resolve) {
      canvas.toBlob(function (blob) {
        if (!blob) { resolve('Carte postale impossible à générer sur ce navigateur. Lien : ' + url); return; }
        var file = new File([blob], 'game-dock-' + item.trailer + '-1200x630.png', { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          navigator.share({ files: [file], title: item.title + ' · GAME-DOCK', text: text, url: url })
            .then(function () { resolve('Carte postale partagée : ' + item.title + ' (PNG 1200×630 + lien).'); })
            .catch(function (e) {
              resolve(e && e.name === 'AbortError'
                ? 'Partage annulé.'
                : 'Partage natif refusé. Lien de la carte : ' + url);
            });
          return;
        }
        var a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = file.name;
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(url).then(
            function () { resolve('Carte PNG 1200×630 téléchargée, lien de partage copié : ' + url); },
            function () { resolve('Carte PNG 1200×630 téléchargée. Lien de partage : ' + url); });
        } else {
          resolve('Carte PNG 1200×630 téléchargée. Lien de partage : ' + url);
        }
      }, 'image/png');
    });
  }

  window.DockShare = { share: share, drawCard: drawCard };
})();
