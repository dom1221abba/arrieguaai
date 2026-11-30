"""EP05 — A conta de luz e a ligação por fora. Cleide (protagonista), Seu Zé (veterano), Tiago (novato)."""
from chars import INK, _base, _face, _eyes, TORSO

def cleide(uid="c", mood="worried"):
    """Cleide, 48, costureira em casa. Pele parda, cabelo grisalho preso num coque baixo, óculos de grau
    de armação fina, blusa lilás, fita métrica no pescoço."""
    skin, shade = "#A56B45", "#84553A"
    s = "<g>"
    s += f'<path d="{TORSO}" fill="#B88ACB" {_base()}/>'
    s += f'<clipPath id="tc{uid}"><path d="{TORSO}"/></clipPath><g clip-path="url(#tc{uid})">'
    s += f'<path d="M 60,120 C 120,150 150,250 175,780 L 200,780 L 200,100 Z" fill="#9268AE"/></g>'
    s += f'<path d="M -48,124 L 0,190 L 48,124" fill="none" stroke="{INK}" stroke-width="4"/>'
    s += f'<path d="M -60,150 Q 0,200 60,150" fill="none" stroke="#F2C14E" stroke-width="6"/>'  # fita métrica
    s += _face(uid, skin, shade)
    s += f'<path d="M -84,-40 C -92,-120 -46,-140 0,-140 C 46,-140 92,-120 84,-40 C 70,-86 40,-100 0,-100 C -40,-100 -70,-86 -84,-40 Z" fill="#B9B9B9" {_base()}/>'
    s += f'<circle cx="0" cy="-150" r="22" fill="#9E9E9E" {_base()}/>'  # coque
    for x in (-32, 32):
        s += f'<circle cx="{x}" cy="-6" r="26" fill="#FFFFFF" fill-opacity=".15" stroke="#333" stroke-width="5"/>'
    s += f'<path d="M -6,-6 L 6,-6" stroke="#333" stroke-width="5"/>'
    s += _eyes((0, 2), size=.85)
    if mood == "worried":
        s += f'<path d="M -52,-44 Q -34,-54 -14,-46 M 52,-44 Q 34,-54 14,-46" stroke="{INK}" stroke-width="8" fill="none" stroke-linecap="round"/>'
        s += f'<path d="M -20,66 Q 0,56 20,66" stroke="{INK}" stroke-width="6" fill="none" stroke-linecap="round"/>'
        s += f'<path d="M 70,-70 C 78,-58 78,-48 70,-42 C 62,-48 62,-58 70,-70 Z" fill="#9BE7FF" stroke="{INK}" stroke-width="3"/>'
    else:
        s += f'<path d="M -20,58 Q 0,76 20,58" stroke="{INK}" stroke-width="6" fill="none" stroke-linecap="round"/>'
    return s + "</g>"

def ze(uid="z", mood="stern"):
    """Seu Zé, 70, eletricista aposentado. Pele negra, cabelo branco rente, bigode branco, camisa de manga
    curta azul-clara com chave de fenda no bolso, boné de tecido bege."""
    skin, shade = "#5F3C27", "#4A2D1D"
    s = "<g>"
    s += f'<path d="{TORSO}" fill="#8FB3D9" {_base()}/>'
    s += f'<clipPath id="tc{uid}"><path d="{TORSO}"/></clipPath><g clip-path="url(#tc{uid})">'
    s += f'<path d="M 60,120 C 120,150 150,250 175,780 L 200,780 L 200,100 Z" fill="#6E93B8"/>'
    s += f'<rect x="70" y="200" width="60" height="34" rx="4" fill="#6E93B8" {_base()}/></g>'
    s += f'<path d="M -48,124 L 0,160 L 48,124" fill="#FFF" {_base()}/>'
    s += f'<rect x="-100" y="230" width="20" height="60" fill="#E04B4B" {_base()}/>'  # chave de fenda
    s += _face(uid, skin, shade)
    s += f'<path d="M -82,-30 C -84,-96 -46,-112 0,-112 C 46,-112 84,-96 82,-30 C 70,-70 40,-80 0,-80 C -40,-80 -70,-70 -82,-30 Z" fill="#F2F2F2" {_base()}/>'
    s += f'<path d="M -106,-92 C -116,-150 -52,-160 0,-160 C 52,-160 116,-150 106,-92 Z" fill="#C4A77D" {_base()}/>'  # boné
    s += f'<path d="M -106,-92 L -134,-86 L -106,-80 Z" fill="#A88B5E" {_base()}/>'
    s += _eyes((0, 2), size=.9, lid=8)
    s += f'<path d="M -34,58 Q 0,44 34,58 L 32,66 Q 0,52 -32,66 Z" fill="#F2F2F2" {_base()}/>'
    if mood == "stern":
        s += f'<path d="M -18,80 L 18,80" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>'
    else:
        s += f'<path d="M -20,80 Q 0,92 20,80" stroke="{INK}" stroke-width="5" fill="none" stroke-linecap="round"/>'
    return s + "</g>"

def tiago(uid="t", mood="pain"):
    """Tiago, 19, neto da Cleide. Pele morena clara, cabelo ondulado curto, moletom preto com capuz
    caído, luva de borracha na mão, celular no bolso."""
    skin, shade = "#B98460", "#96644A"
    s = "<g>"
    s += f'<path d="{TORSO}" fill="#2B2B2B" {_base()}/>'
    s += f'<clipPath id="tc{uid}"><path d="{TORSO}"/></clipPath><g clip-path="url(#tc{uid})">'
    s += f'<path d="M 60,120 C 120,150 150,250 175,780 L 200,780 L 200,100 Z" fill="#1A1A1A"/></g>'
    s += f'<path d="M -70,124 C -80,90 -40,70 0,70 C 40,70 80,90 70,124 Z" fill="#2B2B2B" {_base()}/>'
    s += f'<path d="M -48,124 L 0,160 L 48,124" fill="#FFF" stroke="none"/>'
    s += f'<rect x="-120" y="180" width="56" height="60" rx="10" fill="#F2C14E" {_base()}/>'  # luva
    s += _face(uid, skin, shade)
    s += f'<path d="M -84,-44 C -92,-112 -46,-130 0,-130 C 46,-130 92,-112 84,-44 C 74,-86 40,-100 0,-100 C -40,-100 -74,-86 -84,-44 Z" fill="#1B1B1B" {_base()}/>'
    s += _eyes((0, 4))
    if mood == "pain":
        s += f'<path d="M -52,-42 Q -34,-56 -14,-48 M 52,-42 Q 34,-56 14,-48" stroke="{INK}" stroke-width="8" fill="none" stroke-linecap="round"/>'
        s += f'<ellipse cx="0" cy="66" rx="14" ry="16" fill="#5A1A1A" {_base()}/>'
        s += f'<path d="M 60,-100 L 90,-60 M 90,-100 L 60,-60" stroke="#FFE27A" stroke-width="5"/>'  # faísca
    else:
        s += f'<path d="M -20,58 Q 0,74 20,58" stroke="{INK}" stroke-width="6" fill="none" stroke-linecap="round"/>'
    return s + "</g>"

def jeferson(uid="j"):
    """Jeferson, vizinho que oferece 'arrumar a ligação por fora'. Secundário: rosto branco simplificado."""
    from chars import extra
    return extra(uid, "#3D4A5C")
