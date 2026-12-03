/**
 * Entrada de leads: buscas grátis no OpenStreetMap, CSVs exportados pelo app
 * (via Google Drive) e, opcionalmente, a Google Places API (New).
 */

// ---------------------------------------------------------------- CSV do app no Drive

function driveId_(s) {
  const m = String(s || '').match(/folders\/([\w-]+)/) || String(s || '').match(/[?&]id=([\w-]+)/);
  return m ? m[1] : String(s || '').trim();
}

function subfolder_(parent, name) {
  const it = parent.getFoldersByName(name);
  return it.hasNext() ? it.next() : parent.createFolder(name);
}

/** Importa todo .csv da pasta configurada e move o arquivo para "Importados". */
function importFromDrive() {
  const id = getConfig_().PASTA_DRIVE_ID;
  if (!id) throw new Error('Preencha PASTA_DRIVE_ID na aba Config com o link da pasta do Drive.');
  const folder = DriveApp.getFolderById(driveId_(id));
  const done = subfolder_(folder, 'Importados');
  const total = { arquivos: 0, novos: 0, atualizados: 0, iguais: 0 };
  const files = folder.getFiles();
  while (files.hasNext()) {
    const f = files.next();
    if (!/\.csv$/i.test(f.getName())) continue;
    const text = f.getBlob().getDataAsString('UTF-8');
    const leads = csvToObjects(parseCsv(text)).map(mapAppCsvRow).filter((l) => l.nome);
    const r = upsertLeads_(leads);
    total.arquivos++;
    total.novos += r.novos;
    total.atualizados += r.atualizados;
    total.iguais += r.iguais;
    f.moveTo(done);
  }
  return total;
}

// ---------------------------------------------------------------- Google Places API (New)

const PLACES_URL = 'https://places.googleapis.com/v1/places:searchText';
// Telefone, site e nota entram na faixa "Enterprise" de cobrança da Text Search.
const PLACES_FIELDS = [
  'places.id', 'places.displayName', 'places.formattedAddress', 'places.nationalPhoneNumber',
  'places.internationalPhoneNumber', 'places.websiteUri', 'places.rating', 'places.userRatingCount',
  'places.googleMapsUri', 'places.primaryTypeDisplayName', 'places.businessStatus', 'nextPageToken'
].join(',');

function searchPlaces_(query, pageToken) {
  const key = getSecret_('PLACES_API_KEY');
  if (!key) throw new Error('Falta a PLACES_API_KEY: menu 🚀 Leads › Configurar chaves.');
  const body = { textQuery: query, languageCode: 'pt-BR', regionCode: 'BR', pageSize: 20 };
  if (pageToken) body.pageToken = pageToken;
  const res = UrlFetchApp.fetch(PLACES_URL, {
    method: 'post',
    contentType: 'application/json',
    headers: { 'X-Goog-Api-Key': key, 'X-Goog-FieldMask': PLACES_FIELDS },
    payload: JSON.stringify(body),
    muteHttpExceptions: true
  });
  let data = {};
  try { data = JSON.parse(res.getContentText() || '{}'); } catch (e) { /* tratado abaixo */ }
  if (res.getResponseCode() !== 200) {
    throw new Error('Places API (HTTP ' + res.getResponseCode() + '): ' + (data.error ? data.error.message : 'erro'));
  }
  return data;
}

// ---------------------------------------------------------------- OpenStreetMap (grátis, sem chave)

const OVERPASS_SERVIDORES = [
  'https://overpass-api.de/api/interpreter',
  'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
  'https://overpass.private.coffee/api/interpreter'
];

function searchOsm_(busca) {
  const query = buildOverpassQuery(busca);
  const custom = getConfig_().OVERPASS_URL;
  const servidores = (custom ? [custom] : []).concat(OVERPASS_SERVIDORES);
  const erros = [];
  for (const url of servidores) {
    try {
      const res = UrlFetchApp.fetch(url, { method: 'post', payload: { data: query }, muteHttpExceptions: true });
      const code = res.getResponseCode();
      if (code === 200) {
        const data = JSON.parse(res.getContentText());
        return (data.elements || []).map((el) => mapOsmElement(el, busca)).filter(Boolean);
      }
      erros.push(hostOf(url) + ' HTTP ' + code);
    } catch (e) {
      erros.push(hostOf(url) + ': ' + e.message);
    }
  }
  throw new Error('OpenStreetMap indisponível agora (' + erros.join('; ') + '). Tente mais tarde.');
}

// ---------------------------------------------------------------- aba Buscas

const BUSCAS_COLS = {
  busca: 'Busca',
  fonte: 'Fonte',
  ativa: 'Ativa',
  paginas: 'Páginas (só Google)',
  ultima: 'Última coleta',
  novos: 'Novos na última coleta',
  erro: 'Erro'
};
const FONTE_OSM = 'OpenStreetMap (grátis)';
const FONTE_GOOGLE = 'Google Places (chave)';

/**
 * Roda cada busca marcada como ativa na aba Buscas. OpenStreetMap é grátis;
 * Google Places cobra por página de 20 negócios depois da cota grátis.
 */
function collectSearches() {
  const sh = ss_().getSheetByName(SHEET_BUSCAS);
  if (!sh || sh.getLastRow() < 2) throw new Error('Cadastre buscas na aba Buscas (ex.: "barbearia em Fortaleza - CE").');
  const width = sh.getLastColumn();
  const heads = sh.getRange(1, 1, 1, width).getValues()[0].map((h) => String(h).trim());
  const col = {};
  Object.keys(BUSCAS_COLS).forEach((k) => { col[k] = heads.indexOf(BUSCAS_COLS[k]); });
  if (col.ativa < 0) col.ativa = heads.indexOf('Ativa');
  if (col.paginas < 0) col.paginas = heads.findIndex((h) => /^P[aá]ginas/.test(h));
  const values = sh.getRange(2, 1, sh.getLastRow() - 1, width).getValues();
  const total = { buscas: 0, novos: 0, erros: [] };

  values.forEach((v, i) => {
    const busca = String(v[col.busca < 0 ? 0 : col.busca]).trim();
    if (!busca || !isYes(v[col.ativa])) return;
    const fonte = col.fonte >= 0 ? String(v[col.fonte]) : '';
    const set = (k, val) => { if (col[k] >= 0) sh.getRange(i + 2, col[k] + 1).setValue(val); };
    try {
      let leads;
      if (/google|places/i.test(fonte)) {
        leads = collectPlaces_(busca, Number(v[col.paginas]) || 1);
      } else {
        leads = searchOsm_(busca);
      }
      const r = upsertLeads_(leads);
      set('ultima', new Date());
      set('novos', r.novos);
      set('erro', '');
      total.novos += r.novos;
      total.buscas++;
    } catch (e) {
      set('erro', e.message);
      total.erros.push(busca + ': ' + e.message);
    }
  });
  return total;
}

function collectPlaces_(query, paginas) {
  const leads = [];
  let token = null;
  for (let p = 0; p < Math.min(3, Math.max(1, paginas)); p++) {
    const data = searchPlaces_(query, token);
    (data.places || []).forEach((pl) => {
      const l = mapPlace(pl, query);
      if (l) leads.push(l);
    });
    token = data.nextPageToken;
    if (!token) break;
  }
  return leads;
}
