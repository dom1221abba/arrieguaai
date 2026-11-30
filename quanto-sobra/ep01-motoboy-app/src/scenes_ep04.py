"""EP04 — Dedetizadora. 15 ilustrações 1:1 (1600x1600), sem texto."""
import json, pathlib, random
from chars import place, extra, INK
from chars_ep04 import joana, abilio, leo
from covers import html
from scenes import defs, rain, buildings, room_wall, N, B
from covers_ep02 import obra
OUT = pathlib.Path(__file__).resolve().parents[2] / "ep04-dedetizadora" / "ilustracoes"

def van(color="#E9EEF2"):
    b = f'stroke="{INK}" stroke-width="5" stroke-linejoin="round"'
    s = f'<rect x="-190" y="-150" width="380" height="200" rx="18" fill="{color}" {b}/>'
    s += f'<path d="M 190,-100 L 270,-100 L 300,-20 L 300,50 L 190,50 Z" fill="{color}" {b}/>'
    s += f'<path d="M 205,-88 L 262,-88 L 282,-28 L 205,-28 Z" fill="#9CC9E8" {b}/>'
    s += f'<rect x="-150" y="-125" width="90" height="60" fill="#9CC9E8" {b}/>'
    s += f'<rect x="-140" y="-75" width="330" height="10" fill="#2F5AA8"/>'
    for cx in (-120, 210):
        s += f'<circle cx="{cx}" cy="50" r="46" fill="#1B1B1B" {b}/><circle cx="{cx}" cy="50" r="20" fill="#9AA3AD" {b}/>'
    return s

def pulver(x, y, sc=1.0):
    b = f'stroke="{INK}" stroke-width="5" stroke-linejoin="round"'
    return f'<g transform="translate({x},{y}) scale({sc})"><rect x="-70" y="-120" width="140" height="200" rx="22" fill="#F2C14E" {b}/><rect x="-20" y="-160" width="40" height="46" rx="8" fill="#444" {b}/><path d="M 20,-140 L 60,-210 L 80,-200" stroke="{INK}" stroke-width="10" fill="none"/></g>'

def sc01():  # noite: Joana faz a conta no celular
    s = room_wall("#2D3A4F", "#25303F", "#4A3A2E", 1250)
    s += f'<rect x="1040" y="200" width="380" height="440" fill="#14122B" {B}/>' + rain(4, 80, .4)
    s += f'<circle cx="800" cy="900" r="520" fill="url(#cyanglow)"/>'
    s += place(joana("e1", mood="neutral"), 800, 640, 1.7)
    s += f'<rect x="740" y="1000" width="110" height="170" rx="16" fill="#2B2B2B" {B}/><rect x="755" y="1020" width="80" height="130" rx="8" fill="#57E1F2"/>'
    s += f'<rect width="{N}" height="{N}" fill="url(#vig)"/>'
    return s, [(.5, .4), (.52, .75), (.75, .3)]

def sc02():  # bairro ao entardecer, Joana com pulverizador nas costas
    s = f'<rect width="{N}" height="{N}" fill="url(#dusk)"/>' + buildings(900, 22, ("#C9B79C", "#B8A58A"), .25)
    s += f'<rect x="0" y="900" width="{N}" height="700" fill="#7A6E66"/>'
    s += place(joana("e2", mood="neutral"), 780, 720, 1.4)
    s += f'<path d="M 1200,930 L 1500,930 L 1500,1050 L 1200,1050 Z" fill="#C8BBA6" {B}/>'
    return s, [(.49, .43), (.2, .45), (.8, .6)]

def sc03():  # escritório antigo: contrato de carteira na mesa
    s = room_wall("#D9D2C3", "#CFC6B4", "#8E8F93", 1150)
    s += f'<rect x="0" y="250" width="{N}" height="22" fill="#2F5AA8" {B}/>'
    s += f'<rect x="1000" y="180" width="300" height="200" fill="#F7F7F7" {B}/>'
    s += f'<path d="M 300,1000 L 1400,1000 L 1400,1120 L 300,1120 Z" fill="#9C6B3F" {B}/>'
    s += f'<g transform="rotate(-6 850 1040)"><rect x="700" y="960" width="300" height="220" fill="#fff" {B}/>' + "".join(f'<line x1="725" y1="{1000+i*30}" x2="975" y2="{1000+i*30}" stroke="#999" stroke-width="5"/>' for i in range(5)) + '</g>'
    s += f'<rect x="740" y="1100" width="200" height="40" fill="#C1121F" {B}/>'
    s += place(extra("e3x", "#8E8F93"), 1200, 620, 1.3)
    s += place(joana("e3", mood="neutral"), 520, 600, 1.35)
    return s, [(.33, .4), (.72, .66), (.5, .6)]

def sc04():  # mesa: ME, imposto e a placa "MEI não permitido"
    s = room_wall("#E8DCC9", "#DCCFB8", "#7D6A55", 1200)
    s += f'<rect x="180" y="200" width="420" height="280" fill="#FFF8E7" {B}/>'
    s += f'<rect x="220" y="250" width="340" height="50" fill="#C1121F" {B}/>'
    s += "".join(f'<line x1="230" y1="{330+i*35}" x2="580" y2="{330+i*35}" stroke="#999" stroke-width="5"/>' for i in range(4))
    s += f'<path d="M 920,260 L 1120,260 L 1120,480 L 920,480 Z" fill="#fff" {B}/><circle cx="1020" cy="310" r="34" fill="#2F5AA8"/>'
    s += f'<rect x="200" y="900" width="1200" height="300" fill="#8B5E3C" {B}/>'
    s += f'<rect x="1040" y="560" width="200" height="260" rx="14" fill="#2B2D42" {B}/><rect x="1065" y="585" width="150" height="50" fill="#A7F3D0" {B}/>'
    s += place(joana("e4", mood="worried"), 700, 680, 1.25)
    return s, [(.5, .46), (.25, .3), (.8, .58)]

def sc05():  # amanhecer: carregando a van
    s = f'<rect width="{N}" height="{N}" fill="url(#dusk)"/>' + buildings(1000, 33, ("#A08A74", "#8E7B66"), .15)
    s += f'<rect x="0" y="1000" width="{N}" height="600" fill="#6E6A60"/>'
    s += f'<g transform="translate(700,1200) scale(1.25)">{van()}</g>'
    s += pulver(1250, 980, 1.1)
    s += place(joana("e5", mood="neutral"), 380, 780, 1.1)
    return s, [(.48, .6), (.7, .66), (.25, .45)]

def sc06():  # estoque: produtos e frascos
    s = room_wall("#E0E6EA", "#D1D9DE", "#6B7078", 1000)
    s += f'<rect x="0" y="420" width="{N}" height="30" fill="#8B5E3C" {B}/><rect x="0" y="700" width="{N}" height="30" fill="#8B5E3C" {B}/>'
    cols = ["#E85D04", "#2A9D8F", "#F2C14E", "#C1121F", "#457B9D", "#9D4EDD"]
    for row, yy in enumerate([330, 610]):
        for i in range(9):
            x = 90 + i * 165; c = cols[(i + row) % len(cols)]
            s += f'<rect x="{x}" y="{yy-120}" width="110" height="120" rx="14" fill="{c}" {B}/><rect x="{x+30}" y="{yy-160}" width="50" height="40" fill="#444" {B}/>'
            s += f'<rect x="{x+18}" y="{yy-80}" width="74" height="34" fill="#fff" {B}/>'
    s += f'<rect x="200" y="1060" width="1200" height="260" fill="#8B5E3C" {B}/>'
    s += f'<rect x="560" y="1100" width="240" height="90" fill="#FFD166" {B}/>'
    s += place(joana("e6", mood="neutral"), 1220, 700, 1.1)
    return s, [(.2, .4), (.5, .4), (.8, .7)]

def sc07():  # casa com criança e cachorro: pergunta antes do serviço
    s = room_wall("#F1E3C8", "#E8D6B5", "#B08B62", 1200)
    s += f'<rect x="1100" y="160" width="360" height="300" fill="#9CC9E8" {B}/>'
    s += place(extra("e7c", "#E85D04"), 780, 720, .95)
    s += f'<circle cx="1200" cy="850" r="42" fill="#F4A261" {B}/><rect x="1150" y="880" width="110" height="130" rx="30" fill="#F4A261" {B}/>'
    s += f'<rect x="380" y="780" width="230" height="340" fill="#7AC7E3" {B}/>'
    s += place(joana("e7", mood="neutral"), 540, 640, 1.3)
    s += f'<path d="M 840,850 L 860,840" stroke="{INK}"/>'
    return s, [(.32, .45), (.7, .45), (.5, .6)]

def sc08():  # Seu Abílio, o veterano, sentado no banco do ponto
    s = obra(N, N, 1060, 44)
    s += place(joana("e8", mood="neutral"), 360, 800, .95)
    s += place(abilio("e8a", mood="stern"), 1000, 620, 1.55)
    return s, [(.6, .4), (.22, .5), (.62, .7)]

def sc09():  # dor no ombro e no nariz depois de um dia
    s = f'<rect width="{N}" height="{N}" fill="url(#dusk)"/>' + buildings(900, 55, ("#9C6B5A", "#8A5D4F"), .2)
    s += f'<circle cx="1250" cy="420" r="260" fill="#FFE27A" opacity=".35"/>'
    s += f'<rect x="0" y="960" width="{N}" height="640" fill="#7A6E66"/>'
    s += place(joana("e9", mood="worried"), 760, 680, 1.5)
    s += pulver(430, 980, 1.2)
    return s, [(.47, .42), (.2, .58), (.8, .45)]

def sc10():  # conta na mesa da cozinha
    s = room_wall("#D8C3A5", "#CDB698", "#8E7356", 1200)
    s += f'<circle cx="800" cy="420" r="420" fill="url(#lamp)"/>'
    s += place(joana("e10", mood="worried"), 800, 620, 1.25)
    s += f'<rect x="0" y="1100" width="{N}" height="500" fill="#A0522D" {B}/>'
    for i, (x, y, rot) in enumerate([(260, 1150, -8), (480, 1170, 6), (1040, 1140, -4)]):
        s += f'<g transform="rotate({rot} {x+90} {y+110})"><rect x="{x}" y="{y}" width="180" height="230" fill="#fff" {B}/>' + "".join(f'<line x1="{x+20}" y1="{y+40+k*34}" x2="{x+160}" y2="{y+40+k*34}" stroke="#999" stroke-width="5"/>' for k in range(5)) + '</g>'
    s += f'<rect x="1220" y="1010" width="160" height="220" rx="16" fill="#2B2D42" {B}/><rect x="1240" y="1030" width="120" height="50" fill="#A7F3D0" {B}/>'
    return s, [(.5, .4), (.5, .78), (.8, .62)]

def sc11():  # apartamento pequeno, sem janela, Léo com balde
    s = f'<rect width="{N}" height="{N}" fill="#3B3A3E"/>'
    s += f'<rect x="0" y="1150" width="{N}" height="450" fill="#7A6E66" {B}/>'
    s += f'<rect x="60" y="180" width="520" height="960" fill="#B5A999" {B}/>'
    s += f'<rect x="1000" y="260" width="300" height="400" fill="#2B2B2B" {B}/>'  # porta fechada
    s += f'<rect x="1280" y="300" width="20" height="30" fill="#E9E0C9"/>'
    s += f'<ellipse cx="800" cy="1200" rx="140" ry="50" fill="#5F8A8B" {B}/>'  # balde
    s += f'<rect x="660" y="1100" width="280" height="110" fill="#5F8A8B" {B}/>'
    s += place(leo("e11", mood="grin"), 760, 640, 1.25)
    s += f'<ellipse cx="800" cy="1180" rx="60" ry="20" fill="#EFE7DA" opacity=".6"/>'
    s += rain(11, 0, 0)
    s += f'<rect width="{N}" height="{N}" fill="url(#vig)"/>'
    return s, [(.5, .4), (.5, .72), (.8, .3)]

def sc12():  # corredor: Léo passando mal, Joana apoia, Abílio chama ajuda
    s = room_wall("#DDD6C7", "#CFC6B4", "#7E7060", 1100)
    s += f'<rect x="1150" y="180" width="300" height="420" fill="#8FB8DE" {B}/>'
    s += place(leo("e12", mood="pain"), 480, 760, 1.3)
    s += place(joana("e12j", mood="worried"), 980, 720, 1.2)
    s += place(abilio("e12a", mood="stern"), 1380, 760, 1.05, flip=True)
    s += f'<rect x="1100" y="110" width="380" height="120" fill="#fff" {B}/>'
    s += f'<ellipse cx="520" cy="1260" rx="80" ry="40" fill="#8FA86B" stroke="{INK}" stroke-width="4" opacity=".7"/>'
    return s, [(.3, .4), (.5, .6), (.75, .4)]

def sc13():  # ambulância e pronto-socorro
    s = f'<rect width="{N}" height="{N}" fill="#1A2238"/>'
    s += f'<rect x="80" y="160" width="1440" height="960" fill="#E8EEF2" {B}/><rect x="80" y="160" width="1440" height="120" fill="#2A9D8F" {B}/>'
    s += f'<rect x="740" y="180" width="40" height="120" fill="#E10600"/><rect x="700" y="220" width="120" height="40" fill="#E10600"/>'
    s += f'<rect x="560" y="420" width="480" height="700" fill="#9CC9E8" {B}/>'
    s += f'<rect x="0" y="1120" width="{N}" height="480" fill="#5D6068"/>'
    s += f'<g transform="translate(260,1220) scale(1.1)">{van("#F7F7F7")}</g>'
    s += place(extra("e13", "#F1FAEE"), 1100, 760, 1.0)
    s += place(leo("e13l", mood="pain"), 800, 900, 1.05)
    return s, [(.3, .66), (.5, .5), (.77, .48)]

def sc14():  # Joana no escritório: cliente cancelou, envelope de ajuda
    s = room_wall("#CFD8DC", "#C2CDD3", "#6B7A84", 1100)
    s += f'<rect x="120" y="160" width="360" height="300" fill="#FFF8E7" {B}/>' + "".join(f'<line x1="145" y1="{210+i*40}" x2="455" y2="{210+i*40}" stroke="#999" stroke-width="5"/>' for i in range(6))
    s += f'<rect x="1000" y="200" width="420" height="240" fill="#FFF8E7" {B}/><path d="M 1000,200 L 1220,320 L 1420,200" stroke="{INK}" stroke-width="6" fill="none"/>'
    s += f'<rect x="0" y="1000" width="{N}" height="600" fill="#8B5E3C" {B}/>'
    s += f'<rect x="560" y="920" width="480" height="90" fill="#FFF8E7" {B}/>'
    s += place(joana("e14", mood="worried"), 800, 680, 1.25)
    return s, [(.5, .45), (.2, .3), (.8, .5)]

def sc15():  # final: Léo de máscara própria, Joana e Abílio na van
    s = f'<rect width="{N}" height="{N}" fill="url(#day)"/>' + buildings(900, 77, ("#C9B79C", "#B8A58A", "#D6C6AB"), .25)
    s += f'<rect x="0" y="900" width="{N}" height="700" fill="#B4B0A8"/>'
    s += f'<g transform="translate(800,1180) scale(1.1)">{van("#E9EEF2")}</g>'
    s += place(joana("e15j", mood="neutral"), 350, 720, 1.2)
    s += place(leo("e15l", mood="grin"), 1240, 720, 1.2)
    s += place(abilio("e15a", mood="soft"), 800, 560, .6)
    return s, [(.5, .5), (.22, .48), (.78, .48)]

SCENES = [sc01, sc02, sc03, sc04, sc05, sc06, sc07, sc08, sc09, sc10, sc11, sc12, sc13, sc14, sc15]
if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True); focal = {}
    for i, fn in enumerate(SCENES, 1):
        body, pts = fn()
        (OUT / f"cena{i:02d}.html").write_text(html(defs() + body, N, N)); focal[f"cena{i:02d}"] = pts
    json.dump(focal, open(OUT / "focal.json", "w"), indent=1); print("ok")
