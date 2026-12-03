/**
 * Configuração. Valores comuns ficam na aba "Config"; chaves secretas ficam
 * nas Propriedades do script (não aparecem na planilha).
 */

const SHEET_LEADS = 'Leads';
const SHEET_BUSCAS = 'Buscas';
const SHEET_CONFIG = 'Config';

const SHEET_PAINEL = 'Painel';

// [chave, valor padrão, explicação]. Campos em branco usam o valor padrão.
const CONFIG_DEFAULTS = [
  ['SEU_NOME', '', 'Seu nome. Aparece na apresentação das mensagens.'],
  ['SUA_EMPRESA', '', 'Nome da sua empresa (opcional).'],
  ['SEU_CONTATO', '', 'Seu WhatsApp ou e-mail, mostrado no site demo e na proposta (opcional).'],
  ['O_QUE_VOCE_VENDE', 'criação de sites e presença no Google para pequenos negócios', 'O que você oferece. Muda a abordagem das mensagens.'],
  ['TOM_DA_MENSAGEM', 'amigável', 'amigável, profissional ou direto.'],
  ['PACOTES', '', 'Seus pacotes e preços para a proposta, separados por ponto e vírgula. Ex.: Site profissional: R$ 600; Site + Google: R$ 850'],
  ['LINK_AGENDA', '', 'Link para o cliente marcar uma conversa (ex.: agenda do Google ou Calendly). Opcional.'],

  ['IA_PROVEDOR', 'auto', 'auto = Claude se tiver a chave, senão Gemini (grátis), senão textos prontos. Ou: gemini, claude, modelo pronto.'],
  ['GEMINI_MODELO', 'gemini-flash-latest', 'Modelo do Gemini (plano gratuito do Google AI Studio).'],
  ['CLAUDE_MODELO', 'claude-opus-5-5', 'Modelo do Claude (pago, opcional). claude-sonnet-5-5 e claude-haiku-5-5 custam menos.'],
  ['CLAUDE_ESFORCO', 'low', 'Quanto o Claude pensa antes de responder: low, medium ou high.'],

  ['APROVAR_WHATSAPP', 'Sim', 'Sim = toda mensagem de WhatsApp espera você aprovar na tela de aprovação.'],
  ['APROVAR_EMAIL', 'Não', 'Sim = e-mails também esperam aprovação. Não = saem sozinhos, dentro do horário e do limite.'],
  ['APROVAR_RESPOSTAS', 'Sim', 'Sim = respostas a quem respondeu e propostas sempre esperam aprovação.'],
  ['HORARIO_ENVIO', '9-18', 'Horário dos envios automáticos (de-até, no fuso da planilha).'],
  ['DIAS_ENVIO', 'seg-sex', 'seg-sex, seg-sab ou todos.'],
  ['LIMITE_WHATSAPP_DIA', '30', 'Máximo de WhatsApps por dia (o envio automático manda no máximo 1 a cada 10 minutos).'],
  ['LIMITE_EMAILS_DIA', '40', 'Máximo de e-mails por dia. Contas comuns do Gmail permitem até 100 por dia em scripts.'],

  ['FOLLOW_UP_AUTOMATICO', 'Sim', 'Sim = cria os follow-ups sozinho para quem não respondeu.'],
  ['SEQUENCIA_FOLLOW_UP', '3,4', 'Dias entre os follow-ups. 3,4 = um 3 dias depois do 1º contato e outro 4 dias depois desse.'],
  ['DIAS_PARA_ENCERRAR', '5', 'Dias depois do último follow-up até marcar o lead como Sem resposta.'],
  ['PROPOSTA_AUTOMATICA', 'Sim', 'Sim = quando o lead responde, cria a proposta (Google Docs + PDF) e prepara a resposta com o link.'],
  ['NOTIFICAR_RESPOSTAS', 'Sim', 'Sim = te avisa por e-mail na hora em que um lead responde.'],
  ['EMAIL_RESUMO', '', 'E-mail que recebe o resumo diário (vazio = o seu).'],

  ['AUDITAR_SITES', 'Sim', 'Sim = testa o site do lead no PageSpeed do Google (grátis) e usa o resultado na abordagem.'],
  ['CHECAR_DOMINIO', 'Sim', 'Sim = confere no Registro.br se o domínio .com.br sugerido está livre.'],
  ['PASTA_DRIVE_ID', '', 'Link da pasta do Google Drive onde ficam os CSVs exportados pelo app (opcional).'],
  ['OVERPASS_URL', '', 'Servidor do OpenStreetMap para as buscas grátis. Vazio = tenta os servidores públicos.'],

  ['SITE_DEMO_AUTOMATICO', 'Sim', 'Sim = publica um site demo para cada lead sem site próprio (precisa do GitHub configurado).'],
  ['GITHUB_REPO', '', 'Repositório PÚBLICO para os sites demo, no formato usuario/previas.'],
  ['GITHUB_BRANCH', 'main', 'Branch que o GitHub Pages publica.'],
  ['GITHUB_PASTA', '', 'Subpasta dentro do repositório (opcional). Se usar, coloque a pasta também no fim do SITE_URL_BASE.'],
  ['SITE_URL_BASE', '', 'Endereço do GitHub Pages, ex.: https://usuario.github.io/previas'],

  ['URL_APP_WEB', '', 'URL do app da Web (termina em /exec), copiada ao implantar. Usada nos links da tela de aprovação.'],
  ['EVOLUTION_URL', '', 'Opcional: endereço da sua Evolution API, para enviar WhatsApp aprovado sozinho e receber as respostas.'],
  ['EVOLUTION_INSTANCIA', '', 'Opcional: nome da instância na Evolution API.']
];

const SECRETS = [
  ['GEMINI_API_KEY', 'Chave GRÁTIS do Gemini: aistudio.google.com › Get API key. Começa com AIza'],
  ['ANTHROPIC_API_KEY', 'Chave da API do Claude (pago, opcional): platform.claude.com › API keys. Começa com sk-ant-'],
  ['PAGESPEED_API_KEY', 'Chave grátis do PageSpeed Insights (opcional; sem ela o teste funciona com cota menor)'],
  ['GITHUB_TOKEN', 'Token do GitHub com escrita só no repositório dos sites demo (opcional)'],
  ['EVOLUTION_API_KEY', 'Chave da sua Evolution API (opcional)'],
  ['PLACES_API_KEY', 'Chave da Google Places API (opcional; exige conta de faturamento no Google Cloud)']
];

let configCache_ = null;

function getConfig_() {
  if (configCache_) return configCache_;
  const cfg = {};
  CONFIG_DEFAULTS.forEach(([k, v]) => { cfg[k] = v; });
  const sh = ss_().getSheetByName(SHEET_CONFIG);
  if (sh && sh.getLastRow() > 1) {
    sh.getRange(2, 1, sh.getLastRow() - 1, 2).getValues().forEach(([k, v]) => {
      k = String(k).trim();
      v = String(v == null ? '' : v).trim();
      if (k && v) cfg[k] = v;
    });
  }
  configCache_ = cfg;
  return cfg;
}

/**
 * A planilha. Nos gatilhos e no app da Web nem sempre existe uma planilha
 * "ativa", então guardamos o ID dela na configuração inicial.
 */
function ss_() {
  const ss = SpreadsheetApp.getActive();
  if (ss) return ss;
  const id = PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID');
  if (!id) throw new Error('Abra a planilha e rode o menu 🚀 Leads › Configurar planilha.');
  return SpreadsheetApp.openById(id);
}

function getSecret_(key) {
  return PropertiesService.getScriptProperties().getProperty(key) || '';
}

function isYes_(v) {
  return isYes(v);
}

/** Menu: pede as chaves uma a uma. Em branco mantém a atual. */
function promptSecrets() {
  const ui = SpreadsheetApp.getUi();
  const props = PropertiesService.getScriptProperties();
  for (const [key, help] of SECRETS) {
    const atual = props.getProperty(key);
    const status = atual ? 'Já configurada (termina em …' + atual.slice(-4) + ').' : 'Ainda não configurada.';
    const r = ui.prompt(key, help + '\n\n' + status + '\nCole a chave, ou deixe em branco para manter. Digite APAGAR para remover.', ui.ButtonSet.OK_CANCEL);
    if (r.getSelectedButton() !== ui.Button.OK) return;
    const v = r.getResponseText().trim();
    if (v === 'APAGAR') props.deleteProperty(key);
    else if (v) props.setProperty(key, v);
  }
  ui.alert('Chaves salvas. Elas ficam guardadas no script, não na planilha.');
}

/** Senha da tela de aprovação e do webhook. Criada na primeira vez. */
function webToken_() {
  const props = PropertiesService.getScriptProperties();
  let t = props.getProperty('WEBAPP_TOKEN');
  if (!t) {
    t = Utilities.getUuid().replace(/-/g, '');
    props.setProperty('WEBAPP_TOKEN', t);
  }
  return t;
}

/** Endereço da tela de aprovação ("" se o app da Web ainda não foi implantado). */
function webAppUrl_() {
  let url = getConfig_().URL_APP_WEB || '';
  if (!url) {
    try { url = ScriptApp.getService().getUrl() || ''; } catch (e) { url = ''; }
  }
  return url ? url + '?t=' + webToken_() : '';
}
