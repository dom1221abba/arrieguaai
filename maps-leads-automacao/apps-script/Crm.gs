/**
 * Funil na própria planilha: datas automáticas ao mudar a etapa à mão e
 * resumo diário por e-mail.
 */

/** Gatilho simples: reage a mudanças na Etapa e na Mensagem. */
function onEdit(e) {
  try {
    const range = e && e.range;
    if (!range || range.getNumRows() !== 1 || range.getNumColumns() !== 1 || range.getRow() < 2) return;
    const sh = range.getSheet();
    if (sh.getName() !== SHEET_LEADS) return;
    const { idx, width } = headerIndex_(sh);
    const row = range.getRow();
    const col = range.getColumn() - 1;
    const rowRange = sh.getRange(row, 1, 1, width);
    const lead = rowToLead_(rowRange.getValues()[0], idx);
    const fields = {};

    if (col === idx.etapa) {
      const etapa = String(e.value || '');
      const pendente = [ENVIO.PENDENTE, ENVIO.FILA].indexOf(lead.envio) >= 0;
      if (ETAPAS_FINAIS.indexOf(etapa) >= 0) {
        fields.proximo = '';
        if (pendente) fields.envio = ENVIO.IGNORADO;
        // Pedido de não contatar: tira o link para ninguém mandar por engano.
        if (etapa === 'Não contatar') fields.linkWa = '';
      } else {
        const dias = etapa === 'Contatado' ? parseSequence(getConfig_()).primeiro : FOLLOW_UP_DIAS[etapa];
        if (dias) fields.proximo = addDays(new Date(), dias);
        if (etapa === 'Respondeu') {
          if (!isDate(lead.respondeuEm)) fields.respondeuEm = new Date();
          if (pendente && lead.tipoMsg === TIPO_MSG.FOLLOW) fields.envio = ENVIO.IGNORADO;
        }
      }
    } else if (col === idx.mensagem && lead.canal === CANAL.WHATSAPP && idx.linkWa != null) {
      fields.linkWa = buildWaLink(lead.whatsapp, String(e.value || ''));
    }
    if (Object.keys(fields).length) {
      Object.keys(fields).forEach((k) => {
        if (idx[k] != null) sh.getRange(row, idx[k] + 1).setValue(sanitizeForSheet(fields[k]));
      });
    }
  } catch (err) {
    console.error(err);
  }
}

/** E-mail diário: o que espera aprovação, quem respondeu e o que precisa de você. */
function sendDailyDigest() {
  const ctx = readLeads_();
  const hoje = new Date();
  const fimDoDia = addDays(hoje, 1);
  const ontem = addDays(hoje, -1);

  const pendentes = ctx.rows.filter((r) => r.lead.envio === ENVIO.PENDENTE);
  const conversas = ctx.rows.filter((r) => ['Respondeu', 'Proposta enviada'].indexOf(r.lead.etapa) >= 0 &&
    isDate(r.lead.proximo) && r.lead.proximo < fimDoDia);
  const falhas = ctx.rows.filter((r) => r.lead.envio === ENVIO.FALHOU);
  const enviadosOntem = ctx.rows.filter((r) => sameDay(r.lead.ultimoEnvio, ontem)).length;
  const respostasOntem = ctx.rows.filter((r) => sameDay(r.lead.respondeuEm, ontem)).length;
  if (!pendentes.length && !conversas.length && !falhas.length && !enviadosOntem && !respostasOntem) return 0;

  const e = escapeHtml;
  const url = webAppUrl_();
  const item = (r, extra) => '<li><b>' + e(r.lead.nome) + '</b>' +
    (r.lead.cidade ? ' · ' + e(r.lead.cidade) : '') + ' · ' + e(r.lead.etapa || 'Novo') +
    (extra ? '<br><small>' + e(extra) + '</small>' : '') + '</li>';
  const html =
    '<p>Ontem: ' + enviadosOntem + ' mensagem(ns) enviada(s) e ' + respostasOntem + ' resposta(s).</p>' +
    (pendentes.length ? '<h3>' + pendentes.length + ' mensagem(ns) esperando sua aprovação</h3>' +
      (url ? '<p><a href="' + e(url) + '">Abrir a tela de aprovação</a></p>' : '') +
      '<ul>' + pendentes.slice(0, 10).map((r) => item(r, r.lead.tipoMsg)).join('') + '</ul>' : '') +
    (conversas.length ? '<h3>Conversas para retomar hoje (' + conversas.length + ')</h3><ul>' +
      conversas.map((r) => item(r, r.lead.ultimaResposta ? 'Última resposta: ' + truncate(r.lead.ultimaResposta, 200) : '')).join('') + '</ul>' : '') +
    (falhas.length ? '<h3>Envios com falha (' + falhas.length + ')</h3><ul>' +
      falhas.slice(0, 10).map((r) => item(r, r.lead.erro)).join('') + '</ul>' : '') +
    '<p><a href="' + e(ss_().getUrl()) + '">Abrir a planilha</a></p>';

  MailApp.sendEmail({
    to: getConfig_().EMAIL_RESUMO || Session.getEffectiveUser().getEmail(),
    subject: 'Leads: ' + pendentes.length + ' para aprovar, ' + conversas.length + ' conversa(s) para retomar',
    htmlBody: html
  });
  return pendentes.length + conversas.length + falhas.length;
}
