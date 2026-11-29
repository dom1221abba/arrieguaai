import random, pathlib
from chars import robson, tiao, ryan, place, INK
from covers import stroked, html, band
OUT = pathlib.Path(__file__).resolve().parents[2] / "ep02-pedreiro" / "capas"

def obra(W, H, ground, seed=4):
    r = random.Random(seed)
    s = f'''<defs><linearGradient id="sky2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3E8ED0"/><stop offset=".7" stop-color="#9FD3F2"/><stop offset="1" stop-color="#F7D9A8"/></linearGradient>
<radialGradient id="glow2" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FFB000" stop-opacity=".55"/><stop offset="1" stop-color="#FFB000" stop-opacity="0"/></radialGradient></defs>
<rect width="{W}" height="{H}" fill="url(#sky2)"/>'''
    s += f'<circle cx="{W*.82}" cy="{H*.14}" r="{W*.06}" fill="#FFE27A" opacity=".9"/>'
    # prédio em construção (estrutura de concreto)
    bx, bw = int(W * .05), int(W * .9); floors = 5; fh = int((ground - H * .12) / floors)
    for f in range(floors):
        y = ground - (f + 1) * fh
        s += f'<rect x="{bx}" y="{y}" width="{bw}" height="{int(fh*.16)}" fill="#A8A39A" {B}/>'
        for c in range(6):
            cx = bx + c * (bw - 40) / 5
            s += f'<rect x="{cx}" y="{y+fh*.16}" width="40" height="{fh*.84}" fill="#BDB8AE" {B}/>'
        if f < 2:  # paredes de tijolo nos andares de baixo
            for c in range(5):
                x0 = bx + 40 + c * (bw - 40) / 5; w = (bw - 40) / 5 - 40
                s += f'<rect x="{x0}" y="{y+fh*.16}" width="{w}" height="{fh*.84}" fill="#C0643C" {B}/>'
                for yy in range(int(y + fh * .16) + 18, int(y + fh), 22):
                    s += f'<line x1="{x0}" y1="{yy}" x2="{x0+w}" y2="{yy}" stroke="#8E4426" stroke-width="3"/>'
    # andaime
    ax = int(W * .62)
    for k in range(3):
        s += f'<line x1="{ax+k*90}" y1="{ground}" x2="{ax+k*90}" y2="{ground-fh*3.4}" stroke="#4A6FA5" stroke-width="10"/>'
    for y in range(int(ground - fh * 3.4), ground, int(fh * .7)):
        s += f'<line x1="{ax}" y1="{y}" x2="{ax+180}" y2="{y}" stroke="#4A6FA5" stroke-width="10"/><rect x="{ax-10}" y="{y-12}" width="200" height="12" fill="#8B5A2B"/>'
    s += f'<rect x="0" y="{ground}" width="{W}" height="{H-ground}" fill="#B08B62"/>'
    for _ in range(int(W / 90)):
        x = r.randint(0, W); s += f'<ellipse cx="{x}" cy="{ground+r.randint(20, H-ground)}" rx="{r.randint(20,60)}" ry="8" fill="#8E6E4B" opacity=".6"/>'
    return s

B = f'stroke="{INK}" stroke-width="4" stroke-linejoin="round"'

def youtube():
    W, H = 1280, 720
    s = obra(W, H, 520)
    s += f'<circle cx="410" cy="430" r="430" fill="url(#glow2)"/>'
    s += place(tiao("tt1"), 145, 310, .76)
    s += place(ryan("ry1"), 655, 330, .72, flip=True)
    s += place(robson("rb1", mood="worried"), 420, 270, 1.1)
    s += f'<rect x="700" y="0" width="580" height="720" fill="#000" opacity=".18"/>'
    s += stroked("PEDREIRO AUTÔNOMO", 1255, 110, 80, "#FFD400", anchor="end")
    s += stroked("R$ 10.400", 1255, 280, 158, "#FFFFFF", anchor="end")
    s += stroked("POR MÊS?", 1255, 360, 74, "#FFFFFF", anchor="end")
    s += band(735, 420, 525, 118, "QUANTO SOBRA?", 84)
    s += f'<g transform="rotate(-8 140 90)"><rect x="28" y="40" width="290" height="84" rx="10" fill="#FFD400" stroke="{INK}" stroke-width="6"/>'
    s += f'<text x="173" y="96" font-family="Archivo Black" font-size="32" text-anchor="middle" fill="{INK}">LARGOU A CLT</text></g>'
    return html(s, W, H), W, H

def vertical():
    W, H = 1080, 1920
    s = obra(W, H, 1250, 9)
    s += f'<rect x="0" y="0" width="{W}" height="900" fill="#0B0A18" opacity=".30"/>'
    s += f'<circle cx="540" cy="1420" r="620" fill="url(#glow2)"/>'
    s += place(tiao("tt2"), 190, 1250, 1.05)
    s += place(ryan("ry2"), 900, 1275, 1.0, flip=True)
    s += place(robson("rb2", mood="worried"), 540, 1180, 1.6)
    s += f'<g transform="rotate(-4 540 250)"><rect x="330" y="200" width="420" height="86" rx="10" fill="#FFD400" stroke="{INK}" stroke-width="6"/>'
    s += f'<text x="540" y="262" font-family="Archivo Black" font-size="44" text-anchor="middle" fill="{INK}">LARGOU A CLT</text></g>'
    s += stroked("PEDREIRO AUTÔNOMO", 540, 410, 104, "#FFD400", anchor="middle")
    s += stroked("R$ 10.400/MÊS?", 540, 590, 140, "#FFFFFF", anchor="middle")
    s += band(110, 650, 860, 150, "QUANTO SOBRA?", 128)
    return html(s, W, H), W, H

def sheet():
    from chars import extra
    W, H = 1600, 900
    s = f'<rect width="{W}" height="{H}" fill="#F3EEE4"/>'
    for i, (fn, nm, sub) in enumerate([(lambda: robson("s1", mood="neutral", helmet=False), "ROBSON, 36", "PROTAGONISTA"),
                                       (lambda: tiao("s2"), "MESTRE TIÃO, 62", "VETERANO"),
                                       (lambda: ryan("s3"), "RYAN, 19", "NOVATO"),
                                       (lambda: extra("s4", "#8D6E63"), "SECUNDÁRIOS", "ROSTO BRANCO")]):
        x = 210 + i * 395
        s += f'<rect x="{x-185}" y="40" width="370" height="820" rx="18" fill="#fff" stroke="{INK}" stroke-width="4"/>'
        s += f'<svg x="{x-185}" y="40" width="370" height="820" viewBox="{x-185} 40 370 820" overflow="hidden">' + place(fn(), x, 330, 1.05) + '</svg>'
        s += f'<rect x="{x-185}" y="740" width="370" height="120" fill="{INK}"/>'
        s += stroked(nm, x, 805, 48, "#FFD400", anchor="middle", sw=0)
        s += f'<text x="{x}" y="843" font-family="Archivo Black" font-size="24" fill="#fff" text-anchor="middle">{sub}</text>'
    return html(s, W, H), W, H

if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    for name, fn in [("thumb_youtube_16x9", youtube), ("capa_tiktok_9x16", vertical), ("personagens_model_sheet", sheet)]:
        h, W, H = fn(); (OUT / f"{name}.html").write_text(h); print(name)
