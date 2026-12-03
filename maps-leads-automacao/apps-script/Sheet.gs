/**
 * Leitura e gravação da aba "Leads". As colunas são achadas pelo título,
 * então você pode reordenar ou acrescentar colunas suas sem quebrar nada.
 */

// Montado sob demanda: o Apps Script não garante a ordem em que os arquivos carregam.
function headerToKey_() {
  const map = {};
  Object.keys(COL).forEach((k) => { map[COL[k]] = k; });
  return map;
}

function leadsSheet_() {
  const sh = SpreadsheetApp.getActive().getSheetByName(SHEET_LEADS);
  if (!sh) throw new Error('A aba Leads não existe. Rode antes: menu 🚀 Leads › Configurar planilha.');
  return sh;
}

function headerIndex_(sh) {
  const width = Math.max(sh.getLastColumn(), 1);
  const heads = sh.getRange(1, 1, 1, width).getValues()[0];
  const idx = {};
  const map = headerToKey_();
  heads.forEach((h, i) => {
    const key = map[String(h).trim()];
    if (key && idx[key] == null) idx[key] = i;
  });
  return { idx, width };
}

function rowToLead_(values, idx) {
  const lead = {};
  Object.keys(idx).forEach((k) => { lead[k] = values[idx[k]]; });
  return lead;
}

/** Monta a linha inteira. Sempre protege o texto contra virar fórmula. */
function leadToRow_(fields, idx, width, base) {
  const row = base ? base.slice() : new Array(width).fill('');
  Object.keys(fields).forEach((k) => {
    if (idx[k] != null && fields[k] !== undefined) row[idx[k]] = fields[k];
  });
  return row.map(sanitizeForSheet);
}

function readLeads_() {
  const sheet = leadsSheet_();
  const { idx, width } = headerIndex_(sheet);
  const n = sheet.getLastRow() - 1;
  const values = n > 0 ? sheet.getRange(2, 1, n, width).getValues() : [];
  const rows = values.map((v, i) => ({ row: i + 2, lead: rowToLead_(v, idx) }));
  return { sheet, idx, width, rows };
}

/** Grava só os campos informados, preservando o resto da linha. */
function saveLead_(ctx, rowNum, fields) {
  const range = ctx.sheet.getRange(rowNum, 1, 1, ctx.width);
  const current = range.getValues()[0];
  range.setValues([leadToRow_(fields, ctx.idx, ctx.width, current)]);
}

const isEmpty_ = (v) => v === '' || v == null;

/**
 * Acrescenta leads novos e completa os existentes (mesmo telefone, Place ID ou
 * nome + cidade). Nunca sobrescreve o que já está preenchido na planilha.
 */
function upsertLeads_(leads) {
  const ctx = readLeads_();
  const index = {};
  ctx.rows.forEach((r) => leadKeys(r.lead).forEach((k) => { index[k] = r; }));
  const novos = [];
  let atualizados = 0;
  let iguais = 0;

  leads.forEach((l) => {
    if (!l || !l.nome) return;
    const keys = leadKeys(l);
    let hit = null;
    keys.forEach((k) => { if (!hit && index[k]) hit = index[k]; });

    if (!hit) {
      l.etapa = l.etapa || 'Novo';
      const entry = { row: -1, lead: l };
      novos.push(l);
      keys.forEach((k) => { index[k] = entry; });
      return;
    }
    const fill = {};
    LEAD_KEYS.forEach((k) => {
      if (k === 'id') return;
      if (!isEmpty_(l[k]) && l[k] !== 0 && isEmpty_(hit.lead[k])) fill[k] = l[k];
    });
    if (!Object.keys(fill).length) { iguais++; return; }
    Object.assign(hit.lead, fill);
    if (hit.row > 0) { saveLead_(ctx, hit.row, fill); atualizados++; }
  });

  if (novos.length) {
    const start = ctx.sheet.getLastRow() + 1;
    ctx.sheet.getRange(start, 1, novos.length, ctx.width)
      .setValues(novos.map((l) => leadToRow_(l, ctx.idx, ctx.width)));
  }
  return { novos: novos.length, atualizados, iguais };
}

/** Linhas da aba Leads selecionadas pelo usuário. */
function selectedLeadRows_() {
  const ss = SpreadsheetApp.getActive();
  const sh = ss.getActiveSheet();
  if (sh.getName() !== SHEET_LEADS) throw new Error('Selecione uma ou mais linhas na aba Leads.');
  const rows = [];
  sh.getActiveRangeList().getRanges().forEach((r) => {
    for (let i = r.getRow(); i < r.getRow() + r.getNumRows(); i++) if (i >= 2 && rows.indexOf(i) < 0) rows.push(i);
  });
  if (!rows.length) throw new Error('Selecione uma ou mais linhas de leads (a partir da linha 2).');
  return rows;
}

function toast_(msg) {
  SpreadsheetApp.getActive().toast(msg, '🚀 Leads', 8);
}
