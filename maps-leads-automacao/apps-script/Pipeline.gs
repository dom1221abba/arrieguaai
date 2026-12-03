/**
 * Processamento de cada lead: enriquecer → (site demo) → Claude → link do WhatsApp.
 * Roda em lotes para caber no limite de 6 minutos por execução do Apps Script;
 * o que sobrar é processado na próxima rodada.
 */

const LIMITE_MS = 4.5 * 60 * 1000;

function processLead_(lead, cfg, temClaude, opts) {
  const fields = { erro: '' };
  try {
    Object.assign(fields, enrichLead_(lead));
    const l = Object.assign({}, lead, fields);

    l.presenca = classifyPresence(l.site);
    l.cidade = l.cidade || cityOf(l.endereco);
    l.score = scoreLead(l);
    if (!l.id) l.id = leadId(l);
    Object.assign(fields, { presenca: l.presenca, cidade: l.cidade, score: l.score, id: l.id });

    const querSite = opts.forcarSite || (isYes_(cfg.SITE_DEMO_AUTOMATICO) && l.presenca !== PRESENCA.PROPRIO);
    const podeSite = querSite && canPublishSites_();
    const linkPrevia = podeSite ? demoSiteUrl_(l) : (l.siteDemo || '');

    if (temClaude) {
      const a = analyzeLead_(l, linkPrevia);
      fields.prioridade = a.prioridade;
      fields.resumo = a.resumo;
      if (!l.mensagem || opts.reescrever) fields.mensagem = l.mensagem = a.mensagem;
      if (podeSite) fields.siteDemo = publishDemoSite_(l, a.site);
    } else {
      fields.prioridade = tierOf(l.score);
      if (podeSite) fields.siteDemo = publishDemoSite_(l, {});
    }

    if (opts.forcarSite && !podeSite) {
      fields.erro = 'Para publicar o site demo, preencha GITHUB_REPO e SITE_URL_BASE na aba Config e a chave GITHUB_TOKEN.';
    }
    fields.linkWa = buildWaLink(l.whatsapp, l.mensagem);
  } catch (e) {
    fields.erro = String((e && e.message) || e);
  }
  fields.processado = new Date();
  return fields;
}

/**
 * rowNumbers = null processa todo lead que ainda não tem "Processado em".
 * Para tentar de novo um lead com erro, apague a célula "Processado em" dele.
 */
function processRows_(rowNumbers, opts) {
  opts = opts || {};
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(5000)) return { feitos: 0, erros: 0, restantes: -1 };
  try {
    const t0 = Date.now();
    const ctx = readLeads_();
    const cfg = getConfig_();
    const temClaude = !!getSecret_('ANTHROPIC_API_KEY');
    const alvo = ctx.rows.filter((r) => r.lead.nome &&
      r.lead.etapa !== 'Não contatar' &&
      (rowNumbers ? rowNumbers.indexOf(r.row) >= 0 : !r.lead.processado));
    let feitos = 0;
    let erros = 0;
    for (const r of alvo) {
      if (Date.now() - t0 > LIMITE_MS) break;
      const fields = processLead_(r.lead, cfg, temClaude, opts);
      saveLead_(ctx, r.row, fields);
      feitos++;
      if (fields.erro) erros++;
    }
    return { feitos, erros, restantes: alvo.length - feitos, temClaude };
  } finally {
    lock.releaseLock();
  }
}

function processNewLeads() {
  return processRows_(null, {});
}

/** Gatilho de hora em hora: importa CSVs novos e processa o que estiver pendente. */
function runAutomation() {
  if (getConfig_().PASTA_DRIVE_ID) {
    try {
      importFromDrive();
    } catch (e) {
      console.error('Importação do Drive falhou: ' + e.message);
    }
  }
  processNewLeads();
}

/** Gatilho semanal: só coleta se a chave da Places API estiver configurada. */
function runWeeklyCollect() {
  if (!getSecret_('PLACES_API_KEY')) return;
  collectFromPlaces();
  processNewLeads();
}
