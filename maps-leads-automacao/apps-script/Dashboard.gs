/**
 * Aba "Painel": números do funil e taxa de resposta por abordagem, por IA e
 * por canal. São fórmulas da planilha, então se atualizam sozinhas.
 */

function colLetter_(n) {
  let s = '';
  while (n > 0) {
    const m = (n - 1) % 26;
    s = String.fromCharCode(65 + m) + s;
    n = Math.floor((n - 1) / 26);
  }
  return s;
}

/** Monta as linhas do painel: [rótulo, fórmula, fórmula, fórmula]. */
function dashboardRows_(idx) {
  const L = (k) => {
    const c = colLetter_(idx[k] + 1);
    return "'" + SHEET_LEADS + "'!" + c + '2:' + c;
  };
  const q = (s) => '"' + String(s).replace(/"/g, '""') + '"';
  const rows = [];
  const titulo = (t, a, b, c) => rows.push({ titulo: true, v: [t, a || '', b || '', c || ''] });
  const linha = (rotulo, f1, f2, f3) => rows.push({ v: [rotulo, f1 || '', f2 || '', f3 || ''] });

  titulo('Hoje', 'Quantidade');
  linha('Esperando sua aprovação', '=COUNTIF(' + L('envio') + ',' + q(ENVIO.PENDENTE) + ')');
  linha('Na fila de envio', '=COUNTIF(' + L('envio') + ',' + q(ENVIO.FILA) + ')');
  linha('WhatsApps enviados hoje', '=COUNTIFS(' + L('canal') + ',' + q(CANAL.WHATSAPP) + ',' + L('ultimoEnvio') + ',">="&TODAY())');
  linha('E-mails enviados hoje', '=COUNTIFS(' + L('canal') + ',' + q(CANAL.EMAIL) + ',' + L('ultimoEnvio') + ',">="&TODAY())');
  linha('Respostas hoje', '=COUNTIF(' + L('respondeuEm') + ',">="&TODAY())');
  linha('Falhas de envio', '=COUNTIF(' + L('envio') + ',' + q(ENVIO.FALHOU) + ')');
  rows.push({ v: ['', '', '', ''] });

  titulo('Funil', 'Leads', '% do total');
  ETAPAS.forEach((e) => {
    const f = 'COUNTIF(' + L('etapa') + ',' + q(e) + ')';
    linha(e, '=' + f, '=IFERROR(' + f + '/COUNTA(' + L('nome') + '),0)');
  });
  rows.push({ v: ['', '', '', ''] });

  const porGrupo = (nome, chave, valores) => {
    titulo(nome, 'Contatados', 'Responderam', 'Taxa de resposta');
    valores.forEach((v) => {
      const c = 'COUNTIFS(' + L(chave) + ',' + q(v) + ',' + L('envios') + ',">0")';
      const r = 'COUNTIFS(' + L(chave) + ',' + q(v) + ',' + L('respondeuEm') + ',"<>")';
      linha(v, '=' + c, '=' + r, '=IFERROR(' + r + '/' + c + ',0)');
    });
    rows.push({ v: ['', '', '', ''] });
  };
  porGrupo('Por abordagem', 'abordagem', ABORDAGENS);
  porGrupo('Por quem escreveu', 'geradoPor', [ORIGEM.CLAUDE, ORIGEM.GEMINI, ORIGEM.MODELO]);
  porGrupo('Por canal', 'canal', [CANAL.WHATSAPP, CANAL.EMAIL]);
  porGrupo('Por prioridade', 'prioridade', ['Quente', 'Morno', 'Frio']);
  return rows;
}

function setupDashboard_() {
  const ss = ss_();
  const sh = ss.getSheetByName(SHEET_PAINEL) || ss.insertSheet(SHEET_PAINEL);
  const { idx } = headerIndex_(leadsSheet_());
  const rows = dashboardRows_(idx);
  sh.clear();
  sh.getRange(1, 1).setValue('Painel de prospecção').setFontSize(16).setFontWeight('bold');
  sh.getRange(2, 1).setValue('Atualiza sozinho com os dados da aba Leads. A taxa de resposta mostra qual abordagem funciona melhor.');
  const start = 4;
  rows.forEach((r, i) => {
    const linha = start + i;
    sh.getRange(linha, 1).setValue(r.v[0]);
    for (let j = 1; j < 4; j++) {
      const v = r.v[j];
      if (!v) continue;
      const cell = sh.getRange(linha, j + 1);
      if (v.charAt(0) === '=') cell.setFormula(v);
      else cell.setValue(v);
      if (/^=IFERROR\(.*\/.*,0\)$/.test(v)) cell.setNumberFormat('0%');
    }
    if (r.titulo) sh.getRange(linha, 1, 1, 4).setFontWeight('bold').setBackground('#f1f3f4');
  });
  sh.setColumnWidth(1, 240);
  sh.setColumnWidths(2, 3, 140);
  return rows.length;
}
