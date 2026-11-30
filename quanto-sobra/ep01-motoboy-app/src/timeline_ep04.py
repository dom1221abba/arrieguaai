"""EP04 Dedetizadora — âncoras do áudio, cenas, overlays e SFX."""
import pathlib, sys
from timeline import Finder, load, norm  # noqa
ILL = pathlib.Path(__file__).resolve().parents[2] / "ep04-dedetizadora" / "ilustracoes"
TITLE = "DEDETIZADORA"
RECEIPT_TITLE = "A CONTA DA JOANA"
FOOTER = "QUANTO SOBRA?  ·  EP04 DEDETIZADORA"
SUMMARY_TOTAL = "1.130,00"
RS16, RS9 = .74, .70
RECEIPT_W = 470

PLAN = [
 # ---------------- BLOCO 1
 ("faz a conta comigo", 1, [{"k": "title", "dur": 4.2}], [("whoosh", 0)]),
 ("pouco mais de", 1, [{"k": "arrow", "val": "R$ 1.130", "lab": "SOBRA POR MÊS, DEPOIS DE TUDO", "dur": 6}], [("cash", "@arrow")]),
 ("quem olha de fora", 2, [{"k": "badge", "txt": "AUTÔNOMA · 20 SERVIÇOS/MÊS · ~R$ 300 CADA", "dur": 5}], [("pop", "@badge")]),
 ("numa empresa de controle de pragas", 3, [{"k": "badge", "txt": "ANTES: CARTEIRA ASSINADA EM EMPRESA DE PRAGAS", "dur": 4.5}], [("pop", "@badge")]),
 ("o salario medio de dedetizador", 3, [{"k": "badge", "txt": "CAGED: R$ 2.041 BRUTO · 44 H/SEMANA", "dur": 5.5}], [("pop", "@badge")]),
 ("e tem uma regra que a maioria", 4, [{"k": "badge", "txt": "DEDETIZAÇÃO FORA DO MEI", "color": "red", "at": "a dedetizacao nao e", "dur": 6}], [("impact", "@badge")]),
 ("precisou de outra empresa", 4, [], [("whoosh", 0)]),
 ("o veneno que ela respira", 9, [{"k": "badge", "txt": "O RISCO QUE NÃO APARECE NO PREÇO", "color": "red", "dur": 5}], [("pop", "@badge")]),
 ("bora fazer essa conta", 10, [], [("whoosh", 0)]),
 # ---------------- BLOCO 2
 ("a joana comeca cedo", 5, [{"k": "badge", "txt": "ROTINA: 9 HORAS POR DIA · 6 DIAS/SEMANA", "dur": 5}], [("engine", 0), ("pop", "@badge")]),
 ("antes de cada servico", 7, [{"k": "badge", "txt": "ANTES DE CADA SERVIÇO: TEM CRIANÇA? ANIMAL?", "dur": 5.5}], [("pop", "@badge")]),
 ("o primeiro segredo", 6, [{"k": "badge", "txt": "SEGREDO 1: O PRODUTO É O QUE MAIS COMPRA", "dur": 5}, {"k": "arrow", "val": "~R$ 900", "lab": "PRODUTOS POR MÊS", "at": "quase mil reais", "dur": 5}], [("pop", "@badge"), ("cash", "@arrow")]),
 ("o segundo segredo", 14, [{"k": "badge", "txt": "SEGREDO 2: SEM CAIXA, SERVIÇO DE GRAÇA", "dur": 5}], [("pop", "@badge")]),
 ("o terceiro segredo", 9, [{"k": "badge", "txt": "SEGREDO 3: A PROTEÇÃO NÃO É OPCIONAL", "dur": 5.5}], [("pop", "@badge")]),
 ("foi nesse caminho que a joana", 8, [{"k": "badge", "txt": "SEU ABÍLIO · 58 ANOS · 30 DE DEDETIZAÇÃO", "dur": 5.5}], [("whoosh", 0), ("pop", "@badge")]),
 ("praga a gente mata", 8, [{"k": "quote", "txt": "Praga a gente mata em uma hora. Gente intoxicada leva meses para voltar.", "who": "SEU ABÍLIO", "dur": 7}], [("impact", "@quote")]),
 ("e tem um desgaste que ninguem conta", 9, [{"k": "badge", "txt": "DOR NO OMBRO · NARIZ QUE ARDE · CHEIRO QUE FICA", "dur": 5.5}], [("pop", "@badge")]),
 ("entao eu te pergunto", 10, [{"k": "postit", "txt": "Trocaria a carteira por um trabalho que pode te fazer mal?", "dur": 8}], [("pop", "@postit")]),
 # ---------------- BLOCO 3
 ("agora sim a conta inteira", 10, [{"k": "receipt_on"}], [("whoosh", 0)]),
 ("faturamento bruto do mes", 10, [{"k": "line", "i": 0}], [("cash", 0)]),
 ("primeira linha produtos quimicos", 6, [{"k": "line", "i": 1}], [("click", "@line")]),
 ("segunda manutencao", 6, [{"k": "line", "i": 2}], [("click", "@line")]),
 ("terceira combustivel", 5, [{"k": "badge", "txt": "GASOLINA: R$ 6,47/L · MÉDIA ANP NOV/2026", "at": "media nacional", "dur": 4.5}, {"k": "line", "i": 3}], [("pop", "@badge"), ("click", "@line")]),
 ("quarta a parcela da van", 5, [{"k": "line", "i": 4}], [("click", "@line")]),
 ("quinta equipamento de protecao", 5, [{"k": "line", "i": 5}], [("click", "@line")]),
 ("sexta contador", 5, [{"k": "line", "i": 6}], [("click", "@line")]),
 ("setima imposto", 5, [{"k": "line", "i": 7}], [("click", "@line")]),
 ("oitava celular", 5, [{"k": "line", "i": 8}], [("click", "@line")]),
 ("nona alimentacao", 5, [{"k": "line", "i": 9}], [("click", "@line")]),
 ("decima a reserva", 5, [{"k": "line", "i": 10}], [("click", "@line")]),
 ("essa e a sobra real", 10, [{"k": "line", "i": 11}, {"k": "arrow", "val": "R$ 1.130", "lab": "SOBRA REAL E LIMPA/MÊS", "dur": 5.5}], [("cash", "@arrow")]),
 ("agora divide pelas horas", 8, [{"k": "receipt_off"}, {"k": "arrow", "val": "R$ 5,70/h", "lab": "~198 HORAS NO MÊS", "at": "das r 5", "dur": 5}], [("whoosh", 0), ("cash", "@arrow")]),
 ("na carteira assinada o salario", 3, [{"k": "badge", "txt": "CLT: R$ 2.041 BRUTO · SEM CONTADOR, SEM EPI", "at": "seria de", "dur": 5.5}], [("pop", "@badge")]),
 ("me fala nos comentarios", 10, [{"k": "postit", "txt": "Quanto vale uma hora sua?", "dur": 5}], [("pop", "@postit")]),
 # ---------------- BLOCO 4
 ("e ai chega a semana da crise", 14, [{"k": "badge", "txt": "SEMANA DA CRISE", "color": "red", "dur": 4}], [("whoosh", 0)]),
 ("um sabado de manha a joana aceitou", 11, [{"k": "badge", "txt": "APARTAMENTO SEM JANELA · PRAZO APERTADO", "color": "red", "dur": 6}], [("pop", "@badge")]),
 ("misturou o produto no balde", 11, [{"k": "badge", "txt": "SEM MÁSCARA · CÔMODO FECHADO", "color": "red", "dur": 5}], [("pop", "@badge")]),
 ("em menos de uma hora", 12, [{"k": "badge", "txt": "TONTURA · DOR DE CABEÇA · ENJOO", "dur": 5}], [("pop", "@badge")]),
 ("ficou palido", 12, [{"k": "peak", "at": "vomitou"}], [("impact", "@peak")]),
 ("o senhor abilio que tinha ido", 13, [], [("siren", 0)]),
 ("no pronto socorro", 13, [{"k": "badge", "txt": "OBSERVAÇÃO · 2 SEMANAS AFASTADO", "dur": 5.5}], [("pop", "@badge")]),
 ("nesse mesmo fim de semana", 14, [{"k": "crisis_on"}, {"k": "cline", "i": 1, "at": "porque o cliente desistiu"}, {"k": "cline", "i": 2, "at": "ajuda de custo para o aprendiz"}, {"k": "cline", "i": 3, "at": "gastou"}, {"k": "cline", "i": 4, "at": "virou um saldo"}], [("click", "@cline"), ("click", "@cline2"), ("click", "@cline3"), ("impact", "@cline4")]),
 ("e ainda ficou com a duvida", 14, [{"k": "badge", "txt": "QUEM RESPONDE PELA EMPRESA?", "color": "red", "dur": 5}], [("pop", "@badge")]),
 # ---------------- BLOCO 5
 ("no domingo a joana foi conversar", 8, [{"k": "crisis_off"}], [("whoosh", 0)]),
 ("produto quimico nao tem meio termo", 8, [{"k": "quote", "txt": "Quem leva a empresa tem que levar a segurança junto.", "who": "SEU ABÍLIO", "dur": 6}], [("impact", "@quote")]),
 ("mas tem o outro lado", 12, [{"k": "badge", "txt": "LÉO: 19 ANOS · NUNCA TEVE TREINAMENTO", "at": "o leo nao e descuidado", "dur": 5}], [("pop", "@badge")]),
 ("o erro nao e de uma pessoa so", 6, [{"k": "badge", "txt": "PROTEÇÃO TRATADA COMO LUXO", "color": "red", "dur": 5}], [("pop", "@badge")]),
 ("vamos resumir rapidinho", 10, [{"k": "sum_on", "offs": [1.8, 4.7, 7.6, 11.0]}], [("whoosh", 0), ("click", 1.8), ("click", 4.7), ("click", 7.6), ("cash", 11.0)]),
 ("e num unico mes de crise", 14, [{"k": "sum_off"}, {"k": "arrow", "val": "−R$ 165", "lab": "SALDO DO MÊS DA CRISE", "at": "essa sobra virou", "dur": 5}], [("impact", "@arrow")]),
 ("o leo voltou ao trabalho", 15, [{"k": "badge", "txt": "LÉO VOLTA COM TREINAMENTO E MÁSCARA PRÓPRIA", "dur": 5.5}], [("whoosh", 0), ("ding", "@badge")]),
 ("agora e a sua vez", 15, [{"k": "postit", "txt": "EMPRESA, TRABALHADOR OU CLIENTE?", "dur": 8.5}], [("pop", "@postit")]),
]

RECEIPT = [("Faturamento", "+6.000,00", False), ("Produtos", "−900,00", True), ("Manutenção", "−350,00", True),
           ("Combustível", "−780,00", True), ("Parcela da van", "−780,00", True), ("EPI", "−250,00", True),
           ("Contador", "−200,00", True), ("Imposto (~6%)", "−360,00", True), ("Celular + anúncio", "−150,00", True),
           ("Alimentação", "−500,00", True), ("Reserva", "−600,00", True), ("= Sobra real", "1.130,00", False)]
RECEIPT_TOTALS = [6000, 5100, 4750, 3970, 3190, 2940, 2740, 2380, 2230, 1730, 1130, 1130]
CRISIS = [("Sobra normal", "1.130,00", False), ("Dois serviços perdidos", "−600,00", True), ("Ajuda de custo ao Léo", "−300,00", True),
          ("Remédio e transporte", "−145,00", True), ("Troca de EPI e ventilação", "−250,00", True)]
CRISIS_TOTALS = [1130, 530, 230, 85, -165]
SUMMARY = [("Faturamento bruto", "6.000,00", False), ("Custos", "−4.870,00", True), ("Reserva", "−600,00", True), ("Sobra real", "1.130,00", False)]

SOURCES = [
 "CAGED / Portal Salário – dedetizador com carteira: R$ 2.041 bruto (jornada de 44 h)",
 "ANP – Síntese Semanal de Preços nº 45/2026 (gasolina C, média nacional)",
 "Dedetização fora do MEI e enquadramento no Simples: fontes contábeis (a confirmar)",
 "Anvisa e alvará sanitário municipal para controle de pragas (a confirmar na sua cidade)",
 "Ministério da Saúde – boletim especial de intoxicações por agrotóxicos (jul/2026)",
 "Custos, produtos, parcela da van, EPI e alimentação: estimativas de mercado (personagem fictícia)",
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
