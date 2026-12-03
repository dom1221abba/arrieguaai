// Simula o ambiente do Google Apps Script (planilha, UrlFetchApp etc.) para
// rodar os arquivos .gs no Node. Só o necessário para os testes.
'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const crypto = require('crypto');

const GAS_DIR = path.join(__dirname, '..', 'apps-script');

// Objeto cujos métodos desconhecidos não fazem nada e devolvem o próprio objeto (encadeável).
function lenient(target) {
  const p = new Proxy(target, {
    get(t, k) {
      if (k in t) return t[k];
      if (typeof k === 'symbol') return undefined;
      return () => p;
    }
  });
  return p;
}

function chain() {
  const p = new Proxy(function () {}, {
    get: (t, k) => (k === 'build' ? () => ({}) : () => p),
    apply: () => p
  });
  return p;
}

class MockRange {
  constructor(sheet, r, c, nr, nc) {
    Object.assign(this, { sheet, r, c, nr, nc });
  }
  getRow() { return this.r; }
  getColumn() { return this.c; }
  getNumRows() { return this.nr; }
  getNumColumns() { return this.nc; }
  getSheet() { return this.sheet; }
  getValues() {
    const out = [];
    for (let i = 0; i < this.nr; i++) {
      const row = this.sheet.data[this.r - 1 + i] || [];
      const vals = [];
      for (let j = 0; j < this.nc; j++) {
        const v = row[this.c - 1 + j];
        vals.push(v == null ? '' : v);
      }
      out.push(vals);
    }
    return out;
  }
  setValues(values) {
    if (values.length !== this.nr || values.some((r) => r.length !== this.nc)) {
      throw new Error(`setValues: tamanho ${values.length}x${values[0] && values[0].length} ≠ ${this.nr}x${this.nc}`);
    }
    values.forEach((row, i) => row.forEach((v, j) => this.sheet.write(this.r + i, this.c + j, v)));
    return this;
  }
  setValue(v) { this.sheet.write(this.r, this.c, v); return this; }
  clearContent() {
    for (let i = 0; i < this.nr; i++) for (let j = 0; j < this.nc; j++) this.sheet.write(this.r + i, this.c + j, '');
    return this;
  }
}

class MockSheet {
  constructor(name) {
    this.name = name;
    this.data = [];
  }
  write(r, c, v) {
    if (typeof v === 'string' && /^[=+\-@]/.test(v)) {
      throw new Error(`Texto viraria fórmula na planilha: ${JSON.stringify(v)}`);
    }
    if (typeof v === 'string' && v.startsWith("'")) v = v.slice(1); // como o Sheets faz
    while (this.data.length < r) this.data.push([]);
    this.data[r - 1][c - 1] = v;
  }
  getName() { return this.name; }
  getLastRow() {
    for (let i = this.data.length - 1; i >= 0; i--) {
      if ((this.data[i] || []).some((v) => v !== '' && v != null)) return i + 1;
    }
    return 0;
  }
  getLastColumn() {
    let m = 0;
    this.data.forEach((r) => {
      for (let j = (r || []).length - 1; j >= 0; j--) {
        if (r[j] !== '' && r[j] != null) { m = Math.max(m, j + 1); break; }
      }
    });
    return m;
  }
  getMaxRows() { return 1000; }
  getRange(r, c, nr = 1, nc = 1) {
    if (r < 1 || c < 1 || nr < 1 || nc < 1) throw new Error(`getRange inválido (${r},${c},${nr},${nc})`);
    return lenient(new MockRange(this, r, c, nr, nc));
  }
  headers() { return (this.data[0] || []).slice(); }
  /** Linhas como objetos {título: valor}. */
  records() {
    const h = this.headers();
    return this.data.slice(1).filter((r) => r && r.some((v) => v !== '' && v != null)).map((r) => {
      const o = {};
      h.forEach((k, i) => { o[k] = r[i] == null ? '' : r[i]; });
      return o;
    });
  }
}

function createGas({ fetch, order = 'asc' } = {}) {
  const sheets = new Map();
  const props = new Map();
  const cache = new Map();
  const log = { alerts: [], mails: [], fetches: [], toasts: [] };
  let activeSheet = null;

  const addSheet = (name) => {
    const sh = lenient(new MockSheet(name));
    sheets.set(name, sh);
    return sh;
  };
  addSheet('Página1');

  const ss = lenient({
    getSheetByName: (n) => sheets.get(n) || null,
    insertSheet: (n) => addSheet(n),
    getUrl: () => 'https://docs.google.com/spreadsheets/d/teste',
    toast: (m) => log.toasts.push(m),
    getActiveSheet: () => activeSheet,
    setActiveSheet: (s) => { activeSheet = s; return s; }
  });

  const ui = lenient({
    alert: (m) => { log.alerts.push(m); },
    createMenu: () => chain(),
    ButtonSet: { OK_CANCEL: 1 },
    Button: { OK: 1 }
  });

  const response = (code, body, headers) => ({
    getResponseCode: () => code,
    getContentText: () => (typeof body === 'string' ? body : JSON.stringify(body)),
    getHeaders: () => headers || {}
  });

  const context = {
    console,
    SpreadsheetApp: lenient({
      getActive: () => ss,
      getUi: () => ui,
      newDataValidation: () => chain(),
      newConditionalFormatRule: () => chain()
    }),
    UrlFetchApp: {
      fetch(url, params = {}) {
        log.fetches.push({ url, params });
        const r = fetch ? fetch(url, params) : null;
        if (!r) return response(404, { error: { message: 'sem mock para ' + url } });
        return response(r.code || 200, r.body, r.headers);
      }
    },
    PropertiesService: {
      getScriptProperties: () => ({
        getProperty: (k) => (props.has(k) ? props.get(k) : null),
        setProperty: (k, v) => props.set(k, v),
        deleteProperty: (k) => props.delete(k)
      })
    },
    LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock() {} }) },
    CacheService: {
      getScriptCache: () => ({ get: (k) => cache.get(k) || null, put: (k, v) => cache.set(k, v) })
    },
    Utilities: {
      sleep() {},
      base64Encode: (s) => Buffer.from(String(s), 'utf8').toString('base64'),
      base64EncodeWebSafe: (bytes) => Buffer.from(bytes).toString('base64url'),
      computeDigest: (alg, s) => [...crypto.createHash('sha256').update(String(s), 'utf8').digest()],
      DigestAlgorithm: { SHA_256: 'sha256' },
      Charset: { UTF_8: 'utf8' }
    },
    MailApp: { sendEmail: (o) => log.mails.push(o) },
    Session: { getEffectiveUser: () => ({ getEmail: () => 'eu@example.com' }) },
    ScriptApp: lenient({ getProjectTriggers: () => [], newTrigger: () => chain(), WeekDay: { MONDAY: 1 } }),
    DriveApp: { getFolderById: () => { throw new Error('DriveApp sem mock'); } }
  };
  vm.createContext(context);

  const files = fs.readdirSync(GAS_DIR).filter((f) => f.endsWith('.gs')).sort();
  if (order === 'desc') files.reverse();
  for (const f of files) {
    vm.runInContext(fs.readFileSync(path.join(GAS_DIR, f), 'utf8'), context, { filename: f });
  }

  return {
    context,
    log,
    props,
    sheet: (n) => sheets.get(n),
    setActive: (n) => { activeSheet = sheets.get(n); },
    run: (code) => vm.runInContext(code, context),
    resetConfigCache: () => vm.runInContext('configCache_ = null', context)
  };
}

/** Carrega só as funções puras (Util.gs e Prompts.gs). */
function loadPure() {
  const context = { console };
  vm.createContext(context);
  for (const f of ['Util.gs', 'Prompts.gs']) {
    vm.runInContext(fs.readFileSync(path.join(GAS_DIR, f), 'utf8'), context, { filename: f });
  }
  return context;
}

module.exports = { createGas, loadPure, MockSheet };
