import random, pathlib
from chars import diego, val, kaua, place, INK
FONTS = pathlib.Path(__file__).resolve().parents[2] / "assets" / "fonts"
OUT = pathlib.Path(__file__).resolve().parents[1] / "capas"

def city(W, H, horizon, seed=3):
    r = random.Random(seed)
    s = f'''<defs>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14122B"/><stop offset=".65" stop-color="#3B2457"/><stop offset="1" stop-color="#7A3A55"/></linearGradient>
<linearGradient id="road" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2A2B3A"/><stop offset="1" stop-color="#101018"/></linearGradient>
<radialGradient id="glow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FF2D2D" stop-opacity=".55"/><stop offset="1" stop-color="#FF2D2D" stop-opacity="0"/></radialGradient>
<radialGradient id="lamp" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FFC768" stop-opacity=".8"/><stop offset="1" stop-color="#FFC768" stop-opacity="0"/></radialGradient>
</defs>
<rect width="{W}" height="{H}" fill="url(#sky)"/>'''
    x = -20
    while x < W:  # prédios
        w = r.randint(90, 180); h = r.randint(int(horizon*.35), int(horizon*.85))
        c = r.choice(["#221C3A", "#2B2246", "#1C1832", "#33264F"])
        s += f'<rect x="{x}" y="{horizon-h}" width="{w}" height="{h+4}" fill="{c}" stroke="{INK}" stroke-width="4"/>'
        for wy in range(horizon-h+20, horizon-20, 34):
            for wx in range(x+14, x+w-24, 30):
                if r.random() < .45:
                    col = r.choice(["#FFD27A", "#FFB547", "#9FD8FF"])
                    s += f'<rect x="{wx}" y="{wy}" width="14" height="18" fill="{col}" opacity=".85"/>'
        x += w - 4
    s += f'<rect x="0" y="{horizon}" width="{W}" height="{H-horizon}" fill="url(#road)"/>'
    for lx in range(80, W, 360):  # postes
        s += f'<rect x="{lx}" y="{horizon-260}" width="10" height="260" fill="#111"/>'
        s += f'<path d="M {lx+5},{horizon-260} q 40,-20 70,0" stroke="#111" stroke-width="10" fill="none"/>'
        s += f'<circle cx="{lx+75}" cy="{horizon-250}" r="70" fill="url(#lamp)"/>'
        s += f'<ellipse cx="{lx+75}" cy="{horizon+60}" rx="26" ry="90" fill="#FFC768" opacity=".18"/>'
    for i in range(0, W, 110):  # faixas/reflexos no asfalto molhado
        s += f'<rect x="{i}" y="{horizon+ (H-horizon)*.55}" width="60" height="8" fill="#E8E8E8" opacity=".5"/>'
    for _ in range(int(W*H/5200)):  # chuva
        rx, ry = r.randint(0, W), r.randint(0, H); L = r.randint(18, 40)
        s += f'<line x1="{rx}" y1="{ry}" x2="{rx-L*.35}" y2="{ry+L}" stroke="#BFD9FF" stroke-width="2" opacity=".35"/>'
    return s

def stroked(txt, x, y, size, fill, font="Anton", sw=None, anchor="start", extra=""):
    sw = sw or size * .12
    return (f'<text x="{x}" y="{y}" font-family="{font}" font-size="{size}" text-anchor="{anchor}" fill="{fill}" '
            f'stroke="{INK}" stroke-width="{sw}" paint-order="stroke" stroke-linejoin="round" {extra}>{txt}</text>')

def html(svg, W, H):
    ff = "".join(f"@font-face{{font-family:'{n}';src:url('file://{FONTS}/{f}')}}" for n, f in
                 [("Anton", "Anton.ttf"), ("Bebas Neue", "BebasNeue.ttf"), ("Archivo Black", "ArchivoBlack.ttf"), ("Permanent Marker", "PermanentMarker.ttf")])
    return f'<!doctype html><html><head><meta charset="utf-8"><style>{ff}html,body{{margin:0;background:#000}}</style></head><body><svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">{svg}</svg></body></html>'

def band(x, y, w, h, txt, size, rot=-3):
    return (f'<g transform="rotate({rot} {x+w/2} {y+h/2})"><rect x="{x+8}" y="{y+10}" width="{w}" height="{h}" fill="{INK}"/>'
            f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="#E10600" stroke="{INK}" stroke-width="6"/>'
            + stroked(txt, x + w/2, y + h*.80, size, "#fff", anchor="middle", sw=size*.08) + '</g>')

def youtube():
    W, H = 1280, 720
    s = city(W, H, 470)
    s += f'<circle cx="390" cy="420" r="420" fill="url(#glow)"/>'
    s += place(val("v1"), 140, 300, .78)
    s += place(kaua("k1"), 655, 330, .72, flip=True)
    s += place(diego("d1"), 420, 250, 1.12)
    # textos (lado direito)
    s += stroked("MOTOBOY DE APP", 1250, 118, 92, "#FFD400", anchor="end")
    s += stroked("R$ 7.200", 1250, 290, 172, "#FFFFFF", anchor="end", extra='style="letter-spacing:2px"')
    s += stroked("POR MÊS?", 1250, 372, 74, "#FFFFFF", anchor="end")
    s += band(735, 430, 525, 118, "QUANTO SOBRA?", 84)
    # selo
    s += f'<g transform="rotate(-8 140 90)"><rect x="28" y="40" width="290" height="84" rx="10" fill="#FFD400" stroke="{INK}" stroke-width="6"/>'
    s += f'<text x="173" y="96" font-family="Archivo Black" font-size="32" text-anchor="middle" fill="{INK}">LARGOU A CLT</text></g>'
    return html(s, W, H), W, H

def vertical():
    W, H = 1080, 1920
    s = city(W, H, 1200, seed=7)
    s += f'<circle cx="540" cy="1400" r="620" fill="url(#glow)"/>'
    s += place(val("v2"), 190, 1250, 1.05)
    s += place(kaua("k2"), 900, 1275, 1.0, flip=True)
    s += place(diego("d2"), 540, 1180, 1.62)
    # topo com margens seguras (x 70–1010, y 180–860)
    s += f'<rect x="0" y="0" width="{W}" height="900" fill="#0B0A18" opacity=".35"/>'
    s += f'<g transform="rotate(-4 540 250)"><rect x="330" y="200" width="420" height="86" rx="10" fill="#FFD400" stroke="{INK}" stroke-width="6"/>'
    s += f'<text x="540" y="262" font-family="Archivo Black" font-size="44" text-anchor="middle" fill="{INK}">LARGOU A CLT</text></g>'
    s += stroked("MOTOBOY DE APP", 540, 420, 120, "#FFD400", anchor="middle")
    s += stroked("R$ 7.200/MÊS?", 540, 600, 150, "#FFFFFF", anchor="middle")
    s += band(110, 660, 860, 150, "QUANTO SOBRA?", 128)
    return html(s, W, H), W, H

if __name__ == "__main__":
    OUT.mkdir(exist_ok=True)
    for name, fn in [("thumb_youtube_16x9", youtube), ("capa_tiktok_9x16", vertical)]:
        h, W, H = fn()
        (OUT / f"{name}.html").write_text(h)
        print(name, W, H)
