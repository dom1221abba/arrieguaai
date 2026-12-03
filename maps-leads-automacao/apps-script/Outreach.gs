/**
 * Envios, aprovação, follow-ups e respostas.
 *
 * WhatsApp sem custo: ao aprovar, a conversa abre com a mensagem pronta e você
 * só toca em enviar. Com uma Evolution API própria (opcional), o que você
 * aprova sai sozinho, devagar, dentro do horário e do limite diário.
 * E-mail sai pelo seu Gmail, de graça, dentro do limite diário.
 */

function evolutionConfigured_() {
  const cfg = getConfig_();
  return !!(cfg.EVOLUTION_URL && cfg.EVOLUTION_INSTANCIA && getSecret_('EVOLUTION_API_KEY'));
}

function evolutionUrl_(caminho) {
  const cfg = getConfig_();
  return cfg.EVOLUTION_URL.replace(/\/+$/, '') + caminho + encodeURIComponent(cfg.EVOLUTION_INSTANCIA);
}

function sendWhatsAppEvolution_(numero, texto) {
  const res = UrlFetchApp.fetch(evolutionUrl_('/message/sendText/'), {
    method: 'post',
    contentType: 'application/json',
    headers: { apikey: getSecret_('EVOLUTION_API_KEY') },
    payload: JSON.stringify({ number: numero, text: texto, delay: 1500 }),
    muteHttpExceptions: true
  });
  const code = res.getResponseCode();
  if (code >= 300) throw new Error('Evolution API (HTTP ' + code + '): ' + truncate(res.getContentText(), 200));
}

function emailSignature_(cfg) {
  return [
    '--',
    [cfg.SEU_NOME, cfg.SUA_EMPRESA].filter(Boolean).join(' · '),
    cfg.SEU_CONTATO,
    'Se não quiser mais receber minhas mensagens, é só responder SAIR.'
  ].filter(Boolean).join('\n');
}

function sendEmail_(lead, cfg) {
  const to = firstEmail(lead.email);
  if (!to) throw new Error('Lead sem e-mail válido.');
  const opts = {};
  if (cfg.SEU_NOME || cfg.SUA_EMPRESA) opts.name = cfg.SEU_NOME || cfg.SUA_EMPRESA;
  GmailApp.sendEmail(to, lead.assunto || 'Uma ideia para a ' + lead.nome,
    lead.mensagem + '\n\n' + emailSignature_(cfg), opts);
}

function sentTodayCount_(rows, canal, now) {
  return rows.filter((r) => r.lead.canal === canal && sameDay(r.lead.ultimoEnvio, now)).length;
}

function markSent_(ctx, r, now) {
  const fields = sentUpdate(r.lead, now, parseSequence(getConfig_()));
  saveLead_(ctx, r.row, fields);
  Object.assign(r.lead, fields);
  return fields;
}

// ---------------------------------------------------------------- fila de envio

/** Gatilho a cada 10 minutos: envia o que está "Na fila de envio". */
function processSendQueue() {
  return withLock_(() => sendQueue_({}), 1000) || { enviados: 0, falhas: 0, motivo: 'outra rotina rodando' };
}

function sendQueue_(opts) {
  const cfg = getConfig_();
  const now = new Date();
  if (!opts.ignorarHorario && !withinSendWindow(now, cfg.HORARIO_ENVIO, cfg.DIAS_ENVIO)) {
    return { enviados: 0, falhas: 0, motivo: 'fora do horário de envio (' + (cfg.HORARIO_ENVIO || '9-18') + ', ' + (cfg.DIAS_ENVIO || 'seg-sex') + ')' };
  }
  const ctx = readLeads_();
  const fila = ctx.rows.filter((r) => r.lead.envio === ENVIO.FILA)
    .sort((a, b) => (Number(b.lead.score) || 0) - (Number(a.lead.score) || 0));
  if (!fila.length) return { enviados: 0, falhas: 0, naFila: 0 };

  const evolution = evolutionConfigured_();
  const lim = { wa: Number(cfg.LIMITE_WHATSAPP_DIA) || 30, em: Number(cfg.LIMITE_EMAILS_DIA) || 40 };
  const hoje = { wa: sentTodayCount_(ctx.rows, CANAL.WHATSAPP, now), em: sentTodayCount_(ctx.rows, CANAL.EMAIL, now) };
  const rodada = { wa: 0, em: 0 };
  let enviados = 0;
  let falhas = 0;

  for (const r of fila) {
    const l = r.lead;
    // Quem respondeu ou pediu para sair no meio do caminho não recebe o follow-up.
    if (ETAPAS_FINAIS.indexOf(l.etapa) >= 0 || (l.tipoMsg === TIPO_MSG.FOLLOW && l.etapa !== 'Contatado')) {
      saveLead_(ctx, r.row, { envio: ENVIO.IGNORADO });
      continue;
    }
    try {
      if (l.canal === CANAL.WHATSAPP) {
        // Um WhatsApp por rodada (no máximo 6 por hora), para não parecer disparo em massa.
        if (!evolution || rodada.wa >= 1 || hoje.wa >= lim.wa) continue;
        sendWhatsAppEvolution_(l.whatsapp, l.mensagem);
        rodada.wa++;
        hoje.wa++;
      } else if (l.canal === CANAL.EMAIL) {
        if (rodada.em >= 10 || hoje.em >= lim.em || MailApp.getRemainingDailyQuota() < 1) continue;
        sendEmail_(l, cfg);
        rodada.em++;
        hoje.em++;
      } else {
        throw new Error('Lead sem WhatsApp nem e-mail.');
      }
      markSent_(ctx, r, new Date());
      enviados++;
    } catch (e) {
      saveLead_(ctx, r.row, { envio: ENVIO.FALHOU, erro: 'Envio: ' + e.message });
      falhas++;
    }
  }
  return { enviados, falhas, naFila: fila.length - enviados - falhas };
}

// ---------------------------------------------------------------- ações sobre uma mensagem

function findRowById_(ctx, id) {
  const r = ctx.rows.find((x) => String(x.lead.id) === String(id));
  if (!r) throw new Error('Lead não encontrado. Atualize a página.');
  return r;
}

/** Aprova a mensagem (com a sua edição, se houver). */
function approveRow_(ctx, r, edit) {
  const l = r.lead;
  if (l.etapa === 'Não contatar') throw new Error('Este lead pediu para não ser contatado.');
  if ([ENVIO.PENDENTE, ENVIO.FALHOU].indexOf(l.envio) < 0) throw new Error('Esta mensagem não está esperando aprovação.');
  const fields = { erro: '' };
  edit = edit || {};
  if (edit.mensagem && String(edit.mensagem).trim() !== String(l.mensagem).trim()) fields.mensagem = String(edit.mensagem).trim();
  if (edit.assunto && String(edit.assunto).trim()) fields.assunto = String(edit.assunto).trim();
  Object.assign(l, fields);
  if (l.canal === CANAL.WHATSAPP) fields.linkWa = buildWaLink(l.whatsapp, l.mensagem);

  let modo;
  if (l.canal === CANAL.WHATSAPP && !evolutionConfigured_()) {
    // Sem API: você envia pelo link que abriu. Ao aprovar, conta como enviado.
    Object.assign(fields, sentUpdate(l, new Date(), parseSequence(getConfig_())));
    modo = 'manual';
  } else {
    fields.envio = ENVIO.FILA;
    modo = 'fila';
  }
  saveLead_(ctx, r.row, fields);
  Object.assign(l, fields);
  return { modo, link: l.linkWa || '' };
}

/** Pula a mensagem. Se for um follow-up, a sequência segue para o próximo passo. */
function skipRow_(ctx, r) {
  const l = r.lead;
  const fields = { envio: ENVIO.IGNORADO };
  if (l.tipoMsg === TIPO_MSG.FOLLOW) {
    const seq = parseSequence(getConfig_());
    const p = (Number(l.passo) || 0) + 1;
    fields.passo = p;
    fields.proximo = addDays(new Date(), p < seq.dias.length ? seq.dias[p] : seq.encerrar);
  }
  saveLead_(ctx, r.row, fields);
  Object.assign(l, fields);
}

function optOutRow_(ctx, r) {
  const fields = { etapa: 'Não contatar', proximo: '', linkWa: '' };
  if ([ENVIO.PENDENTE, ENVIO.FILA].indexOf(r.lead.envio) >= 0) fields.envio = ENVIO.IGNORADO;
  saveLead_(ctx, r.row, fields);
  Object.assign(r.lead, fields);
}

/** Escreve outra versão da mensagem que está esperando aprovação. */
function regenerateRow_(ctx, r) {
  const l = r.lead;
  const semente = Math.floor(Date.now() / 1000);
  let m;
  if (l.tipoMsg === TIPO_MSG.FOLLOW) {
    const seq = parseSequence(getConfig_());
    const passo = (Number(l.passo) || 0) + 1;
    m = followUpMessage_(l, passo, passo >= seq.dias.length);
  } else if (l.tipoMsg === TIPO_MSG.PROPOSTA || l.tipoMsg === TIPO_MSG.RESPOSTA) {
    m = replyMessage_(l, l.ultimaResposta, l.tipoMsg === TIPO_MSG.PROPOSTA ? l.proposta : '');
  } else {
    // Tenta até sair um texto diferente do atual (o texto pronto tem 3 variações).
    for (let v = 1; v <= 3; v++) {
      const a = analyzeLead_(l, { linkPrevia: l.siteDemo, canal: l.canal, variacao: semente + v });
      m = { mensagem: ensureOptOut(a.data.mensagem), assunto: a.data.assunto, origem: a.origem, aviso: a.aviso };
      if (m.mensagem !== l.mensagem) break;
    }
  }
  const fields = { mensagem: m.mensagem, assunto: m.assunto, erro: m.aviso || '' };
  if (l.canal === CANAL.WHATSAPP) fields.linkWa = buildWaLink(l.whatsapp, m.mensagem);
  saveLead_(ctx, r.row, fields);
  Object.assign(l, fields);
  return fields;
}

// ---------------------------------------------------------------- follow-ups

/** Prepara o próximo follow-up de quem não respondeu e encerra quem esgotou a sequência. */
function runFollowUps_(ate) {
  const cfg = getConfig_();
  const now = new Date();
  const seq = parseSequence(cfg);
  const auto = isYes(cfg.FOLLOW_UP_AUTOMATICO);
  const ctx = readLeads_();
  let criados = 0;
  let encerrados = 0;
  for (const r of ctx.rows) {
    if (ate && Date.now() > ate) break;
    const l = r.lead;
    const acao = nextSequenceAction(l, now, seq);
    if (!acao) continue;
    if (acao.acao === 'encerrar') {
      saveLead_(ctx, r.row, { etapa: 'Sem resposta', proximo: '' });
      encerrados++;
      continue;
    }
    if (!auto) continue;
    const canal = l.canal && l.canal !== CANAL.NENHUM ? l.canal : chooseChannel(l);
    if (canal === CANAL.NENHUM) continue;
    const m = followUpMessage_(l, acao.passo, acao.ultimo);
    const fields = { mensagem: m.mensagem, assunto: m.assunto, tipoMsg: TIPO_MSG.FOLLOW, canal, erro: m.aviso || '' };
    fields.linkWa = canal === CANAL.WHATSAPP ? buildWaLink(l.whatsapp, m.mensagem) : '';
    Object.assign(fields, queueFields_(Object.assign({}, l, fields), cfg));
    saveLead_(ctx, r.row, fields);
    Object.assign(l, fields);
    criados++;
  }
  return { criados, encerrados };
}

// ---------------------------------------------------------------- respostas

const ETAPAS_COM_RESPOSTA = ['Novo', 'Contatado', 'Respondeu', 'Proposta enviada', 'Sem resposta'];

/**
 * Registra uma resposta do lead. Pedido de saída → "Não contatar".
 * Primeira resposta → para a sequência, cria a proposta (se ligado) e prepara
 * a sua resposta para aprovação.
 */
function registerReply_(ctx, r, texto, canalOrigem) {
  const cfg = getConfig_();
  const l = r.lead;
  const now = new Date();
  texto = truncate(stripQuoted(texto) || String(texto || '').trim(), 1000);
  const pendente = [ENVIO.PENDENTE, ENVIO.FILA].indexOf(l.envio) >= 0;

  if (isOptOut(texto)) {
    const f = { etapa: 'Não contatar', proximo: '', linkWa: '', respondeuEm: now, ultimaResposta: texto };
    if (pendente) f.envio = ENVIO.IGNORADO;
    saveLead_(ctx, r.row, f);
    Object.assign(l, f);
    return { optOut: true };
  }

  const primeira = l.etapa !== 'Respondeu';
  const f = { etapa: 'Respondeu', respondeuEm: now, ultimaResposta: texto, proximo: addDays(now, 1) };
  if (pendente && l.tipoMsg === TIPO_MSG.FOLLOW) f.envio = ENVIO.IGNORADO;
  Object.assign(l, f);

  if (primeira) {
    let linkNovo = '';
    if (isYes(cfg.PROPOSTA_AUTOMATICA) && !l.proposta) {
      try {
        linkNovo = createProposal_(l);
        f.proposta = l.proposta = linkNovo;
      } catch (e) {
        f.erro = 'Proposta: ' + e.message;
      }
    }
    const canal = l.canal && l.canal !== CANAL.NENHUM ? l.canal : (canalOrigem || chooseChannel(l));
    const m = replyMessage_(l, texto, linkNovo);
    Object.assign(f, {
      mensagem: m.mensagem,
      assunto: m.assunto,
      tipoMsg: linkNovo ? TIPO_MSG.PROPOSTA : TIPO_MSG.RESPOSTA,
      canal,
      linkWa: canal === CANAL.WHATSAPP ? buildWaLink(l.whatsapp, m.mensagem) : ''
    });
    if (m.aviso) f.erro = [f.erro, m.aviso].filter(Boolean).join(' ');
    Object.assign(f, queueFields_(Object.assign({}, l, f), cfg));
  }
  saveLead_(ctx, r.row, f);
  Object.assign(l, f);
  if (primeira && isYes(cfg.NOTIFICAR_RESPOSTAS)) safely_('Aviso de resposta', () => notifyReply_(l));
  return { optOut: false, primeira };
}

function notifyReply_(lead) {
  const url = webAppUrl_();
  const e = escapeHtml;
  MailApp.sendEmail({
    to: getConfig_().EMAIL_RESUMO || Session.getEffectiveUser().getEmail(),
    subject: '💬 ' + lead.nome + ' respondeu',
    htmlBody: '<p><b>' + e(lead.nome) + '</b> respondeu:</p><blockquote>' + e(lead.ultimaResposta).replace(/\n/g, '<br>') + '</blockquote>' +
      (lead.mensagem && lead.envio === ENVIO.PENDENTE ? '<p>Deixei uma resposta pronta esperando sua aprovação:</p><blockquote>' +
        e(lead.mensagem).replace(/\n/g, '<br>') + '</blockquote>' : '') +
      (lead.proposta ? '<p>Proposta: <a href="' + e(lead.proposta) + '">' + e(lead.proposta) + '</a></p>' : '') +
      (url ? '<p><a href="' + e(url) + '">Abrir a tela de aprovação</a></p>' : '')
  });
}

/** Procura no Gmail respostas dos leads que receberam e-mail (20 endereços por busca). */
function checkEmailReplies_(ate) {
  const ctx = readLeads_();
  const desde = (r) => Math.max(r.lead.ultimoEnvio.getTime(), isDate(r.lead.respondeuEm) ? r.lead.respondeuEm.getTime() : 0);
  const porEmail = {};
  ctx.rows.filter((r) => r.lead.canal === CANAL.EMAIL && firstEmail(r.lead.email) &&
    isDate(r.lead.ultimoEnvio) && ['Contatado', 'Proposta enviada', 'Respondeu', 'Sem resposta'].indexOf(r.lead.etapa) >= 0)
    .sort((a, b) => b.lead.ultimoEnvio - a.lead.ultimoEnvio)
    .slice(0, 100)
    .forEach((r) => { porEmail[firstEmail(r.lead.email)] = r; });
  const emails = Object.keys(porEmail);
  let respostas = 0;
  for (let i = 0; i < emails.length; i += 20) {
    if (ate && Date.now() > ate) break;
    const lote = emails.slice(i, i + 20);
    const inicio = Math.min.apply(null, lote.map((e) => desde(porEmail[e])));
    const threads = GmailApp.search('from:(' + lote.join(' OR ') + ') after:' + Math.floor(inicio / 1000) + ' -in:sent', 0, 100);
    const ultimas = {};
    threads.forEach((t) => t.getMessages().forEach((m) => {
      const from = String(m.getFrom());
      const addr = ((from.match(/<([^>]+)>/) || [])[1] || from).trim().toLowerCase();
      const r = porEmail[addr];
      if (!r || m.getDate().getTime() <= desde(r)) return;
      if (!ultimas[addr] || m.getDate() > ultimas[addr].getDate()) ultimas[addr] = m;
    }));
    Object.keys(ultimas).forEach((addr) => {
      registerReply_(ctx, porEmail[addr], ultimas[addr].getPlainBody(), CANAL.EMAIL);
      respostas++;
    });
  }
  return respostas;
}

/** Resposta pelo WhatsApp, recebida pelo webhook da Evolution API. */
function registerWhatsAppReply_(numero, texto) {
  const ctx = readLeads_();
  const alvo = phoneVariants(numero);
  const r = ctx.rows.find((x) => x.lead.whatsapp && phoneVariants(x.lead.whatsapp).some((v) => alvo.indexOf(v) >= 0));
  if (!r) return 'desconhecido';
  const l = r.lead;
  if (ETAPAS_COM_RESPOSTA.indexOf(l.etapa) < 0) return 'ignorado';
  if (l.etapa === 'Novo' && !(Number(l.envios) > 0)) return 'ignorado';
  return registerReply_(ctx, r, texto, CANAL.WHATSAPP).optOut ? 'saiu' : 'ok';
}

/** Liga o webhook da Evolution API ao app da Web, para as respostas chegarem sozinhas. */
function connectEvolutionWebhook_() {
  if (!evolutionConfigured_()) throw new Error('Preencha EVOLUTION_URL, EVOLUTION_INSTANCIA e a chave EVOLUTION_API_KEY.');
  const url = webAppUrl_();
  if (!url) throw new Error('Implante o app da Web primeiro (veja o README) e cole a URL em URL_APP_WEB.');
  const res = UrlFetchApp.fetch(evolutionUrl_('/webhook/set/'), {
    method: 'post',
    contentType: 'application/json',
    headers: { apikey: getSecret_('EVOLUTION_API_KEY') },
    payload: JSON.stringify({ webhook: { enabled: true, url: url, webhookByEvents: false, webhookBase64: false, events: ['MESSAGES_UPSERT'] } }),
    muteHttpExceptions: true
  });
  if (res.getResponseCode() >= 300) {
    throw new Error('A Evolution API recusou (HTTP ' + res.getResponseCode() + '). Configure o webhook no painel dela com esta URL e o evento MESSAGES_UPSERT: ' + url);
  }
  return url;
}
