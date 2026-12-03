/**
 * Funções puras: não usam nenhum serviço do Google, por isso são testadas
 * fora da planilha (veja tests/). Tudo que lê ou grava dados fica nos outros arquivos.
 */

// Colunas da aba "Leads". A chave é o nome interno; o valor é o título da coluna.
var COL = {
  id: 'ID',
  nome: 'Nome',
  categoria: 'Categoria',
  prioridade: 'Prioridade',
  score: 'Score',
  etapa: 'Etapa',
  envio: 'Envio',
  canal: 'Canal',
  mensagem: 'Mensagem',
  assunto: 'Assunto do e-mail',
  linkWa: 'Link WhatsApp',
  tipoMsg: 'Tipo da mensagem',
  resumo: 'Resumo IA',
  abordagem: 'Abordagem',
  geradoPor: 'Gerado por',
  proximo: 'Próximo contato',
  passo: 'Follow-ups enviados',
  envios: 'Envios',
  ultimoEnvio: 'Último envio',
  respondeuEm: 'Respondeu em',
  ultimaResposta: 'Última resposta',
  siteDemo: 'Site demo',
  proposta: 'Proposta',
  telefone: 'Telefone',
  whatsapp: 'WhatsApp',
  waConfirmado: 'WhatsApp confirmado',
  email: 'E-mail',
  endereco: 'Endereço',
  cidade: 'Cidade',
  nota: 'Nota',
  avaliacoes: 'Avaliações',
  presenca: 'Presença online',
  site: 'Site',
  auditoria: 'Auditoria do site',
  siteNota: 'Nota do site (celular)',
  dominio: 'Domínio sugerido',
  dominioLivre: 'Domínio livre?',
  instagram: 'Instagram',
  cnpj: 'CNPJ',
  razao: 'Razão social',
  porte: 'Porte',
  cnae: 'Atividade (CNAE)',
  abertura: 'Aberta em',
  situacao: 'Situação cadastral',
  socios: 'Sócios',
  notas: 'Anotações',
  detalhes: 'Detalhes extras',
  origem: 'Origem',
  busca: 'Busca',
  maps: 'Mapa',
  placeId: 'ID do lugar',
  processado: 'Processado em',
  erro: 'Erro'
};

var LEAD_KEYS = Object.keys(COL);
var LEAD_HEADERS = LEAD_KEYS.map(function (k) { return COL[k]; });

var ETAPAS = ['Novo', 'Contatado', 'Respondeu', 'Proposta enviada', 'Fechado', 'Perdido', 'Sem resposta', 'Não contatar'];
var ETAPAS_FINAIS = ['Fechado', 'Perdido', 'Sem resposta', 'Não contatar'];
// Dias até o próximo contato quando a etapa muda à mão.
var FOLLOW_UP_DIAS = { 'Contatado': 3, 'Respondeu': 1, 'Proposta enviada': 2 };

var ENVIO = {
  PENDENTE: 'Aguardando aprovação',
  FILA: 'Na fila de envio',
  ENVIADO: 'Enviado',
  IGNORADO: 'Ignorado',
  FALHOU: 'Falhou'
};

var TIPO_MSG = { PRIMEIRO: 'Primeiro contato', FOLLOW: 'Follow-up', PROPOSTA: 'Proposta', RESPOSTA: 'Resposta' };

var CANAL = { WHATSAPP: 'WhatsApp', EMAIL: 'E-mail', NENHUM: 'Sem contato' };

var PRESENCA = { NENHUMA: 'Sem site', SOCIAL: 'Só rede social', PROPRIO: 'Tem site' };

// Domínios que não contam como "site próprio".
var SOCIAL_HOSTS = [
  'instagram.com', 'facebook.com', 'fb.com', 'fb.me', 'wa.me', 'whatsapp.com', 'linktr.ee',
  'linktree.com', 'tiktok.com', 'youtube.com', 'twitter.com', 'x.com', 'linkedin.com',
  'ifood.com.br', 'business.site', 'g.page', 'beacons.ai', 'bio.link', 'taplink.cc',
  'anota.ai', 'goomer.app', 'aiqfome.com', 'rappi.com.br', 'booksy.com', 'trinks.com',
  'doctoralia.com.br', 'sites.google.com', 'wixsite.com', 'blogspot.com', 'linkbio.co'
];

// ---------------------------------------------------------------- texto

function digits(s) {
  return String(s == null ? '' : s).replace(/\D/g, '');
}

function truncate(s, n) {
  s = String(s == null ? '' : s);
  return s.length > n ? s.slice(0, n - 1) + '…' : s;
}

function slugify(s) {
  return String(s || '')
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/\b(ltda|me|eireli|epp|s\/?a|cia)\b/g, ' ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function escapeHtml(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

/** Hash simples e estável, para escolher variações de texto sem sorteio. */
function hashStr(s) {
  var h = 0;
  s = String(s || '');
  for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

// Valores que começam com = + - @ virariam fórmula na planilha. O apóstrofo
// força texto e não aparece na célula.
function sanitizeForSheet(v) {
  if (typeof v !== 'string') return v == null ? '' : v;
  return /^[=+\-@]/.test(v) ? "'" + v : v;
}

// O app já protege o CSV contra fórmulas com um apóstrofo; removemos aqui
// e protegemos de novo na hora de gravar.
function unescapeAppCell(v) {
  v = String(v == null ? '' : v);
  return /^'[=@+\-\t\r]/.test(v) ? v.slice(1) : v;
}

// "4,7" → 4.7 ; "1.234" → 1234 ; "" → 0
function parseNumberBr(v) {
  if (typeof v === 'number') return v;
  var s = String(v || '').trim();
  if (!s) return 0;
  if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
  var n = parseFloat(s.replace(',', '.'));
  return isNaN(n) ? 0 : n;
}

/** "Sim", "s", "true", caixa marcada... */
function isYes(v) {
  return v === true || /^(sim|s|yes|true|1|verdadeiro)$/i.test(String(v == null ? '' : v).trim());
}

/** Pedido para parar de receber mensagens. */
function isOptOut(text) {
  var t = String(text || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  return /\b(pare|parar|para de|sair|remover|remova|descadastr\w*|stop|nao (tenho|temos) interesse|sem interesse|nao quero|nao me (mande|envie|chame)|nao mande mais|bloquear)\b/.test(t);
}

// ---------------------------------------------------------------- datas

function startOfDay(d) {
  var x = new Date(d.getTime());
  x.setHours(0, 0, 0, 0);
  return x;
}

function addDays(d, n) {
  var x = startOfDay(d);
  x.setDate(x.getDate() + n);
  return x;
}

function isDate(v) {
  return Object.prototype.toString.call(v) === '[object Date]' && !isNaN(v.getTime());
}

function sameDay(a, b) {
  return isDate(a) && isDate(b) && startOfDay(a).getTime() === startOfDay(b).getTime();
}

/**
 * Janela de envio automático. horas = "9-18"; dias = "seg-sex", "seg-sab" ou "todos".
 */
function withinSendWindow(now, horas, dias) {
  var m = String(horas || '9-18').match(/(\d{1,2})\D+(\d{1,2})/);
  var ini = m ? Number(m[1]) : 9;
  var fim = m ? Number(m[2]) : 18;
  var h = now.getHours();
  if (h < ini || h >= fim) return false;
  var d = now.getDay(); // 0 = domingo
  var regra = slugify(dias || 'seg-sex');
  if (regra === 'todos') return true;
  if (regra === 'seg-sab') return d !== 0;
  return d !== 0 && d !== 6;
}

// ---------------------------------------------------------------- CSV

/**
 * Lê CSV com aspas, quebras de linha dentro de campos e BOM.
 * Detecta sozinho se o separador é ";" (o do app) ou ",".
 * @return {string[][]}
 */
function parseCsv(text, sep) {
  text = String(text || '').replace(/^﻿/, '');
  if (!sep) {
    var firstLine = text.split(/\r?\n/, 1)[0] || '';
    sep = (firstLine.split(';').length >= firstLine.split(',').length) ? ';' : ',';
  }
  var rows = [];
  var row = [];
  var field = '';
  var inQuotes = false;
  for (var i = 0; i < text.length; i++) {
    var c = text[i];
    if (inQuotes) {
      if (c === '"') {
        if (text[i + 1] === '"') { field += '"'; i++; } else inQuotes = false;
      } else field += c;
    } else if (c === '"') {
      inQuotes = true;
    } else if (c === sep) {
      row.push(field); field = '';
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(field); field = '';
      if (row.length > 1 || row[0] !== '') rows.push(row);
      row = [];
    } else field += c;
  }
  if (field !== '' || row.length) { row.push(field); rows.push(row); }
  return rows;
}

/** Converte linhas do CSV em objetos usando a primeira linha como cabeçalho. */
function csvToObjects(rows) {
  if (!rows.length) return [];
  var head = rows[0].map(function (h) { return String(h).trim(); });
  return rows.slice(1).map(function (r) {
    var o = {};
    head.forEach(function (h, i) { o[h] = unescapeAppCell(r[i] == null ? '' : r[i]).trim(); });
    return o;
  });
}

// ---------------------------------------------------------------- telefone

/** Número no formato do wa.me (55 + DDD + número) ou "" se não der. */
function normalizeBrPhone(s) {
  var d = digits(s);
  if (!d) return '';
  if (/^0[358]00/.test(d)) return ''; // 0800, 0300, 0500
  if (d.indexOf('55') === 0 && (d.length === 12 || d.length === 13)) return d;
  d = d.replace(/^0+/, '');
  if (d.length === 10 || d.length === 11) return '55' + d;
  return '';
}

/** Celular brasileiro: 55 + DDD + 9 dígitos começando com 9. */
function isMobileBr(waNumber) {
  return /^55\d{2}9\d{8}$/.test(String(waNumber || ''));
}

/** Variações do mesmo número: com e sem o 9 extra do celular (o WhatsApp às vezes usa a antiga). */
function phoneVariants(waNumber) {
  var n = digits(waNumber);
  if (/^55\d{2}9\d{8}$/.test(n)) return [n, n.slice(0, 4) + n.slice(5)];
  if (/^55\d{2}[6-9]\d{7}$/.test(n)) return [n, n.slice(0, 4) + '9' + n.slice(4)];
  return n ? [n] : [];
}

function buildWaLink(waNumber, text) {
  if (!waNumber) return '';
  return 'https://wa.me/' + waNumber + (text ? '?text=' + encodeURIComponent(text) : '');
}

// ---------------------------------------------------------------- presença online

function hostOf(url) {
  var m = String(url || '').trim().match(/^(?:[a-z]+:\/\/)?([^\/?#:]+)/i);
  return m ? m[1].toLowerCase().replace(/^www\./, '') : '';
}

function classifyPresence(url) {
  var host = hostOf(url);
  if (!host || host.indexOf('.') < 0) return PRESENCA.NENHUMA;
  var social = SOCIAL_HOSTS.some(function (d) { return host === d || host.slice(-(d.length + 1)) === '.' + d; });
  return social ? PRESENCA.SOCIAL : PRESENCA.PROPRIO;
}

/** Cidade a partir de um endereço do Google ("..., Fortaleza - CE, 60000-000"). */
function cityOf(address) {
  var re = /,\s*([^,]+?)\s*-\s*([A-Z]{2})\b/g;
  var m, last = null;
  while ((m = re.exec(String(address || '')))) last = m;
  return last ? last[1].trim() + ' - ' + last[2] : '';
}

/** Sugestão de domínio .com.br a partir do nome ("Barbearia do Zé" → barbeariadoze.com.br). */
function suggestDomain(nome) {
  var s = slugify(nome).replace(/-/g, '').slice(0, 26);
  return s.length >= 3 ? s + '.com.br' : '';
}

// ---------------------------------------------------------------- pontuação

/**
 * 0 a 100: quanto maior, mais promissor como cliente de presença online.
 * Sem site pesa mais; negócios bem avaliados e com muitas avaliações têm
 * movimento (e dinheiro) para investir; site lento também é oportunidade.
 */
function scoreLead(lead) {
  var s = 0;
  if (lead.presenca === PRESENCA.NENHUMA) s += 40;
  else if (lead.presenca === PRESENCA.SOCIAL) s += 30;
  else if (lead.siteNota !== '' && lead.siteNota != null && Number(lead.siteNota) < 50) s += 15;
  if (lead.whatsapp) {
    s += 15;
    if (isMobileBr(lead.whatsapp)) s += 5;
  } else if (lead.email) s += 8;
  var n = parseNumberBr(lead.avaliacoes);
  s += Math.min(25, Math.round(Math.log(n + 1) / Math.LN10 * 10));
  var r = parseNumberBr(lead.nota);
  if (r >= 4.5) s += 10; else if (r >= 4) s += 7; else if (r >= 3.5) s += 3;
  if (lead.endereco) s += 5;
  if (lead.email && lead.whatsapp) s += 3;
  if (/ativa/i.test(lead.situacao || '')) s += 2;
  if (lead.dominioLivre === 'Sim') s += 3;
  return Math.min(100, s);
}

function tierOf(score) {
  return score >= 70 ? 'Quente' : score >= 45 ? 'Morno' : 'Frio';
}

// ---------------------------------------------------------------- deduplicação

function leadKeys(lead) {
  var keys = [];
  if (lead.placeId) keys.push('p:' + lead.placeId);
  var tel = lead.whatsapp || normalizeBrPhone(lead.telefone);
  if (tel) keys.push('t:' + tel);
  var nome = slugify(lead.nome);
  var lugar = slugify(lead.cidade || cityOf(lead.endereco) || lead.endereco);
  if (nome && lugar) keys.push('n:' + nome + '|' + lugar);
  return keys;
}

function leadId(lead) {
  return leadKeys(lead)[0] || 'x:' + slugify(lead.nome);
}

function finishLead_(lead) {
  lead.whatsapp = lead.whatsapp || normalizeBrPhone(lead.telefone);
  lead.cidade = lead.cidade || cityOf(lead.endereco);
  lead.presenca = classifyPresence(lead.site);
  lead.score = scoreLead(lead);
  lead.prioridade = tierOf(lead.score);
  lead.etapa = lead.etapa || 'Novo';
  lead.id = leadId(lead);
  return lead;
}

// ---------------------------------------------------------------- mapeamentos

/** Linha do CSV exportado pelo app Maps Leads → lead. */
function mapAppCsvRow(r) {
  var get = function () {
    for (var i = 0; i < arguments.length; i++) if (r[arguments[i]]) return r[arguments[i]];
    return '';
  };
  var site = get('Link existente', 'Site', 'Website');
  var lead = {
    nome: get('Nome', 'Name'),
    categoria: get('Categoria', 'Category'),
    telefone: get('Telefone', 'Phone'),
    endereco: get('Endereço', 'Endereco', 'Address'),
    nota: parseNumberBr(get('Nota', 'Rating')),
    avaliacoes: parseNumberBr(get('Avaliações', 'Avaliacoes', 'Reviews')),
    site: /^https?:\/\//i.test(site) ? site : '',
    instagram: get('Instagram'),
    mensagem: get('Mensagem'),
    etapa: ETAPAS.indexOf(get('Etapa')) >= 0 ? get('Etapa') : 'Novo',
    notas: get('Anotações', 'Anotacoes'),
    busca: get('Busca'),
    maps: get('Google Maps'),
    origem: 'App Maps Leads'
  };
  lead.whatsapp = normalizeBrPhone(digits(get('WhatsApp')) || lead.telefone);
  var extras = [
    ['Descrição no Google', get('Descrição')],
    ['Horário', get('Horário')],
    ['Ficha do Google reivindicada pelo dono', get('Ficha reivindicada')],
    ['Fotos na ficha', get('Fotos')],
    ['Plataformas', get('Plataformas')],
    ['Onde vende', get('Onde vende')],
    ['Canais', get('Canais')],
    ['Seguidores no Instagram', get('Seguidores IG')],
    ['Bio do Instagram', get('Bio IG')],
    ['Temas das avaliações', get('Temas das avaliações')],
    ['Avaliações recentes', truncate(get('Avaliações recentes'), 1200)],
    ['Dicas do app', get('Dicas de abordagem')]
  ].filter(function (p) { return p[1]; }).map(function (p) { return p[0] + ': ' + p[1]; });
  lead.detalhes = truncate(extras.join('\n'), 3000);
  return finishLead_(lead);
}

/** Resultado da Places API (New) → lead. Devolve null para negócio fechado. */
function mapPlace(p, query) {
  if (!p || p.businessStatus === 'CLOSED_PERMANENTLY') return null;
  return finishLead_({
    nome: (p.displayName && p.displayName.text) || '',
    categoria: (p.primaryTypeDisplayName && p.primaryTypeDisplayName.text) || '',
    telefone: p.nationalPhoneNumber || '',
    whatsapp: normalizeBrPhone(p.internationalPhoneNumber || p.nationalPhoneNumber),
    endereco: p.formattedAddress || '',
    nota: p.rating || 0,
    avaliacoes: p.userRatingCount || 0,
    site: p.websiteUri || '',
    maps: p.googleMapsUri || '',
    placeId: p.id || '',
    busca: query || '',
    origem: 'Google Places API'
  });
}

/** Resposta da BrasilAPI (/api/cnpj/v1/{cnpj}) → campos do lead. */
function mapBrasilApiCnpj(d) {
  if (!d) return {};
  var porte = d.porte || '';
  if (d.opcao_pelo_mei === true) porte = porte ? porte + ' (MEI)' : 'MEI';
  var socios = (d.qsa || []).map(function (s) { return s.nome_socio; }).filter(Boolean);
  var abertura = String(d.data_inicio_atividade || '');
  var m = abertura.match(/^(\d{4})-(\d{2})-(\d{2})/);
  return {
    razao: d.razao_social || '',
    porte: porte,
    cnae: d.cnae_fiscal_descricao || '',
    abertura: m ? m[3] + '/' + m[2] + '/' + m[1] : abertura,
    situacao: d.descricao_situacao_cadastral || '',
    socios: socios.slice(0, 5).join(', '),
    email: (d.email || '').toLowerCase()
  };
}

/** Resposta da PageSpeed Insights API → nota e resumo da auditoria do site no celular. */
function summarizePageSpeed(data) {
  var lh = data && data.lighthouseResult;
  if (!lh || !lh.categories) return {};
  var cat = lh.categories;
  var audits = lh.audits || {};
  var perf = cat.performance && cat.performance.score != null ? Math.round(cat.performance.score * 100) : '';
  var seo = cat.seo && cat.seo.score != null ? Math.round(cat.seo.score * 100) : '';
  var partes = [];
  if (perf !== '') partes.push('Celular: ' + perf + '/100');
  var lcp = audits['largest-contentful-paint'];
  if (lcp && lcp.numericValue) partes.push('carrega em ' + String((lcp.numericValue / 1000).toFixed(1)).replace('.', ',') + ' s');
  if (seo !== '') partes.push('SEO ' + seo + '/100');
  var finalUrl = lh.finalDisplayedUrl || lh.finalUrl || data.id || '';
  if (/^http:\/\//i.test(finalUrl)) partes.push('sem HTTPS (cadeado)');
  var vp = audits.viewport;
  if (vp && vp.score === 0) partes.push('não se adapta ao celular');
  return { siteNota: perf, auditoria: partes.join(' · ') };
}

/** Evento "messages.upsert" da Evolution API v2 → { numero, texto } (null se não for mensagem recebida). */
function parseEvolutionWebhook(body) {
  if (!body) return null;
  var ev = String(body.event || '').toLowerCase().replace(/_/g, '.');
  if (ev && ev !== 'messages.upsert') return null;
  var data = Array.isArray(body.data) ? body.data[0] : body.data;
  if (!data || !data.key || data.key.fromMe) return null;
  var jid = String(data.key.remoteJidAlt || data.key.remoteJid || '');
  if (/@g\.us$/.test(jid)) return null; // grupo
  var numero = digits(jid.split('@')[0]);
  var msg = data.message || {};
  var texto = msg.conversation ||
    (msg.extendedTextMessage && msg.extendedTextMessage.text) ||
    (msg.imageMessage && msg.imageMessage.caption) || '';
  if (!numero) return null;
  return { numero: numero, texto: String(texto), id: String(data.key.id || '') };
}

// ---------------------------------------------------------------- extração de páginas

var EMAIL_IGNORE = /\.(png|jpe?g|gif|webp|svg|css|js)$|@(example|sentry|wixpress|sentry-next|domain|email)\./i;

function extractEmails(html) {
  var text = String(html || '').replace(/&#64;|\[at\]|\(at\)/gi, '@');
  var found = text.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi) || [];
  var out = [];
  found.forEach(function (e) {
    e = e.toLowerCase().replace(/^[._-]+/, '');
    if (!EMAIL_IGNORE.test(e) && out.indexOf(e) < 0) out.push(e);
  });
  return out.slice(0, 3);
}

function isValidCnpj(c) {
  c = digits(c);
  if (c.length !== 14 || /^(\d)\1{13}$/.test(c)) return false;
  var calc = function (len) {
    var weights = len === 12 ? [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2] : [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
    var sum = 0;
    for (var i = 0; i < len; i++) sum += Number(c[i]) * weights[i];
    var r = sum % 11;
    return r < 2 ? 0 : 11 - r;
  };
  return calc(12) === Number(c[12]) && calc(13) === Number(c[13]);
}

function extractCnpjs(html) {
  var found = String(html || '').match(/\d{2}\.?\d{3}\.?\d{3}\/?\d{4}-?\d{2}/g) || [];
  var out = [];
  found.forEach(function (f) {
    var d = digits(f);
    if (isValidCnpj(d) && out.indexOf(d) < 0) out.push(d);
  });
  return out;
}

function formatCnpj(c) {
  c = digits(c);
  return c.length === 14 ? c.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, '$1.$2.$3/$4-$5') : c;
}

var IG_RESERVED = ['p', 'reel', 'reels', 'explore', 'accounts', 'stories', 'tv', 'sharer', 'share', 'about', 'developer', 'legal'];

function extractInstagram(html) {
  var re = /instagram\.com\/([A-Za-z0-9_.]{2,30})/g;
  var m;
  while ((m = re.exec(String(html || '')))) {
    var h = m[1].replace(/\.+$/, '');
    if (IG_RESERVED.indexOf(h.toLowerCase()) < 0) return 'https://www.instagram.com/' + h + '/';
  }
  return '';
}

function extractWhatsApp(html) {
  var m = String(html || '').match(/(?:wa\.me\/|api\.whatsapp\.com\/send\/?\?phone=|whatsapp:\/\/send\?phone=)\+?(\d{10,13})/i);
  return m ? normalizeBrPhone(m[1]) : '';
}

// ---------------------------------------------------------------- site de demonstração

function siteSlug(lead) {
  var base = slugify(lead.nome).slice(0, 40).replace(/-+$/, '');
  var city = slugify((lead.cidade || '').replace(/ - [A-Z]{2}$/, '')).slice(0, 20).replace(/-+$/, '');
  var tail = (lead.whatsapp || digits(lead.telefone)).slice(-4);
  return [base || 'negocio', city, tail].filter(Boolean).join('-');
}

function siteUrl(baseUrl, slug) {
  return baseUrl ? String(baseUrl).replace(/\/+$/, '') + '/' + slug + '/' : '';
}

/**
 * Página de demonstração (um arquivo HTML, sem dependências).
 * copy = { titulo, subtitulo, sobre, servicos[], chamada }
 * opts = { empresa, seuNome, seuContato }
 */
function renderDemoSite(lead, copy, opts) {
  copy = copy || {};
  opts = opts || {};
  var e = escapeHtml;
  var nota = parseNumberBr(lead.nota);
  var aval = parseNumberBr(lead.avaliacoes);
  var wa = isMobileBr(lead.whatsapp) ? buildWaLink(lead.whatsapp, 'Olá! Vi o site de vocês e gostaria de mais informações.') : '';
  var tel = lead.whatsapp ? 'tel:+' + lead.whatsapp : '';
  var servicos = (copy.servicos || []).slice(0, 6).map(function (s) {
    return '<li>' + e(s) + '</li>';
  }).join('');
  var autor = [opts.seuNome, opts.empresa].filter(Boolean).join(' · ');
  var cta = wa
    ? '<a class="btn" href="' + e(wa) + '">Chamar no WhatsApp</a>'
    : tel ? '<a class="btn" href="' + e(tel) + '">Ligar agora</a>' : '';

  return '<!doctype html>\n<html lang="pt-BR">\n<head>\n<meta charset="utf-8">\n' +
    '<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
    '<meta name="robots" content="noindex, nofollow">\n' +
    '<title>' + e(lead.nome) + (lead.cidade ? ' · ' + e(lead.cidade) : '') + '</title>\n' +
    '<style>\n' +
    ':root{--bg:#f7f5f2;--fg:#1d1d1f;--muted:#5f5f66;--accent:#0f766e;--card:#fff;--line:#e6e2dc}\n' +
    '@media (prefers-color-scheme:dark){:root{--bg:#141416;--fg:#f2f2f3;--muted:#a3a3ab;--accent:#2dd4bf;--card:#1d1d21;--line:#2c2c31}}\n' +
    '*{box-sizing:border-box}body{margin:0;font:16px/1.6 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:var(--bg);color:var(--fg)}\n' +
    '.demo{background:#fde68a;color:#3b2f00;font-size:13px;text-align:center;padding:8px 16px}\n' +
    'header,section,footer{max-width:880px;margin:0 auto;padding:40px 16px}\n' +
    'header{padding-top:64px}h1{font-size:clamp(28px,6vw,46px);line-height:1.15;margin:0 0 12px}\n' +
    '.sub{font-size:18px;color:var(--muted);margin:0 0 24px}.tag{display:inline-block;color:var(--accent);font-weight:600;margin-bottom:12px}\n' +
    '.btn{display:inline-block;background:var(--accent);color:#fff;text-decoration:none;font-weight:600;padding:12px 22px;border-radius:10px}\n' +
    '.rating{margin-top:16px;color:var(--muted)}h2{font-size:22px;margin:0 0 12px}\n' +
    'ul{list-style:none;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px}\n' +
    'li{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:16px}\n' +
    '.info{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:20px}\n' +
    'a{color:var(--accent)}footer{color:var(--muted);font-size:13px;border-top:1px solid var(--line)}\n' +
    '</style>\n</head>\n<body>\n' +
    '<div class="demo">Prévia de demonstração' + (autor ? ' criada por ' + e(autor) : '') +
    ' — não é o site oficial de ' + e(lead.nome) + '.</div>\n' +
    '<header>\n' +
    (lead.categoria ? '<span class="tag">' + e(lead.categoria) + '</span>\n' : '') +
    '<h1>' + e(copy.titulo || lead.nome) + '</h1>\n' +
    (copy.subtitulo ? '<p class="sub">' + e(copy.subtitulo) + '</p>\n' : '') +
    cta + '\n' +
    (nota ? '<p class="rating">★ ' + e(String(nota).replace('.', ',')) + ' no Google' +
      (aval ? ' · ' + e(aval.toLocaleString('pt-BR')) + ' avaliações' : '') + '</p>\n' : '') +
    '</header>\n' +
    (copy.sobre ? '<section><h2>Sobre</h2><p>' + e(copy.sobre) + '</p></section>\n' : '') +
    (servicos ? '<section><h2>O que oferecemos</h2><ul>' + servicos + '</ul></section>\n' : '') +
    '<section><h2>Onde estamos</h2><div class="info">' +
    (lead.endereco ? '<p>' + e(lead.endereco) + '</p>' : '') +
    (lead.telefone ? '<p>Telefone: ' + e(lead.telefone) + '</p>' : '') +
    (lead.maps ? '<p><a href="' + e(lead.maps) + '">Ver no mapa</a></p>' : '') +
    '</div>' + (copy.chamada ? '<p>' + e(copy.chamada) + '</p>' : '') + cta + '</section>\n' +
    '<footer>Esta página é uma demonstração' + (autor ? ' feita por ' + e(autor) : '') +
    (opts.seuContato ? ' (' + e(opts.seuContato) + ')' : '') +
    ' a partir de informações públicas do negócio. Se for o responsável e quiser que ela seja removida, é só avisar.</footer>\n' +
    '</body>\n</html>\n';
}
