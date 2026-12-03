/**
 * Entrada de leads: CSVs exportados pelo app (via Google Drive) e coleta
 * oficial pela Google Places API (New).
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

/**
 * Roda cada busca marcada como ativa na aba "Buscas".
 * Cada página traz até 20 negócios e conta como uma chamada na cobrança do Google.
 */
function collectFromPlaces() {
  const sh = SpreadsheetApp.getActive().getSheetByName(SHEET_BUSCAS);
  if (!sh || sh.getLastRow() < 2) throw new Error('Cadastre buscas na aba Buscas (ex.: "barbearia em Fortaleza - CE").');
  const values = sh.getRange(2, 1, sh.getLastRow() - 1, 5).getValues();
  let total = 0;
  values.forEach((v, i) => {
    const query = String(v[0]).trim();
    if (!query || !(v[2] === true || isYes_(v[2]))) return;
    const pages = Math.min(3, Math.max(1, Number(v[1]) || 1));
    const leads = [];
    let token = null;
    for (let p = 0; p < pages; p++) {
      const data = searchPlaces_(query, token);
      (data.places || []).forEach((pl) => {
        const l = mapPlace(pl, query);
        if (l) leads.push(l);
      });
      token = data.nextPageToken;
      if (!token) break;
    }
    const r = upsertLeads_(leads);
    sh.getRange(i + 2, 4, 1, 2).setValues([[new Date(), r.novos]]);
    total += r.novos;
  });
  return total;
}
