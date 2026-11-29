"""15 ilustrações 1:1 (1600x1600), sem texto, mesmos personagens das capas."""
import random, json, pathlib
from chars import diego, val, kaua, extra, moto, place, INK
from covers import html, FONTS
OUT = pathlib.Path(__file__).resolve().parents[1] / "ilustracoes"
N = 1600
B = f'stroke="{INK}" stroke-width="5" stroke-linejoin="round"'

def defs():
    return '''<defs>
<linearGradient id="night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14122B"/><stop offset=".7" stop-color="#3B2457"/><stop offset="1" stop-color="#6E3550"/></linearGradient>
<linearGradient id="day" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7EC8E3"/><stop offset="1" stop-color="#F6D7A7"/></linearGradient>
<linearGradient id="dusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F28C38"/><stop offset=".6" stop-color="#F6C177"/><stop offset="1" stop-color="#FBE3B5"/></linearGradient>
<linearGradient id="road" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2A2B3A"/><stop offset="1" stop-color="#0E0E16"/></linearGradient>
<linearGradient id="roadday" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8B8E96"/><stop offset="1" stop-color="#5D6068"/></linearGradient>
<radialGradient id="lamp" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FFC768" stop-opacity=".8"/><stop offset="1" stop-color="#FFC768" stop-opacity="0"/></radialGradient>
<radialGradient id="redglow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FF2D2D" stop-opacity=".55"/><stop offset="1" stop-color="#FF2D2D" stop-opacity="0"/></radialGradient>
<radialGradient id="blueglow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#3B82F6" stop-opacity=".55"/><stop offset="1" stop-color="#3B82F6" stop-opacity="0"/></radialGradient>
<radialGradient id="orangeglow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FF8A00" stop-opacity=".7"/><stop offset="1" stop-color="#FF8A00" stop-opacity="0"/></radialGradient>
<radialGradient id="cyanglow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#57E1F2" stop-opacity=".5"/><stop offset="1" stop-color="#57E1F2" stop-opacity="0"/></radialGradient>
<radialGradient id="vig" cx=".5" cy=".5" r=".75"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></radialGradient>
</defs>'''

def rain(seed=1, n=500, op=.35):
    r = random.Random(seed); s = ""
    for _ in range(n):
        x, y, L = r.randint(0, N), r.randint(0, N), r.randint(24, 54)
        s += f'<line x1="{x}" y1="{y}" x2="{x-L*.3}" y2="{y+L}" stroke="#BFD9FF" stroke-width="2.5" opacity="{op}"/>'
    return s

def buildings(horizon, seed=3, palette=("#221C3A", "#2B2246", "#1C1832", "#33264F"), lit=.45, wins=("#FFD27A", "#FFB547", "#9FD8FF")):
    r = random.Random(seed); s = ""; x = -20
    while x < N:
        w = r.randint(140, 260); h = r.randint(int(horizon * .4), int(horizon * .9))
        s += f'<rect x="{x}" y="{horizon-h}" width="{w}" height="{h+6}" fill="{r.choice(palette)}" {B}/>'
        for wy in range(horizon - h + 26, horizon - 30, 46):
            for wx in range(x + 18, x + w - 30, 40):
                if r.random() < lit:
                    s += f'<rect x="{wx}" y="{wy}" width="20" height="26" fill="{r.choice(wins)}" opacity=".85"/>'
        x += w - 5
    return s

def street_night(horizon=900, seed=3):
    s = f'<rect width="{N}" height="{N}" fill="url(#night)"/>' + buildings(horizon, seed)
    s += f'<rect x="0" y="{horizon}" width="{N}" height="{N-horizon}" fill="url(#road)"/>'
    for lx in (160, 820, 1480):
        s += f'<rect x="{lx}" y="{horizon-380}" width="14" height="380" fill="#111"/><circle cx="{lx+7}" cy="{horizon-380}" r="130" fill="url(#lamp)"/>'
        s += f'<ellipse cx="{lx+7}" cy="{horizon+180}" rx="40" ry="160" fill="#FFC768" opacity=".16"/>'
    for i in range(0, N, 170):
        s += f'<rect x="{i}" y="{horizon+260}" width="90" height="12" fill="#E8E8E8" opacity=".45"/>'
    return s

def room_wall(c1="#3E4B5E", c2="#2F3A4A", floor="#5B4636", fy=1180):
    s = f'<rect width="{N}" height="{fy}" fill="{c1}"/>'
    for x in range(0, N, 120):
        s += f'<rect x="{x}" y="0" width="60" height="{fy}" fill="{c2}" opacity=".35"/>'
    s += f'<rect x="0" y="{fy}" width="{N}" height="{N-fy}" fill="{floor}"/><line x1="0" y1="{fy}" x2="{N}" y2="{fy}" stroke="{INK}" stroke-width="6"/>'
    return s

def phone_big(x, y, sc, screen="#57E1F2", icon="bolt"):
    s = f'<g transform="translate({x},{y}) scale({sc})"><rect x="-120" y="-220" width="240" height="440" rx="34" fill="#1E1E1E" {B}/>'
    s += f'<rect x="-100" y="-190" width="200" height="380" rx="14" fill="{screen}"/>'
    if icon == "bolt":
        s += f'<path d="M 10,-120 L -50,10 L 0,10 L -20,120 L 60,-30 L 8,-30 L 30,-120 Z" fill="#FFE600" {B}/>'
    elif icon == "money":
        s += f'<rect x="-70" y="-50" width="140" height="90" rx="10" fill="#4CAF50" {B}/><circle cx="0" cy="-5" r="26" fill="#2E7D32" {B}/>'
    return s + "</g>"

def boxes(x, y, n, seed=5):
    r = random.Random(seed); s = ""
    for i in range(n):
        for j in range(r.randint(2, 4)):
            s += f'<rect x="{x+i*150}" y="{y-j*120}" width="140" height="115" fill="#C8954F" {B}/><path d="M {x+i*150+50},{y-j*120} L {x+i*150+50},{y-j*120+40} L {x+i*150+90},{y-j*120+40} L {x+i*150+90},{y-j*120}" fill="#E8C27A" stroke="{INK}" stroke-width="3"/>'
    return s

def sc01():  # Diego no quarto à noite olhando o app
    s = room_wall("#2D3A4F", "#25303F", "#3D2E25", 1250)
    s += f'<rect x="1000" y="180" width="440" height="520" fill="#14122B" {B}/>' + f'<g clip-path="url(#win1)">{rain(4, 120, .5)}</g>'
    s += f'<clipPath id="win1"><rect x="1000" y="180" width="440" height="520"/></clipPath>'
    s += f'<line x1="1220" y1="180" x2="1220" y2="700" stroke="{INK}" stroke-width="8"/><line x1="1000" y1="440" x2="1440" y2="440" stroke="{INK}" stroke-width="8"/>'
    s += f'<path d="M 960,150 L 1060,150 L 1040,760 L 980,760 Z" fill="#8C3B2E" {B}/><path d="M 1380,150 L 1480,150 L 1470,760 L 1400,760 Z" fill="#8C3B2E" {B}/>'
    s += f'<rect x="-20" y="1050" width="760" height="300" rx="20" fill="#5C6B8A" {B}/><rect x="-20" y="1000" width="260" height="90" rx="30" fill="#E8E8F0" {B}/>'
    s += f'<rect x="1150" y="980" width="260" height="280" fill="#6B4A33" {B}/><circle cx="1280" cy="940" r="60" fill="url(#lamp)"/>'
    s += f'<circle cx="800" cy="900" r="520" fill="url(#cyanglow)"/>'
    s += place(diego("a1", look=(-2, 8)), 800, 660, 1.75)
    s += f'<rect width="{N}" height="{N}" fill="url(#vig)"/>'
    return s, [(.5, .41), (.53, .7), (.75, .3)]

def sc02():  # pedindo as contas no atacadão (CLT)
    s = room_wall("#D9D2C3", "#CFC6B4", "#8E8F93", 1200)
    for y in (260, 560, 860):
        s += f'<rect x="0" y="{y}" width="{N}" height="22" fill="#2F5AA8" {B}/>'
    s += boxes(-20, 1090, 11, 7) + boxes(-40, 790, 11, 9).replace('#C8954F', '#B98444')
    s += place(extra("a2", "#2F5AA8"), 1150, 620, 1.45)
    s += f'<path d="M 1050,860 L 1010,980" stroke="{INK}" stroke-width="8"/>'
    s += f'<rect x="1060" y="740" width="52" height="210" fill="#C1121F" {B}/>'  # gravata
    s += place(diego("a2d", phone=False, mood="determined", look=(6, 0)), 520, 640, 1.55)
    s += f'<g transform="rotate(-8 820 940)"><rect x="740" y="860" width="180" height="230" fill="#fff" {B}/>' + "".join(f'<line x1="765" y1="{900+i*30}" x2="895" y2="{900+i*30}" stroke="#999" stroke-width="5"/>' for i in range(6)) + '</g>'
    s += f'<ellipse cx="760" cy="980" rx="40" ry="32" fill="#E9B48A" {B}/>'
    return s, [(.33, .4), (.72, .39), (.5, .6)]

def sc03():  # prévia: moto caída na chuva
    s = street_night(820, 11)
    s += f'<circle cx="1250" cy="760" r="420" fill="url(#redglow)"/><circle cx="350" cy="760" r="380" fill="url(#blueglow)"/>'
    s += f'<g transform="translate(820,1330) rotate(-14) scale(1.3)">{moto("#1D4ED8", "#123A9E")}</g>'
    s += f'<ellipse cx="860" cy="1430" rx="560" ry="60" fill="#000" opacity=".35"/>'
    s += f'<g transform="translate(400,1350) rotate(25)"><path d="M -110,0 C -110,-130 110,-130 110,0 L 110,30 L -110,30 Z" fill="#F4F4F4" {B}/></g>'
    s += rain(12, 700, .45)
    s += f'<rect width="{N}" height="{N}" fill="url(#vig)"/>'
    return s, [(.55, .78), (.25, .84), (.5, .5)]

def sc04():  # o tamanho desse mundo: multidão de entregadores
    s = f'<rect width="{N}" height="{N}" fill="url(#dusk)"/>' + buildings(900, 21, ("#C9B79C", "#B8A58A", "#D6C6AB"), .3, ("#FFF3D6", "#FFE2A8"))
    s += f'<rect x="0" y="900" width="{N}" height="700" fill="url(#roadday)"/>'
    cols = ["#E85D04", "#2A9D8F", "#6A4C93", "#457B9D", "#E9C46A", "#264653", "#9D0208", "#588157"]
    r = random.Random(2)
    for row, (yy, sc) in enumerate([(820, .62), (980, .78)]):
        for i in range(8 - row):
            x = 110 + i * (1400 / (7 - row)) + r.randint(-30, 30)
            if row == 1 and 620 < x < 980: continue
            s += f'<rect x="{x-sc*140}" y="{yy+sc*90}" width="{sc*280}" height="{sc*200}" rx="10" fill="{r.choice(["#C1121F", "#E76F51", "#1D4ED8", "#F4A261"])}" {B}/>'
            s += place(extra(f"m{row}{i}", r.choice(cols)), x, yy, sc)
    s += place(diego("a4", phone=False, mood="neutral", look=(0, 2)), 800, 1060, 1.0)
    return s, [(.5, .66), (.2, .52), (.8, .55)]

def sc05():  # garagem de manhã cedo
    s = room_wall("#C8BBA6", "#BBAE98", "#7D7468", 1150)
    s += f'<rect x="80" y="200" width="620" height="380" fill="#8B6B4A" {B}/>'
    for i, (x, h) in enumerate([(130, 160), (230, 200), (330, 140), (430, 180), (530, 150)]):
        s += f'<rect x="{x}" y="240" width="22" height="{h}" fill="#6C757D" {B}/><circle cx="{x+11}" cy="{240+h}" r="22" fill="#6C757D" {B}/>'
    s += f'<rect x="1000" y="160" width="460" height="360" fill="#BDE0FE" {B}/><circle cx="1350" cy="260" r="70" fill="#FFE27A" opacity=".9"/>'
    s += place(diego("a5", phone=False, mood="neutral", look=(-8, 10)), 1150, 700, 1.25)
    s += f'<g transform="translate(700,1230) scale(1.35)">{moto()}</g>'
    s += f'<ellipse cx="700" cy="1380" rx="560" ry="40" fill="#000" opacity=".25"/>'
    return s, [(.72, .44), (.45, .74), (.3, .25)]

def sc06():  # o ponto em frente ao shopping
    s = f'<rect width="{N}" height="{N}" fill="url(#day)"/>'
    s += f'<rect x="0" y="180" width="{N}" height="780" fill="#E9E4DA" {B}/>'
    for x in range(40, N, 260):
        s += f'<rect x="{x}" y="380" width="200" height="560" fill="#9CC9E8" {B}/><line x1="{x+100}" y1="380" x2="{x+100}" y2="940" stroke="{INK}" stroke-width="4"/>'
    s += f'<rect x="0" y="180" width="{N}" height="130" fill="#C1121F" {B}/>'
    s += f'<rect x="0" y="960" width="{N}" height="640" fill="#B4B0A8"/><line x1="0" y1="960" x2="{N}" y2="960" stroke="{INK}" stroke-width="6"/>'
    for i, x in enumerate([200, 1380]):
        s += place(extra(f"p{i}", ["#457B9D", "#E85D04"][i]), x, 800, .8)
    for x in (260, 1340):
        s += f'<g transform="translate({x},1420) scale(.75)">{moto("#444", "#222")}</g>'
    s += place(diego("a6", look=(-2, 8)), 800, 720, 1.35)
    return s, [(.5, .45), (.17, .5), (.83, .5), (.53, .66)]

def sc07():  # Tio Val apresentado, braços cruzados, fim de tarde
    s = f'<rect width="{N}" height="{N}" fill="url(#dusk)"/>' + buildings(980, 31, ("#9C6B5A", "#8A5D4F", "#B07B63"), .2, ("#FFE2A8",))
    s += f'<rect x="0" y="980" width="{N}" height="620" fill="#7A6E66"/>'
    s += f'<circle cx="860" cy="560" r="420" fill="#FFD27A" opacity=".25"/>'
    s += f'<g transform="translate(1180,1320) scale(1.05) scale(-1,1)">{moto("#F77F00", "#B85E00")}</g>'
    s += place(diego("a7", phone=False, mood="neutral", look=(-10, 0)), 260, 820, .9)
    s += place(val("a7v"), 860, 660, 1.6)
    return s, [(.54, .41), (.16, .51), (.62, .72)]

def sc08():  # cansaço da décima hora: Diego pilotando à noite
    s = street_night(860, 41)
    s += f'<path d="M 0,1600 L 600,860 L 1000,860 L 1600,1600 Z" fill="#FFE27A" opacity=".08"/>'
    s += f'<circle cx="1360" cy="700" r="200" fill="#FFF" opacity=".25"/><circle cx="1360" cy="700" r="80" fill="#FFF" opacity=".55"/>'
    s += place(diego("a8", phone=False, mood="tired", look=(0, 3)), 760, 700, 1.55)
    s += f'<path d="M 420,1260 L 1100,1260" stroke="{INK}" stroke-width="28" stroke-linecap="round"/>'  # guidão
    s += rain(41, 650, .4)
    s += f'<rect width="{N}" height="{N}" fill="url(#vig)"/>'
    return s, [(.47, .43), (.85, .44), (.5, .78)]

def sc09():  # posto de gasolina
    s = f'<rect width="{N}" height="{N}" fill="#1E2340"/>'
    s += f'<rect x="0" y="120" width="{N}" height="140" fill="#E10600" {B}/><rect x="0" y="260" width="{N}" height="40" fill="#F4F4F4"/>'
    s += f'<rect x="0" y="1120" width="{N}" height="480" fill="#4A4E5A"/>'
    for x in (220, 1200):
        s += f'<rect x="{x}" y="300" width="80" height="820" fill="#E6E6E6" {B}/>'
    s += f'<rect x="1000" y="560" width="300" height="560" rx="16" fill="#F2F2F2" {B}/><rect x="1040" y="610" width="220" height="140" fill="#2B2D42" {B}/>'
    s += f'<rect x="1060" y="630" width="180" height="40" fill="#7CFC00" opacity=".8"/><rect x="1060" y="690" width="120" height="40" fill="#7CFC00" opacity=".6"/>'
    s += f'<path d="M 1000,820 C 900,860 860,960 900,1040" stroke="{INK}" stroke-width="18" fill="none"/>'
    s += place(diego("a9", phone=False, mood="worried", look=(10, 4)), 560, 700, 1.3)
    s += f'<g transform="translate(560,1360) scale(1.1)">{moto()}</g>'
    return s, [(.35, .44), (.72, .42), (.35, .82)]

def sc10():  # oficina mecânica
    s = room_wall("#6B705C", "#5E6350", "#4A4A48", 1150)
    for i in range(4):
        s += f'<circle cx="{1340}" cy="{1050-i*90}" r="120" fill="#1B1B1B" {B}/><circle cx="1340" cy="{1050-i*90}" r="55" fill="#555" {B}/>'
    s += f'<rect x="60" y="180" width="560" height="320" fill="#3A3A3A" {B}/>' + "".join(f'<rect x="{90+i*90}" y="220" width="20" height="{150+i%2*60}" fill="#B0B8C1" {B}/>' for i in range(6))
    s += place(extra("a10", "#1D3557"), 420, 760, 1.2)
    s += f'<path d="M 300,1090 C 300,1060 560,1060 560,1090 L 560,1130 L 300,1130 Z" fill="#000" opacity=".2"/>'
    s += f'<circle cx="430" cy="1150" r="150" fill="#1B1B1B" {B}/><circle cx="430" cy="1150" r="70" fill="#9AA3AD" {B}/>'
    s += place(diego("a10d", phone=False, mood="worried", look=(-10, 2)), 1000, 700, 1.3)
    return s, [(.63, .43), (.26, .47), (.27, .72)]

def sc11():  # mesa da cozinha fazendo as contas
    s = room_wall("#D8C3A5", "#CDB698", "#8E7356", 1500)
    s += f'<rect x="200" y="140" width="300" height="300" fill="#FFF8E7" {B}/><circle cx="350" cy="290" r="110" fill="#fff" {B}/><path d="M 350,290 L 350,210 M 350,290 L 410,320" stroke="{INK}" stroke-width="8"/>'
    s += f'<path d="M 700,0 L 700,180" stroke="{INK}" stroke-width="5"/><path d="M 600,180 L 800,180 L 760,240 L 640,240 Z" fill="#E9C46A" {B}/><circle cx="700" cy="420" r="420" fill="url(#lamp)"/>'
    s += place(diego("a11", phone=False, mood="worried", look=(0, 10)), 800, 620, 1.3)
    s += f'<rect x="0" y="1050" width="{N}" height="560" fill="#A0522D" {B}/>'
    for i, (x, y, rot) in enumerate([(300, 1120, -8), (520, 1150, 6), (1050, 1110, -4), (1250, 1170, 9)]):
        s += f'<g transform="rotate({rot} {x+90} {y+110})"><rect x="{x}" y="{y}" width="180" height="230" fill="#fff" {B}/>' + "".join(f'<line x1="{x+20}" y1="{y+40+k*34}" x2="{x+160}" y2="{y+40+k*34}" stroke="#999" stroke-width="5"/>' for k in range(5)) + '</g>'
    s += f'<rect x="740" y="1130" width="180" height="250" rx="16" fill="#2B2D42" {B}/><rect x="765" y="1155" width="130" height="60" fill="#A7F3D0" {B}/>'
    for k in range(9):
        s += f'<rect x="{765+(k%3)*45}" y="{1235+(k//3)*45}" width="38" height="36" rx="6" fill="#8D99AE" stroke="{INK}" stroke-width="3"/>'
    for cx in (640, 670, 1000):
        s += f'<ellipse cx="{cx}" cy="1420" rx="40" ry="18" fill="#FFD166" {B}/>'
    return s, [(.5, .38), (.52, .78), (.25, .78)]

def sc12():  # sexta de chuva, bônus e Kauã
    s = street_night(880, 51)
    s += f'<circle cx="1200" cy="760" r="520" fill="url(#orangeglow)"/>'
    s += place(kaua("a12"), 620, 640, 1.45)
    s += phone_big(1240, 860, 1.25, "#FF8A00", "bolt")
    s += f'<ellipse cx="1180" cy="1010" rx="60" ry="48" fill="#8A5636" {B}/>'
    s += rain(51, 650, .45)
    return s, [(.39, .38), (.77, .52), (.45, .75)]

def sc13():  # o acidente
    s = street_night(760, 61)
    s += f'<circle cx="300" cy="700" r="420" fill="url(#redglow)"/><circle cx="1350" cy="700" r="420" fill="url(#blueglow)"/>'
    s += f'<g transform="translate(980,1390) rotate(12) scale(1.0)">{moto("#1D4ED8", "#123A9E")}</g>'
    s += place(kaua("a13", mood="pain", helmet=False), 560, 1000, 1.05)
    s += f'<g transform="translate(980,1440) rotate(20)"><path d="M -90,0 C -90,-110 90,-110 90,0 L 90,26 L -90,26 Z" fill="#F4F4F4" {B}/></g>'
    s += place(diego("a13d", phone=False, mood="shocked", look=(-10, 6)), 1320, 700, 1.0)
    s += rain(61, 700, .45)
    s += f'<rect width="{N}" height="{N}" fill="url(#vig)"/>'
    return s, [(.35, .62), (.81, .47), (.66, .8)]

def sc14():  # porta da UPA de madrugada
    s = f'<rect width="{N}" height="{N}" fill="#1A2238"/>'
    s += f'<rect x="80" y="160" width="1440" height="960" fill="#E8EEF2" {B}/><rect x="80" y="160" width="1440" height="120" fill="#2A9D8F" {B}/>'
    s += f'<rect x="740" y="190" width="40" height="120" fill="#E10600" transform="translate(0,-10)"/><rect x="700" y="230" width="120" height="40" fill="#E10600"/>'
    s += f'<rect x="560" y="420" width="480" height="700" fill="#9CC9E8" {B}/><line x1="800" y1="420" x2="800" y2="1120" stroke="{INK}" stroke-width="5"/>'
    s += f'<rect x="0" y="1120" width="{N}" height="480" fill="#5D6068"/>'
    s += place(extra("a14", "#F1FAEE"), 800, 760, 1.0)
    s += f'<rect x="760" y="980" width="90" height="120" fill="#90CAF9" {B}/>'
    s += place(kaua("a14k", mood="pain", helmet=False, sling=True), 360, 900, 1.15)
    s += place(diego("a14d", phone=False, mood="tired", look=(-8, 2)), 1240, 860, 1.2)
    return s, [(.22, .5), (.77, .48), (.5, .43)]

def sc15():  # final: o ponto, Tio Val, Diego e Kauã de tipoia abrindo o MEI
    s = f'<rect width="{N}" height="{N}" fill="url(#day)"/>'
    s += f'<rect x="0" y="200" width="{N}" height="760" fill="#E9E4DA" {B}/><rect x="0" y="200" width="{N}" height="130" fill="#C1121F" {B}/>'
    for x in range(40, N, 260):
        s += f'<rect x="{x}" y="400" width="200" height="540" fill="#9CC9E8" {B}/>'
    s += f'<rect x="0" y="960" width="{N}" height="640" fill="#B4B0A8"/>'
    s += place(val("a15v", mood="soft"), 300, 760, 1.05)
    s += place(kaua("a15k", helmet=False, sling=True), 1300, 800, 1.05)
    s += place(diego("a15d", mood="neutral", look=(8, 6)), 800, 720, 1.2)
    return s, [(.5, .45), (.19, .47), (.81, .5)]

SCENES = [sc01, sc02, sc03, sc04, sc05, sc06, sc07, sc08, sc09, sc10, sc11, sc12, sc13, sc14, sc15]

if __name__ == "__main__":
    OUT.mkdir(exist_ok=True); focal = {}
    for i, fn in enumerate(SCENES, 1):
        body, pts = fn()
        (OUT / f"cena{i:02d}.html").write_text(html(defs() + body, N, N))
        focal[f"cena{i:02d}"] = pts
    json.dump(focal, open(OUT / "focal.json", "w"), indent=1)
    print("ok", len(SCENES))
