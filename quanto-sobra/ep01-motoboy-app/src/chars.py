"""Biblioteca SVG dos 3 personagens fixos — EP01 Motoboy de App.
Coordenadas locais: centro da cabeça em (0,0), tronco desce até y≈480.
Estilo: cartoon editorial 2D, contorno preto 5px, sombreamento chapado.
"""
INK = "#141414"
SW = 5

def _base(attrs=""):
    return f'stroke="{INK}" stroke-width="{SW}" stroke-linejoin="round" stroke-linecap="round" {attrs}'

FACE = "M -80,-40 C -82,40 -50,98 0,102 C 50,98 82,40 80,-40 C 80,-102 42,-128 0,-128 C -42,-128 -80,-102 -80,-40 Z"
TORSO = "M -150,178 C -150,142 -100,128 -40,124 L 40,124 C 100,128 150,142 150,178 L 172,780 L -172,780 Z"

def _eyes(look=(0, 4), lid=0, size=1.0):
    dx, dy = look
    rx, ry = 16 * size, 20 * size
    out = ""
    for x in (-32, 32):
        out += f'<ellipse cx="{x}" cy="-8" rx="{rx}" ry="{ry}" fill="#fff" {_base()}/>'
        out += f'<circle cx="{x+dx}" cy="{-8+dy}" r="{8*size}" fill="{INK}"/>'
        out += f'<circle cx="{x+dx+3}" cy="{-8+dy-3}" r="{2.4*size}" fill="#fff"/>'
        if lid:
            out += f'<path d="M {x-rx-2},{-8-ry+lid} L {x+rx+2},{-8-ry+lid} L {x+rx+2},{-8-ry-4} L {x-rx-2},{-8-ry-4} Z" fill="{INK}"/>'
    return out

def _face(uid, skin, shade, extra_under="", ears=True):
    s = f'<clipPath id="fc{uid}"><path d="{FACE}"/></clipPath>'
    if ears:
        for x in (-80, 80):
            s += f'<ellipse cx="{x}" cy="2" rx="15" ry="25" fill="{skin}" {_base()}/>'
    s += f'<rect x="-30" y="80" width="60" height="62" fill="{shade}" {_base()}/>'  # pescoço
    s += f'<path d="{FACE}" fill="{skin}"/>'
    s += f'<g clip-path="url(#fc{uid})"><path d="M 44,-130 C 74,-80 78,40 26,104 L 110,104 L 110,-130 Z" fill="{shade}"/>{extra_under}</g>'
    s += f'<path d="{FACE}" fill="none" {_base()}/>'
    return s

# ------------------------------------------------------------------ DIEGO
def diego(uid="d", mood="worried", phone=True, look=(-2, 7)):
    skin, shade = "#E9B48A", "#C98D63"
    red, red_d = "#D62828", "#9B1B1B"
    s = "<g>"
    # bag térmica nas costas
    s += f'<rect x="-150" y="96" width="300" height="230" rx="16" fill="#B5121B" {_base()}/>'
    s += f'<rect x="-150" y="96" width="300" height="34" rx="12" fill="#7E0D13" {_base()}/>'
    # tronco: jaqueta vermelha corta-vento
    s += f'<path d="{TORSO}" fill="{red}" {_base()}/>'
    s += f'<clipPath id="tc{uid}"><path d="{TORSO}"/></clipPath><g clip-path="url(#tc{uid})">'
    s += f'<path d="M 60,120 C 120,150 150,250 170,500 L 200,500 L 200,100 Z" fill="{red_d}"/>'
    s += f'<rect x="-200" y="300" width="400" height="22" fill="#DCE4EA" stroke="{INK}" stroke-width="3"/>'
    s += f'<rect x="-200" y="338" width="400" height="10" fill="#DCE4EA" stroke="{INK}" stroke-width="3"/></g>'
    # gola camiseta cinza + zíper
    s += f'<path d="M -44,124 L 0,190 L 44,124 Z" fill="#9AA0A6" {_base()}/>'
    s += f'<path d="M 0,190 L 0,780" fill="none" stroke="{INK}" stroke-width="4"/>'
    s += f'<path d="M -52,124 L -6,200 M 52,124 L 6,200" fill="none" stroke="{INK}" stroke-width="5"/>'
    # alças da bag
    s += f'<path d="M -110,140 L -96,330 M 110,140 L 96,330" stroke="#3A3A3A" stroke-width="16" stroke-linecap="round"/>'
    if phone:
        # antebraço segurando celular na altura do peito
        s += f'<path d="M 150,190 C 175,300 140,350 60,330 L 40,290 C 90,295 110,270 104,215 Z" fill="{red}" {_base()}/>'
        s += f'<rect x="-28" y="230" width="72" height="120" rx="10" fill="#222" {_base()} transform="rotate(-12 8 290)"/>'
        s += f'<rect x="-20" y="240" width="56" height="98" rx="5" fill="#57E1F2" transform="rotate(-12 8 290)"/>'
        s += f'<ellipse cx="44" cy="300" rx="24" ry="20" fill="{skin}" {_base()}/>'
    # cabeça
    stub = f'<path d="M -78,20 C -70,80 -40,104 0,106 C 40,104 70,80 78,20 C 60,55 35,62 0,62 C -35,62 -60,55 -78,20 Z" fill="#4A3A33" opacity=".28"/>'
    s += _face(uid, skin, shade, stub)
    if phone:  # luz azul da tela no rosto
        s += f'<path d="M -60,30 C -30,95 30,95 60,30 C 30,70 -30,70 -60,30 Z" fill="#57E1F2" opacity=".18"/>'
    s += _eyes(look, lid=(12 if mood == "tired" else 0))
    if mood == "worried":
        s += f'<path d="M -52,-46 L -16,-38 M 52,-46 L 16,-38" stroke="{INK}" stroke-width="9" stroke-linecap="round" transform="translate(0,0)"/>'
        s += f'<path d="M -52,-40 Q -34,-52 -14,-48 M 52,-40 Q 34,-52 14,-48" stroke="{INK}" stroke-width="9" fill="none" stroke-linecap="round"/>'
        s += f'<path d="M -22,66 Q 0,54 22,66" stroke="{INK}" stroke-width="6" fill="none" stroke-linecap="round"/>'
        s += f'<path d="M 70,-70 C 78,-58 78,-48 70,-42 C 62,-48 62,-58 70,-70 Z" fill="#9BE7FF" stroke="{INK}" stroke-width="3"/>'  # gota de suor
    elif mood == "determined":
        s += f'<path d="M -52,-50 L -14,-36 M 52,-50 L 14,-36" stroke="{INK}" stroke-width="10" stroke-linecap="round"/>'
        s += f'<path d="M -20,64 L 20,62" stroke="{INK}" stroke-width="6" stroke-linecap="round"/>'
    elif mood == "tired":
        s += f'<path d="M -50,-40 Q -32,-46 -14,-40 M 50,-40 Q 32,-46 14,-40" stroke="{INK}" stroke-width="8" fill="none" stroke-linecap="round"/>'
        s += f'<path d="M -20,64 Q 0,60 20,64" stroke="{INK}" stroke-width="6" fill="none" stroke-linecap="round"/>'
        s += f'<path d="M -46,18 Q -32,24 -18,18 M 46,18 Q 32,24 18,18" stroke="#7A4A3A" stroke-width="4" fill="none" opacity=".7"/>'
    elif mood == "shocked":
        s += f'<path d="M -52,-58 Q -34,-72 -14,-60 M 52,-58 Q 34,-72 14,-60" stroke="{INK}" stroke-width="9" fill="none" stroke-linecap="round"/>'
        s += f'<ellipse cx="0" cy="66" rx="14" ry="18" fill="#5A1A1A" {_base()}/>'
    else:
        s += f'<path d="M -50,-44 Q -32,-52 -14,-46 M 50,-44 Q 32,-52 14,-46" stroke="{INK}" stroke-width="9" fill="none" stroke-linecap="round"/>'
        s += f'<path d="M -22,58 Q 0,74 22,58" stroke="{INK}" stroke-width="6" fill="none" stroke-linecap="round"/>'
    s += f'<path d="M -2,6 Q 12,28 -6,36" stroke="{INK}" stroke-width="4" fill="none" stroke-linecap="round"/>'
    # cabelo preto curto e arrepiado
    hair = ("M -90,-24 C -104,-96 -66,-146 -18,-150 L -8,-178 L 16,-150 L 46,-170 L 50,-140 L 88,-146 L 76,-112 "
            "C 98,-86 96,-52 88,-22 L 72,-58 L 58,-76 L 46,-62 L 30,-86 L 16,-66 L 0,-92 L -12,-64 L -30,-84 L -40,-60 L -60,-78 L -70,-50 Z")
    s += f'<path d="{hair}" fill="#1B1B1B" {_base()}/>'
    s += f'<path d="M -40,-132 L -10,-120 M 20,-128 L 46,-112" stroke="#4A4A4A" stroke-width="5" stroke-linecap="round"/>'
    return s + "</g>"

# ------------------------------------------------------------------ VAL (veterano)
def val(uid="v", mood="stern"):
    skin, shade = "#B97A50", "#94593A"
    s = "<g>"
    s += f'<path d="{TORSO}" fill="#6B3E26" {_base()}/>'
    vest = "M -150,178 C -150,150 -120,136 -80,130 L -40,240 L -40,780 L -172,780 Z M 150,178 C 150,150 120,136 80,130 L 40,240 L 40,780 L 172,780 Z"
    s += f'<clipPath id="tc{uid}"><path d="{TORSO}"/></clipPath><g clip-path="url(#tc{uid})">'
    s += f'<path d="{vest}" fill="#F77F00" {_base()}/>'
    s += f'<rect x="-200" y="330" width="400" height="20" fill="#DCE4EA" stroke="{INK}" stroke-width="3"/>'
    s += f'<path d="M 70,130 C 130,160 150,260 170,500 L 200,500 L 200,100 Z" fill="#000" opacity=".22"/></g>'
    s += f'<path d="M -40,124 L 0,175 L 40,124 Z" fill="#E7E1D6" {_base()}/>'
    # braços cruzados
    s += f'<path d="M -160,250 C -120,310 60,300 140,262 L 150,318 C 60,360 -120,370 -165,320 Z" fill="#5A3320" {_base()}/>'
    s += f'<path d="M 160,268 C 120,330 -60,330 -140,292 L -150,345 C -60,385 120,390 165,334 Z" fill="#6B3E26" {_base()}/>'
    s += f'<ellipse cx="128" cy="292" rx="26" ry="20" fill="{skin}" {_base()}/>'
    s += f'<ellipse cx="-130" cy="318" rx="26" ry="20" fill="{skin}" {_base()}/>'
    s += f'<path d="M -110,300 L -70,312" stroke="#E7C9B0" stroke-width="4" stroke-linecap="round"/>'  # cicatriz no braço
    # rosto
    wr = f'<path d="M -40,-78 Q 0,-86 40,-78 M -34,-64 Q 0,-70 34,-64" stroke="{INK}" stroke-width="3" fill="none" opacity=".55"/>'
    s += _face(uid, skin, shade, wr)
    s += _eyes((0, 2), lid=10, size=0.9)
    # óculos quadrados
    for x in (-32, 32):
        s += f'<rect x="{x-26}" y="-32" width="52" height="44" rx="9" fill="#BFE3F0" fill-opacity=".18" stroke="{INK}" stroke-width="6"/>'
    s += f'<path d="M -6,-12 L 6,-12 M -58,-14 L -80,-18 M 58,-14 L 80,-18" stroke="{INK}" stroke-width="6"/>'
    if mood == "soft":
        s += f'<path d="M -16,74 Q 0,82 16,74" stroke="{INK}" stroke-width="5" fill="none"/>'
    if mood == "stern":
        s += f'<path d="M -58,-46 L -12,-36 M 58,-46 L 12,-36" stroke="#9E9E9E" stroke-width="11" stroke-linecap="round"/>'
    else:
        s += f'<path d="M -56,-48 Q -34,-58 -12,-48 M 56,-48 Q 34,-58 12,-48" stroke="#9E9E9E" stroke-width="11" fill="none" stroke-linecap="round"/>'
    s += f'<path d="M -2,10 Q 14,30 -6,38" stroke="{INK}" stroke-width="4" fill="none"/>'
    # bigode grisalho grosso
    s += f'<path d="M -44,56 C -30,36 -8,40 0,46 C 8,40 30,36 44,56 C 30,52 16,58 0,56 C -16,58 -30,52 -44,56 Z" fill="#C9C9C9" {_base()}/>'
    if mood != "soft":
        s += f'<path d="M -16,74 L 16,74" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>'
    # careca no topo, cabelo grisalho nas laterais
    for sx in (-1, 1):
        s += f'<path d="M {sx*70},-74 C {sx*96},-60 {sx*98},-20 {sx*90},16 L {sx*78},12 C {sx*82},-20 {sx*80},-46 {sx*64},-70 Z" fill="#C9C9C9" {_base()}/>'
    s += f'<path d="M -30,-112 Q -6,-124 16,-118" stroke="#fff" stroke-width="7" fill="none" opacity=".6"/>'  # brilho da careca
    return s + "</g>"

# ------------------------------------------------------------------ KAUÃ (novato)
def kaua(uid="k", mood="grin", helmet=True, sling=False):
    skin, shade = "#8A5636", "#6A3E25"
    s = "<g>"
    s += f'<rect x="-140" y="100" width="280" height="200" rx="16" fill="#1D4ED8" {_base()}/>'  # bag azul
    s += f'<path d="{TORSO}" fill="#20B2AA" {_base()}/>'
    s += f'<clipPath id="tc{uid}"><path d="{TORSO}"/></clipPath><g clip-path="url(#tc{uid})">'
    s += f'<path d="M 60,120 C 120,150 150,250 170,500 L 200,500 L 200,100 Z" fill="#14807A"/>'
    s += f'<path d="M -70,380 L 70,380 L 80,470 L -80,470 Z" fill="#14807A" {_base()}/></g>'
    s += f'<path d="M -70,124 C -60,175 60,175 70,124" fill="#14807A" {_base()}/>'  # capuz/gola
    s += f'<path d="M -20,160 L -26,250 M 20,160 L 26,250" stroke="#fff" stroke-width="5"/>'  # cordões
    s += _face(uid, skin, shade)
    s += _eyes((0, 0), size=1.08)
    if mood == "grin":
        s += f'<path d="M -50,-48 Q -32,-62 -12,-52 M 50,-48 Q 32,-62 12,-52" stroke="{INK}" stroke-width="8" fill="none" stroke-linecap="round"/>'
        s += f'<path d="M -34,46 Q 0,96 34,46 Z" fill="#fff" {_base()}/>'
        s += f'<path d="M -30,48 Q 0,58 30,48" stroke="{INK}" stroke-width="3" fill="none"/>'
    else:  # dor / medo
        s += f'<path d="M -52,-40 Q -34,-56 -14,-50 M 52,-40 Q 34,-56 14,-50" stroke="{INK}" stroke-width="8" fill="none"/>'
        s += f'<ellipse cx="0" cy="66" rx="16" ry="12" fill="#5A1A1A" {_base()}/>'
    s += f'<path d="M -2,8 Q 12,28 -6,34" stroke="{INK}" stroke-width="4" fill="none"/>'
    # fones de ouvido brancos
    s += f'<rect x="-92" y="6" width="14" height="22" rx="6" fill="#fff" stroke="{INK}" stroke-width="3"/>'
    s += f'<rect x="78" y="6" width="14" height="22" rx="6" fill="#fff" stroke="{INK}" stroke-width="3"/>'
    # cabelo cacheado volumoso com pontas descoloridas
    curls = [(-78,-60,30),(-60,-104,34),(-20,-128,36),(24,-130,36),(64,-104,34),(82,-60,30),(-40,-150,30),(4,-160,32),(46,-148,30),(-86,-20,20),(86,-20,20)]
    for (x, y, r) in curls:
        s += f'<circle cx="{x}" cy="{y}" r="{r}" fill="#1B1B1B" {_base()}/>'
    for (x, y, r) in [(-40,-158,16),(4,-170,18),(46,-156,16),(-20,-136,14),(24,-140,14)]:
        s += f'<circle cx="{x}" cy="{y}" r="{r}" fill="#F2C14E" stroke="{INK}" stroke-width="3"/>'
    s += f'<path d="M -70,-50 Q -40,-90 0,-80 Q 40,-90 70,-50 Q 40,-70 0,-62 Q -40,-70 -70,-50 Z" fill="#1B1B1B"/>'
    if sling:
        s += f'<path d="M -120,170 L 90,330 L 120,300 L -90,140 Z" fill="#F5F5F5" {_base()}/>'
        s += f'<path d="M -10,230 C -60,250 -110,330 -60,370 C 20,380 90,340 110,300 Z" fill="#F5F5F5" {_base()}/>'
        s += f'<rect x="-30" y="70" width="40" height="22" rx="4" fill="#F7E3C8" stroke="{INK}" stroke-width="3" transform="rotate(-10 -10 81)"/>'
    if helmet:  # capacete ABERTO branco pendurado no braço (o erro)
        s += f'<path d="M 120,360 C 120,290 230,290 230,360 L 230,390 L 120,390 Z" fill="#F4F4F4" {_base()}/>'
        s += f'<path d="M 140,360 L 210,360" stroke="{INK}" stroke-width="4"/>'
    return s + "</g>"

# ------------------------------------------------------------------ secundário (rosto branco simplificado)
def extra(uid="x", shirt="#6C757D"):
    s = "<g>"
    s += f'<path d="{TORSO}" fill="{shirt}" {_base()}/>'
    s += _face(uid, "#FFFFFF", "#E6E6E6")
    s += f'<circle cx="-30" cy="-6" r="8" fill="{INK}"/><circle cx="30" cy="-6" r="8" fill="{INK}"/>'
    s += f'<path d="M -16,56 Q 0,64 16,56" stroke="{INK}" stroke-width="5" fill="none"/>'
    return s + "</g>"

def place(svg, x, y, sc, flip=False):
    fx = -sc if flip else sc
    return f'<g transform="translate({x},{y}) scale({fx},{sc})">{svg}</g>'


def moto(color="#C1121F", dark="#7E0D13", uid="m"):
    b = _base()
    s = "<g>"
    s += f'<path d="M -300,-120 C -260,-150 -200,-160 -160,-150 L -150,-110 L -280,-95 Z" fill="{dark}" {b}/>'
    s += f'<path d="M -40,-40 C -120,-20 -200,-30 -270,-50" stroke="#8D99A6" stroke-width="22" fill="none" stroke-linecap="round"/>'
    s += f'<path d="M -40,-40 C -120,-20 -200,-30 -270,-50" stroke="{INK}" stroke-width="4" fill="none"/>'
    for cx in (-230, 230):
        s += f'<circle cx="{cx}" cy="0" r="98" fill="#1B1B1B" {b}/><circle cx="{cx}" cy="0" r="60" fill="#9AA3AD" {b}/><circle cx="{cx}" cy="0" r="18" fill="#444" {b}/>'
        for a in range(0, 360, 45):
            s += f'<line x1="{cx}" y1="0" x2="{cx}" y2="-58" stroke="#555" stroke-width="5" transform="rotate({a} {cx} 0)"/>'
    s += f'<path d="M -230,0 L -60,-70" stroke="#333" stroke-width="18" stroke-linecap="round"/>'
    s += f'<rect x="-70" y="-90" width="150" height="100" rx="14" fill="#6C757D" {b}/>'
    s += f'<path d="M 230,0 L 168,-220" stroke="#B0B8C1" stroke-width="20" stroke-linecap="round"/><path d="M 230,0 L 168,-220" stroke="{INK}" stroke-width="4"/>'
    s += f'<path d="M -170,-150 C -100,-176 -20,-172 30,-164 L 30,-130 L -160,-118 Z" fill="#1E1E1E" {b}/>'
    s += f'<path d="M 20,-170 C 60,-215 130,-220 170,-196 L 150,-120 L 20,-112 Z" fill="{color}" {b}/>'
    s += f'<path d="M 50,-185 C 80,-205 120,-206 150,-192" stroke="#fff" stroke-width="7" fill="none" opacity=".55"/>'
    s += f'<path d="M -150,-112 L 150,-118 L 120,-60 L -120,-70 Z" fill="{color}" {b}/>'
    s += f'<path d="M 140,-250 L 205,-228" stroke="{INK}" stroke-width="12" stroke-linecap="round"/>'
    s += f'<ellipse cx="220" cy="-190" rx="26" ry="32" fill="#FFE27A" {b}/>'
    s += f'<path d="M 150,30 C 190,-40 270,-40 310,0" stroke="{color}" stroke-width="16" fill="none"/>'
    return s + "</g>"

# ================================================================== EP02 — PEDREIRO
def robson(uid="r", mood="worried", helmet=True, look=(0, 4)):
    """Protagonista EP02: 36 anos, pardo, cabelo raspado, barba cheia curta,
    camiseta azul-marinho com respingos de cimento, trena na cintura, lápis na orelha, capacete branco."""
    skin, shade = "#C68E62", "#A36E46"
    s = "<g>"
    s += f'<path d="{TORSO}" fill="#1F3A5F" {_base()}/>'
    s += f'<clipPath id="tc{uid}"><path d="{TORSO}"/></clipPath><g clip-path="url(#tc{uid})">'
    s += f'<path d="M 60,120 C 120,150 150,250 175,780 L 200,780 L 200,100 Z" fill="#152A45"/>'
    import random as _r; rr = _r.Random(5)
    for _ in range(14):
        x, y, r = rr.randint(-140, 140), rr.randint(150, 520), rr.randint(5, 13)
        s += f'<circle cx="{x}" cy="{y}" r="{r}" fill="#C9C3B6" opacity=".85"/>'
    s += f'<rect x="-200" y="560" width="400" height="34" fill="#5A4632" {_base()}/>'  # cinto
    s += f'<rect x="70" y="540" width="70" height="70" rx="10" fill="#F2C14E" {_base()}/><circle cx="105" cy="575" r="16" fill="#333"/></g>'  # trena
    s += f'<path d="M -46,124 C -36,160 36,160 46,124" fill="none" stroke="{INK}" stroke-width="5"/>'
    s += _face(uid, skin, shade, f'<path d="M -82,0 C -80,70 -45,110 0,112 C 45,110 80,70 82,0 C 70,40 50,58 0,60 C -50,58 -70,40 -82,0 Z" fill="#2A211C" opacity=".85"/>')
    s += f'<path d="M -30,58 Q 0,46 30,58 L 30,66 Q 0,58 -30,66 Z" fill="#2A211C"/>'  # bigode da barba
    s += _eyes(look)
    if mood == "worried":
        s += f'<path d="M -52,-40 Q -34,-52 -14,-48 M 52,-40 Q 34,-52 14,-48" stroke="{INK}" stroke-width="10" fill="none" stroke-linecap="round"/>'
        s += f'<path d="M -18,80 Q 0,72 18,80" stroke="#E9D7C9" stroke-width="5" fill="none" stroke-linecap="round"/>'
    elif mood == "shocked":
        s += f'<path d="M -52,-58 Q -34,-72 -14,-60 M 52,-58 Q 34,-72 14,-60" stroke="{INK}" stroke-width="10" fill="none"/>'
        s += f'<ellipse cx="0" cy="80" rx="14" ry="16" fill="#5A1A1A" {_base()}/>'
    elif mood == "tired":
        s += f'<path d="M -50,-40 Q -32,-46 -14,-40 M 50,-40 Q 32,-46 14,-40" stroke="{INK}" stroke-width="9" fill="none"/>'
        s += f'<path d="M -16,80 L 16,80" stroke="#E9D7C9" stroke-width="5" stroke-linecap="round"/>'
    else:
        s += f'<path d="M -50,-44 Q -32,-54 -14,-46 M 50,-44 Q 32,-54 14,-46" stroke="{INK}" stroke-width="10" fill="none" stroke-linecap="round"/>'
        s += f'<path d="M -20,76 Q 0,90 20,76" stroke="#E9D7C9" stroke-width="5" fill="none" stroke-linecap="round"/>'
    s += f'<path d="M -2,6 Q 14,30 -6,38" stroke="{INK}" stroke-width="4" fill="none"/>'
    # lápis na orelha
    s += f'<rect x="72" y="-30" width="64" height="12" rx="3" fill="#F4A261" stroke="{INK}" stroke-width="3" transform="rotate(-20 72 -30)"/>'
    if helmet:
        s += f'<path d="M -98,-40 C -100,-150 100,-150 98,-40 Z" fill="#F7F7F7" {_base()}/>'
        s += f'<path d="M -118,-40 L 118,-40 L 112,-24 L -112,-24 Z" fill="#E6E6E6" {_base()}/>'
        s += f'<path d="M 0,-128 L 0,-44" stroke="#D0D0D0" stroke-width="12"/>'
    else:
        s += f'<path d="M -80,-40 C -82,-110 -40,-132 0,-132 C 40,-132 82,-110 80,-40 C 70,-80 40,-96 0,-96 C -40,-96 -70,-80 -80,-40 Z" fill="#2A211C" opacity=".75"/>'
    return s + "</g>"

def tiao(uid="t", mood="stern"):
    """Veterano EP02: Mestre Tião, 62 anos, negro, cabelo e barba brancos rentes,
    camisa xadrez vermelha/azul de manga longa, capacete amarelo velho."""
    skin, shade = "#6E4630", "#523322"
    s = "<g>"
    s += f'<path d="{TORSO}" fill="#B23A3A" {_base()}/>'
    s += f'<clipPath id="tc{uid}"><path d="{TORSO}"/></clipPath><g clip-path="url(#tc{uid})">'
    for x in range(-200, 220, 60):
        s += f'<rect x="{x}" y="100" width="22" height="700" fill="#2B4C7E" opacity=".6"/>'
    for y in range(140, 800, 60):
        s += f'<rect x="-200" y="{y}" width="400" height="18" fill="#2B4C7E" opacity=".45"/>'
    s += f'<path d="M 60,120 C 120,150 150,250 175,780 L 200,780 L 200,100 Z" fill="#000" opacity=".2"/></g>'
    s += f'<path d="M -50,124 L 0,190 L 50,124 L 30,118 L 0,160 L -30,118 Z" fill="#8E2B2B" {_base()}/>'
    s += _face(uid, skin, shade, f'<path d="M -78,10 C -74,76 -42,108 0,110 C 42,108 74,76 78,10 C 62,50 40,62 0,62 C -40,62 -62,50 -78,10 Z" fill="#EDEDED"/>')
    s += f'<path d="M -64,-66 Q -40,-60 -30,-70 M 64,-66 Q 40,-60 30,-70" stroke="{INK}" stroke-width="3" fill="none" opacity=".5"/>'
    s += _eyes((0, 2), lid=8, size=.9)
    if mood == "soft":
        s += f'<path d="M -54,-46 Q -34,-56 -12,-48 M 54,-46 Q 34,-56 12,-48" stroke="#EDEDED" stroke-width="11" fill="none" stroke-linecap="round"/>'
        s += f'<path d="M -20,74 Q 0,86 20,74" stroke="{INK}" stroke-width="5" fill="none"/>'
    else:
        s += f'<path d="M -56,-48 L -12,-36 M 56,-48 L 12,-36" stroke="#EDEDED" stroke-width="11" stroke-linecap="round"/>'
        s += f'<path d="M -18,76 L 18,76" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>'
    s += f'<path d="M -2,8 Q 16,30 -6,38" stroke="{INK}" stroke-width="4" fill="none"/>'
    s += f'<path d="M -34,58 Q 0,46 34,58 L 30,66 Q 0,58 -30,66 Z" fill="#EDEDED" stroke="{INK}" stroke-width="2"/>'
    # capacete amarelo velho com arranhões
    s += f'<path d="M -98,-40 C -100,-150 100,-150 98,-40 Z" fill="#F2C14E" {_base()}/>'
    s += f'<path d="M -118,-40 L 118,-40 L 112,-24 L -112,-24 Z" fill="#D9A93A" {_base()}/>'
    s += f'<path d="M -50,-100 L -20,-92 M 30,-110 L 50,-96 M 10,-70 L 40,-76" stroke="#9C7A2A" stroke-width="4"/>'
    s += f'<path d="M -84,-24 C -86,-6 -84,10 -80,20 M 84,-24 C 86,-6 84,10 80,20" stroke="#EDEDED" stroke-width="9" fill="none"/>'
    return s + "</g>"

def ryan(uid="y", mood="grin", cap=True, hurt=False, epi=False, sling=False):
    """Novato EP02: Ryan, 19 anos, pele clara, cabelo platinado, risco na sobrancelha,
    camiseta de time verde, boné aba reta vermelho (sem capacete, sem cinto)."""
    skin, shade = "#F0C8A8", "#D4A584"
    s = "<g>"
    s += f'<path d="{TORSO}" fill="#1E9E4A" {_base()}/>'
    s += f'<clipPath id="tc{uid}"><path d="{TORSO}"/></clipPath><g clip-path="url(#tc{uid})">'
    s += f'<rect x="-200" y="240" width="400" height="40" fill="#F2F2F2"/><path d="M 60,120 C 120,150 150,250 175,780 L 200,780 L 200,100 Z" fill="#137A36"/></g>'
    s += f'<path d="M -46,124 C -36,165 36,165 46,124" fill="#F2F2F2" {_base()}/>'
    s += _face(uid, skin, shade)
    s += _eyes((0, 0), size=1.05)
    if mood == "grin":
        s += f'<path d="M -50,-48 Q -32,-62 -12,-52 M 50,-48 Q 32,-62 12,-52" stroke="#E8E2C8" stroke-width="8" fill="none" stroke-linecap="round"/>'
        s += f'<path d="M -34,46 Q 0,94 34,46 Z" fill="#fff" {_base()}/>'
    else:
        s += f'<path d="M -52,-40 Q -34,-56 -14,-50 M 52,-40 Q 34,-56 14,-50" stroke="#E8E2C8" stroke-width="8" fill="none"/>'
        s += f'<ellipse cx="0" cy="64" rx="15" ry="12" fill="#5A1A1A" {_base()}/>'
    s += f'<path d="M 28,-62 L 34,-46" stroke="{skin}" stroke-width="6"/>'  # risco na sobrancelha
    s += f'<path d="M -2,8 Q 12,28 -6,34" stroke="{INK}" stroke-width="4" fill="none"/>'
    if hurt:
        s += f'<rect x="20" y="-90" width="44" height="26" rx="5" fill="#F7E3C8" stroke="{INK}" stroke-width="3"/>'
    # cabelo platinado curto
    s += f'<path d="M -84,-34 C -96,-104 -50,-138 0,-138 C 50,-138 96,-104 84,-34 C 72,-56 40,-68 0,-66 C -40,-68 -72,-56 -84,-34 Z" fill="#F4EEC8" {_base()}/>'
    if sling:
        s += f'<path d="M -120,170 L 90,330 L 120,300 L -90,140 Z" fill="#F5F5F5" {_base()}/>'
        s += f'<path d="M -10,230 C -60,250 -110,330 -60,370 C 20,380 90,340 110,300 Z" fill="#F5F5F5" {_base()}/>'
    if epi:  # cinto paraquedista + capacete branco (redenção)
        s += f'<path d="M -110,140 L -60,420 M 110,140 L 60,420 M -100,300 L 100,300" stroke="#F2C14E" stroke-width="18" fill="none"/>'
        s += f'<path d="M -110,140 L -60,420 M 110,140 L 60,420 M -100,300 L 100,300" stroke="{INK}" stroke-width="3" fill="none"/>'
        s += f'<circle cx="0" cy="300" r="16" fill="#9AA3AD" {_base()}/>'
        s += f'<path d="M -98,-40 C -100,-150 100,-150 98,-40 Z" fill="#F7F7F7" {_base()}/><path d="M -118,-40 L 118,-40 L 112,-24 L -112,-24 Z" fill="#E6E6E6" {_base()}/>'
        cap = False
    if cap:  # boné aba reta vermelho
        s += f'<path d="M -80,-104 C -82,-170 82,-170 80,-104 Z" fill="#D62828" {_base()}/>'
        s += f'<path d="M -84,-104 L 150,-104 L 150,-90 L -84,-90 Z" fill="#9B1B1B" {_base()}/>'
    return s + "</g>"


def picape(color="#C9C2B4", uid="pk"):
    b = _base(); s = "<g>"
    s += f'<path d="M -380,-40 L -380,-170 L -60,-170 L -60,-300 C 40,-300 110,-290 150,-180 L 360,-160 C 390,-150 400,-120 400,-40 Z" fill="{color}" {b}/>'
    s += f'<path d="M -30,-280 L -30,-180 L 130,-180 C 100,-260 50,-280 -30,-280 Z" fill="#9CC9E8" {b}/>'
    s += f'<rect x="-380" y="-200" width="320" height="34" fill="#8E877A" {b}/>'
    s += f'<rect x="370" y="-130" width="34" height="26" rx="6" fill="#FFE27A" {b}/>'
    s += f'<line x1="-60" y1="-150" x2="-60" y2="-50" stroke="{INK}" stroke-width="4"/>'
    for cx in (-250, 250):
        s += f'<circle cx="{cx}" cy="-30" r="80" fill="#1B1B1B" {b}/><circle cx="{cx}" cy="-30" r="38" fill="#9AA3AD" {b}/>'
    return s + "</g>"
