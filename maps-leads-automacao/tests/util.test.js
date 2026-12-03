'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { loadPure } = require('./gas-mock');
const { appCsv, SITE_HTML } = require('./fixtures');

const U = loadPure();
const plain = (v) => JSON.parse(JSON.stringify(v)); // objetos do vm → objetos do Node

test('lê o CSV do app (BOM, ";", aspas, quebra de linha dentro do campo)', () => {
  const rows = U.csvToObjects(U.parseCsv(appCsv()));
  assert.equal(rows.length, 3);
  assert.equal(rows[0].Nome, 'Barbearia do Zé');
  assert.equal(rows[0]['Descrição'], 'Cortes clássicos; barba "na régua"\ne sobrancelha');
  // O app neutraliza fórmulas com apóstrofo; aqui o valor volta ao original.
  assert.equal(rows[1].Nome, '=HYPERLINK("http://mal.example","clique")');
  assert.equal(rows[1]['Anotações'], '-ligar depois');
});

test('detecta CSV separado por vírgula', () => {
  assert.deepEqual(plain(U.parseCsv('a,b\n"1,5",2\n')), [['a', 'b'], ['1,5', '2']]);
});

test('mapeia uma linha do app para lead', () => {
  const [ze, pizza, clinica] = U.csvToObjects(U.parseCsv(appCsv())).map(U.mapAppCsvRow);
  assert.equal(ze.whatsapp, '5585988887777');
  assert.equal(ze.nota, 4.8);
  assert.equal(ze.avaliacoes, 132);
  assert.equal(ze.cidade, 'Fortaleza - CE');
  assert.equal(ze.presenca, 'Sem site');
  assert.match(ze.detalhes, /Temas das avaliações: atendimento/);
  assert.equal(ze.prioridade, 'Quente');
  assert.equal(pizza.presenca, 'Só rede social');
  assert.equal(pizza.etapa, 'Contatado');
  assert.equal(pizza.whatsapp, '558532221111');
  assert.equal(clinica.presenca, 'Tem site');
  assert.equal(clinica.avaliacoes, 1234);
  assert.equal(clinica.mensagem, 'Mensagem escrita no app');
});

test('telefone brasileiro para wa.me', () => {
  assert.equal(U.normalizeBrPhone('(85) 98888-7777'), '5585988887777');
  assert.equal(U.normalizeBrPhone('+55 85 3222-1111'), '558532221111');
  assert.equal(U.normalizeBrPhone('085 98888-7777'), '5585988887777');
  assert.equal(U.normalizeBrPhone('0800 123 4567'), '');
  assert.equal(U.normalizeBrPhone('12345'), '');
  assert.equal(U.isMobileBr('5585988887777'), true);
  assert.equal(U.isMobileBr('558532221111'), false);
  assert.equal(U.buildWaLink('5585988887777', 'Olá & até já'),
    'https://wa.me/5585988887777?text=Ol%C3%A1%20%26%20at%C3%A9%20j%C3%A1');
  assert.equal(U.buildWaLink('', 'x'), '');
});

test('classifica presença online', () => {
  assert.equal(U.classifyPresence(''), 'Sem site');
  assert.equal(U.classifyPresence('https://www.instagram.com/x'), 'Só rede social');
  assert.equal(U.classifyPresence('https://loja.wixsite.com/x'), 'Só rede social');
  assert.equal(U.classifyPresence('https://www.minhaloja.com.br'), 'Tem site');
  assert.equal(U.classifyPresence('notaurl'), 'Sem site');
});

test('cidade a partir do endereço do Google', () => {
  assert.equal(U.cityOf('Av. B, 50 - Boa Viagem, Recife - PE, 51000-000'), 'Recife - PE');
  assert.equal(U.cityOf('sem cidade'), '');
});

test('CNPJ: valida dígitos e extrai do HTML', () => {
  assert.equal(U.isValidCnpj('11.222.333/0001-81'), true);
  assert.equal(U.isValidCnpj('11.222.333/0001-82'), false);
  assert.equal(U.isValidCnpj('11111111111111'), false);
  assert.deepEqual(plain(U.extractCnpjs(SITE_HTML)), ['11222333000181']);
  assert.equal(U.formatCnpj('11222333000181'), '11.222.333/0001-81');
});

test('extrai e-mail, Instagram e WhatsApp do site', () => {
  assert.deepEqual(plain(U.extractEmails(SITE_HTML)), ['contato@clinicasorriso.com.br']);
  assert.equal(U.extractInstagram(SITE_HTML), 'https://www.instagram.com/clinicasorriso/');
  assert.equal(U.extractWhatsApp(SITE_HTML), '5581999990000');
  assert.equal(U.extractInstagram('<a href="https://instagram.com/p/xyz">'), '');
});

test('BrasilAPI → campos do lead', () => {
  const f = U.mapBrasilApiCnpj({
    razao_social: 'X LTDA', porte: 'MICRO EMPRESA', opcao_pelo_mei: true,
    data_inicio_atividade: '2020-01-31', qsa: [{ nome_socio: 'A' }, { nome_socio: 'B' }]
  });
  assert.equal(f.razao, 'X LTDA');
  assert.equal(f.porte, 'MICRO EMPRESA (MEI)');
  assert.equal(f.abertura, '31/01/2020');
  assert.equal(f.socios, 'A, B');
});

test('pontuação fica entre 0 e 100 e favorece quem não tem site', () => {
  const base = { whatsapp: '5585988887777', avaliacoes: 500, nota: 4.9, endereco: 'x' };
  const semSite = U.scoreLead({ ...base, presenca: 'Sem site' });
  const comSite = U.scoreLead({ ...base, presenca: 'Tem site' });
  assert.ok(semSite > comSite);
  assert.ok(semSite <= 100 && comSite >= 0);
  assert.equal(U.tierOf(70), 'Quente');
  assert.equal(U.tierOf(45), 'Morno');
  assert.equal(U.tierOf(10), 'Frio');
});

test('mesma empresa gera a mesma chave por telefone', () => {
  const a = U.leadKeys({ nome: 'Barbearia do Zé', whatsapp: '5585988887777' });
  const b = U.leadKeys({ nome: 'Barbearia do Ze', telefone: '(85) 98888-7777', placeId: 'p1' });
  assert.ok(a.some((k) => b.includes(k)));
});

test('protege células contra fórmulas', () => {
  assert.equal(U.sanitizeForSheet('=1+1'), "'=1+1");
  assert.equal(U.sanitizeForSheet('+55 85 9999'), "'+55 85 9999");
  assert.equal(U.sanitizeForSheet('texto'), 'texto');
  assert.equal(U.sanitizeForSheet(5), 5);
});

test('site demo escapa HTML e avisa que é demonstração', () => {
  const lead = {
    nome: 'Bar <script>alert(1)</script>', cidade: 'Fortaleza - CE', whatsapp: '5585988887777',
    nota: 4.5, avaliacoes: 10, endereco: 'Rua A', maps: 'https://maps.google.com/?cid=1'
  };
  const html = U.renderDemoSite(lead, { titulo: 'Oi', servicos: ['Corte', '<b>Barba</b>'] }, { empresa: 'Minha Agência' });
  assert.ok(!html.includes('<script>alert(1)'));
  assert.ok(html.includes('&lt;b&gt;Barba&lt;/b&gt;'));
  assert.ok(html.includes('noindex'));
  assert.ok(html.includes('Prévia de demonstração criada por Minha Agência'));
  assert.ok(html.includes('https://wa.me/5585988887777?text='));
  assert.equal(U.siteSlug({ nome: 'Barbearia do Zé', cidade: 'Fortaleza - CE', whatsapp: '5585988887777' }),
    'barbearia-do-ze-fortaleza-7777');
  assert.equal(U.siteUrl('https://u.github.io/previas/', 'abc'), 'https://u.github.io/previas/abc/');
});

test('corpo da chamada ao Claude', () => {
  const body = plain(U.buildClaudeBody({ system: 's', user: 'u', schema: U.ANALISE_SCHEMA }));
  assert.equal(body.model, 'claude-opus-5-5');
  assert.equal(body.max_tokens, 16000);
  assert.equal(body.output_config.effort, 'low');
  assert.equal(body.output_config.format.type, 'json_schema');
  assert.equal(body.fallbacks, 'default');
  assert.equal(body.thinking, undefined);
  assert.equal(body.temperature, undefined);
  const h = plain(U.buildClaudeHeaders('sk-ant-x', body));
  assert.equal(h['anthropic-version'], '2026-10-21');
  assert.equal(h['anthropic-beta'], 'server-side-fallback-2026-07-01');

  const haiku = plain(U.buildClaudeBody({ model: 'claude-haiku-5-5', user: 'u' }));
  assert.equal(haiku.fallbacks, undefined);
  assert.equal(haiku.output_config.effort, 'low');
  assert.equal(plain(U.buildClaudeHeaders('k', haiku))['anthropic-beta'], undefined);
});

test('esquema da análise segue as regras de saída estruturada', () => {
  const check = (s) => {
    if (s.type === 'object') {
      assert.equal(s.additionalProperties, false);
      assert.deepEqual([...s.required].sort(), Object.keys(s.properties).sort());
      Object.values(s.properties).forEach(check);
    }
    if (s.type === 'array') check(s.items);
    ['minimum', 'maximum', 'minLength', 'maxLength'].forEach((k) => assert.equal(s[k], undefined));
  };
  check(plain(U.ANALISE_SCHEMA));
});

test('lê a resposta do Claude', () => {
  const ok = { type: 'message', stop_reason: 'end_turn', content: [{ type: 'thinking', thinking: '' }, { type: 'text', text: '{"a":1}' }] };
  assert.deepEqual(plain(U.parseClaudeResponse(ok, true)), { a: 1 });
  assert.equal(U.parseClaudeResponse({ ...ok, content: [{ type: 'text', text: ' oi ' }] }, false), 'oi');
  assert.throws(() => U.parseClaudeResponse({ stop_reason: 'refusal', stop_details: { category: 'cyber' }, content: [] }, true), /recusou.*cyber/);
  assert.throws(() => U.parseClaudeResponse({ stop_reason: 'max_tokens', content: [] }, true), /cortada/);
  assert.throws(() => U.parseClaudeResponse({ type: 'error', error: { type: 'x', message: 'y' } }), /x: y/);
});

test('prompt do Claude usa a configuração do vendedor e omite dados vazios', () => {
  const sys = U.buildAnalysisSystem({ SEU_NOME: 'Ana', SUA_EMPRESA: 'Ana Sites', O_QUE_VOCE_VENDE: 'sites', TOM_DA_MENSAGEM: 'Profissional' });
  assert.match(sys, /Ana, da Ana Sites/);
  assert.match(sys, /profissional e cordial/);
  assert.match(sys, /Termine exatamente com esta frase.*não mando mais mensagens\."/);
  const facts = U.buildAnalysisUser({ nome: 'Bar', presenca: 'Sem site', nota: 4.5, avaliacoes: 3, email: '' }, { linkPrevia: 'https://x/y/' });
  assert.match(facts, /^<dados>\nNegócio: Bar/);
  assert.match(facts, /Nota no Google: 4,5 \(3 avaliações\)/);
  assert.match(facts, /Link da prévia do site: https:\/\/x\/y\//);
  assert.ok(!/E-mail/.test(facts));
});
