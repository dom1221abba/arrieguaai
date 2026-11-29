"""EP02 Pedreiro autônomo — âncoras do áudio, cenas, overlays e SFX."""
import pathlib, sys
from timeline import Finder, load, norm  # noqa
ILL = pathlib.Path(__file__).resolve().parents[2] / "ep02-pedreiro" / "ilustracoes"
TITLE = "PEDREIRO AUTÔNOMO"
RECEIPT_TITLE = "A CONTA DO ROBSON"
FOOTER = "QUANTO SOBRA?  ·  EP02 PEDREIRO AUTÔNOMO"
SUMMARY_TOTAL = "3.599,95"
RS16, RS9 = .74, .70
RECEIPT_W = 470

PLAN = [
 # ---------------- BLOCO 1
 ("faz a conta comigo", 1, [{"k": "title", "dur": 4.2}], [("whoosh", 0), ("hammer", .3)]),
 ("esse foi o valor", 1, [{"k": "arrow", "val": "R$ 10.400", "lab": "COBRADO EM 3 OBRAS NO MÊS", "dur": 6.5}], [("cash", "@arrow")]),
 ("quase quatro vezes o salario", 2, [{"k": "badge", "txt": "14 ANOS DE CARTEIRA ASSINADA EM CONSTRUTORA", "dur": 4.5}], [("pop", "@badge")]),
 ("enquanto o tiktok", 1, [{"k": "badge", "txt": "TREND “CLT PREMIUM”: VA, PLANO DE SAÚDE, 14º", "dur": 5}], [("pop", "@badge")]),
 ("o robson fez o caminho contrario", 2, [{"k": "badge", "txt": "PEDIU AS CONTAS → ABRIU MEI → PEDREIRO AUTÔNOMO", "dur": 4.5}], [("whoosh", 0), ("pop", "@badge")]),
 ("e ele nao esta sozinho", 4, [{"k": "badge", "txt": "NOVO CAGED: ~9,1 MILHÕES PEDIRAM DEMISSÃO (MAI/25–ABR/26)", "at": "pediram demissao", "dur": 6}], [("pop", "@badge")]),
 ("e a construcao civil virou", 4, [{"k": "badge", "txt": "CBIC: FALTA MÃO DE OBRA · CUSTO DA MÃO DE OBRA +5% EM 2026", "at": "falta a mao de obra", "dur": 7}], [("pop", "@badge"), ("grinder", 1.0)]),
 ("so que tem o outro lado", 9, [{"k": "badge", "txt": "MTE 2025: 806 MIL ACIDENTES DE TRABALHO · 3.644 MORTES", "color": "red", "at": "registrou mais", "dur": 7}], [("impact", "@badge")]),
 ("e e ai que essa historia vai doer", 3, [{"k": "peak", "at": "telhado sem cinto"}], [("thunder", 0), ("rain", 0, 13), ("scrape", "@peak"), ("impact", "@peak")]),
 ("entao a pergunta e simples", 1, [], [("whoosh", 0)]),
 # ---------------- BLOCO 2
 ("o dia do robson comeca", 5, [{"k": "badge", "txt": "5H30 → 17H · SÁBADO É DIA DE ORÇAMENTO", "at": "sabado e dia", "dur": 5}], [("whoosh", 0), ("hammer", 6), ("pop", "@badge")]),
 ("o primeiro segredo", 6, [{"k": "badge", "txt": "SEGREDO 1: COBRAR POR EMPREITADA, NÃO POR DIÁRIA", "dur": 5}, {"k": "arrow", "val": "~R$ 200", "lab": "DIÁRIA COMUM EM MUITAS CIDADES", "at": "em muitas cidades", "dur": 5}], [("pop", "@badge"), ("cash", "@arrow")]),
 ("banheiro fechado", 6, [], [("hammer", 0)]),
 ("o segundo segredo", 7, [{"k": "badge", "txt": "SEGREDO 2: ORÇAMENTO É TRABALHO DE GRAÇA", "dur": 4.5}, {"k": "badge", "txt": "3 VISITAS → 1 OBRA FECHADA", "at": "para cada tres", "dur": 4}], [("pop", "@badge"), ("pop", "@badge2")]),
 ("o terceiro segredo", 7, [{"k": "badge", "txt": "SEGREDO 3: O MATERIAL É DO CLIENTE, O PRAZO É SEU", "dur": 6}], [("pop", "@badge")]),
 ("foi numa dessas obras", 8, [{"k": "badge", "txt": "MESTRE TIÃO · 62 ANOS · 40 DE OBRA", "at": "sebastiao", "dur": 5}], [("whoosh", 0), ("pop", "@badge")]),
 ("e ele tem uma frase", 8, [{"k": "quote", "txt": "Obra boa é aquela em que todo mundo volta pra casa.", "who": "MESTRE TIÃO, 40 ANOS DE OBRA", "at": "obra boa e aquela", "dur": 6}], [("impact", "@quote")]),
 ("porque tem o desgaste", 9, [], []),
 ("e altura", 3, [{"k": "badge", "txt": "NR-35: ACIMA DE 2 METROS = TRABALHO EM ALTURA", "at": "a norma regulamentadora", "dur": 7}], [("whoosh", 0), ("pop", "@badge")]),
 ("entao eu te pergunto", 8, [{"k": "postit", "txt": "Trocaria a CLT por um trabalho sem chefe?", "dur": 8}], [("pop", "@postit")]),
 # ---------------- BLOCO 3
 ("agora sim a conta inteira", 10, [{"k": "receipt_on"}], [("whoosh", 0)]),
 ("faturamento bruto do mes", 10, [{"k": "line", "i": 0}], [("cash", 0)]),
 ("primeira linha o ajudante", 6, [{"k": "line", "i": 1, "at": "diarias de"}], [("click", "@line")]),
 ("segunda linha combustivel", 5, [{"k": "badge", "txt": "GASOLINA: R$ 6,47/L · MÉDIA ANP NOV/2026", "at": "media nacional", "dur": 4.5}, {"k": "line", "i": 2, "at": "np 720"}], [("pop", "@badge"), ("click", "@line")]),
 ("terceira manutencao", 5, [{"k": "line", "i": 3}], [("click", "@line")]),
 ("quarta ferramenta", 6, [{"k": "line", "i": 4, "at": "420 por mes"}], [("grinder", 1.2), ("click", "@line")]),
 ("quinta material de consumo", 6, [{"k": "line", "i": 5, "at": "espacador"}], [("click", "@line")]),
 ("sexta equipamento de protecao", 10, [{"k": "line", "i": 6, "at": "oculos"}], [("click", "@line")]),
 ("setima o mei", 10, [{"k": "line", "i": 7, "at": "a guia de"}, {"k": "badge", "txt": "DAS MEI 2026 · PEDREIRO INDEPENDENTE: R$ 86,05", "at": "a guia de", "dur": 5}], [("click", "@line"), ("pop", "@badge")]),
 ("oitava celular", 10, [{"k": "line", "i": 8}], [("click", "@line")]),
 ("nona marmita", 10, [{"k": "line", "i": 9, "at": "484"}], [("click", "@line")]),
 ("desima o calote", 10, [{"k": "line", "i": 10, "at": "520"}], [("click", "@line")]),
 ("somando tudo", 10, [{"k": "line", "i": 11, "at": "sobra um"}], [("cash", "@line")]),
 ("so que falta", 2, [{"k": "line", "i": 12, "at": "guardar 700"}, {"k": "line", "i": 13, "at": "mais 350"}], [("click", "@line"), ("click", "@line2")]),
 ("a sobra real e limpa", 10, [{"k": "line", "i": 14}, {"k": "arrow", "val": "R$ 3.600", "lab": "SOBRA REAL E LIMPA/MÊS", "dur": 5}], [("cash", "@arrow")]),
 ("agora divide pelas horas", 9, [{"k": "receipt_off"}, {"k": "arrow", "val": "R$ 15/h", "lab": "~240 HORAS NO MÊS", "at": "15 reais por hora", "dur": 5}], [("whoosh", 0), ("cash", "@arrow")]),
 ("na construtora somando", 2, [{"k": "badge", "txt": "CLT: ~R$ 3.400/MÊS · 44 H/SEMANA ≈ R$ 17,90/H", "at": "ele levava", "dur": 6}, {"k": "badge", "txt": "AUTÔNOMO: SÓ +R$ 200/MÊS E MENOS POR HORA", "color": "red", "at": "ou seja", "dur": 6}], [("pop", "@badge"), ("impact", "@badge2")]),
 ("me fala nos comentarios", 10, [{"k": "postit", "txt": "Já fez a conta do seu trabalho por hora?", "dur": 4.2}], [("pop", "@postit")]),
 # ---------------- BLOCO 4
 ("ai chega a quinta feira da cozinha", 6, [{"k": "badge", "txt": "QUINTA-FEIRA · ENTREGA NO SÁBADO · CHUVA FORTE", "dur": 6}], [("whoosh", 0), ("thunder", 8.5), ("rain", 8.5, 60)]),
 ("era ai que entrava o ryan", 12, [{"k": "badge", "txt": "RYAN · 19 ANOS · AJUDANTE HÁ 2 MESES", "dur": 5}], [("pop", "@badge")]),
 ("e com uma mania perigosa", 12, [{"k": "badge", "txt": "SEM CINTO · SEM CAPACETE · DE CHINELO", "color": "red", "dur": 5.5}], [("pop", "@badge")]),
 ("as 4 da tarde", 3, [], []),
 ("o ryan ouviu o cliente", 3, [], [("whoosh", 0)]),
 ("a telha quebrou", 13, [{"k": "peak"}, {"k": "badge", "txt": "QUEDA DE 3 METROS", "color": "red", "at": "foram 3 metros", "dur": 3.5}], [("scrape", 0), ("impact", 0.1)]),
 ("o robson tinha 2 escolhas", 13, [], []),
 ("ele largou tudo", 14, [{"k": "badge", "txt": "PUNHO QUEBRADO · 40 DIAS SEM TRABALHAR", "at": "punho quebrado", "dur": 5}], [("whoosh", 0), ("pop", "@badge")]),
 ("e ai veio a parte", 14, [{"k": "badge", "txt": "SEM REGISTRO, SEM MEI, SEM INSS = SEM AUXÍLIO", "color": "red", "at": "sem qualidade", "dur": 5}, {"k": "badge", "txt": "RISCO: JUSTIÇA PODE RECONHECER VÍNCULO DE EMPREGO", "at": "pode reconhecer", "dur": 5.5}], [("impact", "@badge"), ("pop", "@badge2")]),
 ("agora faz a conta", 10, [{"k": "crisis_on"}, {"k": "cline", "i": 1, "at": "descontou"}, {"k": "cline", "i": 2, "at": "decidiu pagar"}, {"k": "cline", "i": 3, "at": "remedio"}, {"k": "cline", "i": 4, "at": "talabarte"}, {"k": "cline", "i": 5, "at": "o mes fechou"}, {"k": "peak", "at": "negativos"}],
  [("click", "@cline"), ("click", "@cline2"), ("click", "@cline3"), ("click", "@cline4"), ("impact", "@peak")]),
 # ---------------- BLOCO 5
 ("no domingo o robson", 11, [{"k": "crisis_off"}], [("whoosh", 0)]),
 ("voce errou duas vezes", 11, [{"k": "quote", "txt": "Quem sobe sem cinto na sua obra cai na sua conta.", "who": "MESTRE TIÃO", "at": "quem sobe sem cinto", "dur": 6.5}], [("impact", "@quote")]),
 ("pro tiao quem e dono", 8, [], []),
 ("so que tem o outro lado", 14, [{"k": "badge", "txt": "MORA COM A MÃE E 2 IRMÃOS · PAGA A CONTA DE LUZ", "at": "ele mora com", "dur": 6}], [("pop", "@badge")]),
 ("vamos resumir rapidinho", 10, [{"k": "sum_on", "offs": [1.8, 4.7, 7.6, 11.8]}], [("whoosh", 0), ("click", 1.8), ("click", 4.7), ("click", 7.6), ("cash", 11.8)]),
 ("e no unico mes", 3, [{"k": "sum_off"}, {"k": "arrow", "val": "−R$ 430", "lab": "O MÊS DA QUEDA", "at": "essa sobra virou", "dur": 5}], [("impact", "@arrow")]),
 ("a liberdade de ser dono", 8, [], []),
 ("o ryan alias", 15, [{"k": "badge", "txt": "RYAN VAI FAZER O CURSO DE TRABALHO EM ALTURA", "dur": 5.5}], [("whoosh", 0), ("ding", "@badge")]),
 ("agora e a sua vez", 15, [{"k": "postit", "txt": "Quem paga a queda: ROBSON ou RYAN?", "at": "escreve aqui", "dur": 8.5}], [("pop", "@postit")]),
]

RECEIPT = [("Faturamento", "+10.400,00", False), ("Ajudante (18 diárias)", "−2.700,00", True), ("Combustível", "−720,00", True),
           ("Carro (manut.+seguro)", "−380,00", True), ("Ferramentas", "−420,00", True), ("Material de consumo", "−190,00", True),
           ("EPI", "−90,00", True), ("DAS MEI 2026", "−86,05", True), ("Celular + anúncio", "−160,00", True), ("Marmita", "−484,00", True),
           ("Calote (5%)", "−520,00", True), ("= Subtotal", "4.649,95", False), ("Reserva 13º/férias/FGTS", "−700,00", True), ("Reserva afastamento", "−350,00", True)]
RECEIPT_TOTALS = [10400, 7700, 6980, 6600, 6180, 5990, 5900, 5813.95, 5653.95, 5169.95, 4649.95, 4649.95, 3949.95, 3599.95, 3599.95]
CRISIS = [("Sobra real do mês", "3.599,95", False), ("Desconto do cliente", "−1.600,00", True), ("Diárias pagas ao Ryan", "−1.500,00", True),
          ("Remédio e transporte", "−280,00", True), ("Kit trabalho em altura", "−650,00", True)]
CRISIS_TOTALS = [3599.95, 1999.95, 499.95, 219.95, -430.05, -430.05]
SUMMARY = [("Faturamento bruto", "10.400,00", False), ("Custos", "−5.750,05", True), ("Reservas", "−1.050,00", True), ("Sobra real", "3.599,95", False)]

SOURCES = [
 "Novo Caged / MTE – recorde de pedidos de demissão (mai/2025–abr/2026)",
 "CBIC – escassez de mão de obra, salário de admissão e CUB (custo da mão de obra) 2026",
 "MTE / Inspeção do Trabalho – acidentes de trabalho 2016–2025 (806.011 acidentes e 3.644 óbitos em 2025)",
 "NR-35 – Trabalho em Altura (acima de 2 metros do nível inferior)",
 "Resolução CGSN 140/2018, Anexo XI – MEI pedreiro independente (CNAE 4399-1/03); DAS 2026 R$ 86,05",
 "ANP – Síntese Semanal de Preços nº 45/2026 (gasolina C, média nacional)",
 "CNN Brasil – trend “CLT Premium” no TikTok; O Povo – vídeos virais de pedreiros revelando ganhos",
 "Diárias, custos de ferramentas, carro e alimentação: estimativas de mercado (personagem fictício)",
]

def resolve(words_path):
    f = Finder(load(words_path)); shots = []
    for anchor, scene, ovs, sfx in PLAN:
        t0 = f.find(anchor); save = f.pos; res = []
        for o in ovs:
            o = dict(o)
            if "at" in o: f.pos = save; o["t"] = f.find(o["at"])
            else: o["t"] = t0 + (0.15 if o["k"] not in ("receipt_on", "crisis_on", "sum_on", "peak") else 0)
            res.append(o)
        f.pos = save
        shots.append({"t": t0, "scene": scene, "anchor": anchor, "ov": res, "sfx": sfx})
    return shots

if __name__ == "__main__":
    for s in resolve(sys.argv[1]):
        print(f"{s['t']:7.2f} cena{s['scene']:02d} {s['anchor']:<36} " + " ".join(f"{o['k']}@{o['t']:.1f}" for o in s["ov"]))
