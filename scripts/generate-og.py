#!/usr/bin/env python3
"""Génère les images de partage OG (1200x630, SVG texte) et les pages
share/<slug>.html de chaque production personnelle de GAME-DOCK.

Aucun asset copié : tout est dessiné par code (formes simples, couleurs
de chaque production). Relancer après tout changement de titre/accroche :

    python3 scripts/generate-og.py

Limite honnête : certains réseaux sociaux n'affichent pas les og:image
en SVG. Le bouton « Partager » du portail génère donc aussi, sur
l'appareil, une carte postale PNG 1200x630 (assets/share.js).
"""
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
BASE = "https://fff3347.github.io/GAME-DOCK"

PRODUCTIONS = [
    dict(slug="world-overdrive", title="WORLD OVERDRIVE",
         genre="Conduite arcade · cartes réelles",
         desc="Conduite arcade sur les vraies rues de Pau et du monde entier, style cartoon, boost et dérive à deux pouces.",
         play="https://fff3347.github.io/PAU-OVERDRIVE/",
         bg1="#06231f", bg2="#0e4a3a", accent="#6cf2d5", motif="road"),
    dict(slug="azure-rush", title="AZURE-RUSH",
         genre="Course arcade · piste jouet",
         desc="Course arcade 3D façon piste jouet orange : rings, loopings, fantôme et médailles sur cinq ambiances insulaires.",
         play="https://fff3347.github.io/AZURE-RUSH/",
         bg1="#07263d", bg2="#0d5a86", accent="#ff8a2a", motif="track"),
    dict(slug="squadron", title="SQUADRON",
         genre="Shoot-em-up · Mission Mars",
         desc="Six missions à travers le système solaire : Mars, Europa, la Lune, Titan, Io et Encelade, boss à la clé.",
         play="https://fff3347.github.io/SQUADRON-Mission-Mars/",
         bg1="#160f24", bg2="#4a2333", accent="#e88358", motif="mars"),
    dict(slug="lowlight", title="LOWLIGHT Worlds",
         genre="Exploration · constellations réelles",
         desc="Treize univers de vol procéduraux sous de vraies constellations, orientées comme le ciel de Pau.",
         play="https://fff3347.github.io/lowlight-worlds/",
         bg1="#050a1c", bg2="#16283f", accent="#7ed2f7", motif="stars"),
    dict(slug="tailfin", title="Tailfin",
         genre="Simulateur de vol · Pau et Pyrénées",
         desc="Simulateur de vol dans le navigateur : Pau, les Pyrénées, la météo du moment et quatre avions.",
         play="https://fff3347.github.io/tailfin/",
         bg1="#0a2138", bg2="#2c5d84", accent="#ffd166", motif="plane"),
    dict(slug="game-dock", title="GAME-DOCK",
         genre="Le portail · tes jeux, un seul dock",
         desc="Un port d'attache. Des mondes à explorer. Les productions de FFF3347 et une sélection EXPLORE, dans le navigateur.",
         play=BASE + "/",
         bg1="#080e18", bg2="#12314a", accent="#00e5e5", motif="dock"),
]


def motif(kind, accent):
    if kind == "road":  # route en perspective + bâtiments cartoon
        return (
            '<polygon points="470,630 590,300 650,300 820,630" fill="#22303a"/>'
            '<polygon points="612,630 622,300 632,300 660,630" fill="#f4f8ff" opacity=".8"/>'
            '<g fill="#0b2e26"><rect x="60" y="300" width="120" height="200"/>'
            '<rect x="210" y="250" width="100" height="250"/><rect x="880" y="270" width="130" height="230"/>'
            '<rect x="1040" y="330" width="110" height="170"/></g>'
            f'<g fill="{accent}"><polygon points="50,300 120,240 190,300"/>'
            '<polygon points="200,250 260,200 320,250"/><polygon points="870,270 945,210 1020,270"/>'
            '<polygon points="1030,330 1095,285 1160,330"/></g>'
            '<circle cx="980" cy="130" r="58" fill="#ffe9a8"/>'
        )
    if kind == "track":  # piste jouet orange en boucle + rings
        return (
            '<path d="M120 520 C 300 300, 520 560, 700 380 S 1020 180, 1120 300" '
            f'fill="none" stroke="{accent}" stroke-width="64" stroke-linecap="round"/>'
            '<path d="M120 520 C 300 300, 520 560, 700 380 S 1020 180, 1120 300" '
            'fill="none" stroke="#fff3e0" stroke-width="6" stroke-dasharray="26 30"/>'
            '<g fill="none" stroke="#ffd166" stroke-width="14">'
            '<circle cx="330" cy="330" r="44"/><circle cx="640" cy="250" r="36"/>'
            '<circle cx="920" cy="360" r="50"/></g>'
            '<circle cx="150" cy="130" r="52" fill="#c9f3ff"/>'
        )
    if kind == "mars":  # planète Mars + étoiles + vaisseau
        stars = "".join(
            f'<circle cx="{x}" cy="{y}" r="{r}" fill="#f4f8ff" opacity=".8"/>'
            for x, y, r in [(90, 90, 3), (240, 160, 2), (420, 70, 3), (700, 110, 2),
                            (880, 70, 3), (1080, 180, 2), (150, 300, 2), (1020, 420, 3)])
        return (
            stars
            + '<circle cx="920" cy="300" r="190" fill="#c96a45"/>'
            '<circle cx="860" cy="240" r="42" fill="#a9512f"/><circle cx="990" cy="360" r="30" fill="#a9512f"/>'
            '<circle cx="920" cy="300" r="190" fill="none" stroke="#e8ad7b" stroke-width="4" opacity=".6"/>'
            f'<polygon points="300,430 380,380 360,470" fill="{accent}"/>'
            '<polygon points="300,430 250,455 330,465" fill="#f4f8ff"/>'
            '<g stroke="#ffd166" stroke-width="6" stroke-linecap="round">'
            '<path d="M395 405 L520 375"/><path d="M390 440 L500 445"/></g>'
        )
    if kind == "stars":  # constellations + lune + montagnes
        pts = [(140, 140), (260, 210), (380, 130), (520, 220), (660, 140), (800, 230), (950, 150)]
        lines = "".join(
            f'<path d="M{x1} {y1} L{x2} {y2}" stroke="{accent}" stroke-width="2" opacity=".65"/>'
            for (x1, y1), (x2, y2) in zip(pts, pts[1:]))
        dots = "".join(f'<circle cx="{x}" cy="{y}" r="6" fill="#f4f8ff"/>' for x, y in pts)
        return (
            lines + dots
            + '<circle cx="1040" cy="130" r="46" fill="#eaf6ff"/>'
            '<circle cx="1022" cy="118" r="40" fill="#0a1830"/>'
            '<polygon points="0,630 260,430 470,630" fill="#0d1c2e"/>'
            '<polygon points="380,630 700,400 1020,630" fill="#10253c"/>'
            '<polygon points="820,630 1060,470 1200,630" fill="#0d1c2e"/>'
        )
    if kind == "plane":  # Pyrénées + avion stylisé
        return (
            '<polygon points="0,630 300,360 560,630" fill="#173c55"/>'
            '<polygon points="420,630 760,320 1100,630" fill="#1d4a68"/>'
            '<polygon points="900,630 1080,450 1200,630" fill="#173c55"/>'
            '<g fill="#f4f8ff"><polygon points="700,375 760,320 822,375 786,360 760,382 734,360"/>'
            '<polygon points="252,405 300,360 350,405 322,392 300,412 278,392"/></g>'
            f'<g transform="translate(300 190) rotate(-8)"><polygon points="0,0 190,26 60,44 30,90 6,88 22,40 -60,26" fill="{accent}"/></g>'
            '<circle cx="1020" cy="120" r="50" fill="#ffe9a8"/>'
        )
    # dock : anneaux orbitaux + tuiles de jeux
    tiles = "".join(
        f'<rect x="{150 + i * 160}" y="430" width="120" height="84" rx="16" '
        f'fill="#10253c" stroke="{accent}" stroke-width="3"/>'
        for i in range(6))
    return (
        '<g fill="none" stroke="#1b3b50" stroke-width="3">'
        '<circle cx="600" cy="250" r="170"/><circle cx="600" cy="250" r="225"/></g>'
        f'<circle cx="600" cy="250" r="86" fill="none" stroke="{accent}" stroke-width="10"/>'
        f'<circle cx="770" cy="250" r="16" fill="{accent}"/><circle cx="600" cy="80" r="12" fill="#f59e0b"/>'
        + tiles
    )


def svg(p):
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630">
<defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
<stop offset="0" stop-color="{p['bg1']}"/><stop offset="1" stop-color="{p['bg2']}"/>
</linearGradient></defs>
<rect width="1200" height="630" fill="url(#bg)"/>
{motif(p['motif'], p['accent'])}
<rect x="64" y="52" width="440" height="44" rx="22" fill="{p['accent']}"/>
<text x="284" y="82" text-anchor="middle" font-family="DejaVu Sans, sans-serif" font-size="24" font-weight="bold" fill="#0b1220">JOUABLE DANS LE NAVIGATEUR</text>
<text x="64" y="210" font-family="DejaVu Sans, sans-serif" font-size="92" font-weight="bold" fill="#f4f8ff">{p['title']}</text>
<text x="68" y="272" font-family="DejaVu Sans, sans-serif" font-size="40" fill="{p['accent']}">{p['genre']}</text>
<text x="64" y="586" font-family="DejaVu Sans, sans-serif" font-size="30" fill="#f4f8ff" opacity=".92">GAME-DOCK · fff3347.github.io/GAME-DOCK</text>
</svg>
'''


def share_page(p):
    img = f"{BASE}/assets/og/{p['slug']}.svg"
    url = f"{BASE}/share/{p['slug']}.html"
    title = f"{p['title']} — {p['genre']} · GAME-DOCK"
    return f'''<!doctype html>
<html lang="fr"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#080e18">
<meta name="description" content="{p['desc']}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="GAME-DOCK">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{p['desc']}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{img}">
<meta property="og:image:type" content="image/svg+xml">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Carte de partage {p['title']} — {p['genre']}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{title}">
<meta name="twitter:description" content="{p['desc']}">
<meta name="twitter:image" content="{img}">
<link rel="canonical" href="{url}">
<link rel="icon" href="../assets/brand/app-icon.svg" type="image/svg+xml">
<title>{title}</title>
<style>
body{{margin:0;background:#080e18;color:#f4f8ff;font-family:system-ui,sans-serif}}
main{{max-width:760px;margin:0 auto;padding:20px 16px 40px}}
img.card{{width:100%;height:auto;border-radius:18px;border:1px solid rgba(255,255,255,.16)}}
h1{{font-size:clamp(1.8rem,6vw,2.6rem);margin:.7em 0 .2em}}
.genre{{color:{p['accent']};font-weight:700;margin:0 0 1em}}
.row{{display:flex;gap:.7rem;flex-wrap:wrap;margin:1.4em 0}}
a.btn{{display:inline-block;padding:14px 22px;border-radius:14px;font-weight:800;text-decoration:none}}
a.play{{background:{p['accent']};color:#0b1220}}
a.back{{border:1px solid rgba(255,255,255,.35);color:#f4f8ff}}
.hint{{opacity:.75;font-size:.92rem}}
</style></head>
<body><main>
<img class="card" src="../assets/og/{p['slug']}.svg" alt="Carte de partage {p['title']} — {p['genre']}" width="1200" height="630">
<h1>{p['title']}</h1>
<p class="genre">{p['genre']}</p>
<p>{p['desc']}</p>
<div class="row"><a class="btn play" href="{p['play']}" target="_blank" rel="noopener noreferrer">▶ JOUER ↗</a>
<a class="btn back" href="../">← Retour au GAME-DOCK</a></div>
<p class="hint">Carte de partage générée par code (1200×630, aucun asset copié) · GAME-DOCK V1.6.60 · PARTAGE OG</p>
</main></body></html>
'''


def main():
    (ROOT / "assets" / "og").mkdir(parents=True, exist_ok=True)
    (ROOT / "share").mkdir(parents=True, exist_ok=True)
    for p in PRODUCTIONS:
        (ROOT / "assets" / "og" / f"{p['slug']}.svg").write_text(svg(p), encoding="utf-8")
        (ROOT / "share" / f"{p['slug']}.html").write_text(share_page(p), encoding="utf-8")
        print("og:", p["slug"])


if __name__ == "__main__":
    main()
