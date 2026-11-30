"""EP03 — MEI no seu CPF. Personagens: Marta (protagonista), Seu Nelson (veterano), Bruno (novato)."""
from chars import INK, SW, _base, _face, _eyes, TORSO, FACE

def marta(uid="m", mood="worried"):
    """Marta, 41, cuidadora de idosos. Pele morena, coque preso preto, óculos de grau redondos
    armação dourada, camisa rosa de uniforme, bolsa de tecido azul no ombro."""
    skin, shade = "#8D5A3B", "#6E4128"
    s = "<g>"
    s += f'<path d="{TORSO}" fill="#F4B6C2" {_base()}/>'
    s += f'<clipPath id="tc{uid}"><path d="{TORSO}"/></clipPath><g clip-path="url(#tc{uid})">'
    s += f'<path d="M 60,120 C 120,150 150,250 175,780 L 200,780 L 200,100 Z" fill="#D98FA0" opacity=".5"/>'
    s += f'<path d="M -46,124 L 0,190 L 46,124" fill="#FFFFFF" {_base()}/></g>'
    s += f'<rect x="-190" y="230" width="150" height="170" rx="14" fill="#2F6DB5" {_base()}/>'  # bolsa
    s += f'<path d="M -150,240 C -150,180 -40,180 -40,240" fill="none" stroke="#1F4E8C" stroke-width="12"/>'
    s += _face(uid, skin, shade)
    # coque preso
    s += f'<circle cx="0" cy="-160" r="54" fill="#1B1B1B" {_base()}/><circle cx="-12" cy="-172" r="10" fill="#3A3A3A"/>'
    s += f'<path d="M -84,-40 C -92,-110 -46,-132 0,-132 C 46,-132 92,-110 84,-40 C 66,-88 36,-100 0,-100 C -36,-100 -66,-88 -84,-40 Z" fill="#1B1B1B" {_base()}/>'
    # óculos redondos
    for x in (-32, 32):
        s += f'<circle cx="{x}" cy="-6" r="28" fill="#CFE8F5" fill-opacity=".25" stroke="#C9A24B" stroke-width="6"/>'
    s += f'<path d="M -4,-6 L 4,-6" stroke="#C9A24B" stroke-width="6"/>'
    s += _eyes((0, 2), size=.85)
    if mood == "worried":
        s += f'<path d="M -52,-42 Q -34,-54 -14,-46 M 52,-42 Q 34,-54 14,-46" stroke="{INK}" stroke-width="8" fill="none" stroke-linecap="round"/>'
        s += f'<path d="M -20,66 Q 0,56 20,66" stroke="{INK}" stroke-width="6" fill="none" stroke-linecap="round"/>'
        s += f'<path d="M 70,-70 C 78,-58 78,-48 70,-42 C 62,-48 62,-58 70,-70 Z" fill="#9BE7FF" stroke="{INK}" stroke-width="3"/>'
    else:
        s += f'<path d="M -20,56 Q 0,72 20,56" stroke="{INK}" stroke-width="6" fill="none" stroke-linecap="round"/>'
    return s + "</g>"

def nelson(uid="n", mood="stern"):
    """Seu Nelson, 63, contador de bairro. Pele parda, cabelo grisalho penteado para trás,
    bigode branco fino, óculos de leitura meia-lua, camisa social bege, gravata marrom, pasta de documentos."""
    skin, shade = "#B9835A", "#93603F"
    s = "<g>"
    s += f'<path d="{TORSO}" fill="#E9DCC3" {_base()}/>'
    s += f'<clipPath id="tc{uid}"><path d="{TORSO}"/></clipPath><g clip-path="url(#tc{uid})">'
    s += f'<path d="M 70,130 C 130,160 150,260 170,780 L 200,780 L 200,100 Z" fill="#000" opacity=".12"/></g>'
    s += f'<path d="M -46,124 L 0,150 L 46,124 L 30,122 L 0,140 L -30,122 Z" fill="#fff" {_base()}/>'
    s += f'<path d="M -10,140 L 10,140 L 22,260 L 0,276 L -22,260 Z" fill="#6B3E26" {_base()}/>'  # gravata
    s += f'<rect x="90" y="250" width="150" height="190" rx="10" fill="#8C6D3F" {_base()} transform="rotate(-6 165 345)"/>'  # pasta
    s += _face(uid, skin, shade)
    # cabelo grisalho penteado pra trás
    s += f'<path d="M -84,-50 C -92,-120 -40,-146 0,-146 C 50,-146 92,-120 84,-50 C 60,-88 30,-98 0,-98 C -30,-98 -60,-88 -84,-50 Z" fill="#D9D9D9" {_base()}/>'
    s += _eyes((0, 2), size=.9)
    # óculos de leitura meia-lua
    s += f'<rect x="-62" y="-34" width="124" height="16" rx="4" fill="none" stroke="{INK}" stroke-width="4"/>'
    s += f'<path d="M -62,-34 C -62,8 -6,8 -6,-18 M 62,-34 C 62,8 6,8 6,-18" stroke="{INK}" stroke-width="5" fill="none"/>'
    if mood == "stern":
        s += f'<path d="M -52,-54 L -14,-44 M 52,-54 L 14,-44" stroke="#CFCFCF" stroke-width="10" stroke-linecap="round"/>'
    else:
        s += f'<path d="M -50,-56 Q -32,-66 -14,-56 M 50,-56 Q 32,-66 14,-56" stroke="#CFCFCF" stroke-width="10" fill="none" stroke-linecap="round"/>'
    s += f'<path d="M -36,54 Q 0,44 36,54 L 34,62 Q 0,52 -34,62 Z" fill="#F2F2F2" {_base()}/>'  # bigode
    s += f'<path d="M -18,78 L 18,78" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>'
    return s + "</g>"

def bruno(uid="b", mood="worried"):
    """Bruno, 22, sobrinho da Marta, entregador. Pele morena, cabelo raspado nas laterais com topo,
    sem barba, moletom cinza com capuz baixado, celular na mão."""
    skin, shade = "#9C6A44", "#7A4F31"
    s = "<g>"
    s += f'<path d="{TORSO}" fill="#8E9AA6" {_base()}/>'
    s += f'<clipPath id="tc{uid}"><path d="{TORSO}"/></clipPath><g clip-path="url(#tc{uid})">'
    s += f'<path d="M 60,120 C 120,150 150,250 175,780 L 200,780 L 200,100 Z" fill="#6B7784"/>'
    s += f'<path d="M -70,124 C -60,190 60,190 70,124 Z" fill="#6B7784" {_base()}/></g>'
    s += f'<path d="M -70,124 C -80,90 -40,70 0,70 C 40,70 80,90 70,124 Z" fill="#7A8794" {_base()}/>'  # capuz nas costas
    s += f'<rect x="60" y="260" width="110" height="170" rx="12" fill="#2B2B2B" {_base()}/>'  # celular na mão
    s += f'<rect x="78" y="280" width="74" height="120" rx="8" fill="#FFB020" {_base()}/>'
    s += f'<ellipse cx="90" cy="420" rx="22" ry="18" fill="{skin}" {_base()}/>'
    s += _face(uid, skin, shade)
    s += f'<path d="M -86,-40 C -94,-120 -50,-146 0,-146 C 50,-146 94,-120 86,-40 C 80,-100 40,-124 0,-124 C -40,-124 -80,-100 -86,-40 Z" fill="#1B1B1B" {_base()}/>'
    s += _eyes((0, 4))
    if mood == "worried":
        s += f'<path d="M -52,-44 Q -34,-54 -14,-48 M 52,-44 Q 34,-54 14,-48" stroke="{INK}" stroke-width="9" fill="none" stroke-linecap="round"/>'
        s += f'<path d="M -20,62 Q 0,52 20,62" stroke="{INK}" stroke-width="6" fill="none" stroke-linecap="round"/>'
        s += f'<path d="M 70,-70 C 78,-58 78,-48 70,-42 C 62,-48 62,-58 70,-70 Z" fill="#9BE7FF" stroke="{INK}" stroke-width="3"/>'
    else:
        s += f'<path d="M -20,58 Q 0,76 20,58" stroke="{INK}" stroke-width="6" fill="none" stroke-linecap="round"/>'
    s += f'<path d="M -2,8 Q 12,28 -6,36" stroke="{INK}" stroke-width="4" fill="none"/>'
    return s + "</g>"
