import random, pathlib
from chars import place, INK, extra
from chars_ep04 import joana, abilio, leo
from covers import stroked, html, band
OUT = pathlib.Path(__file__).resolve().parents[2] / "ep04-dedetizadora" / "capas"

def bg(W, H, horizon, seed=3):
    r = random.Random(seed)
    s = f'<defs><linearGradient id="sky4" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1B2B1F"/><stop offset=".7" stop-color="#2F4A3A"/><stop offset="1" stop-color="#6A7F5C"/></linearGradient></defs><rect width="{W}" height="{H}" fill="url(#sky4)"/>'
    x = -20
    while x < W:  # casas de bairro com quintal
        w = r.randint(140, 220); h = r.randint(int(horizon * .25), int(horizon * .45))
        s += f'<rect x="{x}" y="{horizon-h}" width="{w}" height="{h}" fill="#8B6B4A" stroke="{INK}" stroke-width="4"/>'
        s += f'<path d="M {x-8},{horizon-h} L {x+w/2},{horizon-h-70} L {x+w+8},{horizon-h} Z" fill="#B5542F" stroke="{INK}" stroke-width="4"/>'
        s += f'<rect x="{x+w*.3}" y="{horizon-h*.6}" width="40" height="46" fill="#FFD27A" opacity=".8"/>'
        x += w + 10
    s += f'<rect x="0" y="{horizon}" width="{W}" height="{H-horizon}" fill="#4F5A3A"/>'
    for _ in range(40):  # praga/ mato
        s += f'<ellipse cx="{r.randint(0,W)}" cy="{r.randint(horizon, H)}" rx="{r.randint(20,50)}" ry="10" fill="#2E3A22" opacity=".6"/>'
    return s

def youtube():
    W, H = 1280, 720
    s = bg(W, H, 470)
    s += place(leo("l1", mood="pain"), 175, 350, .66)
    s += place(joana("j1"), 640, 270, 1.12)
    s += stroked("DEDETIZADORA", 1250, 110, 84, "#FFD400", anchor="end")
    s += stroked("R$ 1.130", 1250, 280, 168, "#FFFFFF", anchor="end")
    s += stroked("DE SOBRA POR MÊS?", 1250, 352, 60, "#FFFFFF", anchor="end")
    s += band(735, 440, 525, 118, "QUANTO SOBRA?", 84)
    s += f'<g transform="rotate(-8 140 90)"><rect x="28" y="40" width="290" height="84" rx="10" fill="#FFD400" stroke="{INK}" stroke-width="6"/>'
    s += f'<text x="173" y="96" font-family="Archivo Black" font-size="30" text-anchor="middle" fill="{INK}">SEM MEI!</text></g>'
    return html(s, W, H), W, H

def vertical():
    W, H = 1080, 1920
    s = bg(W, H, 1200, 6)
    s += f'<rect x="0" y="0" width="{W}" height="900" fill="#0B0A18" opacity=".30"/>'
    s += place(leo("l2", mood="pain"), 170, 1270, 1.0)
    s += place(abilio("a2", mood="stern"), 920, 1270, 1.0, flip=True)
    s += place(joana("j2"), 540, 1180, 1.6)
    s += f'<g transform="rotate(-4 540 250)"><rect x="300" y="200" width="480" height="86" rx="10" fill="#FFD400" stroke="{INK}" stroke-width="6"/>'
    s += f'<text x="540" y="262" font-family="Archivo Black" font-size="42" text-anchor="middle" fill="{INK}">SEM MEI!</text></g>'
    s += stroked("DEDETIZADORA", 540, 420, 112, "#FFD400", anchor="middle")
    s += stroked("R$ 1.130 DE SOBRA?", 540, 590, 130, "#FFFFFF", anchor="middle")
    s += stroked("O RISCO QUE NÃO APARECE NA CONTA", 540, 690, 58, "#FFFFFF", anchor="middle")
    s += band(110, 760, 860, 150, "QUANTO SOBRA?", 128)
    return html(s, W, H), W, H

def sheet():
    W, H = 1600, 900
    s = f'<rect width="{W}" height="{H}" fill="#F3EEE4"/>'
    for i, (fn, nm, sub) in enumerate([(lambda: joana("s1"), "JOANA, 36", "PROTAGONISTA"),
                                       (lambda: abilio("s2"), "SEU ABÍLIO, 58", "VETERANO · 30 ANOS"),
                                       (lambda: leo("s3"), "LÉO, 19", "NOVATO · APRENDIZ"),
                                       (lambda: extra("s4", "#7A8B99"), "SECUNDÁRIOS", "ROSTO BRANCO")]):
        x = 210 + i * 395
        s += f'<rect x="{x-185}" y="40" width="370" height="820" rx="18" fill="#fff" stroke="{INK}" stroke-width="4"/>'
        s += f'<svg x="{x-185}" y="40" width="370" height="820" viewBox="{x-185} 40 370 820" overflow="hidden">' + place(fn(), x, 330, 1.05) + '</svg>'
        s += f'<rect x="{x-185}" y="740" width="370" height="120" fill="{INK}"/>'
        s += stroked(nm, x, 805, 46, "#FFD400", anchor="middle", sw=0)
        s += f'<text x="{x}" y="843" font-family="Archivo Black" font-size="22" fill="#fff" text-anchor="middle">{sub}</text>'
    return html(s, W, H), W, H

if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    for name, fn in [("thumb_youtube_16x9", youtube), ("capa_tiktok_9x16", vertical), ("personagens_model_sheet", sheet)]:
        h, W, H = fn(); (OUT / f"{name}.html").write_text(h); print(name)
