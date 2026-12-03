/**
 * Configuração. Valores comuns ficam na aba "Config"; chaves secretas ficam
 * nas Propriedades do script (não aparecem na planilha).
 */

const SHEET_LEADS = 'Leads';
const SHEET_BUSCAS = 'Buscas';
const SHEET_CONFIG = 'Config';

const CONFIG_DEFAULTS = [
  ['SEU_NOME', '', 'Seu nome. O Claude usa para se apresentar na mensagem.'],
  ['SUA_EMPRESA', '', 'Nome da sua empresa (opcional).'],
  ['SEU_CONTATO', '', 'Seu WhatsApp ou e-mail, mostrado no rodapé do site demo (opcional).'],
  ['O_QUE_VOCE_VENDE', 'criação de sites e presença no Google para pequenos negócios', 'O que você oferece. Muda a abordagem da mensagem.'],
  ['TOM_DA_MENSAGEM', 'amigável', 'amigável, profissional ou direto.'],
  ['CLAUDE_MODELO', 'claude-opus-5-5', 'Modelo do Claude. claude-sonnet-5-5 e claude-haiku-5-5 custam menos por lead.'],
  ['CLAUDE_ESFORCO', 'low', 'Quanto o Claude pensa antes de responder: low, medium ou high. Mais alto fica mais lento e mais caro, e pode estourar o tempo de uma requisição do Apps Script.'],
  ['PASTA_DRIVE_ID', '', 'Link ou ID da pasta do Google Drive onde ficam os CSVs exportados pelo app.'],
  ['SITE_DEMO_AUTOMATICO', 'Não', 'Sim = publica um site demo para cada lead que não tem site próprio.'],
  ['GITHUB_REPO', '', 'Repositório PÚBLICO para os sites demo, no formato usuario/previas.'],
  ['GITHUB_BRANCH', 'main', 'Branch que o GitHub Pages publica.'],
  ['GITHUB_PASTA', '', 'Subpasta dentro do repositório (opcional). Se usar, coloque a pasta também no fim do SITE_URL_BASE.'],
  ['SITE_URL_BASE', '', 'Endereço do GitHub Pages, ex.: https://usuario.github.io/previas'],
  ['DIAS_FOLLOW_UP', '3', 'Dias até lembrar de um lead marcado como Contatado.'],
  ['EMAIL_RESUMO', '', 'E-mail que recebe o resumo diário de follow-ups (vazio = o seu).'],
  ['EVOLUTION_URL', '', 'Opcional: endereço da sua Evolution API, para confirmar se o número tem WhatsApp.'],
  ['EVOLUTION_INSTANCIA', '', 'Opcional: nome da instância na Evolution API.']
];

const SECRETS = [
  ['ANTHROPIC_API_KEY', 'Chave da API do Claude (Claude Console › API keys). Começa com sk-ant-'],
  ['PLACES_API_KEY', 'Chave do Google Cloud com a "Places API (New)" ativada (opcional)'],
  ['GITHUB_TOKEN', 'Token do GitHub com permissão de escrita só no repositório dos sites demo (opcional)'],
  ['EVOLUTION_API_KEY', 'Chave da sua Evolution API (opcional)']
];

let configCache_ = null;

function getConfig_() {
  if (configCache_) return configCache_;
  const cfg = {};
  CONFIG_DEFAULTS.forEach(([k, v]) => { cfg[k] = v; });
  const sh = SpreadsheetApp.getActive().getSheetByName(SHEET_CONFIG);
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

function getSecret_(key) {
  return PropertiesService.getScriptProperties().getProperty(key) || '';
}

function isYes_(v) {
  return /^(sim|s|yes|true|1|verdadeiro)$/i.test(String(v || '').trim());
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
