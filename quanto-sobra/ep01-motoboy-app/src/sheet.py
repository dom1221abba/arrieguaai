from chars import diego, val, kaua, extra, place, INK
from covers import html, stroked, OUT
W, H = 1600, 900
s = f'<rect width="{W}" height="{H}" fill="#F3EEE4"/>'
for i, (fn, nm, sub) in enumerate([(lambda: diego("s1", phone=False, mood="neutral", look=(0,2)), "DIEGO, 29", "PROTAGONISTA"),
                                   (lambda: val("s2"), "TIO VAL, 56", "VETERANO"),
                                   (lambda: kaua("s3"), "KAUÃ, 20", "NOVATO"),
                                   (lambda: extra("s4"), "SECUNDÁRIOS", "ROSTO BRANCO")]):
    x = 210 + i * 395
    s += f'<rect x="{x-185}" y="40" width="370" height="820" rx="18" fill="#fff" stroke="{INK}" stroke-width="4"/>'
    s += f'<svg x="{x-185}" y="40" width="370" height="820" viewBox="{x-185} 40 370 820" overflow="hidden">' + place(fn(), x, 330, 1.05) + '</svg>'
    s += f'<rect x="{x-185}" y="740" width="370" height="120" fill="{INK}"/>'
    s += stroked(nm, x, 805, 52, "#FFD400", anchor="middle", sw=0)
    s += f'<text x="{x}" y="843" font-family="Archivo Black" font-size="24" fill="#fff" text-anchor="middle">{sub}</text>'
h = html(s, W, H)
(OUT / "personagens_model_sheet.html").write_text(h)
