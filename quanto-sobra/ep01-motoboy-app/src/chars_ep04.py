"""EP04 — Dedetizadora. Joana (protagonista), Seu Abílio (veterano), Léo (novato)."""
from chars import INK, _base, _face, _eyes, TORSO

def joana(uid="j", mood="worried"):
    """Joana, 36, dedetizadora autônoma. Pele parda, trança preta presa, macacão azul-claro de trabalho,
    pulverizador costas, máscara de proteção no pescoço, luvas amarelas."""
    skin, shade = "#B07A52", "#8E5C3A"
    s = "<g>"
    s += f'<path d="{TORSO}" fill="#8FB8DE" {_base()}/>'
    s += f'<clipPath id="tc{uid}"><path d="{TORSO}"/></clipPath><g clip-path="url(#tc{uid})">'
    s += f'<path d="M 60,120 C 120,150 150,250 175,780 L 200,780 L 200,100 Z" fill="#5E8CBC"/>'
    s += f'<rect x="-200" y="330" width="400" height="26" fill="#F2C14E" {_base()}/></g>'
    s += f'<rect x="-150" y="110" width="300" height="200" rx="18" fill="#D9D9D9" {_base()}/>'  # tanque
    s += f'<rect x="-40" y="60" width="80" height="60" rx="8" fill="#B5542F" {_base()}/>'
    s += f'<path d="M -150,130 L -190,80 M 150,130 L 190,80" stroke="#444" stroke-width="16" stroke-linecap="round"/>'
    s += f'<path d="M -46,124 L 0,190 L 46,124" fill="none" stroke="{INK}" stroke-width="4"/>'
    s += f'<path d="M -70,220 L -50,300" stroke="{INK}" stroke-width="2"/>'
    s += f'<rect x="-84" y="260" width="48" height="22" rx="6" fill="#FFF" {_base()}/>'  # máscara no pescoço
    s += f'<rect x="-20" y="60" width="0" height="0"/>'
    s += _face(uid, skin, shade)
    # trança presa
    s += f'<path d="M -84,-40 C -92,-120 -46,-140 0,-140 C 46,-140 92,-120 84,-40 C 70,-90 40,-104 0,-104 C -40,-104 -70,-90 -84,-40 Z" fill="#1B1B1B" {_base()}/>'
    s += f'<path d="M 60,-110 C 110,-80 100,-20 92,30 C 84,-10 78,-40 60,-80 Z" fill="#1B1B1B" {_base()}/>'
    s += f'<circle cx="46" cy="-120" r="10" fill="#1B1B1B"/>'
    s += _eyes((0, 2), size=.95)
    if mood == "worried":
        s += f'<path d="M -52,-42 Q -34,-54 -14,-46 M 52,-42 Q 34,-54 14,-46" stroke="{INK}" stroke-width="8" fill="none" stroke-linecap="round"/>'
        s += f'<path d="M -20,66 Q 0,56 20,66" stroke="{INK}" stroke-width="6" fill="none" stroke-linecap="round"/>'
        s += f'<path d="M 70,-70 C 78,-58 78,-48 70,-42 C 62,-48 62,-58 70,-70 Z" fill="#9BE7FF" stroke="{INK}" stroke-width="3"/>'
    else:
        s += f'<path d="M -20,58 Q 0,76 20,58" stroke="{INK}" stroke-width="6" fill="none" stroke-linecap="round"/>'
    s += f'<path d="M -2,8 Q 12,28 -6,36" stroke="{INK}" stroke-width="4" fill="none"/>'
    return s + "</g>"

def abilio(uid="a", mood="stern"):
    """Seu Abílio, 58, dedetizador há 30 anos. Pele negra, cabelo branco curto, bigode grisalho,
    camisa polo verde com bolso, boné verde, óculos de sol na gola."""
    skin, shade = "#6E4630", "#523322"
    s = "<g>"
    s += f'<path d="{TORSO}" fill="#2E7D4F" {_base()}/>'
    s += f'<clipPath id="tc{uid}"><path d="{TORSO}"/></clipPath><g clip-path="url(#tc{uid})">'
    s += f'<path d="M 70,130 C 130,160 150,260 170,780 L 200,780 L 200,100 Z" fill="#1F5C38"/>'
    s += f'<rect x="60" y="210" width="90" height="80" rx="8" fill="#1F5C38" {_base()}/></g>'
    s += f'<path d="M -46,124 L 0,160 L 46,124" fill="#EDEDED" {_base()}/>'
    s += f'<path d="M -70,130 L -50,170" stroke="{INK}" stroke-width="3"/>'
    s += _face(uid, skin, shade)
    s += f'<path d="M -82,-40 C -86,-96 -48,-120 0,-120 C 48,-120 86,-96 82,-40 C 66,-74 36,-82 0,-82 C -36,-82 -66,-74 -82,-40 Z" fill="#EDEDED" {_base()}/>'
    s += f'<path d="M -110,-100 C -118,-150 -60,-176 0,-176 C 60,-176 118,-150 110,-100 Z" fill="#2E7D4F" {_base()}/>'  # boné
    s += f'<path d="M -110,-100 L -150,-92 L -110,-86 Z" fill="#1F5C38" {_base()}/>'
    s += _eyes((0, 2), size=.9, lid=8)
    s += f'<rect x="-64" y="-38" width="50" height="26" rx="8" fill="#1B1B1B" transform="rotate(-4 -40 -25)"/>'  # óculos escuros
    s += f'<rect x="14" y="-38" width="50" height="26" rx="8" fill="#1B1B1B" transform="rotate(4 40 -25)"/>'
    s += f'<path d="M -14,-30 L 14,-30" stroke="#1B1B1B" stroke-width="5"/>'
    s += f'<path d="M -32,58 Q 0,40 32,58 L 30,66 Q 0,50 -30,66 Z" fill="#EDEDED" {_base()}/>'  # bigode grisalho
    if mood == "stern":
        s += f'<path d="M -18,80 L 18,80" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>'
    else:
        s += f'<path d="M -20,80 Q 0,92 20,80" stroke="{INK}" stroke-width="5" fill="none" stroke-linecap="round"/>'
    return s + "</g>"

def leo(uid="l", mood="pain"):
    """Léo, 19, aprendiz. Pele clara, cabelo castanho bagunçado, sem máscara, camisa laranja,
    luvas largas nas mãos, cara de quem passou mal."""
    skin, shade = "#E9B894", "#C98F6E"
    s = "<g>"
    s += f'<path d="{TORSO}" fill="#F77F00" {_base()}/>'
    s += f'<clipPath id="tc{uid}"><path d="{TORSO}"/></clipPath><g clip-path="url(#tc{uid})">'
    s += f'<path d="M 70,130 C 130,160 150,260 170,780 L 200,780 L 200,100 Z" fill="#C25E00"/>'
    s += f'<rect x="-200" y="300" width="400" height="20" fill="#F7F7F7" {_base()}/></g>'
    s += f'<path d="M -46,124 L 0,160 L 46,124" fill="#FFF" {_base()}/>'
    s += _face(uid, skin, shade)
    s += f'<path d="M -84,-44 C -96,-112 -46,-134 0,-134 C 46,-134 96,-112 84,-44 C 70,-80 40,-96 0,-96 C -40,-96 -70,-80 -84,-44 Z" fill="#7A4E2D" {_base()}/>'
    s += f'<path d="M -20,-124 L -8,-110 M 10,-126 L 22,-108 M 40,-112 L 52,-96" stroke="#5A3A20" stroke-width="5" stroke-linecap="round"/>'
    s += _eyes((0, 4), size=1.05)
    if mood == "pain":
        s += f'<path d="M -52,-42 Q -34,-54 -14,-46 M 52,-42 Q 34,-54 14,-46" stroke="{INK}" stroke-width="8" fill="none" stroke-linecap="round"/>'
        s += f'<ellipse cx="0" cy="66" rx="16" ry="18" fill="#5A1A1A" {_base()}/>'
        s += f'<path d="M -60,30 Q -40,6 -20,28" stroke="#9DCB6B" stroke-width="6" fill="none" opacity=".8"/>'
    else:
        s += f'<path d="M -20,62 Q 0,76 20,62" stroke="{INK}" stroke-width="6" fill="none" stroke-linecap="round"/>'
    s += f'<path d="M -2,8 Q 12,28 -6,36" stroke="{INK}" stroke-width="4" fill="none"/>'
    return s + "</g>"
