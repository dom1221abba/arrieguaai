"""Elementos gráficos (PIL) — cartão de título, selos, seta, recibo, citação, post-it, tela final."""
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import pathlib
FD = pathlib.Path(__file__).resolve().parents[2] / "assets" / "fonts"
INK = (20, 20, 20, 255); RED = (225, 6, 0, 255); YEL = (255, 212, 0, 255); WHITE = (255, 255, 255, 255)

def F(name, size):
    return ImageFont.truetype(str(FD / {"anton": "Anton.ttf", "black": "ArchivoBlack.ttf", "marker": "PermanentMarker.ttf", "bebas": "BebasNeue.ttf"}[name]), int(size))

def _shadowed(img, off=6, blur=0):
    sh = Image.new("RGBA", (img.width + off * 2 + 10, img.height + off * 2 + 10), (0, 0, 0, 0))
    a = img.split()[3].point(lambda v: int(v * .55))
    blk = Image.new("RGBA", img.size, (0, 0, 0, 255)); blk.putalpha(a)
    sh.paste(blk, (off + 5, off + 5), blk)
    if blur: sh = sh.filter(ImageFilter.GaussianBlur(blur))
    sh.alpha_composite(img, (5, 5))
    return sh

def text_size(font, txt):
    b = font.getbbox(txt); return b[2] - b[0], b[3] - b[1], b

def wrap(font, txt, maxw):
    words, lines, cur = txt.split(), [], ""
    for w in words:
        t = (cur + " " + w).strip()
        if text_size(font, t)[0] <= maxw: cur = t
        else: lines.append(cur); cur = w
    if cur: lines.append(cur)
    return lines

def stroked_text(d, xy, txt, font, fill, sw, anchor="la"):
    d.text(xy, txt, font=font, fill=fill, stroke_width=int(sw), stroke_fill=INK, anchor=anchor)

def title_card(s=1.0, title="MOTOBOY DE APP"):
    W, H = int(820 * s), int(330 * s)
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    stroked_text(d, (W // 2, int(70 * s)), title, F("anton", 92 * s), YEL, 9 * s, "mm")
    d.rectangle([int(20 * s), int(140 * s), W - int(20 * s), int(290 * s)], fill=RED, outline=INK, width=int(7 * s))
    stroked_text(d, (W // 2, int(215 * s)), "QUANTO SOBRA?", F("anton", 118 * s), WHITE, 8 * s, "mm")
    return _shadowed(im, int(8 * s))

def badge(txt, s=1.0, color=YEL, tcolor=INK, maxw=900):
    f = F("black", 34 * s); lines = wrap(f, txt, int(maxw * s))
    lh = int(46 * s); tw = max(text_size(f, l)[0] for l in lines)
    W, H = tw + int(56 * s), lh * len(lines) + int(34 * s)
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle([0, 0, W - 1, H - 1], radius=int(14 * s), fill=color, outline=INK, width=int(6 * s))
    for i, l in enumerate(lines):
        d.text((W // 2, int(17 * s) + lh * i + lh // 2), l, font=f, fill=tcolor, anchor="mm")
    return _shadowed(im, int(6 * s))

def value_arrow(val, label="", s=1.0):
    fv = F("anton", 120 * s); fl = F("black", 30 * s)
    tw, th, _ = text_size(fv, val); lw = text_size(fl, label)[0] if label else 0
    W = max(tw, lw) + int(220 * s); H = int(260 * s)
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    ax = int(20 * s); ay = int(115 * s)
    d.polygon([(ax, ay - 34 * s), (ax + 110 * s, ay - 34 * s), (ax + 110 * s, ay - 70 * s), (ax + 175 * s, ay), (ax + 110 * s, ay + 70 * s), (ax + 110 * s, ay + 34 * s), (ax, ay + 34 * s)],
              fill=RED, outline=INK, width=int(6 * s))
    stroked_text(d, (ax + 195 * s, ay), val, fv, WHITE, 9 * s, "lm")
    if label:
        bx = int(ax + 195 * s); by = int(ay + 78 * s)
        d.rounded_rectangle([bx - 8 * s, by - 6 * s, bx + lw + 16 * s, by + 46 * s], radius=int(8 * s), fill=INK)
        d.text((bx + 4 * s, by + 20 * s), label, font=fl, fill=YEL, anchor="lm")
    return _shadowed(im, int(6 * s))

def receipt(lines, total_label, total_val, s=1.0, title="A CONTA DO DIEGO", hl=-1, width=430):
    """lines: [(rotulo, valor_str, negativo)]"""
    fT = F("anton", 40 * s); fL = F("black", 22 * s); fV = F("black", 24 * s); fTot = F("anton", 44 * s)
    W = int(width * s); lh = int(38 * s); top = int(80 * s)
    H = top + lh * max(len(lines), 1) + int(120 * s)
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    zig = [(0, H - 14 * s)] + [(x, H - (0 if (i % 2) else 14 * s)) for i, x in enumerate(range(0, W + 1, int(18 * s)))] + [(W, 0), (0, 0)]
    d.polygon(zig, fill=(255, 253, 244, 255))
    d.line([(0, 0), (W - 1, 0), (W - 1, H - 14 * s)], fill=INK, width=int(4 * s)); d.line([(0, 0), (0, H - 14 * s)], fill=INK, width=int(4 * s))
    d.rectangle([0, 0, W - 1, int(62 * s)], fill=INK)
    d.text((W // 2, int(32 * s)), title, font=fT, fill=YEL, anchor="mm")
    for i, (lab, val, neg) in enumerate(lines):
        y = top + i * lh + lh // 2
        if i == hl:
            d.rectangle([int(6 * s), y - lh // 2 + 2, W - int(6 * s), y + lh // 2 - 2], fill=(255, 236, 150, 255))
        d.text((int(18 * s), y), lab, font=fL, fill=INK, anchor="lm")
        d.text((W - int(18 * s), y), val, font=fV, fill=(200, 0, 0, 255) if neg else (0, 120, 40, 255), anchor="rm")
    y = top + lh * len(lines) + int(14 * s)
    for x in range(int(14 * s), W - int(14 * s), int(16 * s)):
        d.line([(x, y), (x + 8 * s, y)], fill=INK, width=int(3 * s))
    d.text((int(18 * s), y + int(46 * s)), total_label, font=fTot, fill=INK, anchor="lm")
    d.text((W - int(18 * s), y + int(46 * s)), total_val, font=fTot, fill=RED, anchor="rm")
    return _shadowed(im.rotate(1.2, expand=True, resample=Image.BICUBIC), int(8 * s))

def quote(txt, who, s=1.0, maxw=820):
    f = F("black", 40 * s); lines = wrap(f, "“" + txt + "”", int(maxw * s)); lh = int(54 * s)
    fw = F("black", 22 * s); ww = text_size(fw, who)[0] + int(40 * s)
    tw = max(max(text_size(f, l)[0] for l in lines), ww + int(60 * s))
    W = tw + int(80 * s); H = lh * len(lines) + int(110 * s)
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle([0, 0, W - 1, H - int(30 * s)], radius=int(18 * s), fill=WHITE, outline=INK, width=int(6 * s))
    d.polygon([(int(70 * s), H - int(34 * s)), (int(120 * s), H - int(34 * s)), (int(60 * s), H - 2)], fill=WHITE, outline=INK)
    d.line([(int(70 * s), H - int(33 * s)), (int(120 * s), H - int(33 * s))], fill=WHITE, width=int(8 * s))
    for i, l in enumerate(lines):
        d.text((int(40 * s), int(28 * s) + i * lh), l, font=f, fill=INK)
    d.rounded_rectangle([W - int(24 * s) - ww, H - int(78 * s), W - int(24 * s), H - int(40 * s)], radius=int(6 * s), fill=(247, 127, 0, 255))
    d.text((W - int(24 * s) - ww // 2, H - int(59 * s)), who, font=fw, fill=INK, anchor="mm")
    return _shadowed(im, int(7 * s))

def postit(txt, s=1.0):
    W = int(400 * s)
    f = F("marker", 40 * s); lines = wrap(f, txt, int(W - 60 * s)); lh = int(50 * s)
    H = int(110 * s) + lh * len(lines) + int(20 * s)
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rectangle([0, 0, W, H], fill=(255, 228, 77, 255))
    d.rectangle([0, 0, W, int(18 * s)], fill=(240, 205, 50, 255))
    d.text((int(28 * s), int(40 * s)), "COMENTA:", font=F("anton", 44 * s), fill=RED)
    for i, l in enumerate(lines):
        d.text((int(28 * s), int(100 * s) + i * lh), l, font=f, fill=INK)
    d.rectangle([W // 2 - int(60 * s), -2, W // 2 + int(60 * s), int(26 * s)], fill=(255, 255, 255, 150))
    return _shadowed(im.rotate(-4, expand=True, resample=Image.BICUBIC), int(8 * s))

def end_screen(W, H, sources, vertical=False, footer="QUANTO SOBRA?  ·  EP01 MOTOBOY DE APP"):
    im = Image.new("RGBA", (W, H), (16, 15, 34, 255)); d = ImageDraw.Draw(im)
    s = W / 1280 if not vertical else W / 720 * .78
    pad = int((60 if not vertical else 50) * s)
    top = int(H * (.07 if not vertical else .12))
    d.text((W // 2, top), "FONTES PÚBLICAS CONSULTADAS", font=F("anton", 54 * s), fill=YEL, anchor="mm")
    d.text((W // 2, top + int(52 * s)), "dados 2024–2026 · valores da conta são estimativas do personagem", font=F("black", 19 * s), fill=(200, 200, 210, 255), anchor="mm")
    f = F("black", (22 if not vertical else 25) * s); lh = int((31 if not vertical else 36) * s)
    y = top + int(100 * s); maxw = W - 2 * pad
    for src in sources:
        for j, l in enumerate(wrap(f, ("• " if True else "") + src, maxw)):
            d.text((pad + (0 if j == 0 else int(22 * s)), y), l, font=f, fill=WHITE); y += lh
        y += int(8 * s)
    d.rectangle([0, H - int(70 * s), W, H], fill=RED)
    d.text((W // 2, H - int(35 * s)), footer, font=F("anton", 34 * s), fill=WHITE, anchor="mm")
    return im
