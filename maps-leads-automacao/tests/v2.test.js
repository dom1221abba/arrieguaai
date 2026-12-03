'use strict';

// Funções puras da versão grátis: OpenStreetMap, auditoria, textos prontos,
// sequência de follow-up e leitura das respostas das IAs.
const test = require('node:test');
const assert = require('node:assert/strict');
const { loadPure } = require('./gas-mock');
const { OVERPASS_RESPONSE, PAGESPEED_RESPONSE } = require('./fixtures');

const U = loadPure();
const plain = (v) => JSON.parse(JSON.stringify(v));
const CFG = { SEU_NOME: 'Ana', SUA_EMPRESA: 'Ana Sites', O_QUE_VOCE_VENDE: 'criação de sites' };

test('entende a busca e monta a consulta do OpenStreetMap', () => {
  assert.deepEqual(plain(U.parseBusca('barbearia em Fortaleza - CE')), { termo: 'barbearia', cidade: 'Fortaleza', uf: 'CE' });
  assert.deepEqual(plain(U.parseBusca('clínica de estética em São José dos Campos/SP')),
    { termo: 'clínica de estética', cidade: 'São José dos Campos', uf: 'SP' });
  assert.deepEqual(plain(U.parseBusca('pizzaria em Natal')), { termo: 'pizzaria', cidade: 'Natal', uf: '' });

  const q = U.buildOverpassQuery('barbearia em Fortaleza - CE');
  assert.match(q, /area\["ISO3166-2"="BR-CE"\]->\.uf;/);
  assert.match(q, /\["name"="Fortaleza"\]/);
  assert.match(q, /nwr\(area\.a\)\["shop"="hairdresser"\]\["name"\]/);
  assert.match(q, /out center tags 300;/);
  // Lava-jato não pode cair em "estética" (beleza).
  assert.deepEqual(plain(U.osmFiltersFor('estética automotiva')), ['["amenity"="car_wash"]']);
  // Termo desconhecido busca pelo nome, sem deixar aspas quebrarem a consulta.
  assert.deepEqual(plain(U.osmFiltersFor('loja "x"')), ['["name"~"loja x",i]']);
  assert.throws(() => U.buildOverpassQuery('barbearia'), /cidade/);
});

test('elemento do OpenStreetMap vira lead', () => {
  const [a, b, semContato] = OVERPASS_RESPONSE.elements;
  const lead = U.mapOsmElement(a, 'barbearia em Fortaleza - CE');
  assert.equal(lead.nome, 'Barbearia Navalha');
  assert.equal(lead.whatsapp, '5585987654321');
  assert.equal(lead.instagram, 'https://www.instagram.com/navalha.barber/');
  assert.equal(lead.endereco, 'Rua das Flores, 12 - Aldeota - Fortaleza - CE');
  assert.equal(lead.placeId, 'osm:node/111');
  assert.equal(lead.presenca, 'Só rede social');
  assert.match(lead.maps, /query=Barbearia%20Navalha%20-3\.73%2C-38\.5/);
  const way = U.mapOsmElement(b, 'barbearia em Fortaleza - CE');
  assert.equal(way.email, 'contato@corteclassico.com.br');
  assert.equal(way.site, 'http://corteclassico.com.br');
  assert.match(way.maps, /-3\.74/); // usa o centro do contorno
  assert.equal(U.mapOsmElement(semContato, 'barbearia em Fortaleza - CE'), null);
});

test('resume o teste do PageSpeed', () => {
  const r = plain(U.summarizePageSpeed(PAGESPEED_RESPONSE));
  assert.equal(r.siteNota, 34);
  assert.equal(r.auditoria, 'Celular: 34/100 · carrega em 7,9 s · SEO 82/100 · sem HTTPS (cadeado) · não se adapta ao celular');
  assert.deepEqual(plain(U.summarizePageSpeed({})), {});
});

test('domínio sugerido e pontuação com os dados novos', () => {
  assert.equal(U.suggestDomain('Barbearia do Zé LTDA'), 'barbeariadoze.com.br');
  const base = { presenca: 'Tem site', whatsapp: '5585988887777', avaliacoes: 50, nota: 4.6, endereco: 'x' };
  assert.ok(U.scoreLead(Object.assign({}, base, { siteNota: 30 })) > U.scoreLead(Object.assign({}, base, { siteNota: 90 })));
});

test('texto pronto: escolhe o gancho certo e termina com a frase de saída', () => {
  const semSite = { nome: 'Barbearia do Zé', categoria: 'Barbearia', cidade: 'Fortaleza - CE', presenca: 'Sem site',
    nota: 4.8, avaliacoes: 132, dominio: 'barbeariadoze.com.br', dominioLivre: 'Sim', whatsapp: '5585988887777', id: 't:1' };
  const a = U.templateAnalysis(semSite, CFG, { linkPrevia: 'https://ana.github.io/previas/ze/' });
  assert.equal(a.abordagem, 'dominio-livre');
  assert.match(a.mensagem, /^Oi, tudo bem\? Aqui é Ana, da Ana Sites\./);
  assert.match(a.mensagem, /barbeariadoze\.com\.br está livre/);
  assert.match(a.mensagem, /prévia .*https:\/\/ana\.github\.io\/previas\/ze\//);
  assert.match(a.mensagem, /não mando mais mensagens\.$/);
  assert.equal(a.site.servicos[0], 'Corte masculino');
  assert.ok(!/\[|\{\{/.test(a.mensagem));

  const lento = Object.assign({}, semSite, { presenca: 'Tem site', siteNota: 34, auditoria: 'Celular: 34/100 · carrega em 7,9 s' });
  assert.equal(U.pickAbordagem(lento), 'site-lento');
  assert.match(U.templateMessage(lento, CFG), /nota 34 de 100 \(demora 7,9 s para carregar\)/);

  // Variações diferentes para o botão "Outra versão".
  const v = new Set([0, 1, 2].map((i) => U.templateMessage(semSite, CFG, { variacao: i })));
  assert.equal(v.size, 3);
});

test('confere a resposta da IA e completa o que faltar', () => {
  const base = U.templateAnalysis({ nome: 'X', presenca: 'Sem site', id: 'a' }, CFG, {});
  const bom = U.normalizeAnalysis({ prioridade: 'Quente', abordagem: 'sem-site', resumo: 'Resumo bem completo.', mensagem: 'Oi! Mensagem boa e com tamanho suficiente.', assunto: 'Ideia', site: { titulo: 'X', subtitulo: 's', sobre: 'Sobre o negócio X.', servicos: ['A'], chamada: 'Venha' } }, base);
  assert.equal(bom.mensagemDaIa, true);
  assert.equal(bom.prioridade, 'Quente');
  const ruim = U.normalizeAnalysis({ prioridade: 'Urgente', mensagem: 'Oi [NOME], tudo bem? Aqui é [SEU NOME] da empresa.' }, base);
  assert.equal(ruim.mensagemDaIa, false);
  assert.equal(ruim.mensagem, base.mensagem);
  assert.equal(ruim.prioridade, base.prioridade);
  assert.equal(U.ensureOptOut('Oi!\nSe não quiser, me avise que não mando mais nada.'), 'Oi!\nSe não quiser, me avise que não mando mais nada.');
  assert.match(U.ensureOptOut('Oi!'), /Oi!\nSe não fizer sentido/);
});

test('sequência de follow-up: datas, passos e encerramento', () => {
  const seq = plain(U.parseSequence({ SEQUENCIA_FOLLOW_UP: '3, 4', DIAS_PARA_ENCERRAR: '5' }));
  assert.deepEqual(seq, { dias: [3, 4], encerrar: 5, primeiro: 3 });
  const now = new Date(2026, 11, 3, 10, 0);
  const dias = (d) => Math.round((d - U.startOfDay(now)) / 86400000);

  const lead = { etapa: 'Novo', tipoMsg: 'Primeiro contato' };
  const f1 = U.sentUpdate(lead, now, seq);
  assert.equal(f1.etapa, 'Contatado');
  assert.equal(dias(f1.proximo), 3);
  Object.assign(lead, f1);

  assert.equal(U.nextSequenceAction(lead, now, seq), null); // ainda não venceu
  const depois = new Date(2026, 11, 6, 9, 0);
  assert.deepEqual(plain(U.nextSequenceAction(lead, depois, seq)), { acao: 'follow', passo: 1, ultimo: false });

  Object.assign(lead, { tipoMsg: 'Follow-up', envio: 'Aguardando aprovação' });
  assert.equal(U.nextSequenceAction(lead, depois, seq), null); // já tem mensagem esperando
  const f2 = U.sentUpdate(lead, depois, seq);
  assert.equal(f2.passo, 1);
  assert.equal(Math.round((f2.proximo - U.startOfDay(depois)) / 86400000), 4);
  Object.assign(lead, f2);
  assert.deepEqual(plain(U.nextSequenceAction(lead, new Date(2026, 11, 10, 9), seq)), { acao: 'follow', passo: 2, ultimo: true });
  Object.assign(lead, U.sentUpdate(lead, new Date(2026, 11, 10, 9), seq));
  assert.equal(lead.passo, 2);
  assert.deepEqual(plain(U.nextSequenceAction(lead, new Date(2026, 11, 15, 9), seq)), { acao: 'encerrar' });

  // Quem respondeu sai da sequência.
  assert.equal(U.nextSequenceAction(Object.assign({}, lead, { etapa: 'Respondeu' }), new Date(2027, 0, 1), seq), null);
  // Proposta enviada muda a etapa.
  assert.equal(U.sentUpdate({ tipoMsg: 'Proposta', etapa: 'Respondeu' }, now, seq).etapa, 'Proposta enviada');
});

test('canal e aprovação', () => {
  assert.equal(U.chooseChannel({ whatsapp: '5585988887777', waConfirmado: 'Provável (celular)' }), 'WhatsApp');
  assert.equal(U.chooseChannel({ whatsapp: '558532221111', waConfirmado: 'Improvável (fixo)', email: 'a@b.com.br' }), 'E-mail');
  assert.equal(U.chooseChannel({ whatsapp: '558532221111', waConfirmado: 'Improvável (fixo)' }), 'WhatsApp');
  assert.equal(U.chooseChannel({ whatsapp: '5585988887777', waConfirmado: 'Não (verificado)', email: 'x' }), 'Sem contato');
  assert.equal(U.needsApproval('WhatsApp', 'Primeiro contato', {}), true);
  assert.equal(U.needsApproval('E-mail', 'Primeiro contato', { APROVAR_EMAIL: 'Não' }), false);
  assert.equal(U.needsApproval('E-mail', 'Proposta', { APROVAR_EMAIL: 'Não' }), true);
  assert.equal(U.needsApproval('WhatsApp', 'Follow-up', { APROVAR_WHATSAPP: 'Não' }), false);
});

test('janela de envio', () => {
  assert.equal(U.withinSendWindow(new Date(2026, 11, 3, 10), '9-18', 'seg-sex'), true); // quinta
  assert.equal(U.withinSendWindow(new Date(2026, 11, 3, 19), '9-18', 'seg-sex'), false);
  assert.equal(U.withinSendWindow(new Date(2026, 11, 5, 10), '9-18', 'seg-sex'), false); // sábado
  assert.equal(U.withinSendWindow(new Date(2026, 11, 5, 10), '9-18', 'seg-sab'), true);
});

test('pedido de saída, resposta citada e webhook da Evolution', () => {
  ['Pare de me mandar mensagem', 'não tenho interesse', 'SAIR', 'Por favor, me remova'].forEach((t) => assert.ok(U.isOptOut(t), t));
  ['Quanto custa?', 'Pode me ligar amanhã', 'Tenho interesse sim'].forEach((t) => assert.ok(!U.isOptOut(t), t));
  assert.equal(U.stripQuoted('Quanto custa?\r\n\r\nOn Wed, Dec 2, 2026 Ana <a@b.com> wrote:\r\n> Oi'), 'Quanto custa?');

  const msg = plain(U.parseEvolutionWebhook({
    event: 'messages.upsert',
    data: { key: { remoteJid: '558588887777@s.whatsapp.net', fromMe: false }, message: { conversation: 'Quanto custa?' } }
  }));
  assert.deepEqual(msg, { numero: '558588887777', texto: 'Quanto custa?', id: '' });
  assert.equal(U.parseEvolutionWebhook({ event: 'messages.upsert', data: { key: { remoteJid: '5585@s.whatsapp.net', fromMe: true } } }), null);
  assert.equal(U.parseEvolutionWebhook({ event: 'MESSAGES_UPSERT', data: { key: { remoteJid: '123@g.us' }, message: { conversation: 'x' } } }), null);
  // O número antigo (sem o 9) também é reconhecido.
  assert.ok(U.phoneVariants('5585988887777').includes('558588887777'));
});

test('corpo e resposta do Gemini', () => {
  const body = plain(U.buildGeminiBody({ system: 'S', user: 'U', json: true }));
  assert.deepEqual(body.systemInstruction, { parts: [{ text: 'S' }] });
  assert.deepEqual(body.contents, [{ role: 'user', parts: [{ text: 'U' }] }]);
  assert.equal(body.generationConfig.responseMimeType, 'application/json');
  assert.equal(U.geminiUrl('gemini-flash-latest'), 'https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent');

  const resp = { candidates: [{ finishReason: 'STOP', content: { parts: [{ text: 'pensando', thought: true }, { text: '```json\n{"mensagem":"Oi","assunto":"A"}\n```' }] } }] };
  assert.deepEqual(plain(U.parseGeminiResponse(resp, true)), { mensagem: 'Oi', assunto: 'A' });
  assert.throws(() => U.parseGeminiResponse({ promptFeedback: { blockReason: 'SAFETY' } }, true), /bloqueou.*SAFETY/);
  assert.throws(() => U.parseGeminiResponse({ candidates: [{ finishReason: 'MAX_TOKENS', content: { parts: [] } }] }, true), /cortada/);
  assert.match(U.schemaHint(U.FOLLOW_SCHEMA), /"mensagem": "texto"/);
});

test('proposta com pacotes e diagnóstico', () => {
  const s = plain(U.buildProposalSections({ nome: 'Barbearia do Zé', presenca: 'Sem site', nota: 4.8, avaliacoes: 132, dominio: 'barbeariadoze.com.br', dominioLivre: 'Sim' },
    Object.assign({ PACOTES: 'Site: R$ 600; Site + Google: R$ 850', LINK_AGENDA: 'https://cal.example/ana' }, CFG)));
  assert.equal(s.titulo, 'Proposta para Barbearia do Zé');
  assert.deepEqual(s.pacotes, [{ nome: 'Site', preco: 'R$ 600' }, { nome: 'Site + Google', preco: 'R$ 850' }]);
  assert.ok(s.diagnostico.some((d) => /barbeariadoze\.com\.br está disponível/.test(d)));
  assert.match(s.contato, /cal\.example/);
});
