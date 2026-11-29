"""Mapeia frases-chave do áudio -> timestamps e define cenas, overlays e SFX."""
import json, re, unicodedata, pathlib, sys
WORDS = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "words.json")

def norm(t):
    t = unicodedata.normalize("NFD", t.lower()); t = "".join(c for c in t if unicodedata.category(c) != "Mn")
    return re.findall(r"[a-z0-9]+", t)

def load(path):
    d = json.load(open(path)); toks = []
    for s in d:
        for w in s["words"]:
            for n in norm(w["w"]): toks.append((n, w["s"], w["e"]))
    return toks

class Finder:
    def __init__(self, toks): self.t = toks; self.pos = 0
    def find(self, phrase, end=False, fuzzy=0.75):
        p = norm(phrase); n = len(p); best = None
        for i in range(self.pos, len(self.t) - n + 1):
            hit = sum(1 for k in range(n) if self.t[i + k][0] == p[k])
            if hit / n >= fuzzy:
                best = i; break
        if best is None: raise SystemExit(f"ÂNCORA NÃO ENCONTRADA: {phrase}")
        self.pos = best + 1
        return self.t[best + n - 1][2] if end else self.t[best][1]

# (âncora, cena, [overlays...], [sfx...])   overlays: dicts; sfx: (nome, offset)
PLAN = [
 # ---------------- BLOCO 1
 ("faz a conta comigo", 1, [{"k": "title", "dur": 4.2}], [("whoosh", 0), ("engine", .2)]),
 ("esse e o numero que aparece", 1, [{"k": "arrow", "val": "R$ 7.200", "lab": "FATURAMENTO BRUTO NO APP/MÊS", "dur": 6.5}], [("cash", "@arrow")]),
 ("que o triplo do salario", 2, [{"k": "badge", "txt": "ANTES: ESTOQUISTA DE CARTEIRA ASSINADA", "dur": 4}], [("pop", "@badge")]),
 ("quem olha de fora", 5, [{"k": "badge", "txt": "SEM CHEFE · SEM PONTO · SEM HORÁRIO", "dur": 4.5}], [("pop", "@badge")]),
 ("foi exatamente isso que o diego pensou", 2, [], [("whoosh", 0)]),
 ("so que esse numero tem um problema", 1, [], []),
 ("numa sexta feira de chuva", 3, [{"k": "peak", "at": "cair no asfalto"}], [("rain", 0, 9), ("scrape", "@peak"), ("impact", "@peak")]),
 ("mas antes o tamanho desse mundo", 4, [{"k": "badge", "txt": "IBGE 2025: ~2 MILHÕES TRABALHAM POR APLICATIVO", "at": "milhoes de pessoas", "dur": 5}], [("whoosh", 0), ("pop", "@badge")]),
 ("os motociclistas de aplicativo tiveram", 4, [{"k": "arrow", "val": "R$ 2.221", "lab": "RENDA MÉDIA/MÊS · IBGE 2025", "dur": 5}], [("cash", "@arrow")]),
 ("na pesquisa anterior", 6, [{"k": "badge", "txt": "IBGE 2024: R$ 10,80/HORA · 45,2 H/SEMANA", "at": "ganhava em media", "dur": 6}], [("pop", "@badge")]),
 ("so um em cada cinco", 6, [{"k": "badge", "txt": "SÓ 1 EM CADA 5 CONTRIBUI PRO INSS", "color": "red", "dur": 5}], [("pop", "@badge")]),
 ("e tem o outro lado da moeda", 8, [{"k": "badge", "txt": "2024: 15.459 OCUPANTES DE MOTO MORTOS NO TRÂNSITO", "color": "red", "at": "morreram", "dur": 6}], [("impact", "@badge")]),
 ("para faturar", 1, [], [("whoosh", 0)]),
 # ---------------- BLOCO 2
 ("o dia do diego comeca", 5, [{"k": "badge", "txt": "10H ÀS 0H · 11 HORAS/DIA · 6 DIAS/SEMANA", "at": "sao 11 horas", "dur": 5}], [("whoosh", 0), ("engine", 3.0), ("pop", "@badge")]),
 ("vai para o ponto", 6, [], []),
 ("e nesses primeiros meses", 6, [], []),
 ("o primeiro segredo", 6, [{"k": "badge", "txt": "SEGREDO 1: PAGA POR ENTREGA, NÃO POR HORA", "dur": 5}, {"k": "arrow", "val": "R$ 7,50", "lab": "+ R$ 1,50/KM · TAXA MÍNIMA", "at": "taxa minima", "dur": 5}], [("pop", "@badge"), ("cash", "@arrow")]),
 ("o segundo segredo", 8, [{"k": "badge", "txt": "SEGREDO 2: QUEM MANDA É O BÔNUS", "dur": 4.5}, {"k": "badge", "txt": "IBGE: 50,1% TÊM A JORNADA PUXADA POR INCENTIVO", "at": "metade dos entregadores", "dur": 5}], [("ding", "@badge"), ("pop", "@badge2"), ("rain", 0, 10)]),
 ("o terceiro segredo", 10, [{"k": "badge", "txt": "SEGREDO 3: A MOTO É O SEU PATRÃO", "dur": 4.5}], [("pop", "@badge"), ("click", 3.5), ("click", 4.0)]),
 ("foi no ponto do shopping", 7, [{"k": "badge", "txt": "TIO VAL · 56 ANOS · 22 DE MOTOFRETE", "at": "valdir", "dur": 5}], [("whoosh", 0), ("pop", "@badge")]),
 ("e no primeiro dia ele olhou", 7, [{"k": "quote", "txt": "Na moto, a lataria é você.", "who": "TIO VAL, 22 ANOS DE MOTOFRETE", "at": "na moto a lataria", "dur": 5.5}], [("impact", "@quote")]),
 ("e tem o desgaste que nao aparece", 8, [], [("rain", 0, 12)]),
 ("entao eu te pergunto", 6, [{"k": "postit", "txt": "Você trabalharia 11h/dia na moto pra ganhar mais?", "dur": 7}], [("pop", "@postit")]),
 # ---------------- BLOCO 3
 ("agora sim a conta inteira", 11, [{"k": "receipt_on"}], [("whoosh", 0)]),
 ("faturamento bruto do mes", 11, [{"k": "line", "i": 0}], [("cash", 0)]),
 ("primeira linha combustivel", 9, [{"k": "badge", "txt": "GASOLINA: R$ 6,47/L · MÉDIA ANP NOV/2026", "at": "segundo a np", "dur": 4.5}, {"k": "line", "i": 1, "at": "np sao"}], [("engine", 0), ("click", "@line"), ("pop", "@badge")]),
 ("segunda linha manutencao", 10, [{"k": "line", "i": 2, "at": "uns r 470"}], [("click", "@line")]),
 ("terceira a parcela", 11, [{"k": "line", "i": 3, "at": "financiada r 620"}], [("click", "@line")]),
 ("quarta protecao", 11, [{"k": "line", "i": 4, "at": "batida r 180"}], [("click", "@line")]),
 ("quinta celular", 11, [{"k": "line", "i": 5}], [("click", "@line")]),
 ("sexta o mei", 11, [{"k": "line", "i": 6, "at": "subiu"}, {"k": "badge", "txt": "DAS MEI 2026 (SERVIÇOS): R$ 86,05", "at": "subiu", "dur": 4.5}], [("click", "@line"), ("pop", "@badge")]),
 ("setima comida na rua", 11, [{"k": "line", "i": 7, "at": "no mes"}], [("click", "@line")]),
 ("oitava equipamento", 11, [{"k": "line", "i": 8, "at": "60 por mes"}], [("click", "@line")]),
 ("somando tudo", 11, [{"k": "line", "i": 9, "at": "de custo"}], [("cash", "@line")]),
 ("parece otimo", 2, [{"k": "line", "i": 10, "at": "precisa guardar"}, {"k": "line", "i": 11, "at": "mais r 300"}], [("click", "@line"), ("click", "@line2")]),
 ("a sobra real e limpa", 11, [{"k": "line", "i": 12}, {"k": "arrow", "val": "R$ 3.348", "lab": "SOBRA REAL E LIMPA/MÊS", "dur": 5.5}], [("cash", "@arrow")]),
 ("agora divide pelas horas", 8, [{"k": "receipt_off"}, {"k": "arrow", "val": "R$ 11,70/h", "lab": "286 HORAS NO MÊS", "at": "da r 11", "dur": 5}], [("whoosh", 0), ("cash", "@arrow")]),
 ("na carteira assinada", 2, [{"k": "badge", "txt": "CLT: ~R$ 2.900/MÊS · 44 H/SEMANA", "at": "levava", "dur": 5}, {"k": "badge", "txt": "APP: +R$ 450/MÊS · +22 H/SEMANA", "at": "hoje ele ganha", "dur": 5}], [("pop", "@badge"), ("pop", "@badge2")]),
 ("me fala nos comentarios", 11, [{"k": "postit", "txt": "Esses R$ 450 a mais compensam?", "dur": 6}], [("pop", "@postit")]),
 # ---------------- BLOCO 4
 ("e ai chega a sexta feira de chuva", 12, [{"k": "badge", "txt": "SEXTA DE CHUVA: BÔNUS + ROTA DUPLA", "dur": 4.5}], [("whoosh", 0), ("ding", .6), ("rain", 0, 40)]),
 ("o diego ja contava", 12, [{"k": "arrow", "val": "R$ 380", "lab": "A NOITE QUE PAGA O MÊS", "dur": 4}], [("cash", "@arrow"), ("ding", 3.0), ("ding", 3.6)]),
 ("era o kaoan", 12, [{"k": "badge", "txt": "KAUÃ · 20 ANOS · NOVATO HÁ 3 MESES", "dur": 4.5}], [("pop", "@badge")]),
 ("rodava com capacete aberto", 12, [{"k": "badge", "txt": "CAPACETE ABERTO · CELULAR NA MÃO · SEM MEI", "color": "red", "dur": 6}], [("pop", "@badge")]),
 ("naquela noite", 13, [{"k": "peak", "at": "a moto deitou"}], [("engine", 0), ("scrape", "@peak"), ("impact", "@peak"), ("siren", 9)]),
 ("agora o diego tinha dois caminhos", 13, [], []),
 ("o diego desligou o aplicativo", 13, [{"k": "arrow", "val": "−R$ 250", "lab": "GUINCHO PAGO DO PRÓPRIO BOLSO", "at": "bolso 250", "dur": 4.5}], [("whoosh", 0), ("cash", "@arrow")]),
 ("e na porta da upa", 14, [{"k": "badge", "txt": "ACIDENTE DISPENSA CARÊNCIA, MAS EXIGE SER SEGURADO", "at": "a lei dispensa", "dur": 6.5}, {"k": "peak", "at": "zero"}], [("pop", "@badge"), ("impact", "@peak")]),
 ("sao dois meses sem renda", 14, [], []),
 ("no dia seguinte", 14, [{"k": "arrow", "val": "−R$ 1.080", "lab": "EMPRÉSTIMO PRO KAUÃ", "at": "o diego emprestou", "dur": 4.5}], [("cash", "@arrow")]),
 ("agora faz a conta do mes dele", 11, [{"k": "crisis_on"}, {"k": "cline", "i": 1, "at": "menos os 380"}, {"k": "cline", "i": 2, "at": "menos 250"}, {"k": "cline", "i": 3, "at": "menos 1 080"}, {"k": "cline", "i": 4, "at": "sobram"}], [("click", "@cline"), ("click", "@cline2"), ("click", "@cline3"), ("impact", "@cline4")]),
 # ---------------- BLOCO 5
 ("na segunda feira", 7, [{"k": "crisis_off"}, {"k": "quote", "txt": "Quem empresta pra quem não se protege vira o INSS dos outros.", "who": "TIO VAL", "at": "quem empresta", "dur": 6}], [("whoosh", 0), ("impact", "@quote")]),
 ("e a visao dura", 7, [], []),
 ("so que tem o outro lado", 14, [{"k": "badge", "txt": "MORA COM A MÃE DIARISTA · AJUDA NO ALUGUEL", "at": "ele mora", "dur": 5}], [("pop", "@badge")]),
 ("e se a financeira", 13, [], []),
 ("vamos resumir rapidinho", 11, [{"k": "sum_on"}], [("whoosh", 0), ("click", 1.5), ("click", 3.5), ("click", 5.5), ("cash", 8.0)]),
 ("e no unico mes ruim", 8, [{"k": "sum_off"}, {"k": "arrow", "val": "R$ 1.638", "lab": "SOBRA NO MÊS DA CRISE", "at": "essa sobra caiu", "dur": 5}], [("impact", "@arrow")]),
 ("a liberdade de largar", 8, [], [("rain", 0, 6)]),
 ("e o caua alias", 15, [{"k": "badge", "txt": "KAUÃ ABRIU O MEI NA SEMANA SEGUINTE", "dur": 5}], [("whoosh", 0), ("ding", "@badge")]),
 ("agora e a sua vez", 15, [{"k": "postit", "txt": "EMPRESTA ou NÃO EMPRESTA?", "at": "escreve aqui", "dur": 9}], [("pop", "@postit")]),
]

RECEIPT = [("Faturamento bruto", "+7.200,00", False), ("Combustível", "−665,00", True), ("Manutenção", "−470,00", True),
           ("Parcela da moto", "−620,00", True), ("Proteção veicular", "−180,00", True), ("Celular + internet", "−120,00", True),
           ("DAS MEI 2026", "−86,05", True), ("Comida na rua", "−650,00", True), ("Equipamentos", "−60,00", True),
           ("= Subtotal", "4.348,95", False), ("Reserva 13º + férias", "−700,00", True), ("Reserva emergência", "−300,00", True)]
RECEIPT_TOTALS = [7200.00, 6535.00, 6065.00, 5445.00, 5265.00, 5145.00, 5058.95, 4408.95, 4348.95, 4348.95, 3648.95, 3348.95, 3348.95]
CRISIS = [("Sobra real do mês", "3.348,95", False), ("Sexta perdida", "−380,00", True), ("Guincho", "−250,00", True), ("Empréstimo ao Kauã", "−1.080,00", True)]
CRISIS_TOTALS = [3348.95, 2968.95, 2718.95, 1638.95, 1638.95]
SUMMARY = [("Faturamento bruto", "7.200,00", False), ("Custos", "−2.851,05", True), ("Reservas (13º/férias/emerg.)", "−1.000,00", True), ("Sobra real", "3.348,95", False)]
SUMMARY_TOTAL = "3.348,95"

SOURCES = [
 "IBGE – PNAD Contínua: Trabalho por meio de plataformas digitais 2024 (out/2025) e 2025 (set/2026)",
 "Ministério da Saúde – SIM/DATASUS: óbitos de motociclistas 2024 (via Portal do Trânsito)",
 "Agência Brasil / Receita Federal / Sebrae – DAS MEI 2026 serviços R$ 86,05 (salário mínimo R$ 1.621)",
 "ANP – Síntese Semanal de Preços nº 45/2026 (gasolina C, média nacional)",
 "iFood – taxa mínima R$ 7,50 + R$ 1,50/km (reajuste jun/2025, via Tecnoblog/CNN Brasil)",
 "Lei 8.213/1991, art. 26, II – acidente dispensa carência; exige qualidade de segurado",
 "Custos de manutenção, parcela, proteção veicular e alimentação: estimativas de mercado (personagem fictício)",
]

def resolve(words_path):
    f = Finder(load(words_path)); shots = []
    for anchor, scene, ovs, sfx in PLAN:
        t0 = f.find(anchor)
        save = f.pos; res_ov = []
        for o in ovs:
            o = dict(o)
            if "at" in o:
                f.pos = save; o["t"] = f.find(o["at"])
            else:
                o["t"] = t0 + (0.15 if o["k"] not in ("receipt_on", "crisis_on", "sum_on") else 0)
            res_ov.append(o)
        f.pos = save
        shots.append({"t": t0, "scene": scene, "anchor": anchor, "ov": res_ov, "sfx": sfx})
    return shots

if __name__ == "__main__":
    sh = resolve(WORDS)
    for s in sh:
        print(f"{s['t']:7.2f}  cena{s['scene']:02d}  {s['anchor']:<40} " + " ".join(f"{o['k']}@{o['t']:.1f}" for o in s["ov"]))
