/**
 * App da Web: a tela de aprovação (abre no celular) e o webhook que recebe as
 * respostas do WhatsApp pela Evolution API. Os dois exigem a senha (token)
 * que vai no próprio link, criada sozinha na configuração.
 */

function validToken_(t) {
  const certo = PropertiesService.getScriptProperties().getProperty('WEBAPP_TOKEN');
  return !!certo && String(t || '') === certo;
}

function doGet(e) {
  const t = e && e.parameter && e.parameter.t;
  if (!validToken_(t)) {
    return HtmlService.createHtmlOutput('<p style="font-family:sans-serif;padding:16px">Link inválido. Abra pela planilha: menu 🚀 Leads › Abrir tela de aprovação.</p>')
      .setTitle('Aprovação de envios');
  }
  const tpl = HtmlService.createTemplateFromFile('Aprovar');
  tpl.token = t;
  return tpl.evaluate()
    .setTitle('Aprovação de envios')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

/** Webhook da Evolution API (evento MESSAGES_UPSERT). */
function doPost(e) {
  const out = (s) => ContentService.createTextOutput(s);
  if (!validToken_(e && e.parameter && e.parameter.t)) return out('token inválido');
  let body;
  try {
    body = JSON.parse(e.postData.contents);
  } catch (err) {
    return out('json inválido');
  }
  const msg = parseEvolutionWebhook(body);
  if (!msg) return out('ignorado');
  const cache = CacheService.getScriptCache();
  if (msg.id && cache.get('wa-msg:' + msg.id)) return out('repetido');
  // Trava própria do webhook: não espera a automação de hora em hora terminar,
  // mas processa uma mensagem por vez (quem manda "Oi" e "Quanto custa?" seguidos).
  const lock = LockService.getUserLock();
  if (!lock.tryLock(25000)) return out('ocupado');
  try {
    if (msg.id) cache.put('wa-msg:' + msg.id, '1', 21600);
    return out(registerWhatsAppReply_(msg.numero, msg.texto));
  } finally {
    lock.releaseLock();
  }
}

// ---------------------------------------------------------------- chamadas da tela de aprovação

function api_(t, fn) {
  if (!validToken_(t)) throw new Error('Link inválido.');
  configCache_ = null;
  return fn();
}

function cardOf_(l) {
  const s = (v) => (v == null ? '' : v instanceof Date ? v.toISOString() : String(v));
  return {
    id: s(l.id), nome: s(l.nome), categoria: s(l.categoria), cidade: s(l.cidade), prioridade: s(l.prioridade),
    score: Number(l.score) || 0, canal: s(l.canal), tipo: s(l.tipoMsg), mensagem: s(l.mensagem), assunto: s(l.assunto),
    resumo: s(l.resumo), abordagem: s(l.abordagem), geradoPor: s(l.geradoPor), whatsapp: s(l.whatsapp),
    email: firstEmail(l.email), siteDemo: s(l.siteDemo), maps: s(l.maps), proposta: s(l.proposta), site: s(l.site),
    nota: s(l.nota), avaliacoes: s(l.avaliacoes), presenca: s(l.presenca), etapa: s(l.etapa), envio: s(l.envio),
    ultimaResposta: s(l.ultimaResposta), ultimoEnvio: s(l.ultimoEnvio), erro: s(l.erro), auditoria: s(l.auditoria)
  };
}

function apiData(t) {
  return api_(t, () => {
    const cfg = getConfig_();
    const ctx = readLeads_();
    const now = new Date();
    const ordem = { Quente: 0, Morno: 1, Frio: 2 };
    const pendentes = ctx.rows.filter((r) => r.lead.envio === ENVIO.PENDENTE || r.lead.envio === ENVIO.FALHOU)
      .sort((a, b) => {
        // Respostas a quem respondeu vêm primeiro; depois prioridade e score.
        const ra = a.lead.tipoMsg === TIPO_MSG.PROPOSTA || a.lead.tipoMsg === TIPO_MSG.RESPOSTA ? 0 : 1;
        const rb = b.lead.tipoMsg === TIPO_MSG.PROPOSTA || b.lead.tipoMsg === TIPO_MSG.RESPOSTA ? 0 : 1;
        const pa = ordem[a.lead.prioridade] != null ? ordem[a.lead.prioridade] : 3;
        const pb = ordem[b.lead.prioridade] != null ? ordem[b.lead.prioridade] : 3;
        return ra - rb || pa - pb ||
          (Number(b.lead.score) || 0) - (Number(a.lead.score) || 0);
      })
      .slice(0, 60);
    const conversas = ctx.rows.filter((r) => ['Contatado', 'Proposta enviada'].indexOf(r.lead.etapa) >= 0 &&
      r.lead.canal === CANAL.WHATSAPP && isDate(r.lead.ultimoEnvio))
      .sort((a, b) => b.lead.ultimoEnvio - a.lead.ultimoEnvio)
      .slice(0, 60);
    const contatados = ctx.rows.filter((r) => Number(r.lead.envios) > 0).length;
    const responderam = ctx.rows.filter((r) => isDate(r.lead.respondeuEm)).length;
    return {
      evolution: evolutionConfigured_(),
      planilha: ss_().getUrl(),
      kpis: {
        pendentes: ctx.rows.filter((r) => r.lead.envio === ENVIO.PENDENTE).length,
        fila: ctx.rows.filter((r) => r.lead.envio === ENVIO.FILA).length,
        waHoje: sentTodayCount_(ctx.rows, CANAL.WHATSAPP, now),
        waLimite: Number(cfg.LIMITE_WHATSAPP_DIA) || 30,
        emHoje: sentTodayCount_(ctx.rows, CANAL.EMAIL, now),
        emLimite: Number(cfg.LIMITE_EMAILS_DIA) || 40,
        contatados,
        responderam,
        taxa: contatados ? Math.round(responderam / contatados * 100) : 0
      },
      pendentes: pendentes.map((r) => cardOf_(r.lead)),
      conversas: conversas.map((r) => cardOf_(r.lead))
    };
  });
}

function apiApprove(t, id, mensagem, assunto) {
  return api_(t, () => {
    const ctx = readLeads_();
    return approveRow_(ctx, findRowById_(ctx, id), { mensagem, assunto });
  });
}

function apiSkip(t, id) {
  return api_(t, () => {
    const ctx = readLeads_();
    skipRow_(ctx, findRowById_(ctx, id));
    return true;
  });
}

function apiOptOut(t, id) {
  return api_(t, () => {
    const ctx = readLeads_();
    optOutRow_(ctx, findRowById_(ctx, id));
    return true;
  });
}

function apiRegenerate(t, id) {
  return api_(t, () => {
    const ctx = readLeads_();
    const f = regenerateRow_(ctx, findRowById_(ctx, id));
    return { mensagem: f.mensagem, assunto: f.assunto };
  });
}

/** Você marca que o lead respondeu no WhatsApp (sem Evolution API). */
function apiReplied(t, id, texto) {
  return api_(t, () => {
    const ctx = readLeads_();
    return registerReply_(ctx, findRowById_(ctx, id), texto || '(respondeu pelo WhatsApp)', CANAL.WHATSAPP);
  });
}
