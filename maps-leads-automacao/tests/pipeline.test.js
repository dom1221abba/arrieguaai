'use strict';

// Roda o fluxo completo da planilha com as APIs simuladas.
const test = require('node:test');
const assert = require('node:assert/strict');
const { createGas } = require('./gas-mock');
const {
  appCsv, SITE_HTML, BRASILAPI_CNPJ, PLACES_RESPONSE, OVERPASS_RESPONSE, PAGESPEED_RESPONSE
} = require('./fixtures');

const DIA = 86400000;
const hoje0 = () => new Date(new Date().setHours(0, 0, 0, 0));
const diasAte = (d) => Math.round((d - hoje0()) / DIA);

// Resposta simulada de uma IA, conforme o tipo de pedido.
function aiJson(system, user, quem) {
  const nome = (user.match(/Negócio: (.*)/) || [])[1] || '';
  const link = (user.match(/Link da prévia do site: (\S+)/) || [])[1];
  const proposta = (user.match(/Link da proposta: (\S+)/) || [])[1];
  if (/acompanhamento \(follow-up\)/.test(system)) {
    return { mensagem: 'Oi! Passando para lembrar da minha mensagem sobre a ' + nome + '. (' + quem + ')', assunto: 'Re: ideia' };
  }
  if (/respondeu à mensagem de prospecção/.test(system)) {
    return { mensagem: 'Que bom que respondeu! Segue a proposta: ' + (proposta || 'sem link') + ' (' + quem + ')', assunto: 'Proposta' };
  }
  return {
    prioridade: 'Quente',
    abordagem: 'sem-site',
    resumo: 'Resumo de ' + nome + ' (' + quem + ')',
    mensagem: 'Oi, aqui é a Ana. Vi a ' + nome + ' no Google & gostei.' + (link ? ' Prévia: ' + link : ''),
    assunto: 'Ideia para ' + nome,
    site: { titulo: nome, subtitulo: 'Sub', sobre: 'Sobre o negócio.', servicos: ['A', 'B', 'C'], chamada: 'Venha!' }
  };
}

function makeFetch(opts, state) {
  return (url, params) => {
    const method = (params.method || 'get').toLowerCase();
    if (url === 'https://api.anthropic.com/v1/messages') {
      if (opts.claude === 'fail') return { code: 400, body: { type: 'error', error: { type: 'invalid_request_error', message: 'chave inválida' } } };
      const b = JSON.parse(params.payload);
      const text = b.output_config && b.output_config.format
        ? JSON.stringify(aiJson(b.system, b.messages[0].content, 'Claude'))
        : 'Resposta do Claude para: ' + b.messages[0].content.split('\n')[0];
      return { body: { type: 'message', stop_reason: 'end_turn', content: [{ type: 'text', text }] } };
    }
    if (url.startsWith('https://generativelanguage.googleapis.com/v1beta/models/')) {
      const modelo = url.split('/models/')[1].split(':')[0];
      const cod = (opts.gemini || {})[modelo];
      if (cod) return { code: cod, body: { error: { code: cod, message: 'Resource exhausted' } } };
      const b = JSON.parse(params.payload);
      const system = b.systemInstruction ? b.systemInstruction.parts[0].text : '';
      const user = b.contents[0].parts[0].text;
      const text = b.generationConfig.responseMimeType === 'application/json'
        ? '```json\n' + JSON.stringify(aiJson(system, user, 'Gemini')) + '\n```'
        : 'Resposta do Gemini';
      return { body: { candidates: [{ finishReason: 'STOP', content: { parts: [{ text: 'pensando…', thought: true }, { text }] } }] } };
    }
    if (url === 'https://clinicasorriso.com.br') return { body: SITE_HTML };
    if (url.startsWith('https://brasilapi.com.br/api/cnpj/v1/11222333000181')) return { body: BRASILAPI_CNPJ };
    if (url.startsWith('https://www.googleapis.com/pagespeedonline/v5/runPagespeed')) return { body: PAGESPEED_RESPONSE };
    if (url.startsWith('https://rdap.registro.br/domain/')) {
      return url.endsWith('barbeariadoze.com.br') ? { code: 404, body: {} } : { code: 200, body: { ldhName: 'x' } };
    }
    if (url.startsWith('https://places.googleapis.com/')) return { body: PLACES_RESPONSE };
    if (/overpass/.test(url)) {
      if (url.includes('overpass-api.de')) return { code: 504, body: 'Gateway Timeout' };
      return { body: OVERPASS_RESPONSE };
    }
    if (url.startsWith('https://api.github.com/repos/ana/previas/contents/')) {
      const p = url.split('/contents/')[1].split('?')[0];
      if (method === 'get') return state.github[p] ? { body: { sha: 'abc' } } : { code: 404, body: {} };
      state.github[p] = JSON.parse(params.payload);
      return { code: 201, body: {} };
    }
    if (url.startsWith('https://evo.example.com/')) {
      if (url.includes('/chat/whatsappNumbers/')) return { body: [{ exists: true, jid: 'x' }] };
      if (url.includes('/message/sendText/')) { state.whats.push(JSON.parse(params.payload)); return { code: 201, body: { key: { id: '1' } } }; }
      if (url.includes('/webhook/set/')) { state.webhook = JSON.parse(params.payload); return { code: 201, body: {} }; }
    }
    return null;
  };
}

function setup(opts = {}) {
  const state = { github: {}, whats: [], webhook: null };
  const gas = createGas({ fetch: makeFetch(opts, state), order: opts.order });
  gas.run('setupSpreadsheet()');
  const set = (k, v) => {
    const config = gas.sheet('Config');
    const i = config.data.findIndex((r) => r && r[0] === k);
    assert.ok(i > 0, 'chave de configuração ' + k);
    config.data[i][1] = v;
    gas.resetConfigCache();
  };
  set('SEU_NOME', 'Ana');
  set('SUA_EMPRESA', 'Ana Sites');
  set('GITHUB_REPO', 'ana/previas');
  set('SITE_URL_BASE', 'https://ana.github.io/previas');
  set('PACOTES', 'Site profissional: R$ 600; Site + Google: R$ 850');
  gas.props.set('GITHUB_TOKEN', 'ghp_teste');
  if (opts.gemini) gas.props.set('GEMINI_API_KEY', 'AIza-teste');
  if (opts.claude) gas.props.set('ANTHROPIC_API_KEY', 'sk-ant-teste');
  if (opts.evolution) {
    set('EVOLUTION_URL', 'https://evo.example.com/');
    set('EVOLUTION_INSTANCIA', 'vendas');
    gas.props.set('EVOLUTION_API_KEY', 'evo-teste');
  }
  const token = gas.props.get('WEBAPP_TOKEN');
  const sh = () => gas.sheet('Leads');
  const rows = () => sh().records();
  const lead = (nome) => rows().find((x) => x.Nome === nome);
  const rowNum = (nome) => sh().data.findIndex((r) => r && r[1] === nome) + 1;
  const col = (titulo) => sh().headers().indexOf(titulo) + 1;
  const setCell = (nome, titulo, v) => { sh().data[rowNum(nome) - 1][col(titulo) - 1] = v; };
  const api = (fn, ...args) => {
    gas.context.__args = args;
    return gas.run(`${fn}(...__args)`);
  };
  const aiCalls = (host) => gas.log.fetches.filter((f) => f.url.includes(host)).length;
  return { gas, state, set, token, rows, lead, rowNum, col, setCell, api, aiCalls };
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
  gas.context.DriveApp.getFolderById = (id) => {
    assert.equal(id, 'PASTA123');
    return {
      getFiles: () => iter([file, { getName: () => 'foto.jpg' }]),
      getFoldersByName: () => iter([importados]),
      createFolder: () => importados
    };
  };
  const config = gas.sheet('Config');
  config.data.find((r) => r && r[0] === 'PASTA_DRIVE_ID')[1] = 'https://drive.google.com/drive/folders/PASTA123';
  gas.resetConfigCache();
  const r = gas.run('importFromDrive()');
  assert.equal(moved[0], importados);
  return r;
}

// ---------------------------------------------------------------- configuração

test('a ordem de carregamento dos arquivos não importa', () => {
  createGas({ order: 'desc' }).run('setupSpreadsheet()');
});

test('configuração inicial cria abas, colunas, painel e senha da tela de aprovação', () => {
  const { gas, token } = setup();
  const headers = gas.sheet('Leads').headers();
  ['Mensagem', 'Envio', 'Canal', 'Link WhatsApp', 'Etapa', 'Auditoria do site', 'Domínio livre?', 'Proposta'].forEach((h) => assert.ok(headers.includes(h), h));
  assert.deepEqual(gas.sheet('Buscas').headers(), ['Busca', 'Fonte', 'Ativa', 'Páginas (só Google)', 'Última coleta', 'Novos na última coleta', 'Erro']);
  assert.equal(gas.sheet('Buscas').records()[0].Fonte, 'OpenStreetMap (grátis)');
  assert.match(token, /^[0-9a-f]{32}$/);

  // Painel com fórmulas apontando para as colunas certas.
  const painel = gas.sheet('Painel');
  const r = painel.data.findIndex((x) => x && x[0] === 'Novo') + 1;
  const letra = String.fromCharCode(64 + headers.indexOf('Etapa') + 1);
  assert.equal(painel.formulaAt(r, 2), `=COUNTIF('Leads'!${letra}2:${letra},"Novo")`);
  assert.ok(painel.data.some((x) => x && x[0] === 'Por abordagem'));

  // Rodar de novo não duplica nada.
  gas.run('setupSpreadsheet()');
  assert.equal(gas.sheet('Leads').headers().length, headers.length);
  assert.equal(gas.props.get('WEBAPP_TOKEN'), token);
});

test('planilha da versão anterior é atualizada sem perder dados', () => {
  const gas = createGas();
  gas.run(`SpreadsheetApp.getActive().insertSheet('Leads')`);
  const sh = gas.sheet('Leads');
  sh.data = [['ID', 'Nome', 'Place ID', 'Google Maps'], ['p:abc', 'Loja Antiga', 'abc', 'https://maps.google.com/?cid=9']];
  gas.run(`SpreadsheetApp.getActive().insertSheet('Buscas')`);
  gas.sheet('Buscas').data = [['Busca', 'Páginas (1 a 3)', 'Ativa', 'Última coleta', 'Novos na última coleta'], ['pet shop em Natal - RN', 2, true, '', '']];
  gas.run('setupSpreadsheet()');
  const l = sh.records()[0];
  assert.equal(l['ID do lugar'], 'abc');
  assert.equal(l.Mapa, 'https://maps.google.com/?cid=9');
  assert.ok(!sh.headers().includes('Place ID'));
  const b = gas.sheet('Buscas').records()[0];
  assert.equal(b['Páginas (só Google)'], 2);
  assert.equal(b.Fonte, ''); // vazio = OpenStreetMap (grátis)
});

// ---------------------------------------------------------------- processamento

test('sem nenhuma chave de IA: tudo funciona com os textos prontos', () => {
  const t = setup();
  const { gas, lead } = t;
  assert.deepEqual({ ...importCsv(gas) }, { arquivos: 1, novos: 3, atualizados: 0, iguais: 0 });
  const res = gas.run('processNewLeads()');
  assert.equal(res.feitos, 3);
  assert.equal(res.erros, 0);
  assert.equal(t.aiCalls('generativelanguage') + t.aiCalls('anthropic'), 0);

  const ze = lead('Barbearia do Zé');
  assert.equal(ze['Gerado por'], 'Modelo pronto');
  assert.equal(ze['Domínio sugerido'], 'barbeariadoze.com.br');
  assert.equal(ze['Domínio livre?'], 'Sim');
  assert.equal(ze.Abordagem, 'dominio-livre');
  assert.equal(ze['Site demo'], 'https://ana.github.io/previas/barbearia-do-ze-fortaleza-7777/');
  assert.match(ze.Mensagem, /^Oi, tudo bem\? Aqui é Ana, da Ana Sites\.\n/);
  assert.match(ze.Mensagem, /barbeariadoze\.com\.br está livre/);
  assert.match(ze.Mensagem, /prévia .*https:\/\/ana\.github\.io\/previas\/barbearia-do-ze-fortaleza-7777\//);
  assert.match(ze.Mensagem, /não mando mais mensagens\.$/);
  assert.equal(ze.Canal, 'WhatsApp');
  assert.equal(ze.Envio, 'Aguardando aprovação');
  assert.equal(ze['Tipo da mensagem'], 'Primeiro contato');
  assert.match(ze['Link WhatsApp'], /^https:\/\/wa\.me\/5585988887777\?text=Oi%2C%20tudo%20bem/);
  const page = Buffer.from(t.state.github['barbearia-do-ze-fortaleza-7777/index.html'].content, 'base64').toString('utf8');
  assert.match(page, /Prévia de demonstração criada por Ana · Ana Sites/);

  // Clínica: tem site → auditada no PageSpeed e enriquecida pela BrasilAPI;
  // a mensagem escrita no app foi mantida.
  const clinica = lead('Clínica Sorriso');
  assert.equal(clinica['Nota do site (celular)'], 34);
  assert.match(clinica['Auditoria do site'], /^Celular: 34\/100 · carrega em 7,9 s/);
  assert.equal(clinica['Razão social'], 'CLINICA SORRISO LTDA');
  assert.equal(clinica['WhatsApp confirmado'], 'Sim (link no site)');
  assert.equal(clinica.Mensagem, 'Mensagem escrita no app\nSe não fizer sentido para vocês, é só me avisar que não mando mais mensagens.');
  assert.equal(clinica.Envio, 'Aguardando aprovação');
  assert.equal(clinica['Domínio sugerido'], '');

  // Pizzaria já estava "Contatado" no app: não entra na fila de novo.
  const pizza = t.rows().find((x) => x.Categoria === 'Pizzaria');
  assert.equal(pizza.Nome, '=HYPERLINK("http://mal.example","clique")'); // continua texto
  assert.equal(pizza.Envio, '');

  // Rodar de novo não reprocessa nada.
  const antes = gas.log.fetches.length;
  assert.equal(gas.run('processNewLeads()').feitos, 0);
  assert.equal(gas.log.fetches.length, antes);
  assert.equal(importCsv(gas).novos, 0);
  assert.equal(t.rows().length, 3);
});

test('com a chave grátis do Gemini', () => {
  const t = setup({ gemini: {} });
  importCsv(t.gas);
  t.gas.run('processNewLeads()');
  const ze = t.lead('Barbearia do Zé');
  assert.equal(ze['Gerado por'], 'Gemini');
  assert.equal(ze['Resumo IA'], 'Resumo de Barbearia do Zé (Gemini)');
  assert.match(ze.Mensagem, /^Oi, aqui é a Ana\. Vi a Barbearia do Zé no Google & gostei\. Prévia: https/);
  assert.match(ze.Mensagem, /\nSe não fizer sentido para vocês, é só me avisar que não mando mais mensagens\.$/); // frase de saída garantida
  assert.equal(ze.Erro, '');

  const call = t.gas.log.fetches.find((f) => f.url.includes('generativelanguage'));
  assert.match(call.url, /models\/gemini-flash-latest:generateContent$/);
  assert.equal(call.params.headers['x-goog-api-key'], 'AIza-teste');
  const body = JSON.parse(call.params.payload);
  assert.match(body.systemInstruction.parts[0].text, /Ana, da Ana Sites/);
  assert.equal(body.generationConfig.responseMimeType, 'application/json');
  assert.match(body.contents[0].parts[0].text, /<dados>[\s\S]*Responda só com um JSON/);
});

test('cota do Gemini esgotada: usa o modelo reserva e depois os textos prontos', () => {
  const t = setup({ gemini: { 'gemini-flash-latest': 429 } });
  importCsv(t.gas);
  t.gas.run('processNewLeads()');
  assert.equal(t.lead('Barbearia do Zé')['Gerado por'], 'Gemini');
  assert.ok(t.gas.log.fetches.some((f) => f.url.includes('gemini-flash-lite-latest')));
  // O modelo esgotado não é chamado de novo na mesma hora.
  assert.equal(t.gas.log.fetches.filter((f) => f.url.includes('models/gemini-flash-latest:')).length, 1);

  const t2 = setup({ gemini: { 'gemini-flash-latest': 429, 'gemini-flash-lite-latest': 429 } });
  importCsv(t2.gas);
  const r = t2.gas.run('processNewLeads()');
  assert.equal(r.feitos, 3);
  const ze = t2.lead('Barbearia do Zé');
  assert.equal(ze['Gerado por'], 'Modelo pronto');
  assert.match(ze.Erro, /IA indisponível \(Gemini: cota gratuita esgotada por agora\)\. Usei o texto pronto\./);
  assert.equal(ze.Envio, 'Aguardando aprovação');
  assert.equal(t2.aiCalls('generativelanguage'), 2); // uma tentativa por modelo, depois nem tenta
});

test('com Claude (opcional) e queda para o Gemini se ele falhar', () => {
  const t = setup({ claude: true, gemini: {} });
  importCsv(t.gas);
  t.gas.run('processNewLeads()');
  assert.equal(t.lead('Barbearia do Zé')['Gerado por'], 'Claude');
  const call = t.gas.log.fetches.find((f) => f.url === 'https://api.anthropic.com/v1/messages');
  const body = JSON.parse(call.params.payload);
  assert.equal(call.params.headers['x-api-key'], 'sk-ant-teste');
  assert.equal(body.model, 'claude-opus-5-5');
  assert.equal(body.fallbacks, 'default');
  assert.equal(body.output_config.format.type, 'json_schema');
  assert.equal(t.aiCalls('generativelanguage'), 0);

  const t2 = setup({ claude: 'fail', gemini: {} });
  importCsv(t2.gas);
  t2.gas.run('processNewLeads()');
  assert.equal(t2.lead('Barbearia do Zé')['Gerado por'], 'Gemini');
});

// ---------------------------------------------------------------- aprovação e envio

test('tela de aprovação: senha, aprovar abrindo o WhatsApp, pular e outra versão', () => {
  const t = setup();
  const { gas, token, api } = t;
  importCsv(gas);
  gas.run('processNewLeads()');

  assert.match(gas.run(`doGet({ parameter: { t: 'errada' } })`).html, /Link inválido/);
  assert.equal(gas.run(`doGet({ parameter: { t: '${token}' } })`).template, 'Aprovar');
  assert.throws(() => api('apiData', 'errada'), /Link inválido/);

  const d = api('apiData', token);
  assert.equal(d.evolution, false);
  assert.equal(d.kpis.pendentes, 2);
  assert.deepEqual(d.pendentes.map((x) => x.nome).sort(), ['Barbearia do Zé', 'Clínica Sorriso']);
  const ze = d.pendentes.find((x) => x.nome === 'Barbearia do Zé');

  // Outra versão sempre muda o texto.
  const nova = api('apiRegenerate', token, ze.id);
  assert.notEqual(nova.mensagem, ze.mensagem);

  const r = api('apiApprove', token, ze.id, 'Oi Zé! Mensagem editada por mim.', '');
  assert.equal(r.modo, 'manual');
  assert.equal(r.link, 'https://wa.me/5585988887777?text=' + encodeURIComponent('Oi Zé! Mensagem editada por mim.'));
  const row = t.lead('Barbearia do Zé');
  assert.equal(row.Etapa, 'Contatado');
  assert.equal(row.Envio, 'Enviado');
  assert.equal(row.Envios, 1);
  assert.equal(row.Mensagem, 'Oi Zé! Mensagem editada por mim.');
  assert.equal(diasAte(row['Próximo contato']), 3);
  assert.throws(() => api('apiApprove', token, ze.id, '', ''), /não está esperando aprovação/);

  const clinica = d.pendentes.find((x) => x.nome === 'Clínica Sorriso');
  api('apiSkip', token, clinica.id);
  assert.equal(t.lead('Clínica Sorriso').Envio, 'Ignorado');
  assert.equal(api('apiData', token).kpis.pendentes, 0);
});

test('com Evolution API: aprovado sai sozinho, resposta chega pelo webhook e vira proposta', () => {
  const t = setup({ evolution: true });
  const { gas, token, api, state } = t;
  gas.service.url = 'https://script.google.com/macros/s/ABC/exec';
  importCsv(gas);
  gas.run('processNewLeads()');
  assert.equal(t.lead('Barbearia do Zé')['WhatsApp confirmado'], 'Sim (verificado)');

  const d = api('apiData', token);
  assert.equal(d.evolution, true);
  d.pendentes.forEach((p) => assert.equal(api('apiApprove', token, p.id, '', '').modo, 'fila'));
  assert.equal(t.lead('Barbearia do Zé').Envio, 'Na fila de envio');

  // Fora do horário nada sai.
  gas.run('Date.prototype.__h = Date.prototype.getHours; Date.prototype.getHours = function () { return 22; }');
  assert.match(gas.run('processSendQueue()').motivo, /fora do horário/);
  gas.run('Date.prototype.getHours = Date.prototype.__h');

  // Um WhatsApp por rodada.
  let r = gas.run('sendQueue_({ ignorarHorario: true })');
  assert.equal(r.enviados, 1);
  assert.equal(state.whats.length, 1);
  r = gas.run('sendQueue_({ ignorarHorario: true })');
  assert.equal(r.enviados, 1);
  const enviado = gas.log.fetches.find((f) => f.url.includes('/message/sendText/'));
  assert.equal(enviado.url, 'https://evo.example.com/message/sendText/vendas');
  assert.equal(enviado.params.headers.apikey, 'evo-teste');
  const ze = t.lead('Barbearia do Zé');
  assert.equal(ze.Envio, 'Enviado');
  assert.equal(ze.Etapa, 'Contatado');
  assert.ok(state.whats.some((w) => w.number === '5585988887777' && w.text === ze.Mensagem));

  // Webhook: senha obrigatória.
  gas.context.__evt = { parameter: { t: 'errada' }, postData: { contents: '{}' } };
  assert.equal(gas.run('doPost(__evt)').text, 'token inválido');

  // Resposta pelo número antigo (sem o 9) → proposta criada e resposta pronta para aprovar.
  const evento = (numero, texto) => JSON.stringify({
    event: 'messages.upsert', instance: 'vendas',
    data: { key: { remoteJid: numero + '@s.whatsapp.net', fromMe: false, id: 'X' }, message: { conversation: texto } }
  });
  gas.context.__evt = { parameter: { t: token }, postData: { contents: evento('558588887777', 'Oi! Quanto custa?') } };
  assert.equal(gas.run('doPost(__evt)').text, 'ok');
  assert.equal(gas.run('doPost(__evt)').text, 'repetido'); // a mesma entrega duas vezes não cria duas propostas
  const resp = t.lead('Barbearia do Zé');
  assert.equal(resp.Etapa, 'Respondeu');
  assert.equal(resp['Última resposta'], 'Oi! Quanto custa?');
  assert.match(resp.Proposta, /^https:\/\/drive\.google\.com\/file\/d\/f\d+\/view$/);
  assert.equal(resp['Tipo da mensagem'], 'Proposta');
  assert.equal(resp.Envio, 'Aguardando aprovação');
  assert.ok(resp.Mensagem.includes(resp.Proposta));

  const doc = gas.ws.docs[0];
  assert.equal(doc.title, 'Proposta para Barbearia do Zé');
  assert.equal(doc.items[0].text, 'Proposta para Barbearia do Zé');
  assert.deepEqual([...doc.items.find((i) => i.kind === 'table').rows[1]], ['Site profissional', 'R$ 600']);
  const pdf = gas.ws.files.find((f) => resp.Proposta.includes(f.id));
  assert.deepEqual(pdf.sharing, ['ANYONE_WITH_LINK', 'VIEW']);
  assert.equal(pdf.folder, 'Propostas - Leads');

  const aviso = gas.log.mails.find((m) => /respondeu/.test(m.subject));
  assert.equal(aviso.to, 'eu@example.com');
  assert.match(aviso.htmlBody, /Quanto custa\?/);
  assert.match(aviso.htmlBody, new RegExp('macros/s/ABC/exec\\?t=' + token));

  // Aprovar a proposta → sai pela Evolution → etapa "Proposta enviada".
  api('apiApprove', token, resp.ID, '', '');
  gas.run('sendQueue_({ ignorarHorario: true })');
  assert.equal(t.lead('Barbearia do Zé').Etapa, 'Proposta enviada');

  // Pedido de saída pelo WhatsApp.
  gas.context.__evt = { parameter: { t: token }, postData: { contents: evento('5581999990000', 'Não tenho interesse, obrigado').replace('"X"', '"Y"') } };
  assert.equal(gas.run('doPost(__evt)').text, 'saiu');
  assert.equal(t.lead('Clínica Sorriso').Etapa, 'Não contatar');

  // Webhook ligado pelo menu.
  gas.run('menuConnectEvolution()');
  assert.equal(state.webhook.webhook.url, 'https://script.google.com/macros/s/ABC/exec?t=' + token);
  assert.deepEqual([...state.webhook.webhook.events], ['MESSAGES_UPSERT']);
});

test('sem aprovação de WhatsApp (com Evolution), a mensagem já entra na fila', () => {
  const t = setup({ evolution: true });
  t.set('APROVAR_WHATSAPP', 'Não');
  importCsv(t.gas);
  t.gas.run('processNewLeads()');
  assert.equal(t.lead('Barbearia do Zé').Envio, 'Na fila de envio');
});

test('coleta grátis no OpenStreetMap, e-mail automático e resposta detectada no Gmail', () => {
  const t = setup();
  const { gas } = t;
  const buscas = gas.sheet('Buscas');
  buscas.data[1][2] = true; // ativa "barbearia em Fortaleza - CE"
  const r = gas.run('collectSearches()');
  assert.equal(r.novos, 2);
  assert.equal(buscas.records()[0]['Novos na última coleta'], 2);
  // O primeiro servidor estava fora; o segundo respondeu.
  const tent = gas.log.fetches.filter((f) => /overpass/.test(f.url));
  assert.equal(tent.length, 2);
  assert.match(tent[1].params.payload.data, /BR-CE/);
  assert.equal(gas.run('collectSearches()').novos, 0); // não duplica

  gas.run('processNewLeads()');
  const corte = t.lead('Corte Clássico');
  assert.equal(corte.Canal, 'E-mail');
  assert.equal(corte.Envio, 'Na fila de envio'); // APROVAR_EMAIL = Não
  assert.equal(corte.Origem, 'OpenStreetMap');
  assert.equal(t.lead('Barbearia Navalha').Envio, 'Aguardando aprovação'); // WhatsApp espera você

  const s = gas.run('sendQueue_({ ignorarHorario: true })');
  assert.equal(s.enviados, 1);
  const mail = gas.log.gmails[0];
  assert.equal(mail.to, 'contato@corteclassico.com.br');
  assert.equal(mail.subject, t.lead('Corte Clássico')['Assunto do e-mail']);
  assert.match(mail.body, /responder SAIR\.$/);
  assert.equal(mail.opts.name, 'Ana');
  assert.equal(t.lead('Corte Clássico').Etapa, 'Contatado');

  // O lead responde por e-mail.
  const enviadoEm = t.lead('Corte Clássico')['Último envio'];
  gas.ws.gmail.search = () => [{
    getMessages: () => [{
      getDate: () => new Date(enviadoEm.getTime() + 60000),
      getFrom: () => 'Corte Clássico <contato@corteclassico.com.br>',
      getPlainBody: () => 'Tenho interesse! Quanto fica?\n\nEm qui., 3 de dez. de 2026, Ana <ana@x.com> escreveu:\n> Oi'
    }]
  }];
  assert.equal(gas.run('checkEmailReplies_()'), 1);
  assert.match(gas.log.gmailSearches[0], /^from:\(contato@corteclassico\.com\.br\) after:\d+ -in:sent$/);
  const resp = t.lead('Corte Clássico');
  assert.equal(resp.Etapa, 'Respondeu');
  assert.equal(resp['Última resposta'], 'Tenho interesse! Quanto fica?');
  assert.equal(resp.Envio, 'Aguardando aprovação'); // respostas sempre esperam você
  assert.equal(resp['Tipo da mensagem'], 'Proposta');
});

test('coleta pela Places API quando a fonte é Google, sem duplicar o que veio do app', () => {
  const t = setup();
  importCsv(t.gas);
  t.gas.props.set('PLACES_API_KEY', 'places-teste');
  const buscas = t.gas.sheet('Buscas');
  buscas.data[1][1] = 'Google Places (chave)';
  buscas.data[1][2] = true;
  assert.equal(t.gas.run('collectSearches()').novos, 1); // Zé já existia; a loja fechada é ignorada
  const ze = t.lead('Barbearia do Zé');
  assert.equal(ze['ID do lugar'], 'ChIJ-barbearia-ze');
  assert.equal(ze['Avaliações'], 132); // não sobrescreveu
  const req = t.gas.log.fetches.find((f) => f.url.startsWith('https://places.googleapis.com/'));
  assert.equal(req.params.headers['X-Goog-Api-Key'], 'places-teste');
});

// ---------------------------------------------------------------- follow-ups e funil

test('sequência de follow-ups até "Sem resposta"', () => {
  const t = setup();
  const { gas, token, api } = t;
  importCsv(gas);
  gas.run('processNewLeads()');
  const id = t.lead('Barbearia do Zé').ID;
  api('apiApprove', token, id, '', '');
  const ontem = () => new Date(Date.now() - DIA);

  // Ainda não venceu: nada acontece.
  assert.equal(gas.run('runFollowUps_()').criados, 0);

  t.setCell('Barbearia do Zé', 'Próximo contato', ontem());
  assert.equal(gas.run('runFollowUps_()').criados, 1);
  let ze = t.lead('Barbearia do Zé');
  assert.equal(ze['Tipo da mensagem'], 'Follow-up');
  assert.equal(ze.Envio, 'Aguardando aprovação');
  assert.match(ze.Mensagem, /Passando só para saber/);
  assert.match(ze.Mensagem, /prévia que montei para vocês: https:\/\/ana\.github\.io/);
  assert.match(ze['Assunto do e-mail'], /^Re: /);
  assert.equal(gas.run('runFollowUps_()').criados, 0); // não duplica

  api('apiApprove', token, id, '', '');
  ze = t.lead('Barbearia do Zé');
  assert.equal(ze['Follow-ups enviados'], 1);
  assert.equal(diasAte(ze['Próximo contato']), 4);

  t.setCell('Barbearia do Zé', 'Próximo contato', ontem());
  gas.run('runFollowUps_()');
  assert.match(t.lead('Barbearia do Zé').Mensagem, /última mensagem/);
  api('apiSkip', token, id); // pular o último também avança
  ze = t.lead('Barbearia do Zé');
  assert.equal(ze['Follow-ups enviados'], 2);
  assert.equal(diasAte(ze['Próximo contato']), 5);

  t.setCell('Barbearia do Zé', 'Próximo contato', ontem());
  assert.equal(gas.run('runFollowUps_()').encerrados, 1);
  assert.equal(t.lead('Barbearia do Zé').Etapa, 'Sem resposta');
});

test('marcar "Respondeu" na tela (sem Evolution) para a sequência e prepara a resposta', () => {
  const t = setup({ gemini: {} });
  const { gas, token, api } = t;
  importCsv(gas);
  gas.run('processNewLeads()');
  const id = t.lead('Barbearia do Zé').ID;
  api('apiApprove', token, id, '', '');
  const d = api('apiData', token);
  assert.deepEqual(d.conversas.map((c) => c.nome), ['Barbearia do Zé']);
  const r = api('apiReplied', token, id, 'Pode me mandar mais detalhes?');
  assert.equal(r.optOut, false);
  const ze = t.lead('Barbearia do Zé');
  assert.equal(ze.Etapa, 'Respondeu');
  assert.match(ze.Mensagem, /^Que bom que respondeu! Segue a proposta: https:\/\/drive\.google\.com\/file\/d\/f\d+\/view \(Gemini\)$/);
  assert.equal(diasAte(ze['Próximo contato']), 1);
});

test('mudar a etapa à mão ajusta datas e links; resumo diário vai por e-mail', () => {
  const t = setup();
  const { gas } = t;
  gas.service.url = 'https://script.google.com/macros/s/ABC/exec';
  importCsv(gas);
  gas.run('processNewLeads()');
  const sh = gas.sheet('Leads');
  const row = t.rowNum('Barbearia do Zé');
  const evt = (titulo, valor) => {
    sh.data[row - 1][t.col(titulo) - 1] = valor;
    gas.context.__evt = { value: valor, range: sh.getRange(row, t.col(titulo)) };
    gas.run('onEdit(__evt)');
  };

  evt('Mensagem', 'Texto novo');
  assert.equal(t.lead('Barbearia do Zé')['Link WhatsApp'], 'https://wa.me/5585988887777?text=Texto%20novo');

  const n = gas.run('sendDailyDigest()');
  assert.ok(n >= 2);
  const mail = gas.log.mails.at(-1);
  assert.match(mail.subject, /^Leads: 2 para aprovar/);
  assert.match(mail.htmlBody, /Barbearia do Zé/);
  assert.match(mail.htmlBody, /Abrir a tela de aprovação/);

  evt('Etapa', 'Contatado');
  assert.equal(diasAte(t.lead('Barbearia do Zé')['Próximo contato']), 3);

  evt('Etapa', 'Não contatar');
  const ze = t.lead('Barbearia do Zé');
  assert.equal(ze['Próximo contato'], '');
  assert.equal(ze['Link WhatsApp'], '');
  assert.equal(ze.Envio, 'Ignorado');
});

test('rodar tudo de uma vez, menu e gatilhos', () => {
  const t = setup();
  const { gas } = t;
  importCsv(gas);
  const r = gas.run('runAutomation()');
  assert.equal(r.novos.feitos, 3);
  assert.deepEqual({ ...r.followUps }, { criados: 0, encerrados: 0 });

  // Sem app da Web implantado, o menu explica como fazer.
  gas.run('menuOpenApproval()');
  assert.match(gas.log.alerts.at(-1), /Implantar › Nova implantação/);
  t.set('URL_APP_WEB', 'https://script.google.com/macros/s/XYZ/exec');
  gas.run('menuOpenApproval()');
  assert.match(gas.log.dialogs.at(-1).html.html, new RegExp('XYZ/exec\\?t=' + t.token));

  gas.run('enableAutomation()');
  assert.deepEqual(gas.log.triggers, ['runAutomation', 'processSendQueue', 'sendDailyDigest', 'runWeeklyCollect']);
});

test('funções =IA() (Gemini grátis) e =CLAUDE() na célula usam cache', () => {
  const t = setup({ gemini: {}, claude: true });
  const { gas } = t;
  t.set('IA_PROVEDOR', 'gemini');
  const a = gas.run('IA("Resuma", [["Barbearia do Zé", "Fortaleza"]])');
  assert.equal(a, 'Resposta do Gemini');
  gas.run('IA("Resuma", [["Barbearia do Zé", "Fortaleza"]])');
  assert.equal(t.aiCalls('generativelanguage'), 1);
  const body = JSON.parse(gas.log.fetches.find((f) => f.url.includes('generativelanguage')).params.payload);
  assert.match(body.contents[0].parts[0].text, /Barbearia do Zé \| Fortaleza/);
  assert.equal(body.generationConfig.responseMimeType, undefined);

  assert.equal(gas.run('CLAUDE("Resuma", "Barbearia")'), 'Resposta do Claude para: Resuma');
  gas.run('CLAUDE("Resuma", "Barbearia")');
  assert.equal(t.aiCalls('anthropic'), 1);
});
