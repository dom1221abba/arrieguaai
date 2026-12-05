---
name: narracao
description: Escrever, marcar e dirigir textos para narração falada (locução de vídeo, YouTube, documentário, podcast, audiolivro, telejornal, publicidade) e preparar texto para voz sintética (TTS). Use quando o usuário pedir um roteiro narrado, uma locução, "texto para ler em voz alta", narração estilo documentário/Discovery, audiolivro, ou quando o bot precisar gerar áudio a partir de texto.
---

# Narração

Narração é texto escrito para o **ouvido**, não para o olho. Quem ouve não pode voltar
a linha: cada frase precisa ser entendida na primeira vez.

## 1. Antes de escrever, defina

1. **Formato e estilo** (escolha um e mantenha):
   - *Documentário / Discovery*: grave, curioso, pausado, frases de impacto.
   - *YouTube explicativo*: próximo, conversado, energia média-alta, "você".
   - *Telejornal*: neutro, objetivo, ritmo constante, a notícia na primeira frase.
   - *Audiolivro / história*: acompanha o arco emocional, diferencia personagens.
   - *Publicitário*: um benefício, uma emoção, uma chamada para ação.
2. **Ouvinte**: quem é e o que ele já sabe.
3. **Duração alvo**: em português, uma narração conta com cerca de **130–160 palavras por minuto**
   (calma ≈ 130, explicativa ≈ 150, publicitária ≈ 170). Calcule e informe a duração estimada.

## 2. Regras de escrita para o ouvido

- Frases curtas: **até ~20 palavras**. Uma ideia por frase.
- Ordem direta: sujeito, verbo, complemento. Evite intercalações longas entre vírgulas.
- Comece com um **gancho** nos primeiros 5–10 segundos: pergunta, fato surpreendente ou conflito.
- Prefira palavras fáceis de pronunciar; evite encontros que travam a língua ("três pratos de trigo").
- Escreva números como se falam ("mil e quinhentos", "quase metade") e arredonde quando puder.
- Siglas: explique na primeira vez ou escreva como se lê ("o ene-esse-a", "a OTAN").
- Repetir a ideia principal é bom: o ouvinte não tem "voltar a página".
- Use transições faladas: "Mas tem um detalhe.", "E é aqui que tudo muda.", "Agora, presta atenção."
- Termine com fechamento claro: resumo, reflexão ou chamada para ação.

## 3. Os quatro controles da voz

Indique no roteiro como usar cada um:

| Controle | Para que serve |
|---|---|
| **Ritmo (velocidade)** | Acelere na ação e na empolgação; desacelere em revelações, números e explicações difíceis. |
| **Pausa** | Deixa a ideia "assentar". Pausa antes de uma revelação cria expectativa. |
| **Ênfase** | Destaque **uma** palavra-chave por frase, não várias. |
| **Tom e entonação** | Subir/descer a melodia; sorriso na voz em trechos leves, tom grave no sério. |

Volume também conta: falar mais baixo, perto do microfone, cria intimidade e tensão.

## 4. Marcação de roteiro (padrão desta skill)

Sempre entregue o roteiro marcado, para quem vai gravar ou para o TTS:

- `/` pausa curta (respiração, ~0,5 s)
- `//` pausa longa (~1 s ou mais)
- `**palavra**` ênfase
- `[+]` acelerar · `[-]` desacelerar
- `[↑]` entonação sobe · `[↓]` entonação desce (final de afirmação)
- `[tom: …]` direção de interpretação (ex.: `[tom: sussurrado, tenso]`)
- `(resp)` ponto para respirar em frases longas

Exemplo:

```
[tom: documentário, curioso]
Em mil novecentos e oitenta e oito, / um único programa / derrubou
**dez por cento** da internet. //
[-] O autor? / Um estudante. / [↓] Vinte e três anos. //
[+] Em poucas horas, / milhares de computadores / pararam de responder.
```

## 5. Direção de interpretação

- Narre **para uma pessoa**, não para "o público". Imagine alguém à sua frente.
- Entenda o texto antes de ler: saiba qual é a frase mais importante de cada parágrafo.
- Varie: ritmo, tom e volume constantes viram sono. Mude a cada bloco de ideia.
- Final de frase afirmativa **desce**; não deixe tudo "subindo" como pergunta.
- Em histórias, siga o arco: onde a história cresce e onde ela respira.
- Personagens (audiolivro): mude levemente altura, ritmo ou textura, sem caricatura.

## 6. Preparo da voz (quando o usuário vai gravar)

Inclua dicas curtas quando fizer sentido:
- Aquecimento: vibração de lábios, "brrr", bocejo, exercícios de articulação (rolha/caneta entre os dentes por 1–2 min).
- Respiração diafragmática; respire nas marcas `/` e `(resp)`, nunca no meio da ideia.
- Hidratação; evite leite e café logo antes de gravar.
- Postura ereta, de pé se possível; sorria em trechos leves (o sorriso aparece na voz).
- Grave um trecho, ouça, ajuste. Erre e repita a frase inteira, não só a palavra.

## 7. Texto para voz sintética (TTS / Gemini)

Ao preparar texto para TTS:
- Remova as marcações visuais (`/`, `**`, `[+]`) e converta-as em **instrução de estilo**
  em linguagem natural no início, ex.: `Diga em tom de documentário, pausado e curioso: …`.
- Use pontuação para pausas: vírgula (curta), ponto (média), reticências ou parágrafo (longa).
- Escreva números, siglas e termos técnicos por extenso como devem soar.
- Divida textos longos em blocos de 1–3 parágrafos para gerar e juntar o áudio.

## 8. Gerar o áudio (narrar de verdade)

O narrador fica em `narracao/narrar.py` e entende as marcações da seção 4.

**Vozes** (use sempre uma neural, a menos que o usuário peça offline):
- Neurais, soam humanas, precisam de internet: `antonio` (masculina, padrão), `francisca`, `thalita` (femininas).
- Piper, offline e mais robóticas: `faber`, `cadu`, `jeff`.

Preparar uma vez por sessão:
```
python3 -m venv /tmp/claude-0/narrador && /tmp/claude-0/narrador/bin/pip install -q -r narracao/requirements.txt
```
Narrar (salve o roteiro marcado num .txt primeiro). Nas sessões na nuvem, o proxy exige
`SSL_CERT_FILE` apontando para a CA dele:
```
SSL_CERT_FILE=/root/.ccr/ca-bundle.crt /tmp/claude-0/narrador/bin/python -W ignore \
  narracao/narrar.py roteiro.txt -o narracao/saidas/NOME.mp3 --voz antonio
```
- `--velocidade 1.1` mais rápido, `0.9` mais lento; `[+]`/`[-]` mudam só um trecho.
- Na voz neural, `/` vira vírgula (pausa natural sem quebrar a entonação) e `//` vira silêncio real.
- Entregue o MP3 com SendUserFile (display: render). Você não ouve o áudio: peça a avaliação do usuário.

Fluxo quando o usuário mandar um texto para narrar: aplique as seções 1–5 para montar o
roteiro marcado, mostre-o, gere o MP3 e envie. Não reescreva o conteúdo do usuário além de
ajustes para o ouvido (números por extenso, frases longas quebradas) sem avisar.

## 9. Formato da entrega

Ao produzir uma narração, entregue nesta ordem:
1. **Ficha**: estilo, público, palavras, duração estimada.
2. **Roteiro marcado** (seção 4).
3. **Versão limpa** (sem marcações), pronta para TTS ou teleprompter.
4. **Notas de direção**: 3–5 dicas específicas para este texto.

## Referências consultadas

Técnicas reunidas a partir de aulas de narração e locução no YouTube (títulos e descrições)
e de práticas consolidadas de locução:
- Como Criar uma Narração Cativante para Vídeos — https://www.youtube.com/watch?v=YBQ-rfzLrXE
- Aprenda a Dominar a Narração com 7 Tipos de Vozes — https://www.youtube.com/watch?v=b_Igcf1jAhA
- Telejornalismo: Elementos de Técnicas de Voz e Narração — https://www.youtube.com/watch?v=UnvAdp-RIIQ
- Marking Up Scripts for Audio Narration — https://www.youtube.com/watch?v=lyca2Dw6Jxk
- How to do Voice Overs – Pacing Techniques — https://www.youtube.com/watch?v=dqAcFx3YLj0
- 25 Voice Over Tips Explained with Examples — https://www.youtube.com/watch?v=x8q_fiXFLpw
- Storytelling Techniques: Use Your Voice — https://www.youtube.com/watch?v=r-kI2wZs0Jg
