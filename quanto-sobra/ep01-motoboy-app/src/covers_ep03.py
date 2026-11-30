import random, pathlib
from chars import place, INK
from chars_ep03 import marta, nelson, bruno
from covers import stroked, html, band
OUT = pathlib.Path(__file__).resolve().parents[2] / "ep03-mei-no-cpf" / "capas"

def scene_bg(W, H, horizon, seed=5):
    r = random.Random(seed)
    s = f'<defs><linearGradient id="sky3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0E1A2E"/><stop offset=".7" stop-color="#1F3556"/><stop offset="1" stop-color="#3F5C7F"/></linearGradient></defs><rect width="{W}" height="{H}" fill="url(#sky3)"/>'
    x = -20
    while x < W:  # prédios de bairro, janelas acesas
        w = r.randint(120, 200); h = r.randint(int(horizon * .35), int(horizon * .8))
        s += f'<rect x="{x}" y="{horizon-h}" width="{w}" height="{h+4}" fill="#16233A" stroke="{INK}" stroke-width="4"/>'
        for wy in range(horizon - h + 20, horizon - 20, 36):
            for wx in range(x + 14, x + w - 24, 30):
                if r.random() < .4: s += f'<rect x="{wx}" y="{wy}" width="14" height="18" fill="#FFD27A" opacity=".85"/>'
        x += w - 4
    s += f'<rect x="0" y="{horizon}" width="{W}" height="{H-horizon}" fill="#22283A"/>'
    return s

def youtube():
    W, H = 1280, 720
    s = scene_bg(W, H, 470)
    s += f'<circle cx="360" cy="400" r="380" fill="#FFD27A" opacity=".10"/>'
    s += place(bruno("b1", mood="worried"), 230, 360, .8)
    s += place(marta("m1"), 640, 280, 1.12)
    s += stroked("MEI NO SEU CPF", 1250, 110, 84, "#FFD400", anchor="end")
    s += stroked("R$ 1.239", 1250, 280, 170, "#FFFFFF", anchor="end")
    s += stroked("EM DÍVIDA QUE VOCÊ", 1250, 352, 52, "#FFFFFF", anchor="end")
    s += stroked("NUNCA ABRIU?", 1250, 410, 52, "#FFFFFF", anchor="end")
    s += band(735, 440, 525, 118, "QUANTO SOBRA?", 84)
    s += f'<g transform="rotate(-8 140 90)"><rect x="28" y="40" width="290" height="84" rx="10" fill="#FFD400" stroke="{INK}" stroke-width="6"/>'
    s += f'<text x="173" y="96" font-family="Archivo Black" font-size="30" text-anchor="middle" fill="{INK}">SEM SABER!</text></g>'
    return html(s, W, H), W, H

def vertical():
    W, H = 1080, 1920
    s = scene_bg(W, H, 1200, 8)
    s += f'<rect x="0" y="0" width="{W}" height="900" fill="#0B0A18" opacity=".35"/>'
    s += place(nelson("n2"), 920, 1260, 1.0, flip=True)
    s += place(bruno("b2", mood="worried"), 160, 1270, 1.0)
    s += place(marta("m2"), 540, 1180, 1.6)
    s += f'<g transform="rotate(-4 540 250)"><rect x="300" y="200" width="480" height="86" rx="10" fill="#FFD400" stroke="{INK}" stroke-width="6"/>'
    s += f'<text x="540" y="262" font-family="Archivo Black" font-size="42" text-anchor="middle" fill="{INK}">SEM SABER!</text></g>'
    s += stroked("MEI NO SEU CPF", 540, 420, 112, "#FFD400", anchor="middle")
    s += stroked("R$ 1.239 EM DÍVIDA", 540, 580, 128, "#FFFFFF", anchor="middle")
    s += stroked("QUE VOCÊ NUNCA ABRIU?", 540, 690, 70, "#FFFFFF", anchor="middle")
    s += band(110, 760, 860, 150, "QUANTO SOBRA?", 128)
    return html(s, W, H), W, H

def sheet():
    from chars import extra
    W, H = 1600, 900
    s = f'<rect width="{W}" height="{H}" fill="#F3EEE4"/>'
    for i, (fn, nm, sub) in enumerate([(lambda: marta("s1"), "MARTA, 41", "PROTAGONISTA"),
                                       (lambda: nelson("s2"), "SEU NELSON, 63", "VETERANO · CONTADOR"),
                                       (lambda: bruno("s3"), "BRUNO, 22", "NOVATO · SOBRINHO"),
                                       (lambda: extra("s4", "#8D9AA6"), "SECUNDÁRIOS", "ROSTO BRANCO")]):
        x = 210 + i * 395
        s += f'<rect x="{x-185}" y="40" width="370" height="820" rx="18" fill="#fff" stroke="{INK}" stroke-width="4"/>'
        s += f'<svg x="{x-185}" y="40" width="370" height="820" viewBox="{x-185} 40 370 820" overflow="hidden">' + place(fn(), x, 330, 1.05) + '</svg>'
        s += f'<rect x="{x-185}" y="740" width="370" height="120" fill="{INK}"/>'
        s += stroked(nm, x, 805, 48, "#FFD400", anchor="middle", sw=0)
        s += f'<text x="{x}" y="843" font-family="Archivo Black" font-size="22" fill="#fff" text-anchor="middle">{sub}</text>'
    return html(s, W, H), W, H

if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    for name, fn in [("thumb_youtube_16x9", youtube), ("capa_tiktok_9x16", vertical), ("personagens_model_sheet", sheet)]:
        h, W, H = fn(); (OUT / f"{name}.html").write_text(h); print(name)
