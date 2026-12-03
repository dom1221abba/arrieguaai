/**
 * Textos prontos (sem IA). Garantem que tudo funcione de graça mesmo sem chave
 * de IA ou quando a cota gratuita acabar. Também servem para conferir e
 * completar o que a IA devolve. Funções puras, testadas em tests/.
 */

var ABORDAGENS = ['sem-site', 'dominio-livre', 'so-rede-social', 'site-lento', 'avaliacoes', 'ficha-google', 'outra'];

var SERVICOS_POR_CATEGORIA = [
  [/barbear|barber/, ['Corte masculino', 'Barba', 'Corte e barba', 'Sobrancelha']],
  [/salao|cabele|hair/, ['Corte', 'Escova', 'Coloração', 'Tratamentos capilares']],
  [/estetica|beleza|beauty|unha|manicure/, ['Limpeza de pele', 'Design de sobrancelhas', 'Manicure e pedicure', 'Tratamentos estéticos']],
  [/pizza/, ['Pizzas tradicionais', 'Pizzas especiais', 'Entrega', 'Retirada no local']],
  [/restaurante|comida|lanche|hamburg|food/, ['Cardápio do dia', 'Pedidos para viagem', 'Entrega', 'Ambiente para família']],
  [/padaria|confeitaria|doce|bolo/, ['Pães fresquinhos', 'Bolos e doces', 'Encomendas', 'Café da manhã']],
  [/academia|fitness|crossfit|pilates/, ['Musculação', 'Aulas em grupo', 'Acompanhamento', 'Planos mensais']],
  [/dent|odonto/, ['Avaliação', 'Limpeza', 'Clareamento', 'Ortodontia']],
  [/clinica|medic|saude|fisio|psico/, ['Consultas', 'Avaliação inicial', 'Agendamento fácil', 'Atendimento humanizado']],
  [/pet|veterin/, ['Banho e tosa', 'Consultas', 'Produtos para pets', 'Atendimento carinhoso']],
  [/oficina|mecan|auto|pneu|borrach/, ['Revisão', 'Troca de óleo', 'Freios e suspensão', 'Orçamento sem compromisso']],
  [/advog|advoc/, ['Consultoria', 'Atendimento personalizado', 'Análise do seu caso', 'Agendamento de reunião']],
  [/contab|contador/, ['Abertura de empresa', 'Contabilidade mensal', 'Imposto de Renda', 'MEI']]
];

function cidadeCurta(lead) {
  return String(lead.cidade || '').replace(/\s*-\s*[A-Z]{2}$/, '');
}

function notaTexto(lead) {
  var nota = parseNumberBr(lead.nota);
  var n = parseNumberBr(lead.avaliacoes);
  if (!nota) return '';
  return String(nota).replace('.', ',') + (n ? ' com ' + n.toLocaleString('pt-BR') + ' avaliações' : '');
}

function pickAbordagem(lead) {
  var nota = lead.siteNota;
  if (lead.presenca === PRESENCA.PROPRIO && nota !== '' && nota != null && Number(nota) < 60) return 'site-lento';
  if (lead.presenca === PRESENCA.SOCIAL) return 'so-rede-social';
  if (lead.presenca === PRESENCA.NENHUMA) return lead.dominioLivre === 'Sim' && lead.dominio ? 'dominio-livre' : 'sem-site';
  if (/reivindicada pelo dono:\s*n[aã]o/i.test(lead.detalhes || '')) return 'ficha-google';
  if (parseNumberBr(lead.avaliacoes) >= 30 && parseNumberBr(lead.nota) >= 4.5) return 'avaliacoes';
  return 'outra';
}

function apresentacao(cfg) {
  var nome = cfg.SEU_NOME ? 'aqui é ' + cfg.SEU_NOME + (cfg.SUA_EMPRESA ? ', da ' + cfg.SUA_EMPRESA : '') : '';
  return 'Oi, tudo bem?' + (nome ? ' ' + nome.charAt(0).toUpperCase() + nome.slice(1) + '.' : '');
}

function gancho(abordagem, lead) {
  var nota = notaTexto(lead);
  var noGoogle = nota ? ' no Google (nota ' + nota + ')' : ' no Google';
  var rede = /instagram/i.test(lead.site || lead.instagram || '') ? 'Instagram' : 'perfil nas redes sociais';
  switch (abordagem) {
    case 'dominio-livre':
      return 'Vi a ' + lead.nome + noGoogle + ' e reparei que vocês ainda não têm site. O endereço ' + lead.dominio + ' está livre para registrar.';
    case 'sem-site':
      return 'Vi a ' + lead.nome + noGoogle + ' e reparei que vocês ainda não têm um site próprio.';
    case 'so-rede-social':
      return 'Vi a ' + lead.nome + noGoogle + ' e notei que hoje quem procura vocês na internet encontra só o ' + rede + '.';
    case 'site-lento':
      return 'Fiz o teste gratuito do Google no site da ' + lead.nome + ' e, no celular, ele ficou com nota ' + lead.siteNota + ' de 100' +
        (/carrega em ([\d,]+ s)/.test(lead.auditoria || '') ? ' (demora ' + lead.auditoria.match(/carrega em ([\d,]+ s)/)[1] + ' para carregar)' : '') + '.';
    case 'avaliacoes':
      return 'Vi que a ' + lead.nome + ' tem nota ' + nota + ' no Google, o que mostra que os clientes gostam muito de vocês.';
    case 'ficha-google':
      return 'Vi a ' + lead.nome + ' no Google e reparei que a ficha de vocês ainda não foi assumida pelo dono, então qualquer pessoa pode sugerir mudanças nela.';
    default:
      return 'Encontrei a ' + lead.nome + ' pesquisando ' + (lead.categoria ? lead.categoria.toLowerCase() + ' ' : '') +
        (cidadeCurta(lead) ? 'em ' + cidadeCurta(lead) : 'na sua região') + '.';
  }
}

var OPT_OUT_FRASE = 'Se não fizer sentido para vocês, é só me avisar que não mando mais mensagens.';

function templateMessage(lead, cfg, extra) {
  extra = extra || {};
  var ab = extra.abordagem || pickAbordagem(lead);
  var oferta = cfg.O_QUE_VOCE_VENDE || 'criação de sites e presença no Google';
  var v = (hashStr(lead.id || lead.nome) + (Number(extra.variacao) || 0)) % 3;
  var pedido = ['Posso te mostrar em 5 minutos?', 'Faz sentido eu te explicar rapidinho como funciona?', 'Quer que eu te mande mais detalhes?'][v];
  var linhas = [
    apresentacao(cfg),
    gancho(ab, lead),
    'Eu trabalho com ' + oferta + (extra.linkPrevia ? ' e montei uma prévia de como poderia ficar o site de vocês: ' + extra.linkPrevia : '') + '.',
    pedido,
    OPT_OUT_FRASE
  ];
  return linhas.join('\n');
}

function templateSiteCopy(lead) {
  var cat = slugify(lead.categoria || '').replace(/-/g, ' ');
  var servicos = ['Atendimento personalizado', 'Orçamento sem compromisso', 'Atendimento pelo WhatsApp'];
  for (var i = 0; i < SERVICOS_POR_CATEGORIA.length; i++) {
    if (SERVICOS_POR_CATEGORIA[i][0].test(cat)) { servicos = SERVICOS_POR_CATEGORIA[i][1]; break; }
  }
  var onde = cidadeCurta(lead);
  return {
    titulo: lead.nome,
    subtitulo: (lead.categoria || 'Atendimento') + (onde ? ' em ' + onde : ''),
    sobre: 'A ' + lead.nome + ' atende ' + (onde || 'a região') + '. Fale com a gente para tirar dúvidas, conferir horários e agendar.',
    servicos: servicos,
    chamada: 'Chame no WhatsApp e seja atendido rapidinho.'
  };
}

function templateResumo(lead, abordagem) {
  var fatos = [];
  fatos.push(lead.presenca || 'Presença online desconhecida');
  if (notaTexto(lead)) fatos.push('nota ' + notaTexto(lead));
  if (lead.auditoria) fatos.push('site: ' + lead.auditoria);
  if (lead.dominioLivre === 'Sim' && lead.dominio) fatos.push(lead.dominio + ' livre');
  if (lead.waConfirmado) fatos.push('WhatsApp: ' + lead.waConfirmado.toLowerCase());
  return fatos.join(' · ') + '. Gancho sugerido: ' + abordagem + '.';
}

function templateAnalysis(lead, cfg, extra) {
  extra = extra || {};
  var ab = pickAbordagem(lead);
  return {
    prioridade: tierOf(scoreLead(lead)),
    abordagem: ab,
    resumo: templateResumo(lead, ab),
    mensagem: templateMessage(lead, cfg, { abordagem: ab, linkPrevia: extra.linkPrevia, variacao: extra.variacao }),
    assunto: 'Uma ideia para a ' + lead.nome,
    site: templateSiteCopy(lead)
  };
}

function templateFollowUp(lead, cfg, passo, extra) {
  extra = extra || {};
  var msg;
  if (!extra.ultimo) {
    var valor = extra.linkPrevia || lead.siteDemo
      ? 'Deixo de novo o link da prévia que montei para vocês: ' + (extra.linkPrevia || lead.siteDemo)
      : lead.auditoria
        ? 'Se ajudar, o resultado do teste do Google no site de vocês foi: ' + lead.auditoria + '.'
        : 'Consigo te mostrar em poucos minutos como mais clientes podem encontrar vocês no Google.';
    msg = ['Oi! Passando só para saber se você conseguiu ver minha mensagem.', valor, 'Se for melhor, me diga um horário que eu te chamo.'].join('\n');
  } else {
    msg = ['Oi! Esta é minha última mensagem por aqui, para não incomodar.',
      'Se em algum momento quiser conversar sobre ' + (cfg.O_QUE_VOCE_VENDE || 'o site de vocês') + ', é só me chamar. Obrigado!'].join('\n');
  }
  return { mensagem: msg, assunto: 'Re: ' + (lead.assunto || 'Uma ideia para a ' + lead.nome).replace(/^(Re:\s*)+/i, '') };
}

function templateProposalMessage(lead, cfg, link) {
  return ['Oi! Conforme conversamos, preparei uma proposta para a ' + lead.nome + ': ' + link,
    cfg.LINK_AGENDA ? 'Se quiser, escolha aqui um horário para conversarmos: ' + cfg.LINK_AGENDA : 'Qualquer dúvida, é só me chamar por aqui.'
  ].join('\n');
}

/** Confere o que a IA devolveu e completa o que faltar com os textos prontos. */
function normalizeAnalysis(raw, fallback) {
  raw = raw || {};
  var ok = function (s, min) { return typeof s === 'string' && s.trim().length >= (min || 1) && !/\[[^\]]{2,40}\]|\{\{/.test(s); };
  var out = {
    prioridade: ['Quente', 'Morno', 'Frio'].indexOf(raw.prioridade) >= 0 ? raw.prioridade : fallback.prioridade,
    abordagem: ABORDAGENS.indexOf(raw.abordagem) >= 0 ? raw.abordagem : fallback.abordagem,
    resumo: ok(raw.resumo, 10) ? raw.resumo.trim() : fallback.resumo,
    mensagem: ok(raw.mensagem, 30) ? raw.mensagem.trim() : fallback.mensagem,
    assunto: ok(raw.assunto, 3) ? raw.assunto.trim() : fallback.assunto,
    site: fallback.site
  };
  var s = raw.site;
  if (s && ok(s.titulo) && ok(s.sobre, 10) && Array.isArray(s.servicos) && s.servicos.length) {
    out.site = {
      titulo: s.titulo, subtitulo: ok(s.subtitulo) ? s.subtitulo : fallback.site.subtitulo,
      sobre: s.sobre, servicos: s.servicos.filter(function (x) { return ok(x); }).slice(0, 6),
      chamada: ok(s.chamada) ? s.chamada : fallback.site.chamada
    };
  }
  out.mensagemDaIa = out.mensagem !== fallback.mensagem;
  return out;
}

// ---------------------------------------------------------------- proposta

/** "Site: R$ 600; Google Meu Negócio: R$ 250" → [{nome, preco}] */
function parsePacotes(text) {
  return String(text || '').split(/[;\n]+/).map(function (p) {
    var i = p.indexOf(':');
    return i > 0 ? { nome: p.slice(0, i).trim(), preco: p.slice(i + 1).trim() } : { nome: p.trim(), preco: '' };
  }).filter(function (p) { return p.nome; });
}

function buildProposalSections(lead, cfg) {
  var diag = [];
  if (lead.presenca === PRESENCA.NENHUMA) diag.push('Hoje a ' + lead.nome + ' não tem site próprio: quem pesquisa no Google encontra só a ficha do Maps.');
  if (lead.presenca === PRESENCA.SOCIAL) diag.push('A presença online depende só de redes sociais, que não aparecem bem nas buscas do Google.');
  if (lead.auditoria) diag.push('Teste do Google no site atual: ' + lead.auditoria + '.');
  if (notaTexto(lead)) diag.push('Reputação forte para aproveitar: nota ' + notaTexto(lead) + ' no Google.');
  if (lead.dominioLivre === 'Sim' && lead.dominio) diag.push('O domínio ' + lead.dominio + ' está disponível para registro.');
  if (lead.siteDemo) diag.push('Prévia já pronta para avaliar: ' + lead.siteDemo);
  if (!diag.length) diag.push('Oportunidade de atrair mais clientes que procuram ' + (lead.categoria || 'o seu serviço').toLowerCase() + ' pela internet.');
  var autor = [cfg.SEU_NOME, cfg.SUA_EMPRESA].filter(Boolean).join(' · ');
  return {
    titulo: 'Proposta para ' + lead.nome,
    intro: 'Preparada por ' + (autor || 'nós') + ' a partir das informações públicas do seu negócio.',
    diagnostico: diag,
    pacotes: parsePacotes(cfg.PACOTES),
    proximos: [
      'Você escolhe o pacote e me responde por aqui.',
      'Em até 7 dias o site fica pronto para você revisar.',
      'Publicamos e conectamos ao seu WhatsApp e à ficha do Google.'
    ],
    contato: [cfg.SEU_CONTATO, cfg.LINK_AGENDA ? 'Agende uma conversa: ' + cfg.LINK_AGENDA : ''].filter(Boolean).join(' · ')
  };
}

// ---------------------------------------------------------------- canal, envio e sequência de follow-up

function firstEmail(s) {
  var m = String(s || '').match(/[^\s,;<>"']+@[^\s,;<>"']+\.[a-z]{2,}/i);
  return m ? m[0].toLowerCase() : '';
}

/** Melhor canal para falar com o lead: WhatsApp provável > e-mail > WhatsApp improvável. */
function chooseChannel(lead) {
  var wa = String(lead.waConfirmado || '');
  var temWa = !!lead.whatsapp && !/^N[aã]o/i.test(wa);
  if (temWa && !/^Improv/i.test(wa)) return CANAL.WHATSAPP;
  if (firstEmail(lead.email)) return CANAL.EMAIL;
  if (temWa) return CANAL.WHATSAPP;
  return CANAL.NENHUM;
}

/** Sequência da aba Config: "3,4" = 1º follow-up 3 dias depois do contato, 2º 4 dias depois do 1º. */
function parseSequence(cfg) {
  var raw = cfg.SEQUENCIA_FOLLOW_UP == null ? '3,4' : String(cfg.SEQUENCIA_FOLLOW_UP);
  var dias = raw.split(/[^\d]+/).map(Number).filter(function (n) { return n > 0; }).slice(0, 5);
  var encerrar = Number(cfg.DIAS_PARA_ENCERRAR) || 5;
  return { dias: dias, encerrar: encerrar, primeiro: dias[0] || encerrar };
}

/** Garante a frase de saída (LGPD) no fim da mensagem. */
function ensureOptOut(msg) {
  msg = String(msg || '').trim();
  if (!msg) return msg;
  if (/n[aã]o (te |lhe )?(mando|envio|vou mandar|vou enviar|mandarei|enviarei|incomodo|chamo|procuro|escrevo) mais|paro de (mandar|enviar|escrever|te chamar)|deixo de (mandar|enviar)|parar de receber|sair da lista|descadastr/i.test(msg)) return msg;
  return msg + '\n' + OPT_OUT_FRASE;
}

/** Campos a gravar quando uma mensagem é enviada. */
function sentUpdate(lead, now, seq) {
  var f = { envio: ENVIO.ENVIADO, ultimoEnvio: now, envios: (Number(lead.envios) || 0) + 1, erro: '' };
  var tipo = lead.tipoMsg || TIPO_MSG.PRIMEIRO;
  if (tipo === TIPO_MSG.PROPOSTA) {
    f.etapa = 'Proposta enviada';
    f.proximo = addDays(now, FOLLOW_UP_DIAS['Proposta enviada']);
  } else if (tipo === TIPO_MSG.RESPOSTA) {
    f.proximo = addDays(now, 2);
  } else if (tipo === TIPO_MSG.FOLLOW) {
    var p = (Number(lead.passo) || 0) + 1;
    f.passo = p;
    f.proximo = addDays(now, p < seq.dias.length ? seq.dias[p] : seq.encerrar);
    if (!lead.etapa || lead.etapa === 'Novo') f.etapa = 'Contatado';
  } else {
    if (!lead.etapa || lead.etapa === 'Novo') f.etapa = 'Contatado';
    f.passo = 0;
    f.proximo = addDays(now, seq.primeiro);
  }
  return f;
}

/**
 * O que fazer com um lead que não respondeu: { acao: 'follow', passo, ultimo },
 * { acao: 'encerrar' } (vira "Sem resposta") ou null (nada por enquanto).
 */
function nextSequenceAction(lead, now, seq) {
  if (lead.etapa !== 'Contatado') return null;
  if (lead.envio === ENVIO.PENDENTE || lead.envio === ENVIO.FILA) return null;
  if (!isDate(lead.proximo) || lead.proximo.getTime() > now.getTime()) return null;
  var p = Number(lead.passo) || 0;
  if (p < seq.dias.length) return { acao: 'follow', passo: p + 1, ultimo: p + 1 === seq.dias.length };
  return { acao: 'encerrar' };
}

/** Precisa de aprovação antes de sair? */
function needsApproval(canal, tipo, cfg) {
  if (tipo === TIPO_MSG.PROPOSTA || tipo === TIPO_MSG.RESPOSTA) return cfg.APROVAR_RESPOSTAS == null || isYes(cfg.APROVAR_RESPOSTAS);
  if (canal === CANAL.EMAIL) return isYes(cfg.APROVAR_EMAIL);
  return cfg.APROVAR_WHATSAPP == null || isYes(cfg.APROVAR_WHATSAPP);
}

function templateReply(lead, cfg, extra) {
  extra = extra || {};
  if (extra.linkProposta) return { mensagem: templateProposalMessage(lead, cfg, extra.linkProposta), assunto: 'Proposta para a ' + lead.nome };
  return {
    mensagem: ['Oi! Obrigado pelo retorno.',
      cfg.LINK_AGENDA ? 'Se preferir, escolha aqui um horário para conversarmos: ' + cfg.LINK_AGENDA : 'Qual o melhor horário para eu te explicar rapidinho como funciona?'].join('\n'),
    assunto: 'Re: ' + (lead.assunto || 'Uma ideia para a ' + lead.nome).replace(/^(Re:\s*)+/i, '')
  };
}

/** Confere a mensagem curta (follow-up ou resposta) que a IA devolveu. */
function normalizeShort(raw, fallback) {
  raw = raw || {};
  var ok = function (s, min) { return typeof s === 'string' && s.trim().length >= min && !/\[[^\]]{2,40}\]|\{\{/.test(s); };
  var msg = ok(raw.mensagem, 15) ? raw.mensagem.trim() : fallback.mensagem;
  return {
    mensagem: msg,
    assunto: ok(raw.assunto, 3) ? raw.assunto.trim() : fallback.assunto,
    daIa: msg !== fallback.mensagem
  };
}

/** Tira do e-mail de resposta o trecho citado ("Em ... escreveu:", linhas com ">"). */
function stripQuoted(text) {
  var linhas = String(text || '').replace(/\r/g, '').split('\n');
  var out = [];
  for (var i = 0; i < linhas.length; i++) {
    var l = linhas[i];
    if (/^\s*>/.test(l)) break;
    if (/(escreveu|wrote):\s*$/i.test(l)) {
      // O cabeçalho da citação às vezes quebra em duas linhas.
      if (!/^\s*(Em|On)\s/i.test(l) && out.length && /^\s*(Em|On)\s/i.test(out[out.length - 1])) out.pop();
      break;
    }
    if (/^-{2,}\s*(Mensagem original|Original Message)/i.test(l)) break;
    out.push(l);
  }
  return out.join('\n').trim();
}
