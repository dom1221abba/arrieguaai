/**
 * Enriquecimento: lê o site do negócio (e-mail, CNPJ, Instagram, WhatsApp),
 * consulta o CNPJ na BrasilAPI e, se configurada, confirma o WhatsApp na Evolution API.
 */

function fetchText_(url, maxLen) {
  try {
    const res = UrlFetchApp.fetch(url, {
      muteHttpExceptions: true,
      followRedirects: true,
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; PlanilhaLeads/1.0)' }
    });
    if (res.getResponseCode() >= 400) return '';
    return res.getContentText().slice(0, maxLen || 400000);
  } catch (e) {
    return ''; // site fora do ar, certificado inválido etc.
  }
}

function lookupCnpj_(cnpj) {
  const res = UrlFetchApp.fetch('https://brasilapi.com.br/api/cnpj/v1/' + digits(cnpj), { muteHttpExceptions: true });
  if (res.getResponseCode() !== 200) return {};
  try {
    return mapBrasilApiCnpj(JSON.parse(res.getContentText()));
  } catch (e) {
    return {};
  }
}

/** Opcional. Devolve "Sim (verificado)", "Não (verificado)" ou "" se não der para checar. */
function checkWhatsApp_(number) {
  const cfg = getConfig_();
  const key = getSecret_('EVOLUTION_API_KEY');
  if (!cfg.EVOLUTION_URL || !cfg.EVOLUTION_INSTANCIA || !key) return '';
  try {
    const url = cfg.EVOLUTION_URL.replace(/\/+$/, '') + '/chat/whatsappNumbers/' + encodeURIComponent(cfg.EVOLUTION_INSTANCIA);
    const res = UrlFetchApp.fetch(url, {
      method: 'post',
      contentType: 'application/json',
      headers: { apikey: key },
      payload: JSON.stringify({ numbers: [number] }),
      muteHttpExceptions: true
    });
    if (res.getResponseCode() >= 300) return '';
    const arr = JSON.parse(res.getContentText());
    const r = Array.isArray(arr) ? arr[0] : null;
    if (!r || typeof r.exists !== 'boolean') return '';
    return r.exists ? 'Sim (verificado)' : 'Não (verificado)';
  } catch (e) {
    return '';
  }
}

/** Devolve só os campos novos; não sobrescreve o que já está preenchido. */
function enrichLead_(lead) {
  const out = {};
  const site = String(lead.site || '');

  if (site && classifyPresence(site) === PRESENCA.PROPRIO) {
    const html = fetchText_(site);
    if (html) {
      if (!lead.email) {
        const emails = extractEmails(html);
        if (emails.length) out.email = emails.join(', ');
      }
      if (!lead.cnpj) {
        const cnpjs = extractCnpjs(html);
        if (cnpjs.length) out.cnpj = formatCnpj(cnpjs[0]);
      }
      if (!lead.instagram) {
        const ig = extractInstagram(html);
        if (ig) out.instagram = ig;
      }
      const w = extractWhatsApp(html);
      if (w) {
        out.whatsapp = w;
        out.waConfirmado = 'Sim (link no site)';
      }
    }
  } else if (/instagram\.com/i.test(site) && !lead.instagram) {
    out.instagram = site;
  } else if (/wa\.me|whatsapp\.com/i.test(site)) {
    const w = extractWhatsApp(site);
    if (w) {
      out.whatsapp = w;
      out.waConfirmado = 'Sim (link na ficha do Google)';
    }
  }

  const cnpj = out.cnpj || lead.cnpj;
  if (cnpj && !lead.razao) {
    const dados = lookupCnpj_(cnpj);
    if (lead.email || out.email || !dados.email) delete dados.email;
    Object.assign(out, dados);
  }

  const wa = out.whatsapp || lead.whatsapp;
  const jaConfirmado = /^(Sim|Não) \(/.test(String(lead.waConfirmado || ''));
  if (wa && !out.waConfirmado && !jaConfirmado) {
    out.waConfirmado = checkWhatsApp_(wa) || (isMobileBr(wa) ? 'Provável (celular)' : 'Improvável (fixo)');
  }
  return out;
}
