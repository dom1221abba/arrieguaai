/**
 * Funil de vendas na própria planilha: datas de follow-up automáticas e
 * resumo diário por e-mail.
 */

function followUpDays_(etapa) {
  if (etapa === 'Contatado') return Number(getConfig_().DIAS_FOLLOW_UP) || FOLLOW_UP_DIAS.Contatado;
  return FOLLOW_UP_DIAS[etapa] || 0;
}

/** Gatilho simples: ao mudar a Etapa, ajusta o "Próximo contato". */
function onEdit(e) {
  try {
    const range = e && e.range;
    if (!range || range.getNumRows() !== 1 || range.getNumColumns() !== 1 || range.getRow() < 2) return;
    const sh = range.getSheet();
    if (sh.getName() !== SHEET_LEADS) return;
    const { idx } = headerIndex_(sh);
    if (idx.etapa == null || range.getColumn() !== idx.etapa + 1) return;

    const etapa = String(e.value || '');
    const row = range.getRow();
    if (idx.proximo != null) {
      const cell = sh.getRange(row, idx.proximo + 1);
      const dias = followUpDays_(etapa);
      if (ETAPAS_FINAIS.indexOf(etapa) >= 0) {
        cell.clearContent();
      } else if (dias) {
        const d = new Date();
        d.setHours(0, 0, 0, 0);
        d.setDate(d.getDate() + dias);
        cell.setValue(d);
      }
    }
    // Pedido de não contatar: tira o link para ninguém mandar por engano.
    if (etapa === 'Não contatar' && idx.linkWa != null) sh.getRange(row, idx.linkWa + 1).clearContent();
  } catch (err) {
    console.error(err);
  }
}

/** E-mail com os follow-ups do dia e os leads quentes ainda não contatados. */
function sendFollowUpDigest() {
  const ctx = readLeads_();
  const fimDoDia = new Date();
  fimDoDia.setHours(23, 59, 59, 999);

  const pendentes = ctx.rows.filter((r) => r.lead.proximo instanceof Date &&
    r.lead.proximo <= fimDoDia && ETAPAS_FINAIS.indexOf(r.lead.etapa) < 0);
  const quentes = ctx.rows.filter((r) => r.lead.etapa === 'Novo' &&
    r.lead.prioridade === 'Quente' && r.lead.processado && r.lead.linkWa).slice(0, 10);
  if (!pendentes.length && !quentes.length) return 0;

  const e = escapeHtml;
  const item = (r) => '<li><b>' + e(r.lead.nome) + '</b>' +
    (r.lead.cidade ? ' · ' + e(r.lead.cidade) : '') + ' · ' + e(r.lead.etapa || 'Novo') +
    (r.lead.linkWa ? ' · <a href="' + e(r.lead.linkWa) + '">abrir WhatsApp</a>' : '') +
    (r.lead.resumo ? '<br><small>' + e(r.lead.resumo) + '</small>' : '') + '</li>';
  const url = SpreadsheetApp.getActive().getUrl();
  const html =
    (pendentes.length ? '<h3>Follow-ups para hoje (' + pendentes.length + ')</h3><ul>' + pendentes.map(item).join('') + '</ul>' : '') +
    (quentes.length ? '<h3>Leads quentes ainda não contatados</h3><ul>' + quentes.map(item).join('') + '</ul>' : '') +
    '<p><a href="' + e(url) + '">Abrir a planilha</a></p>';

  const to = getConfig_().EMAIL_RESUMO || Session.getEffectiveUser().getEmail();
  MailApp.sendEmail({
    to: to,
    subject: 'Leads: ' + pendentes.length + ' follow-up(s) hoje, ' + quentes.length + ' quente(s) esperando',
    htmlBody: html
  });
  return pendentes.length + quentes.length;
}
