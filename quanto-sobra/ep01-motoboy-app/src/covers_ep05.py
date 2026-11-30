import random, pathlib
from chars import place, INK
from chars_ep05 import cleide, ze, tiago, jeferson
from covers import stroked, html, band
OUT = pathlib.Path(__file__).resolve().parents[2] / "ep05-conta-de-luz" / "capas"

def bg(W, H, horizon, seed=4):
    r = random.Random(seed)
    s = f'<defs><linearGradient id="sky5" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1A1030"/><stop offset=".7" stop-color="#3A2050"/><stop offset="1" stop-color="#7A3050"/></linearGradient></defs><rect width="{W}" height="{H}" fill="url(#sky5)"/>'
    x = -10
    while x < W:  # casas de bairro com fios no alto
        w = r.randint(130, 200); h = r.randint(int(horizon * .3), int(horizon * .6))
        s += f'<rect x="{x}" y="{horizon-h}" width="{w}" height="{h}" fill="#2A2238" stroke="{INK}" stroke-width="4"/>'
        for wy in range(horizon - h + 20, horizon - 20, 40):
            for wx in range(x + 16, x + w - 26, 36):
                if r.random() < .35: s += f'<rect x="{wx}" y="{wy}" width="14" height="18" fill="#FFD27A" opacity=".8"/>'
        x += w + 6
    s += f'<rect x="0" y="{horizon}" width="{W}" height="{H-horizon}" fill="#1E1A2A"/>'
    for px in range(60, W, 300):  # postes com fios
        s += f'<rect x="{px}" y="{horizon-300}" width="12" height="300" fill="#111"/>'
        s += f'<path d="M {px+6},{horizon-280} Q {px+150},{horizon-230} {px+300},{horizon-280}" stroke="#111" stroke-width="5" fill="none"/>'
    return s

def youtube():
    W, H = 1280, 720
    s = bg(W, H, 470)
    s += place(jeferson("j1"), 170, 380, .6)
    s += place(tiago("t1"), 360, 370, .66)
    s += place(cleide("c1", mood="worried"), 640, 270, 1.12)
    s += stroked("A CONTA DE LUZ", 1250, 110, 84, "#FFD400", anchor="end")
    s += stroked("DOBROU", 1250, 210, 110, "#FFFFFF", anchor="end")
    s += stroked("VOCÊ ESCOLHE:", 1250, 290, 58, "#FFFFFF", anchor="end")
    s += stroked("PAGAR OU LIGAR POR FORA?", 1250, 356, 46, "#FFFFFF", anchor="end")
    s += band(735, 440, 525, 118, "QUANTO SOBRA?", 84)
    s += f'<g transform="rotate(-8 140 90)"><rect x="28" y="40" width="290" height="84" rx="10" fill="#FFD400" stroke="{INK}" stroke-width="6"/>'
    s += f'<text x="173" y="96" font-family="Archivo Black" font-size="24" text-anchor="middle" fill="{INK}">ESCOLHA A OU B</text></g>'
    return html(s, W, H), W, H

def vertical():
    W, H = 1080, 1920
    s = bg(W, H, 1200, 9)
    s += f'<rect x="0" y="0" width="{W}" height="900" fill="#0B0A18" opacity=".30"/>'
    s += place(jeferson("j2"), 160, 1270, .95)
    s += place(ze("z2"), 920, 1270, 1.0, flip=True)
    s += place(cleide("c2", mood="worried"), 540, 1180, 1.6)
    s += f'<g transform="rotate(-4 540 250)"><rect x="300" y="200" width="480" height="86" rx="10" fill="#FFD400" stroke="{INK}" stroke-width="6"/>'
    s += f'<text x="540" y="262" font-family="Archivo Black" font-size="42" text-anchor="middle" fill="{INK}">ESCOLHA A OU B</text></g>'
    s += stroked("A CONTA DE LUZ", 540, 420, 112, "#FFD400", anchor="middle")
    s += stroked("DOBROU. E AGORA?", 540, 580, 120, "#FFFFFF", anchor="middle")
    s += stroked("LIGAR POR FORA OU PAGAR?", 540, 690, 66, "#FFFFFF", anchor="middle")
    s += band(110, 760, 860, 150, "QUANTO SOBRA?", 128)
    return html(s, W, H), W, H

def sheet():
    from chars import extra
    W, H = 1600, 900
    s = f'<rect width="{W}" height="{H}" fill="#F3EEE4"/>'
    for i, (fn, nm, sub) in enumerate([(lambda: cleide("s1"), "CLEIDE, 48", "PROTAGONISTA"),
                                       (lambda: ze("s2"), "SEU ZÉ, 70", "VETERANO · ELETRICISTA"),
                                       (lambda: tiago("s3"), "TIAGO, 19", "NOVATO · NETO"),
                                       (lambda: jeferson("s4"), "JEFERSON", "SECUNDÁRIO · VIZINHO")]):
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
