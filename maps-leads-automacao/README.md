# Prospecção automática e grátis no Google Planilhas

Uma planilha do Google que acha negócios locais, descobre o que falta na presença
online de cada um, escreve a mensagem, manda, acompanha e responde. **A única
coisa que fica com você é aprovar os WhatsApps**, numa tela feita para o celular.

Tudo roda no Google Apps Script, sem servidor e sem mensalidade. A IA padrão é o
**Gemini, no plano gratuito do Google**. O Claude é opcional e pago. Sem chave
nenhuma, a planilha usa textos prontos e continua funcionando.

```
 Aba "Buscas" ──► OpenStreetMap (grátis) ─┐
 App Maps Leads ──CSV──► Google Drive ────┼─► aba "Leads" (sem duplicar)
 Google Places (opcional, com chave) ─────┘          │
                                                     ▼
   site do negócio (e-mail, CNPJ, Instagram, WhatsApp) · BrasilAPI (CNPJ)
   teste do Google no site (PageSpeed) · domínio .com.br livre? (Registro.br)
                                                     ▼
   IA: Gemini grátis → Claude (opcional) → textos prontos
   prioridade · gancho · mensagem · textos do site demo
                                                     ▼
   site demo no GitHub Pages (opcional, grátis)
                                                     ▼
   WhatsApp: espera você aprovar no celular      E-mail: sai sozinho pelo seu Gmail
                                                     ▼
   follow-ups automáticos · resposta detectada · proposta em PDF · painel
```

## O que acontece sozinho

| Etapa | Como funciona |
|---|---|
| **Coleta** | Toda segunda, as buscas ativas da aba *Buscas* (ex.: `barbearia em Fortaleza - CE`) rodam no **OpenStreetMap**: grátis e sem chave. Só entram negócios com telefone, site, e-mail ou Instagram. Também importa o CSV do app Maps Leads e, se você quiser, usa a Google Places API |
| **Enriquecimento** | Lê o site do negócio (e-mail, CNPJ, Instagram, link de WhatsApp) e consulta o CNPJ na BrasilAPI |
| **Diagnóstico** | Quem tem site passa pelo **teste do Google (PageSpeed)**: nota no celular, tempo de carregamento, SEO, cadeado. Quem não tem ganha uma sugestão de domínio, e a planilha confere no **Registro.br** se ele está livre |
| **Prioridade** | Pontuação de 0 a 100 e Quente, Morno ou Frio |
| **Mensagem** | A IA escolhe o gancho (sem site, domínio livre, só rede social, site lento, boas avaliações, ficha do Google sem dono) e escreve a mensagem. Toda mensagem termina oferecendo parar o contato (LGPD) |
| **Site demo** | Página com os dados do negócio publicada no GitHub Pages. O link vai na mensagem |
| **Canal** | WhatsApp quando o número é celular ou confirmado; e-mail quando não tem WhatsApp |
| **Envio** | E-mail sai pelo seu Gmail, no horário comercial e dentro do limite diário. WhatsApp **espera sua aprovação** |
| **Follow-up** | Quem não respondeu recebe até 2 lembretes (3 e 4 dias depois, configurável). Sem resposta depois disso, o lead vira *Sem resposta* |
| **Respostas** | E-mails de resposta são achados no Gmail. Respostas de WhatsApp chegam sozinhas com a Evolution API; sem ela, você toca em *Respondeu* na tela. Quem responde sai da sequência; quem pede para sair vai para *Não contatar* |
| **Proposta** | Quando o lead responde, a planilha cria a proposta (Google Docs + PDF com link), a IA escreve a resposta com o link e te avisa por e-mail |
| **Painel** | Aba *Painel* com o funil e a **taxa de resposta por abordagem, por IA e por canal**, para você ver o que funciona |
| **Resumo diário** | E-mail às 8h com o que espera aprovação, as conversas do dia e as falhas |

### A tela de aprovação

Abre no celular. Para cada mensagem você vê o negócio, o porquê da abordagem e o texto, que pode ser editado:

- **Abrir WhatsApp e aprovar**: a conversa abre com a mensagem pronta e você toca em enviar. Com a Evolution API, ela sai sozinha, no máximo 1 a cada 10 minutos.
- **Outra versão**: escreve um texto diferente.
- **Pular** e **Não contatar**.
- Na aba *Esperando resposta*, o botão **Respondeu** para a sequência e prepara a sua resposta. Se você colar o que a pessoa disse, a IA usa isso.

## Quanto custa

| Serviço | Custo |
|---|---|
| Google Planilhas, Apps Script, Gmail, Docs e Drive | Grátis. Limites de uma conta comum: 6 min por execução, cerca de 90 min por dia de gatilhos, 100 e-mails por dia |
| Gemini (IA padrão) | Grátis no plano gratuito do Google AI Studio, com limite de pedidos por minuto e por dia que o Google muda de tempos em tempos. Quando acaba, a planilha tenta o modelo reserva e depois usa os textos prontos, sem parar. No plano gratuito, o Google pode usar o conteúdo dos pedidos para melhorar os produtos dele |
| OpenStreetMap (Overpass), BrasilAPI, Registro.br, PageSpeed | Grátis |
| GitHub Pages (site demo, opcional) | Grátis em repositório público |
| WhatsApp pelo link (`wa.me`) | Grátis |
| Evolution API (opcional) | O programa é grátis e de código aberto, mas precisa de um servidor seu. Não é a API oficial do WhatsApp |
| Claude (opcional) | Pago por uso: com `claude-opus-5-5`, cerca de US$ 0,03 por lead. `claude-haiku-5-5` custa bem menos |
| Google Places (opcional) | Exige conta de faturamento no Google Cloud. Há uma cota grátis mensal; acima dela, é cobrado |

## Instalação (uns 20 minutos)

### 1. Criar a planilha e colar o código

1. Crie uma planilha nova em [sheets.new](https://sheets.new).
2. Menu **Extensões › Apps Script**.
3. Em **Configurações do projeto** (engrenagem), marque *Mostrar arquivo de manifesto "appsscript.json"*.
4. No **Editor**, crie um arquivo de script para cada `.gs` da pasta [`apps-script/`](apps-script) e cole o conteúdo:
   Ai, Collect, Config, Crm, Dashboard, Enrich, Menu, Osm, Outreach, Pipeline, Prompts, Proposal, Sheet, Sites, Templates, Util, WebApp.
5. Crie um arquivo **HTML** chamado `Aprovar` e cole o `Aprovar.html`.
6. Substitua o conteúdo do `appsscript.json`.
7. Salve e recarregue a planilha. Aparece o menu **🚀 Leads**.

Se você já usava a versão anterior, apague o arquivo `Claude.gs` e rode **1. Configurar planilha** de novo: as colunas novas são acrescentadas sem perder os dados.

### 2. Configurar

1. **🚀 Leads › 1. Configurar planilha**. O Google pede autorização na primeira vez. Ela inclui Gmail, Docs e Drive, que são usados para enviar e-mails, achar respostas e criar as propostas.
2. Na aba **Config**, preencha pelo menos `SEU_NOME` e `O_QUE_VOCE_VENDE`. Para a proposta, preencha `PACOTES` (ex.: `Site profissional: R$ 600; Site + Google: R$ 850`) e, se tiver, `LINK_AGENDA`.
3. Pegue a chave grátis do Gemini em [aistudio.google.com](https://aistudio.google.com/apikey) (*Create API key*) e cole em **🚀 Leads › 2. Configurar chaves**.

| Chave | Para quê |
|---|---|
| `GEMINI_API_KEY` | IA grátis. Sem ela, a planilha usa os textos prontos |
| `ANTHROPIC_API_KEY` (opcional, pago) | Usa o Claude no lugar do Gemini. Pegue em [platform.claude.com](https://platform.claude.com) › *API keys* |
| `PAGESPEED_API_KEY` (opcional) | Aumenta a cota do teste de site. Sem ela também funciona |
| `GITHUB_TOKEN` (opcional) | Publicar os sites demo (veja abaixo) |
| `EVOLUTION_API_KEY` (opcional) | WhatsApp aprovado sai sozinho e as respostas chegam sozinhas |
| `PLACES_API_KEY` (opcional) | Coleta pela Google Places API |

As chaves ficam nas propriedades do script, fora da planilha. Quem tem permissão
de **edição** na planilha consegue abrir o script e vê-las: compartilhe só como leitor.

### 3. Publicar a tela de aprovação

1. No Apps Script: **Implantar › Nova implantação**, tipo **App da Web**.
2. **Executar como: Eu.** Em *Quem pode acessar*:
   - **Somente eu**, se você não usa Evolution API. Mais seguro: só abre logado na sua conta Google.
   - **Qualquer pessoa**, se você usa Evolution API (ela precisa entregar as respostas). O link tem uma senha própria.
3. Copie a URL (termina em `/exec`) e cole em `URL_APP_WEB` na aba Config.
4. **🚀 Leads › Abrir tela de aprovação** mostra o link com a senha. Mande para você mesmo e salve nos favoritos do celular. Não compartilhe.

Quando atualizar o código, use **Implantar › Gerenciar implantações › Editar › Nova versão** para a URL continuar a mesma.

### 4. Ligar a automação

Na aba **Buscas**, escreva o que procurar no formato `o quê em Cidade - UF` e marque **Ativa**.
Depois, **🚀 Leads › 3. Ativar automação**:

- de hora em hora: importa CSVs, procura respostas no Gmail, prepara follow-ups e processa os leads novos;
- a cada 10 minutos, no horário de envio: manda os e-mails da fila (e os WhatsApps aprovados, com Evolution API);
- às 8h: resumo diário por e-mail;
- às segundas, às 7h: roda as buscas ativas.

Para não esperar a segunda-feira, use **Coletar agora** e depois **Rodar tudo agora**.

### Opcionais

- **Site demo:** crie um repositório **público** no GitHub com um README (ex.: `previas`), ative o GitHub Pages (*Settings › Pages*, branch `main`) e gere um *fine-grained token* com *Contents: Read and write* só nesse repositório. Preencha `GITHUB_REPO` (ex.: `ana/previas`) e `SITE_URL_BASE` (ex.: `https://ana.github.io/previas`).
- **CSV do app Maps Leads:** coloque o link de uma pasta do Drive em `PASTA_DRIVE_ID` e salve ali o CSV exportado pelo app. A planilha importa sozinha e move o arquivo para a subpasta `Importados`.
- **Evolution API:** preencha `EVOLUTION_URL`, `EVOLUTION_INSTANCIA` e a chave, publique a tela com acesso *Qualquer pessoa* e use **🚀 Leads › Conectar respostas do WhatsApp**. Se a sua versão da Evolution recusar, configure o webhook no painel dela com a URL que aparece na mensagem e o evento `MESSAGES_UPSERT`.
- **Mais automático ainda:** `APROVAR_WHATSAPP = Não` (só com Evolution API) faz o WhatsApp sair sem aprovação. `APROVAR_RESPOSTAS = Não` faz o mesmo com respostas e propostas. Os padrões são mais seguros.

## Configurações principais (aba Config)

| Chave | Padrão | O que faz |
|---|---|---|
| `IA_PROVEDOR` | `auto` | `auto` usa o Claude se tiver a chave, senão o Gemini, senão os textos prontos. Também aceita `gemini`, `claude` ou `modelo pronto` |
| `APROVAR_WHATSAPP` / `APROVAR_EMAIL` / `APROVAR_RESPOSTAS` | Sim / Não / Sim | O que espera a sua aprovação |
| `HORARIO_ENVIO` e `DIAS_ENVIO` | `9-18`, `seg-sex` | Quando os envios automáticos podem sair |
| `LIMITE_WHATSAPP_DIA` e `LIMITE_EMAILS_DIA` | 30 e 40 | Limites por dia |
| `SEQUENCIA_FOLLOW_UP` e `DIAS_PARA_ENCERRAR` | `3,4` e 5 | Intervalos dos follow-ups e quando desistir |
| `PROPOSTA_AUTOMATICA` | Sim | Cria a proposta quando o lead responde |
| `AUDITAR_SITES` e `CHECAR_DOMINIO` | Sim | Teste do site e consulta de domínio |

## Funções de célula

```
=IA("Sugira um slogan para este negócio"; B2:D2)        ← Gemini grátis (ou Claude, se configurado)
=CLAUDE("Sugira 3 domínios .com.br"; B2:C2)              ← só Claude (pago)
```

As respostas ficam guardadas por 6 horas para não gastar a cota a cada recálculo.

## Ideias que vieram de outros projetos

- Sequência curta de follow-ups que para quando a pessoa responde, com algo novo a cada mensagem, e não só "viu minha mensagem?" ([lemlist](https://www.lemlist.com/blog/cold-email-templates-for-web-design), [QuickMail](https://quickmail.com/cold-email/templates/web-design-templates)).
- Auditoria gratuita do site como gancho e prévia personalizada do site novo ([Readdy](https://readdy.ai/features/how-to-get-web-design-clients)).
- Pontuação de leads com Gemini direto no Google Planilhas ([DEV Community](https://dev.to/hayrullahkar/ai-powered-b2b-lead-scoring-on-autopilot-via-google-sheets-gemini-32g4), [DataCamp](https://www.datacamp.com/tutorial/google-apps-script--gemini-api-tutorial)).
- Medir a taxa de resposta por abordagem para saber o que funciona, como fazem as ferramentas de cold e-mail.
- Base legal e opção de saída em toda mensagem na prospecção B2B ([SocialHub](https://www.socialhub.pro/blog/e-legal-prospectar-cnpj-lgpd/), [Migalhas](https://www.migalhas.com.br/depeso/411038/vendas-por-whatsapp-no-contexto-da-lgpd)).

## Cuidados

- **LGPD:** toda primeira mensagem oferece parar o contato, e pedidos como "sair" ou "não tenho interesse" levam o lead para *Não contatar* sozinhos. Nomes de sócios vindos do CNPJ são dados pessoais: use só para a prospecção.
- **WhatsApp:** a API oficial do WhatsApp é paga ([preços da Meta](https://developers.facebook.com/docs/whatsapp/pricing)). Por isso o padrão é o link `wa.me`, enviado por você. A Evolution API não é oficial: disparar muitas mensagens para quem não conhece você pode bloquear o número. Os limites e o intervalo de 10 minutos ajudam, mas não garantem nada.
- **E-mail:** o Gmail de conta comum permite até 100 e-mails por dia em scripts. Muitas mensagens sem resposta podem prejudicar a entrega dos seus e-mails; mantenha o limite baixo no começo.
- **OpenStreetMap:** dados © colaboradores do OpenStreetMap, licença ODbL. A cobertura de telefone e site varia por cidade; o CSV do app costuma trazer mais contatos.
- **Google:** coletar dados lendo a tela do Google Maps (o que o app faz) vai contra os termos de uso do Google. As fontes da planilha são o OpenStreetMap e a Places API oficial.
- **Site demo:** avisa no topo e no rodapé que é uma demonstração e não aparece no Google (`noindex`). Se o negócio pedir, apague a pasta dele no repositório.

## Testes

O código roda no Node com a planilha e as APIs simuladas: coleta no OpenStreetMap,
CSV do app, IA (Gemini, Claude e quedas de cota), textos prontos, aprovação, fila de
envio, follow-ups, respostas por Gmail e webhook, proposta, painel e funil.

```
npm test
```
