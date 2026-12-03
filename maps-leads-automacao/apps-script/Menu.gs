/**
 * Menu da planilha, configuração inicial e gatilhos automáticos.
 */

function onOpen() {
  SpreadsheetApp.getUi().createMenu('🚀 Leads')
    .addItem('1. Configurar planilha', 'setupSpreadsheet')
    .addItem('2. Configurar chaves (Claude, Google, GitHub)', 'promptSecrets')
    .addSeparator()
    .addItem('Importar CSVs do Drive', 'menuImport')
    .addItem('Coletar do Google Maps (Places API)', 'menuCollect')
    .addItem('Processar leads novos com o Claude', 'menuProcess')
    .addSeparator()
    .addItem('Selecionados: processar de novo', 'menuProcessSelection')
    .addItem('Selecionados: reescrever mensagem', 'menuRewriteSelection')
    .addItem('Selecionados: publicar site demo', 'menuSiteSelection')
    .addSeparator()
    .addItem('Enviar resumo de follow-ups agora', 'menuDigest')
    .addItem('Ativar automação', 'enableAutomation')
    .addItem('Desativar automação', 'disableAutomation')
    .addToUi();
}

function runMenu_(fn) {
  try {
    const msg = fn();
    if (msg) SpreadsheetApp.getUi().alert(msg);
  } catch (e) {
    SpreadsheetApp.getUi().alert('Não deu certo: ' + e.message);
  }
}

function describeProcess_(r) {
  if (r.restantes < 0) return 'Já existe um processamento rodando. Tente de novo em alguns minutos.';
  let msg = r.feitos + ' lead(s) processado(s)';
  if (r.erros) msg += ', ' + r.erros + ' com erro (veja a coluna Erro)';
  if (r.restantes > 0) msg += '. Faltam ' + r.restantes + ': rode de novo ou deixe a automação continuar';
  if (!r.temClaude) msg += '.\n\nSem a chave do Claude, só a pontuação e o enriquecimento foram feitos';
  return msg + '.';
}

function menuImport() {
  runMenu_(() => {
    const r = importFromDrive();
    return r.arquivos
      ? r.arquivos + ' arquivo(s): ' + r.novos + ' lead(s) novo(s), ' + r.atualizados + ' completado(s), ' + r.iguais + ' repetido(s).'
      : 'Nenhum CSV novo na pasta.';
  });
}

function menuCollect() {
  runMenu_(() => collectFromPlaces() + ' lead(s) novo(s). Use "Processar leads novos" para gerar as mensagens.');
}

function menuProcess() {
  runMenu_(() => describeProcess_(processNewLeads()));
}

function menuProcessSelection() {
  runMenu_(() => describeProcess_(processRows_(selectedLeadRows_(), {})));
}

function menuRewriteSelection() {
  runMenu_(() => describeProcess_(processRows_(selectedLeadRows_(), { reescrever: true })));
}

function menuSiteSelection() {
  runMenu_(() => describeProcess_(processRows_(selectedLeadRows_(), { forcarSite: true, reescrever: true })));
}

function menuDigest() {
  runMenu_(() => {
    const n = sendFollowUpDigest();
    return n ? 'Resumo enviado com ' + n + ' lead(s).' : 'Nada para lembrar hoje.';
  });
}

// ---------------------------------------------------------------- configuração inicial

function setupSpreadsheet() {
  const ss = SpreadsheetApp.getActive();

  // Leads
  const leads = ss.getSheetByName(SHEET_LEADS) || ss.insertSheet(SHEET_LEADS, 0);
  const width = leads.getLastColumn();
  const atuais = width ? leads.getRange(1, 1, 1, width).getValues()[0].map(String) : [];
  const faltando = LEAD_HEADERS.filter((h) => atuais.indexOf(h) < 0);
  if (faltando.length) {
    const start = atuais.filter(Boolean).length ? width + 1 : 1;
    leads.getRange(1, start, 1, faltando.length).setValues([faltando]);
  }
  const { idx } = headerIndex_(leads);
  leads.getRange(1, 1, 1, leads.getLastColumn()).setFontWeight('bold').setBackground('#f1f3f4');
  leads.setFrozenRows(1);
  leads.setFrozenColumns(2);
  const linhas = Math.max(leads.getMaxRows() - 1, 1);
  const col = (k) => leads.getRange(2, idx[k] + 1, linhas, 1);
  col('etapa').setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(ETAPAS, true).build());
  col('prioridade').setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(['Quente', 'Morno', 'Frio'], true).build());
  col('proximo').setNumberFormat('dd/mm/yyyy');
  col('processado').setNumberFormat('dd/mm/yyyy hh:mm');
  const cor = (texto, fundo) => SpreadsheetApp.newConditionalFormatRule()
    .whenTextEqualTo(texto).setBackground(fundo).setRanges([col('prioridade')]).build();
  leads.setConditionalFormatRules([cor('Quente', '#fcd9d4'), cor('Morno', '#fdeccb'), cor('Frio', '#e8eaed')]);
  leads.setColumnWidth(idx.nome + 1, 220);
  leads.setColumnWidth(idx.mensagem + 1, 320);
  leads.setColumnWidth(idx.resumo + 1, 280);

  // Buscas
  let buscas = ss.getSheetByName(SHEET_BUSCAS);
  if (!buscas) {
    buscas = ss.insertSheet(SHEET_BUSCAS);
    buscas.getRange(1, 1, 3, 5).setValues([
      ['Busca', 'Páginas (1 a 3)', 'Ativa', 'Última coleta', 'Novos na última coleta'],
      ['barbearia em Fortaleza - CE', 1, false, '', ''],
      ['clínica de estética em Recife - PE', 1, false, '', '']
    ]);
    buscas.getRange(2, 3, 200, 1).insertCheckboxes();
    buscas.getRange(1, 1, 1, 5).setFontWeight('bold').setBackground('#f1f3f4');
    buscas.setFrozenRows(1);
    buscas.setColumnWidth(1, 320);
  }

  // Config
  let config = ss.getSheetByName(SHEET_CONFIG);
  if (!config) {
    config = ss.insertSheet(SHEET_CONFIG);
    config.getRange(1, 1, 1, 3).setValues([['Chave', 'Valor', 'Para que serve']]).setFontWeight('bold').setBackground('#f1f3f4');
    config.setFrozenRows(1);
    config.setColumnWidth(1, 200);
    config.setColumnWidth(2, 320);
    config.setColumnWidth(3, 520);
  }
  const existentes = config.getLastRow() > 1
    ? config.getRange(2, 1, config.getLastRow() - 1, 1).getValues().map((r) => String(r[0]).trim())
    : [];
  const novas = CONFIG_DEFAULTS.filter(([k]) => existentes.indexOf(k) < 0);
  if (novas.length) config.getRange(config.getLastRow() + 1, 1, novas.length, 3).setValues(novas);

  ss.setActiveSheet(config);
  SpreadsheetApp.getUi().alert(
    'Planilha pronta.\n\n' +
    '1. Preencha a aba Config (pelo menos SEU_NOME e O_QUE_VOCE_VENDE).\n' +
    '2. Menu 🚀 Leads › Configurar chaves, e cole a chave do Claude.\n' +
    '3. Traga leads: pelo CSV do app (pasta do Drive) ou pela aba Buscas.\n' +
    '4. Menu 🚀 Leads › Processar leads novos com o Claude.');
}

// ---------------------------------------------------------------- gatilhos

const AUTOMATION_HANDLERS = ['runAutomation', 'sendFollowUpDigest', 'runWeeklyCollect'];

function removeTriggers_() {
  ScriptApp.getProjectTriggers()
    .filter((t) => AUTOMATION_HANDLERS.indexOf(t.getHandlerFunction()) >= 0)
    .forEach((t) => ScriptApp.deleteTrigger(t));
}

function enableAutomation() {
  removeTriggers_();
  ScriptApp.newTrigger('runAutomation').timeBased().everyHours(1).create();
  ScriptApp.newTrigger('sendFollowUpDigest').timeBased().everyDays(1).atHour(8).create();
  ScriptApp.newTrigger('runWeeklyCollect').timeBased().onWeekDay(ScriptApp.WeekDay.MONDAY).atHour(7).create();
  SpreadsheetApp.getUi().alert(
    'Automação ativada:\n\n' +
    '• De hora em hora: importa CSVs novos do Drive e processa os leads pendentes.\n' +
    '• Todo dia às 8h: e-mail com os follow-ups do dia.\n' +
    '• Toda segunda às 7h: roda as buscas ativas da aba Buscas (só se a chave da Places API estiver configurada).');
}

function disableAutomation() {
  removeTriggers_();
  SpreadsheetApp.getUi().alert('Automação desativada.');
}
