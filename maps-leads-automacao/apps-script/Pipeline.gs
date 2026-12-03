/**
 * Processamento de cada lead: enriquecer → site demo → IA (ou texto pronto) →
 * mensagem esperando aprovação ou na fila de envio.
 * Roda em lotes para caber no limite de 6 minutos por execução do Apps Script;
 * o que sobrar é processado na próxima rodada.
 */

const LIMITE_MS = 3 * 60 * 1000;

function withLock_(fn, esperaMs) {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(esperaMs || 5000)) return null;
  try {
    return fn();
  } finally {
    lock.releaseLock();
  }
}

/** Status de envio de uma mensagem nova: espera aprovação ou vai direto para a fila. */
function queueFields_(lead, cfg) {
  const canal = lead.canal;
  if (!canal || canal === CANAL.NENHUM) return { envio: '' };
  if (needsApproval(canal, lead.tipoMsg, cfg)) return { envio: ENVIO.PENDENTE };
  // Sem Evolution API, o WhatsApp só sai pelo seu toque no link: continua esperando você.
  if (canal === CANAL.WHATSAPP && !evolutionConfigured_()) return { envio: ENVIO.PENDENTE };
  return { envio: ENVIO.FILA };
}

function processLead_(lead, cfg, opts) {
  const fields = { erro: '' };
  const avisos = [];
  try {
    Object.assign(fields, enrichLead_(lead));
    const l = Object.assign({}, lead, fields);

    l.presenca = classifyPresence(l.site);
    l.cidade = l.cidade || cityOf(l.endereco);
    l.score = scoreLead(l);
    if (!l.id) l.id = leadId(l);
    l.canal = chooseChannel(l);
    Object.assign(fields, { presenca: l.presenca, cidade: l.cidade, score: l.score, id: l.id, canal: l.canal });

    const querSite = opts.forcarSite ||
      (isYes(cfg.SITE_DEMO_AUTOMATICO) && l.presenca !== PRESENCA.PROPRIO && !l.siteDemo);
    const podeSite = querSite && canPublishSites_();
    const linkPrevia = podeSite ? demoSiteUrl_(l) : (l.siteDemo || '');

    const a = analyzeLead_(l, { linkPrevia, canal: l.canal, variacao: opts.variacao });
    if (a.aviso) avisos.push(a.aviso);
    Object.assign(fields, {
      prioridade: a.data.prioridade,
      abordagem: a.data.abordagem,
      resumo: a.data.resumo,
      geradoPor: a.origem
    });
    if (podeSite) fields.siteDemo = l.siteDemo = publishDemoSite_(l, a.data.site);
    if (opts.forcarSite && !podeSite) {
      avisos.push('Para publicar o site demo, preencha GITHUB_REPO e SITE_URL_BASE na aba Config e a chave GITHUB_TOKEN.');
    }

    // A mensagem escrita no app é mantida, a não ser que você peça para reescrever.
    if (!l.mensagem || opts.reescrever) {
      fields.mensagem = l.mensagem = ensureOptOut(a.data.mensagem);
      fields.assunto = l.assunto = a.data.assunto;
    } else if (!l.assunto) {
      fields.assunto = l.assunto = a.data.assunto;
    }

    const etapa = l.etapa || 'Novo';
    const podeFila = etapa === 'Novo' && l.envio !== ENVIO.ENVIADO && (l.envio !== ENVIO.IGNORADO || opts.reescrever);
    if (podeFila) {
      // Toda primeira mensagem oferece parar o contato (LGPD), inclusive a escrita no app.
      if (l.mensagem && ensureOptOut(l.mensagem) !== l.mensagem) fields.mensagem = l.mensagem = ensureOptOut(l.mensagem);
      fields.tipoMsg = l.tipoMsg = TIPO_MSG.PRIMEIRO;
      Object.assign(fields, queueFields_(l, cfg));
    }
    fields.linkWa = l.canal === CANAL.WHATSAPP ? buildWaLink(l.whatsapp, l.mensagem) : '';
  } catch (e) {
    avisos.unshift(String((e && e.message) || e));
  }
  fields.erro = avisos.join(' ');
  fields.processado = new Date();
  return fields;
}

/**
 * rowNumbers = null processa todo lead que ainda não tem "Processado em".
 * Para tentar de novo um lead, apague a célula "Processado em" dele.
 */
function processRows_(rowNumbers, opts) {
  opts = opts || {};
  const ate = opts.ate || Date.now() + LIMITE_MS;
  const ctx = readLeads_();
  const cfg = getConfig_();
  const alvo = ctx.rows.filter((r) => r.lead.nome &&
    r.lead.etapa !== 'Não contatar' &&
    (rowNumbers ? rowNumbers.indexOf(r.row) >= 0 : !r.lead.processado));
  let feitos = 0;
  let erros = 0;
  for (const r of alvo) {
    if (Date.now() > ate) break;
    const fields = processLead_(r.lead, cfg, opts);
    saveLead_(ctx, r.row, fields);
    Object.assign(r.lead, fields);
    feitos++;
    if (fields.erro) erros++;
  }
  return { feitos, erros, restantes: alvo.length - feitos, ia: aiChain_()[0] || '' };
}

function processNewLeads() {
  return withLock_(() => processRows_(null, {})) || { feitos: 0, erros: 0, restantes: -1 };
}

function safely_(nome, fn) {
  try {
    return fn();
  } catch (e) {
    console.error(nome + ' falhou: ' + (e && e.stack || e));
    return null;
  }
}

/**
 * Gatilho de hora em hora: importa CSVs, vê respostas por e-mail, cria os
 * follow-ups de quem não respondeu e processa os leads novos.
 */
function runAutomation() {
  return withLock_(() => {
    const t0 = Date.now();
    const cfg = getConfig_();
    const out = {};
    if (cfg.PASTA_DRIVE_ID) out.importacao = safely_('Importação do Drive', importFromDrive);
    out.respostas = safely_('Respostas por e-mail', () => checkEmailReplies_(t0 + 60 * 1000));
    out.followUps = safely_('Follow-ups', () => runFollowUps_(t0 + 2 * 60 * 1000));
    out.novos = safely_('Processamento', () => processRows_(null, { ate: t0 + LIMITE_MS }));
    return out;
  });
}

/** Gatilho semanal: roda as buscas ativas da aba Buscas e processa o que chegou. */
function runWeeklyCollect() {
  return withLock_(() => {
    const t0 = Date.now();
    const r = safely_('Coleta', collectSearches);
    safely_('Processamento', () => processRows_(null, { ate: t0 + LIMITE_MS }));
    return r;
  });
}
