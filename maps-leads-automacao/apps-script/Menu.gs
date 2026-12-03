/**
 * Menu da planilha, configuração inicial e gatilhos automáticos.
 */

function onOpen() {
  SpreadsheetApp.getUi().createMenu('🚀 Leads')
    .addItem('1. Configurar planilha', 'setupSpreadsheet')
    .addItem('2. Configurar chaves (Gemini, Claude, GitHub…)', 'promptSecrets')
    .addItem('3. Ativar automação', 'enableAutomation')
    .addSeparator()
    .addItem('📱 Abrir tela de aprovação', 'menuOpenApproval')
    .addSeparator()
    .addItem('Coletar agora (aba Buscas)', 'menuCollect')
    .addItem('Importar CSVs do Drive', 'menuImport')
    .addItem('Processar leads novos', 'menuProcess')
    .addItem('Rodar tudo agora (respostas, follow-ups, novos)', 'menuRunAll')
    .addItem('Enviar a fila agora (e-mails / Evolution)', 'menuSendQueue')
    .addSeparator()
    .addSubMenu(SpreadsheetApp.getUi().createMenu('Linhas selecionadas')
      .addItem('Processar de novo', 'menuProcessSelection')
      .addItem('Reescrever mensagem', 'menuRewriteSelection')
      .addItem('Publicar site demo', 'menuSiteSelection')
      .addItem('Aprovar envio', 'menuApproveSelection')
      .addItem('Marcar como enviado', 'menuSentSelection')
      .addItem('Marcar como respondeu', 'menuRepliedSelection')
      .addItem('Criar proposta', 'menuProposalSelection'))
    .addSeparator()
    .addItem('Enviar resumo diário agora', 'menuDigest')
    .addItem('Conectar respostas do WhatsApp (Evolution)', 'menuConnectEvolution')
    .addItem('Desativar automação', 'disableAutomation')
    .addToUi();
}

function runMenu_(fn) {
  try {
    configCache_ = null;
    const msg = fn();
    if (msg) SpreadsheetApp.getUi().alert(msg);
  } catch (e) {
    SpreadsheetApp.getUi().alert('Não deu certo: ' + e.message);
  }
}

function locked_(fn) {
  const r = withLock_(fn);
  if (r === null) throw new Error('Outra rotina está rodando agora. Tente de novo em alguns minutos.');
  return r;
}

function describeProcess_(r) {
  let msg = r.feitos + ' lead(s) processado(s)';
  if (r.erros) msg += ', ' + r.erros + ' com aviso (veja a coluna Erro)';
  if (r.restantes > 0) msg += '. Faltam ' + r.restantes + ': rode de novo ou deixe a automação continuar';
  msg += '.\n\nMensagens escritas por: ' + ({ claude: 'Claude', gemini: 'Gemini (grátis)' }[r.ia] || 'textos prontos (configure a chave grátis do Gemini para usar IA)') + '.';
  return msg;
}

function menuOpenApproval() {
  runMenu_(() => {
    webToken_();
    const url = webAppUrl_();
    if (!url) {
      return 'Falta publicar a tela de aprovação (uma vez só):\n\n' +
        '1. Extensões › Apps Script › Implantar › Nova implantação.\n' +
        '2. Tipo: App da Web. Executar como: Eu. Quem pode acessar: Qualquer pessoa.\n' +
        '3. Copie a URL (termina em /exec) e cole em URL_APP_WEB na aba Config.\n' +
        '4. Volte aqui e abra de novo.\n\nO link tem uma senha própria; só quem tiver o link completo consegue abrir.';
    }
    const html = HtmlService.createHtmlOutput(
      '<div style="font-family:sans-serif;font-size:14px">' +
      '<p><a href="' + escapeHtml(url) + '" target="_blank" style="font-size:16px">Abrir a tela de aprovação</a></p>' +
      '<p>Para usar no celular, envie este link para você mesmo e salve nos favoritos. Não compartilhe: ele dá acesso aos envios.</p>' +
      '<input style="width:100%" readonly value="' + escapeHtml(url) + '" onclick="this.select()"></div>')
      .setWidth(460).setHeight(200);
    SpreadsheetApp.getUi().showModalDialog(html, 'Tela de aprovação');
    return '';
  });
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
  runMenu_(() => {
    const r = collectSearches();
    let msg = r.buscas + ' busca(s) feita(s), ' + r.novos + ' lead(s) novo(s).';
    if (r.erros.length) msg += '\n\nCom erro:\n' + r.erros.join('\n');
    if (!r.buscas && !r.erros.length) msg = 'Nenhuma busca ativa. Marque a coluna Ativa na aba Buscas.';
    return msg + (r.novos ? '\n\nUse "Processar leads novos" ou espere a automação.' : '');
  });
}

function menuProcess() {
  runMenu_(() => describeProcess_(locked_(() => processRows_(null, {}))));
}

function menuRunAll() {
  runMenu_(() => {
    const r = runAutomation();
    if (r === null) throw new Error('Outra rotina está rodando agora. Tente de novo em alguns minutos.');
    const p = r.novos || { feitos: 0 };
    const f = r.followUps || { criados: 0, encerrados: 0 };
    return 'Respostas por e-mail: ' + (r.respostas || 0) + '\nFollow-ups preparados: ' + f.criados +
      '\nLeads encerrados sem resposta: ' + f.encerrados + '\nLeads novos processados: ' + p.feitos;
  });
}

function menuSendQueue() {
  runMenu_(() => {
    const r = locked_(() => sendQueue_({ ignorarHorario: true }));
    return r.enviados + ' enviado(s), ' + r.falhas + ' com falha' + (r.naFila ? ', ' + r.naFila + ' ainda na fila (limite do dia ou 1 WhatsApp por rodada)' : '') + '.';
  });
}

function eachSelected_(fn) {
  const rows = selectedLeadRows_();
  const ctx = readLeads_();
  let ok = 0;
  const erros = [];
  rows.forEach((n) => {
    const r = ctx.rows.find((x) => x.row === n);
    if (!r || !r.lead.nome) return;
    try {
      fn(ctx, r);
      ok++;
    } catch (e) {
      erros.push(r.lead.nome + ': ' + e.message);
    }
  });
  return ok + ' lead(s) atualizado(s).' + (erros.length ? '\n\n' + erros.join('\n') : '');
}

function menuProcessSelection() {
  runMenu_(() => describeProcess_(locked_(() => processRows_(selectedLeadRows_(), {}))));
}

function menuRewriteSelection() {
  runMenu_(() => describeProcess_(locked_(() => processRows_(selectedLeadRows_(), { reescrever: true, variacao: Date.now() % 7 }))));
}

function menuSiteSelection() {
  runMenu_(() => describeProcess_(locked_(() => processRows_(selectedLeadRows_(), { forcarSite: true, reescrever: true }))));
}

function menuApproveSelection() {
  runMenu_(() => eachSelected_((ctx, r) => approveRow_(ctx, r, {})));
}

function menuSentSelection() {
  runMenu_(() => eachSelected_((ctx, r) => {
    if (!r.lead.mensagem) throw new Error('sem mensagem');
    markSent_(ctx, r, new Date());
  }));
}

function menuRepliedSelection() {
  runMenu_(() => eachSelected_((ctx, r) => registerReply_(ctx, r, '(respondeu; marcado na planilha)', r.lead.canal)));
}

function menuProposalSelection() {
  runMenu_(() => eachSelected_((ctx, r) => saveLead_(ctx, r.row, { proposta: createProposal_(r.lead) })));
}

function menuDigest() {
  runMenu_(() => {
    const n = sendDailyDigest();
    return n ? 'Resumo enviado.' : 'Nada para avisar hoje.';
  });
}

function menuConnectEvolution() {
  runMenu_(() => 'Pronto: as respostas do WhatsApp vão chegar sozinhas pela Evolution API.\n\nWebhook: ' + connectEvolutionWebhook_());
}

// ---------------------------------------------------------------- configuração inicial

// Títulos antigos (versão anterior) → novos, para manter os dados.
const RENOMEAR_COLUNAS = { 'Place ID': 'ID do lugar', 'Google Maps': 'Mapa' };

function ensureHeaders_(sh, headers, renomear) {
  const width = sh.getLastColumn();
  const atuais = width ? sh.getRange(1, 1, 1, width).getValues()[0].map(String) : [];
  Object.keys(renomear || {}).forEach((antigo) => {
    const i = atuais.indexOf(antigo);
    if (i >= 0 && atuais.indexOf(renomear[antigo]) < 0) {
      sh.getRange(1, i + 1).setValue(renomear[antigo]);
      atuais[i] = renomear[antigo];
    }
  });
  const faltando = headers.filter((h) => atuais.indexOf(h) < 0);
  if (faltando.length) {
    const start = atuais.filter(Boolean).length ? width + 1 : 1;
    sh.getRange(1, start, 1, faltando.length).setValues([faltando]);
  }
  sh.getRange(1, 1, 1, sh.getLastColumn()).setFontWeight('bold').setBackground('#f1f3f4');
  sh.setFrozenRows(1);
}

function setupSpreadsheet() {
  const ss = SpreadsheetApp.getActive();
  configCache_ = null;
  PropertiesService.getScriptProperties().setProperty('SPREADSHEET_ID', ss.getId());

  // Leads
  const leads = ss.getSheetByName(SHEET_LEADS) || ss.insertSheet(SHEET_LEADS, 0);
  ensureHeaders_(leads, LEAD_HEADERS, RENOMEAR_COLUNAS);
  const { idx } = headerIndex_(leads);
  leads.setFrozenColumns(2);
  const linhas = Math.max(leads.getMaxRows() - 1, 1);
  const col = (k) => leads.getRange(2, idx[k] + 1, linhas, 1);
  const lista = (valores) => SpreadsheetApp.newDataValidation().requireValueInList(valores, true).setAllowInvalid(true).build();
  col('etapa').setDataValidation(lista(ETAPAS));
  col('prioridade').setDataValidation(lista(['Quente', 'Morno', 'Frio']));
  col('envio').setDataValidation(lista([ENVIO.PENDENTE, ENVIO.FILA, ENVIO.ENVIADO, ENVIO.IGNORADO, ENVIO.FALHOU]));
  col('canal').setDataValidation(lista([CANAL.WHATSAPP, CANAL.EMAIL, CANAL.NENHUM]));
  ['proximo', 'ultimoEnvio', 'respondeuEm'].forEach((k) => col(k).setNumberFormat('dd/mm/yyyy'));
  col('processado').setNumberFormat('dd/mm/yyyy hh:mm');
  const cor = (k, texto, fundo) => SpreadsheetApp.newConditionalFormatRule()
    .whenTextEqualTo(texto).setBackground(fundo).setRanges([col(k)]).build();
  leads.setConditionalFormatRules([
    cor('prioridade', 'Quente', '#fcd9d4'), cor('prioridade', 'Morno', '#fdeccb'), cor('prioridade', 'Frio', '#e8eaed'),
    cor('envio', ENVIO.PENDENTE, '#fff4c2'), cor('envio', ENVIO.FALHOU, '#fcd9d4'), cor('envio', ENVIO.ENVIADO, '#d7f0de')
  ]);
  leads.setColumnWidth(idx.nome + 1, 220);
  leads.setColumnWidth(idx.mensagem + 1, 320);
  leads.setColumnWidth(idx.resumo + 1, 280);

  // Buscas
  let buscas = ss.getSheetByName(SHEET_BUSCAS);
  const nova = !buscas;
  if (!buscas) buscas = ss.insertSheet(SHEET_BUSCAS);
  ensureHeaders_(buscas, Object.keys(BUSCAS_COLS).map((k) => BUSCAS_COLS[k]), { 'Páginas (1 a 3)': BUSCAS_COLS.paginas });
  const bh = buscas.getRange(1, 1, 1, buscas.getLastColumn()).getValues()[0].map(String);
  const bcol = (titulo) => bh.indexOf(titulo) + 1;
  if (nova) {
    const valores = { Busca: '', Fonte: FONTE_OSM, Ativa: false, 'Páginas (só Google)': 1 };
    const exemplo = (busca) => bh.map((h) => (h === 'Busca' ? busca : h in valores ? valores[h] : ''));
    buscas.getRange(2, 1, 2, bh.length).setValues([exemplo('barbearia em Fortaleza - CE'), exemplo('clínica de estética em Recife - PE')]);
  }
  buscas.getRange(2, bcol(BUSCAS_COLS.ativa), 200, 1).insertCheckboxes();
  buscas.getRange(2, bcol(BUSCAS_COLS.fonte), 200, 1)
    .setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList([FONTE_OSM, FONTE_GOOGLE], true).build());
  buscas.setColumnWidth(1, 320);

  // Config
  let config = ss.getSheetByName(SHEET_CONFIG);
  if (!config) {
    config = ss.insertSheet(SHEET_CONFIG);
    config.getRange(1, 1, 1, 3).setValues([['Chave', 'Valor', 'Para que serve']]).setFontWeight('bold').setBackground('#f1f3f4');
    config.setFrozenRows(1);
    config.setColumnWidth(1, 200);
    config.setColumnWidth(2, 320);
    config.setColumnWidth(3, 560);
  }
  const existentes = config.getLastRow() > 1
    ? config.getRange(2, 1, config.getLastRow() - 1, 1).getValues().map((r) => String(r[0]).trim())
    : [];
  const novas = CONFIG_DEFAULTS.filter(([k]) => existentes.indexOf(k) < 0);
  if (novas.length) config.getRange(config.getLastRow() + 1, 1, novas.length, 3).setValues(novas);
  configCache_ = null;

  // Painel e senha da tela de aprovação
  setupDashboard_();
  webToken_();

  ss.setActiveSheet(config);
  SpreadsheetApp.getUi().alert(
    'Planilha pronta.\n\n' +
    '1. Preencha a aba Config (pelo menos SEU_NOME e O_QUE_VOCE_VENDE).\n' +
    '2. Menu 🚀 Leads › Configurar chaves: cole a chave GRÁTIS do Gemini (aistudio.google.com).\n' +
    '3. Na aba Buscas, escreva o que procurar (ex.: "barbearia em Fortaleza - CE") e marque Ativa.\n' +
    '4. Menu 🚀 Leads › Ativar automação.\n' +
    '5. Menu 🚀 Leads › Abrir tela de aprovação, para aprovar os WhatsApps pelo celular.');
}

// ---------------------------------------------------------------- gatilhos

const AUTOMATION_HANDLERS = ['runAutomation', 'processSendQueue', 'sendDailyDigest', 'runWeeklyCollect', 'sendFollowUpDigest'];

function removeTriggers_() {
  ScriptApp.getProjectTriggers()
    .filter((t) => AUTOMATION_HANDLERS.indexOf(t.getHandlerFunction()) >= 0)
    .forEach((t) => ScriptApp.deleteTrigger(t));
}

function enableAutomation() {
  removeTriggers_();
  webToken_();
  ScriptApp.newTrigger('runAutomation').timeBased().everyHours(1).create();
  ScriptApp.newTrigger('processSendQueue').timeBased().everyMinutes(10).create();
  ScriptApp.newTrigger('sendDailyDigest').timeBased().everyDays(1).atHour(8).create();
  ScriptApp.newTrigger('runWeeklyCollect').timeBased().onWeekDay(ScriptApp.WeekDay.MONDAY).atHour(7).create();
  SpreadsheetApp.getUi().alert(
    'Automação ativada:\n\n' +
    '• De hora em hora: importa CSVs, vê quem respondeu por e-mail, prepara os follow-ups e processa os leads novos.\n' +
    '• A cada 10 minutos (no horário de envio): envia os e-mails da fila e, com Evolution API, os WhatsApps aprovados.\n' +
    '• Todo dia às 8h: e-mail com o que espera aprovação e as conversas do dia.\n' +
    '• Toda segunda às 7h: roda as buscas ativas da aba Buscas.\n\n' +
    'Você só precisa aprovar os WhatsApps na tela de aprovação.');
}

function disableAutomation() {
  removeTriggers_();
  SpreadsheetApp.getUi().alert('Automação desativada.');
}
