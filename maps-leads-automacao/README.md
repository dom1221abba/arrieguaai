# Automação do Maps Leads com Google Planilhas + Claude

Uma planilha do Google que pega os leads do app **Maps Leads** (ou do Google Maps
pela API oficial), completa os dados, pede ao **Claude** a análise e a mensagem de
WhatsApp, publica um site de demonstração e organiza o funil de vendas.

Não precisa de servidor: tudo roda no Google Apps Script, que é gratuito e fica na nuvem do Google.

```
 Celular (app Maps Leads) ──CSV──► Pasta no Google Drive ─┐
                                                          ├─► Planilha "Leads"
 Aba "Buscas" ──► Google Places API (oficial) ────────────┘        │
                                                                   ▼
        site do negócio (e-mail, CNPJ, Instagram, WhatsApp) + BrasilAPI (dados do CNPJ)
                                                                   ▼
        Claude: prioridade, resumo para você, mensagem de WhatsApp e textos do site
                                                                   ▼
        Site demo no GitHub Pages  +  link wa.me com a mensagem pronta
                                                                   ▼
        Etapas do funil, data do próximo contato e e-mail diário com os follow-ups
```

## O que cada parte faz

| Função | Como ficou |
|---|---|
| Coleta | Importa o CSV exportado pelo app **e/ou** busca direto na Google Places API (o caminho oficial, sem depender da tela do Maps). Leads repetidos são reconhecidos pelo telefone, Place ID ou nome + cidade, e nunca são duplicados |
| Dados extras | Lê o site do negócio atrás de e-mail, CNPJ, Instagram e link de WhatsApp; consulta o CNPJ na BrasilAPI (razão social, porte, MEI, CNAE, data de abertura, situação, sócios) |
| WhatsApp | Marca "Sim (link no site)", "Provável (celular)" ou "Improvável (fixo)". Se você tiver uma Evolution API, confirma o número de verdade |
| IA (Claude) | Para cada lead: prioridade (Quente, Morno ou Frio), resumo com o gancho da conversa, primeira mensagem de WhatsApp e textos do site demo. Na planilha também existe a função `=CLAUDE()` |
| Site demo | Página com os dados do negócio, publicada no GitHub Pages (grátis). O link entra na mensagem |
| Funil | Colunas Etapa e Próximo contato; ao mudar a etapa, a data do follow-up é calculada sozinha |
| Lembretes | E-mail diário com os follow-ups do dia e os leads quentes ainda não contatados |
| Envio | Você toca no link `wa.me` e a conversa abre com a mensagem pronta. Nada é enviado sozinho |

## Instalação (uns 15 minutos)

### 1. Criar a planilha e colar o código

1. Crie uma planilha nova em [sheets.new](https://sheets.new).
2. Menu **Extensões › Apps Script**.
3. Em **Configurações do projeto** (engrenagem), marque *Mostrar arquivo de manifesto "appsscript.json"*.
4. Volte ao **Editor** e crie um arquivo de script para cada `.gs` da pasta [`apps-script/`](apps-script)
   (Config, Sheet, Util, Prompts, Claude, Collect, Enrich, Sites, Pipeline, Crm, Menu) e cole o conteúdo.
   Substitua também o conteúdo do `appsscript.json`.
5. Salve e recarregue a planilha. Aparece o menu **🚀 Leads**.

### 2. Configurar

1. **🚀 Leads › 1. Configurar planilha**. O Google pede autorização na primeira vez.
2. Preencha a aba **Config**: pelo menos `SEU_NOME` e `O_QUE_VOCE_VENDE`.
3. **🚀 Leads › 2. Configurar chaves** e cole as chaves que for usar.

| Chave | Para quê | Onde conseguir |
|---|---|---|
| `ANTHROPIC_API_KEY` | Claude (análise e mensagens) | No [Claude Console](https://platform.claude.com), em *API keys*. A cobrança é por uso, com créditos pré-pagos |
| `PLACES_API_KEY` (opcional) | Coleta oficial no Google Maps | No [Google Cloud Console](https://console.cloud.google.com): crie um projeto, ative a **Places API (New)**, crie uma chave e restrinja-a a essa API. Exige conta de faturamento, mesmo dentro da cota grátis |
| `GITHUB_TOKEN` (opcional) | Publicar sites demo | Crie um repositório **público** com um README (ex.: `previas`), ative o GitHub Pages (Settings › Pages › branch `main`) e gere um *fine-grained token* com *Contents: Read and write* só nesse repositório |
| `EVOLUTION_API_KEY` (opcional) | Confirmar se o número tem WhatsApp | Só se você já roda uma [Evolution API](https://github.com/EvolutionAPI/evolution-api) |

As chaves ficam guardadas nas propriedades do script, fora da planilha. Mesmo assim,
quem tiver permissão de **edição** na planilha consegue abrir o script e ver as chaves.
Compartilhe só como leitor.

Para os sites demo, preencha também `GITHUB_REPO` (ex.: `ana/previas`) e `SITE_URL_BASE`
(ex.: `https://ana.github.io/previas`) na aba Config. Com `SITE_DEMO_AUTOMATICO` = `Sim`,
todo lead sem site próprio ganha uma página; com `Não`, você publica pelo menu, só para os escolhidos.

### 3. Levar o CSV do celular para o Drive

No app, **Exportar CSV** abre o "Salvar ou enviar" do Android. Crie uma pasta no Drive
(ex.: `Leads - CSV`) e coloque o link dela em `PASTA_DRIVE_ID`. Depois escolha uma das opções:

- **Manual:** no "Salvar ou enviar", escolha **Drive** e a pasta. A planilha importa sozinha na próxima hora (ou na hora, pelo menu *Importar CSVs do Drive*).
- **Automático com FolderSync:** salve o CSV em *Downloads* e crie no app FolderSync um par de sincronização *Downloads → pasta do Drive*, só envio, filtrando `*.csv`.
- **Tasker ou MacroDroid:** use a ação de envio para o Google Drive quando aparecer um `.csv` novo em *Downloads*.

Depois de importado, o arquivo é movido para a subpasta `Importados`.

### 4. Usar

- **Processar leads novos com o Claude**: enriquece os dados, gera a análise e a mensagem, publica o site demo e monta o link do WhatsApp.
- Toque em **Link WhatsApp**, revise a mensagem e envie. Depois mude a **Etapa** para *Contatado*: o *Próximo contato* fica 3 dias à frente (configurável em `DIAS_FOLLOW_UP`).
- Se o lead pedir para não ser contatado, use a etapa **Não contatar**: o link some e ele não é mais processado.
- **Selecionados: reescrever mensagem / publicar site demo**: refaz só as linhas que você selecionou.
- Para tentar de novo um lead que deu erro, apague a célula **Processado em** dele.
- Na aba **Buscas**, cadastre pesquisas como `barbearia em Fortaleza - CE`, marque **Ativa** e use *Coletar do Google Maps*.
- **Ativar automação**: de hora em hora importa e processa; às 8h manda o e-mail de follow-ups; às segundas, às 7h, roda as buscas ativas.

A função `=CLAUDE()` funciona em qualquer célula, e a resposta fica guardada por 6 horas para não cobrar de novo:

```
=CLAUDE("Sugira 3 nomes de domínio .com.br para este negócio"; B2:C2)
=CLAUDE("Escreva uma frase de abertura para este negócio"; B2:D2)
```

## Custos (estimativas; confira os preços atuais)

| Serviço | Custo |
|---|---|
| Google Planilhas e Apps Script | Grátis. Limites de uma conta comum: 6 min por execução, cerca de 90 min por dia somando os gatilhos, 100 e-mails por dia |
| Claude (`claude-opus-5-5`, padrão) | US$ 4 por milhão de tokens de entrada e US$ 20 por milhão de saída. Um lead usa por volta de 2 mil tokens de entrada e 1 mil de saída: **cerca de US$ 0,03 por lead** |
| Claude mais barato | Troque `CLAUDE_MODELO` na aba Config: `claude-sonnet-5-5` custa metade; `claude-haiku-5-5` custa menos de US$ 0,001 por lead, com mensagens mais simples |
| Google Places API | Telefone, site e nota entram na faixa *Enterprise* da Text Search, com 1.000 chamadas grátis por mês (cada chamada traz até 20 negócios) e depois cerca de US$ 35 por mil. Esses são os valores publicados em março de 2025 |
| BrasilAPI | Grátis, mantida pela comunidade, sem garantia de disponibilidade |
| GitHub Pages | Grátis em repositório público |

O campo `CLAUDE_ESFORCO` controla quanto o Claude pensa antes de responder. O padrão
`low` é rápido; `medium` ou `high` podem melhorar a análise, mas demoram mais e podem
passar do tempo máximo de uma requisição no Apps Script.

## Cuidados

- **LGPD:** a mensagem sempre termina oferecendo parar o contato, e a etapa *Não contatar* bloqueia o lead. Nomes de sócios vindos do CNPJ são dados pessoais: use só para a prospecção e apague quando não precisar mais.
- **Google:** coletar dados lendo a tela do Maps (o que o app faz) vai contra os termos de uso do Google. A aba Buscas usa a Places API, que é o caminho oficial.
- **Site demo:** a página avisa no topo e no rodapé que é uma demonstração e não o site oficial, e não aparece no Google (`noindex`). Se o negócio pedir, apague a pasta dele no repositório.
- **WhatsApp:** a planilha só monta links; quem envia é você, uma conversa por vez. Disparo em massa (inclusive pela Evolution API, que não é oficial) pode bloquear o seu número.

## Testes

O código foi testado no Node com a planilha e as APIs simuladas: o CSV real do app,
deduplicação, proteção contra fórmulas, chamada ao Claude, BrasilAPI, Places, GitHub e funil.

```
npm test
```
