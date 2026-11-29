"""EP02 — 15 ilustrações 1:1 (1600x1600), sem texto."""
import json, pathlib, random
from chars import robson, tiao, ryan, extra, place, picape, INK
from covers import html
from scenes import defs, rain, buildings, room_wall, phone_big, N, B
from covers_ep02 import obra
OUT = pathlib.Path(__file__).resolve().parents[2] / "ep02-pedreiro" / "ilustracoes"

def tiles(x, y, w, h, c1="#E8EEF2", c2="#D5DEE5", sz=80):
    s = ""
    for i, yy in enumerate(range(y, y + h, sz)):
        for j, xx in enumerate(range(x, x + w, sz)):
            s += f'<rect x="{xx}" y="{yy}" width="{sz}" height="{sz}" fill="{c1 if (i+j)%2 else c2}" stroke="#AAB4BC" stroke-width="3"/>'
    return s

def roof(x, y, w, broken=False):
    h = 260; d = 140  # telhado inclinado visto de frente/baixo, bem visível
    s = f'<path d="M {x},{y} L {x+w},{y+d} L {x+w},{y+d+h} L {x},{y+h} Z" fill="#B5542F" {B}/>'
    for k in range(0, h, 52):
        s += f'<path d="M {x},{y+k} L {x+w},{y+d+k}" stroke="#7E3A20" stroke-width="5"/>'
    for k in range(0, w, 70):
        s += f'<path d="M {x+k},{y+k*d/w} L {x+k},{y+k*d/w+h}" stroke="#8E4426" stroke-width="3"/>'
    if broken:
        bx = x + w * .55; by = y + d * .55 + 90
        s += f'<path d="M {bx},{by} l 60,10 l -14,40 l 44,10 l -30,60 l -90,-30 Z" fill="#1A1A1A" {B}/>'
    s += f'<path d="M {x},{y+h} L {x+w},{y+d+h} L {x+w},{y+d+h+22} L {x},{y+h+22} Z" fill="#9AA3AD" {B}/>'
    return s

def sc01():  # casa à noite, Robson no celular (os R$ 10.400)
    s = room_wall("#3B4A5E", "#334154", "#4A3A2E", 1250)
    s += f'<rect x="1040" y="200" width="380" height="440" fill="#14122B" {B}/><circle cx="1330" cy="300" r="40" fill="#FFF3C4"/>'
    s += f'<circle cx="800" cy="900" r="520" fill="url(#cyanglow)"/>'
    s += place(robson("e1", mood="neutral", helmet=False, look=(-2, 9)), 800, 640, 1.7)
    s += phone_big(840, 1240, .9, "#57E1F2", "money") + f'<ellipse cx="800" cy="1330" rx="70" ry="55" fill="#C68E62" {B}/>'
    s += f'<rect width="{N}" height="{N}" fill="url(#vig)"/>'
    return s, [(.5, .4), (.52, .78), (.8, .27)]

def sc02():  # pedindo as contas na construtora
    s = obra(N, N, 1150, 5)
    s += place(extra("e2", "#F1FAEE"), 1150, 640, 1.35)
    s += f'<path d="M 1050,500 C 1050,400 1250,400 1250,500 Z" fill="#F7F7F7" {B}/>'  # capacete do engenheiro
    s += f'<rect x="1180" y="920" width="170" height="230" rx="10" fill="#8B5A2B" {B}/><rect x="1200" y="950" width="130" height="180" fill="#fff"/>'
    s += place(robson("e2r", mood="neutral", look=(8, 0)), 480, 620, 1.45)
    s += f'<g transform="rotate(-8 800 960)"><rect x="720" y="860" width="170" height="220" fill="#fff" {B}/>' + "".join(f'<line x1="745" y1="{900+i*30}" x2="865" y2="{900+i*30}" stroke="#999" stroke-width="5"/>' for i in range(6)) + '</g>'
    s += f'<ellipse cx="740" cy="980" rx="40" ry="32" fill="#C68E62" {B}/>'
    return s, [(.3, .38), (.72, .38), (.5, .6)]

def sc03():  # prévia: telhado com telha quebrada, boné caído
    s = f'<rect width="{N}" height="{N}" fill="#4B5563"/>' + f'<rect width="{N}" height="700" fill="#2F3747"/>'
    for cx, cy, r in [(300, 200, 220), (700, 140, 260), (1200, 220, 280)]:
        s += f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="#3A4252" opacity=".9"/>'
    s += f'<rect x="0" y="560" width="{N}" height="700" fill="#D8CFC0" {B}/>'
    s += roof(-40, 330, 1300, broken=True)
    s += f'<rect x="0" y="1260" width="{N}" height="340" fill="#9C9C9C"/>'
    for (x, y, r) in [(560, 1330, 20), (640, 1360, -30), (700, 1300, 50)]:
        s += f'<rect x="{x}" y="{y}" width="70" height="30" fill="#B5542F" {B} transform="rotate({r} {x} {y})"/>'
    s += f'<g transform="translate(980,1380) rotate(-18)"><path d="M -70,0 C -72,-70 72,-70 70,0 Z" fill="#D62828" {B}/><rect x="-70" y="-4" width="140" height="14" fill="#9B1B1B" {B}/></g>'
    s += f'<g transform="translate(1180,1420) rotate(30)"><ellipse cx="0" cy="0" rx="70" ry="26" fill="#2B9348" {B}/></g>'  # chinelo
    s += rain(31, 500, .4)
    s += f'<rect width="{N}" height="{N}" fill="url(#vig)"/>'
    return s, [(.45, .55), (.6, .85), (.3, .35)]

def sc04():  # o tamanho do mercado: muitos operários
    s = obra(N, N, 1000, 12)
    cols = ["#E85D04", "#2A9D8F", "#457B9D", "#264653", "#9D0208", "#588157", "#6C757D"]
    hats = ["#F2C14E", "#F7F7F7", "#E85D04", "#2A9D8F"]
    r = random.Random(4)
    for row, (yy, sc) in enumerate([(860, .6), (1010, .78)]):
        for i in range(8 - row):
            x = 110 + i * (1400 / (7 - row)) + r.randint(-25, 25)
            if row == 1 and 620 < x < 980: continue
            s += place(extra(f"o{row}{i}", r.choice(cols)), x, yy, sc)
            s += f'<path d="M {x-100*sc},{yy-40*sc} C {x-100*sc},{yy-150*sc} {x+100*sc},{yy-150*sc} {x+100*sc},{yy-40*sc} Z" fill="{r.choice(hats)}" {B}/>'
    s += place(robson("e4", mood="neutral"), 800, 1080, 1.0)
    return s, [(.5, .67), (.2, .55), (.8, .57)]

def sc05():  # madrugada carregando a picape
    s = f'<rect width="{N}" height="{N}" fill="#2B2F55"/><rect width="{N}" height="900" fill="#E9A06B" opacity=".35"/>'
    s += buildings(980, 41, ("#3A3F6B", "#323760"), .25)
    s += f'<rect x="0" y="980" width="{N}" height="620" fill="#4E4A57"/>'
    s += place(robson("e5", mood="tired", helmet=False, look=(-10, 6)), 1240, 700, 1.15)
    s += f'<g transform="translate(640,1360) scale(1.25)">{picape()}</g>'
    s += f'<g transform="translate(330,1015)"><ellipse cx="0" cy="0" rx="120" ry="90" fill="#E85D04" {B}/><ellipse cx="-60" cy="-10" rx="40" ry="50" fill="#3A3A3A" {B}/></g>'  # betoneira
    return s, [(.77, .42), (.4, .75), (.2, .63)]

def sc06():  # empreitada: banheiro com azulejo
    s = tiles(0, 0, N, 1180) + f'<rect x="0" y="1180" width="{N}" height="420" fill="#9CA3AF"/>'
    s += f'<rect x="980" y="250" width="420" height="520" fill="#C8CFD6" {B}/>'  # parede sem revestimento
    s += place(robson("e6", mood="neutral", look=(10, 2)), 640, 620, 1.4)
    s += f'<g transform="translate(980,860) rotate(-20)"><path d="M 0,0 L 120,-30 L 140,40 L 20,60 Z" fill="#9AA3AD" {B}/><rect x="-80" y="10" width="100" height="24" fill="#8B5A2B" {B}/></g>'
    for x in (1100, 1200, 1300):
        s += f'<rect x="{x}" y="1230" width="90" height="90" fill="#E8EEF2" {B}/>'
    return s, [(.4, .38), (.75, .35), (.68, .6)]

def sc07():  # orçamento: Robson medindo na casa da cliente
    s = room_wall("#F1E3C8", "#E8D6B5", "#B08B62", 1200)
    s += f'<rect x="120" y="260" width="360" height="300" fill="#9CC9E8" {B}/><line x1="300" y1="260" x2="300" y2="560" stroke="{INK}" stroke-width="5"/>'
    s += f'<path d="M 560,420 L 1000,420" stroke="#F2C14E" stroke-width="16"/><path d="M 560,420 L 1000,420" stroke="{INK}" stroke-width="3"/>'
    for x in range(580, 1000, 40):
        s += f'<line x1="{x}" y1="412" x2="{x}" y2="428" stroke="{INK}" stroke-width="3"/>'
    s += place(extra("e7", "#C77DFF"), 1250, 700, 1.25)
    s += place(robson("e7r", mood="neutral", helmet=False, look=(10, -2)), 520, 700, 1.25)
    return s, [(.33, .44), (.78, .44), (.5, .27)]

def sc08():  # Mestre Tião apresentado
    s = obra(N, N, 1050, 22)
    s += place(robson("e8", mood="neutral", look=(-10, 0)), 300, 800, .95)
    s += place(tiao("e8t"), 930, 640, 1.55)
    return s, [(.58, .4), (.19, .5), (.6, .7)]

def sc09():  # desgaste: saco de cimento no ombro sob sol forte
    s = obra(N, N, 1050, 30) + f'<circle cx="1350" cy="220" r="260" fill="#FFF3B0" opacity=".55"/>'
    s += place(robson("e9", mood="tired", look=(0, 4)), 760, 640, 1.5)
    s += f'<g transform="translate(520,860) rotate(-12)"><rect x="-160" y="-80" width="320" height="170" rx="30" fill="#D9CBB0" {B}/><rect x="-150" y="-20" width="300" height="40" fill="#5C7AEA"/></g>'
    for (x, y) in [(560, 470), (980, 450)]:
        s += f'<path d="M {x},{y} c 8,14 8,24 0,30 c -8,-6 -8,-16 0,-30 Z" fill="#9BE7FF" stroke="{INK}" stroke-width="3"/>'
    return s, [(.47, .38), (.3, .25), (.5, .7)]

def sc10():  # mesa: fazendo as contas
    from scenes import sc11
    body, _ = sc11()
    body = body.replace('diego', 'x')
    s = room_wall("#D8C3A5", "#CDB698", "#8E7356", 1500)
    s += f'<circle cx="700" cy="420" r="420" fill="url(#lamp)"/>'
    s += place(robson("e10", mood="worried", helmet=False, look=(0, 10)), 800, 620, 1.3)
    s += f'<rect x="0" y="1050" width="{N}" height="560" fill="#A0522D" {B}/>'
    for i, (x, y, rot) in enumerate([(300, 1120, -8), (520, 1150, 6), (1050, 1110, -4), (1250, 1170, 9)]):
        s += f'<g transform="rotate({rot} {x+90} {y+110})"><rect x="{x}" y="{y}" width="180" height="230" fill="#fff" {B}/>' + "".join(f'<line x1="{x+20}" y1="{y+40+k*34}" x2="{x+160}" y2="{y+40+k*34}" stroke="#999" stroke-width="5"/>' for k in range(5)) + '</g>'
    s += f'<rect x="740" y="1130" width="180" height="250" rx="16" fill="#2B2D42" {B}/><rect x="765" y="1155" width="130" height="60" fill="#A7F3D0" {B}/>'
    for k in range(9):
        s += f'<rect x="{765+(k%3)*45}" y="{1235+(k//3)*45}" width="38" height="36" rx="6" fill="#8D99AE" stroke="{INK}" stroke-width="3"/>'
    s += f'<rect x="1300" y="900" width="120" height="150" rx="10" fill="#F2C14E" {B}/><circle cx="1360" cy="975" r="34" fill="#333"/>'  # trena
    return s, [(.5, .38), (.52, .78), (.85, .6)]

def sc11():  # padaria: café de domingo com o Tião
    s = room_wall("#F4D8A8", "#EBCB94", "#8B5E3C", 1150)
    s += f'<rect x="0" y="200" width="{N}" height="120" fill="#B23A3A" {B}/>'
    for x in range(80, N, 300):
        s += f'<rect x="{x}" y="380" width="220" height="260" fill="#FFF3D6" {B}/><circle cx="{x+110}" cy="510" r="60" fill="#D9A25B" {B}/>'
    s += place(robson("e11", mood="worried", helmet=False, look=(10, 2)), 430, 760, 1.15)
    s += place(tiao("e11t"), 1170, 740, 1.15)
    s += f'<rect x="0" y="1180" width="{N}" height="420" fill="#6B4A33" {B}/>'
    for x in (560, 1040):
        s += f'<path d="M {x-50},1120 L {x+50},1120 L {x+40},1210 L {x-40},1210 Z" fill="#fff" {B}/><path d="M {x+48},1140 q 40,10 0,50" stroke="{INK}" stroke-width="6" fill="none"/>'
    return s, [(.27, .47), (.73, .46), (.5, .72)]

def sc12():  # Ryan apresentado, nuvens de chuva
    s = obra(N, N, 1050, 51) + f'<rect width="{N}" height="1050" fill="#3A4252" opacity=".55"/>'
    for cx, cy, rx in [(200, 120, 260), (620, 90, 300), (1050, 140, 280), (1450, 100, 260)]:
        s += f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{rx*.45}" fill="#4B5563" {B}/>'
    s += place(ryan("e12"), 760, 640, 1.45)
    s += f'<g transform="translate(1300,1450)"><ellipse cx="-40" cy="0" rx="70" ry="24" fill="#2B9348" {B}/><ellipse cx="60" cy="10" rx="70" ry="24" fill="#2B9348" {B}/></g>'
    return s, [(.47, .38), (.8, .9), (.5, .15)]

def sc13():  # a queda
    s = f'<rect width="{N}" height="{N}" fill="#3A4252"/>'
    s += f'<rect x="0" y="420" width="{N}" height="800" fill="#D8CFC0" {B}/>'
    s += roof(-40, 180, 1200, broken=True)
    s += f'<rect x="0" y="1180" width="{N}" height="420" fill="#9C9C9C"/>'
    s += f'<rect x="200" y="560" width="40" height="640" fill="#8B5A2B" {B} transform="rotate(8 220 880)"/>'  # escada
    s += place(ryan("e13", mood="pain", cap=False, hurt=True), 600, 960, 1.0)
    for (x, y, r) in [(860, 1420, 20), (940, 1460, -30), (380, 1450, 50)]:
        s += f'<rect x="{x}" y="{y}" width="70" height="30" fill="#B5542F" {B} transform="rotate({r} {x} {y})"/>'
    s += place(robson("e13r", mood="shocked", look=(-10, 6)), 1260, 700, 1.05)
    s += f'<g transform="translate(980,1300) rotate(-18)"><path d="M -60,0 C -62,-60 62,-60 60,0 Z" fill="#D62828" {B}/></g>'
    s += rain(61, 600, .45)
    s += f'<rect width="{N}" height="{N}" fill="url(#vig)"/>'
    return s, [(.37, .6), (.79, .44), (.55, .3)]

def sc14():  # pronto-socorro
    s = f'<rect width="{N}" height="{N}" fill="#1A2238"/>'
    s += f'<rect x="80" y="160" width="1440" height="960" fill="#E8EEF2" {B}/><rect x="80" y="160" width="1440" height="120" fill="#2A9D8F" {B}/>'
    s += f'<rect x="740" y="180" width="40" height="120" fill="#E10600"/><rect x="700" y="220" width="120" height="40" fill="#E10600"/>'
    s += f'<rect x="560" y="420" width="480" height="700" fill="#9CC9E8" {B}/>'
    s += f'<rect x="0" y="1120" width="{N}" height="480" fill="#5D6068"/>'
    s += place(extra("e14", "#F1FAEE"), 800, 760, 1.0)
    s += place(ryan("e14y", mood="pain", cap=False, hurt=True, sling=True), 360, 900, 1.15)
    s += place(robson("e14r", mood="tired", helmet=False, look=(-8, 2)), 1240, 860, 1.2)
    return s, [(.22, .5), (.77, .48), (.5, .43)]

def sc15():  # final: equipe com EPI, Ryan de capacete e cinto
    s = obra(N, N, 1050, 70)
    s += place(tiao("e15t", mood="soft"), 300, 760, 1.05)
    s += place(ryan("e15y", epi=True), 1300, 800, 1.05)
    s += place(robson("e15r", mood="neutral"), 800, 700, 1.2)
    return s, [(.5, .42), (.19, .47), (.81, .5)]

SCENES = [sc01, sc02, sc03, sc04, sc05, sc06, sc07, sc08, sc09, sc10, sc11, sc12, sc13, sc14, sc15]
if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True); focal = {}
    for i, fn in enumerate(SCENES, 1):
        body, pts = fn()
        (OUT / f"cena{i:02d}.html").write_text(html(defs() + body, N, N)); focal[f"cena{i:02d}"] = pts
    json.dump(focal, open(OUT / "focal.json", "w"), indent=1); print("ok")
