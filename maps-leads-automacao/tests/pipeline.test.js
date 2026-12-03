'use strict';

// Roda o fluxo completo da planilha com as APIs simuladas.
const test = require('node:test');
const assert = require('node:assert/strict');
const { createGas } = require('./gas-mock');
const { appCsv, SITE_HTML, BRASILAPI_CNPJ, PLACES_RESPONSE } = require('./fixtures');

function claudeReply(user) {
  const nome = (user.match(/Negócio: (.*)/) || [])[1] || '';
  const link = (user.match(/Link da prévia do site: (\S+)/) || [])[1];
  return {
    type: 'message',
    model: 'claude-opus-5-5',
    stop_reason: 'end_turn',
    content: [
      { type: 'thinking', thinking: '' },
      {
        type: 'text',
        text: JSON.stringify({
          prioridade: 'Quente',
          resumo: 'Resumo de ' + nome,
          mensagem: 'Oi, aqui é a Ana. Vi a ' + nome + ' no Google & gostei.' + (link ? ' Prévia: ' + link : ''),
          site: { titulo: nome, subtitulo: 'Sub', sobre: 'Sobre', servicos: ['A', 'B', 'C'], chamada: 'Venha!' }
        })
      }
    ]
  };
}

function setup({ claudeFails = false } = {}) {
  const github = {};
  const gas = createGas({
    fetch(url, params) {
      if (url === 'https://api.anthropic.com/v1/messages') {
        if (claudeFails) return { code: 400, body: { type: 'error', error: { type: 'invalid_request_error', message: 'chave inválida' } } };
        return { body: claudeReply(JSON.parse(params.payload).messages[0].content) };
      }
      if (url === 'https://clinicasorriso.com.br') return { body: SITE_HTML };
      if (url.startsWith('https://brasilapi.com.br/api/cnpj/v1/11222333000181')) return { body: BRASILAPI_CNPJ };
      if (url.startsWith('https://places.googleapis.com/')) return { body: PLACES_RESPONSE };
      if (url.startsWith('https://api.github.com/repos/ana/previas/contents/')) {
        const p = url.split('/contents/')[1].split('?')[0];
        if ((params.method || 'get') === 'get') return github[p] ? { body: { sha: 'abc' } } : { code: 404, body: {} };
        github[p] = JSON.parse(params.payload);
        return { code: 201, body: {} };
      }
      return null;
    }
  });
  gas.run('setupSpreadsheet()');
  const config = gas.sheet('Config');
  const set = (k, v) => {
    const i = config.data.findIndex((r) => r && r[0] === k);
    config.data[i][1] = v;
  };
  set('SEU_NOME', 'Ana');
  set('SUA_EMPRESA', 'Ana Sites');
  set('GITHUB_REPO', 'ana/previas');
  set('SITE_URL_BASE', 'https://ana.github.io/previas');
  set('SITE_DEMO_AUTOMATICO', 'Sim');
  gas.resetConfigCache();
  gas.props.set('ANTHROPIC_API_KEY', 'sk-ant-teste');
  gas.props.set('GITHUB_TOKEN', 'ghp_teste');
  gas.props.set('PLACES_API_KEY', 'places-teste');
  return { gas, github };
}

function importCsv(gas) {
  const moved = [];
  const file = {
    getName: () => 'leads-maps-2026-12-03.csv',
    getBlob: () => ({ getDataAsString: () => appCsv() }),
    moveTo: (f) => moved.push(f)
  };
  const iter = (arr) => { let i = 0; return { hasNext: () => i < arr.length, next: () => arr[i++] }; };
  const importados = { name: 'Importados' };
  gas.context.DriveApp = {
    getFolderById: (id) => {
      assert.equal(id, 'PASTA123');
      return {
        getFiles: () => iter([file, { getName: () => 'foto.jpg' }]),
        getFoldersByName: () => iter([importados]),
        createFolder: () => importados
      };
    }
  };
  const config = gas.sheet('Config');
  config.data.find((r) => r && r[0] === 'PASTA_DRIVE_ID')[1] = 'https://drive.google.com/drive/folders/PASTA123';
  gas.resetConfigCache();
  const r = gas.run('importFromDrive()');
  assert.equal(moved[0], importados);
  return r;
}

test('a ordem de carregamento dos arquivos não importa', () => {
  createGas({ order: 'desc' }).run('setupSpreadsheet()');
});

test('configuração inicial cria as abas e colunas', () => {
  const { gas } = setup();
  const headers = gas.sheet('Leads').headers();
  assert.ok(headers.includes('Mensagem') && headers.includes('Link WhatsApp') && headers.includes('Etapa'));
  assert.equal(gas.sheet('Buscas').headers()[0], 'Busca');
  // Rodar de novo não duplica nada.
  gas.run('setupSpreadsheet()');
  assert.equal(gas.sheet('Leads').headers().length, headers.length);
});

test('importa o CSV do app, processa com o Claude e publica o site demo', () => {
  const { gas, github } = setup();
  const r = importCsv(gas);
  assert.deepEqual({ ...r }, { arquivos: 1, novos: 3, atualizados: 0, iguais: 0 });

  const res = gas.run('processNewLeads()');
  assert.equal(res.feitos, 3);
  assert.equal(res.erros, 0);

  const rows = gas.sheet('Leads').records();
  const ze = rows.find((x) => x.Nome === 'Barbearia do Zé');
  const pizza = rows.find((x) => x.Categoria === 'Pizzaria');
  const clinica = rows.find((x) => x.Nome === 'Clínica Sorriso');

  // Barbearia: sem site → ganhou site demo e a mensagem cita o link.
  assert.equal(ze['Site demo'], 'https://ana.github.io/previas/barbearia-do-ze-fortaleza-7777/');
  assert.match(ze.Mensagem, /Prévia: https:\/\/ana\.github\.io\/previas\/barbearia-do-ze-fortaleza-7777\//);
  assert.match(ze['Link WhatsApp'], /^https:\/\/wa\.me\/5585988887777\?text=Oi%2C%20aqui/);
  assert.equal(ze['WhatsApp confirmado'], 'Provável (celular)');
  assert.equal(ze['Prioridade'], 'Quente');
  assert.equal(ze['Resumo IA'], 'Resumo de Barbearia do Zé');
  assert.equal(Object.prototype.toString.call(ze['Processado em']), '[object Date]');
  const page = Buffer.from(github['barbearia-do-ze-fortaleza-7777/index.html'].content, 'base64').toString('utf8');
  assert.match(page, /Prévia de demonstração criada por Ana · Ana Sites/);

  // Nome malicioso continua como texto (o mock falha se algo virar fórmula).
  assert.equal(pizza.Nome, '=HYPERLINK("http://mal.example","clique")');
  assert.equal(pizza['WhatsApp confirmado'], 'Improvável (fixo)');
  assert.equal(pizza.Instagram, 'https://instagram.com/pizzaria.boa');

  // Clínica: tem site → enriquecida pelo site e pela BrasilAPI, sem site demo,
  // e a mensagem que veio do app foi mantida.
  assert.equal(clinica.CNPJ, '11.222.333/0001-81');
  assert.equal(clinica['Razão social'], 'CLINICA SORRISO LTDA');
  assert.equal(clinica['Sócios'], 'MARIA SILVA, JOAO SOUZA');
  assert.equal(clinica['E-mail'], 'contato@clinicasorriso.com.br');
  assert.equal(clinica.Instagram, 'https://www.instagram.com/clinicasorriso/');
  assert.equal(clinica['WhatsApp confirmado'], 'Sim (link no site)');
  assert.equal(clinica['Site demo'], '');
  assert.equal(clinica.Mensagem, 'Mensagem escrita no app');

  // A chamada ao Claude saiu no formato certo.
  const call = gas.log.fetches.find((f) => f.url === 'https://api.anthropic.com/v1/messages');
  const body = JSON.parse(call.params.payload);
  assert.equal(call.params.headers['x-api-key'], 'sk-ant-teste');
  assert.equal(body.model, 'claude-opus-5-5');
  assert.equal(body.fallbacks, 'default');
  assert.match(body.system, /Ana, da Ana Sites/);
  assert.match(body.messages[0].content, /<dados>/);

  // Rodar de novo não reprocessa nada (não gasta de novo).
  const antes = gas.log.fetches.length;
  assert.equal(gas.run('processNewLeads()').feitos, 0);
  assert.equal(gas.log.fetches.length, antes);

  // Importar o mesmo CSV de novo não duplica.
  const again = importCsv(gas);
  assert.equal(again.novos, 0);
  assert.equal(gas.sheet('Leads').records().length, 3);
});

test('reescrever mensagem das linhas selecionadas', () => {
  const { gas } = setup();
  importCsv(gas);
  gas.run('processNewLeads()');
  const sh = gas.sheet('Leads');
  const rowNum = sh.data.findIndex((r) => r && r[1] === 'Clínica Sorriso') + 1;
  const res = gas.run(`processRows_([${rowNum}], { reescrever: true })`);
  assert.equal(res.feitos, 1);
  const clinica = sh.records().find((x) => x.Nome === 'Clínica Sorriso');
  assert.match(clinica.Mensagem, /^Oi, aqui é a Ana/);
});

test('erro do Claude fica registrado na coluna Erro', () => {
  const { gas } = setup({ claudeFails: true });
  importCsv(gas);
  const res = gas.run('processNewLeads()');
  assert.equal(res.erros, 3);
  const ze = gas.sheet('Leads').records().find((x) => x.Nome === 'Barbearia do Zé');
  assert.match(ze.Erro, /HTTP 400.*chave inválida/);
});

test('coleta pela Places API, sem duplicar o que veio do app', () => {
  const { gas } = setup();
  importCsv(gas);
  const buscas = gas.sheet('Buscas');
  buscas.data[1][2] = true; // ativa a primeira busca
  const novos = gas.run('collectFromPlaces()');
  assert.equal(novos, 1); // Barbearia do Zé já existia; a loja fechada é ignorada
  const rows = gas.sheet('Leads').records();
  assert.equal(rows.length, 4);
  const ze = rows.find((x) => x.Nome === 'Barbearia do Zé');
  assert.equal(ze['Place ID'], 'ChIJ-barbearia-ze'); // completou o campo vazio
  assert.equal(ze['Avaliações'], 132); // não sobrescreveu o que já tinha
  const req = gas.log.fetches.find((f) => f.url.startsWith('https://places.googleapis.com/'));
  assert.equal(req.params.headers['X-Goog-Api-Key'], 'places-teste');
  assert.match(req.params.headers['X-Goog-FieldMask'], /places\.websiteUri/);
  assert.equal(buscas.data[1][4], 1);
});

test('mudar a etapa agenda o follow-up e o resumo diário vai por e-mail', () => {
  const { gas } = setup();
  importCsv(gas);
  gas.run('processNewLeads()');
  const sh = gas.sheet('Leads');
  const h = sh.headers();
  const col = (name) => h.indexOf(name) + 1;
  const row = sh.data.findIndex((r) => r && r[1] === 'Barbearia do Zé') + 1;

  sh.data[row - 1][col('Etapa') - 1] = 'Contatado';
  gas.context.__evt = { value: 'Contatado', range: sh.getRange(row, col('Etapa')) };
  gas.run('onEdit(__evt)');
  const prox = sh.data[row - 1][col('Próximo contato') - 1];
  const dias = Math.round((prox - new Date().setHours(0, 0, 0, 0)) / 86400000);
  assert.equal(dias, 3);

  // Vence hoje → entra no resumo.
  gas.run(`(() => { const d = new Date(); d.setHours(0,0,0,0); __evt.range.getSheet().getRange(${row}, ${col('Próximo contato')}).setValue(d); })()`);
  const n = gas.run('sendFollowUpDigest()');
  assert.ok(n >= 1);
  assert.equal(gas.log.mails[0].to, 'eu@example.com');
  assert.match(gas.log.mails[0].htmlBody, /Barbearia do Zé/);

  // "Não contatar" limpa a data e o link do WhatsApp.
  gas.context.__evt = { value: 'Não contatar', range: sh.getRange(row, col('Etapa')) };
  gas.run('onEdit(__evt)');
  assert.equal(sh.data[row - 1][col('Próximo contato') - 1], '');
  assert.equal(sh.data[row - 1][col('Link WhatsApp') - 1], '');
});

test('função =CLAUDE() na célula usa cache', () => {
  const { gas } = setup();
  const first = gas.run('CLAUDE("Resuma", [["Barbearia do Zé", "Fortaleza"]])');
  const calls = gas.log.fetches.filter((f) => f.url.includes('anthropic')).length;
  const second = gas.run('CLAUDE("Resuma", [["Barbearia do Zé", "Fortaleza"]])');
  assert.equal(first, second);
  assert.equal(gas.log.fetches.filter((f) => f.url.includes('anthropic')).length, calls);
  const body = JSON.parse(gas.log.fetches.find((f) => f.url.includes('anthropic')).params.payload);
  assert.match(body.messages[0].content, /Barbearia do Zé \| Fortaleza/);
  assert.equal(body.output_config.effort, 'low');
  assert.equal(body.output_config.format, undefined);
});
