/**
 * Proposta automática: um Google Docs (para você editar) e um PDF com link
 * público de leitura (para o cliente), na pasta "Propostas - Leads" do seu Drive.
 */

const PASTA_PROPOSTAS = 'Propostas - Leads';

function proposalsFolder_() {
  const it = DriveApp.getFoldersByName(PASTA_PROPOSTAS);
  return it.hasNext() ? it.next() : DriveApp.createFolder(PASTA_PROPOSTAS);
}

/** Cria a proposta e devolve o link do PDF. */
function createProposal_(lead) {
  const cfg = getConfig_();
  const s = buildProposalSections(lead, cfg);
  const H = DocumentApp.ParagraphHeading;

  const doc = DocumentApp.create(s.titulo);
  const body = doc.getBody();
  body.getParagraphs()[0].setText(s.titulo).setHeading(H.TITLE);
  body.appendParagraph(s.intro);

  body.appendParagraph('O que encontramos').setHeading(H.HEADING2);
  s.diagnostico.forEach((d) => body.appendListItem(d));

  body.appendParagraph('Opções').setHeading(H.HEADING2);
  if (s.pacotes.length) {
    body.appendTable([['Pacote', 'Investimento']].concat(s.pacotes.map((p) => [p.nome, p.preco || 'Sob consulta'])));
  } else {
    body.appendParagraph('Os valores dependem do que fizer mais sentido para vocês. Me chame que eu explico as opções em poucos minutos.');
  }

  body.appendParagraph('Próximos passos').setHeading(H.HEADING2);
  s.proximos.forEach((p) => body.appendListItem(p).setGlyphType(DocumentApp.GlyphType.NUMBER));
  if (s.contato) body.appendParagraph(s.contato);
  doc.saveAndClose();

  const folder = proposalsFolder_();
  const docFile = DriveApp.getFileById(doc.getId());
  docFile.moveTo(folder);
  const pdf = folder.createFile(docFile.getAs('application/pdf')).setName(s.titulo + '.pdf');
  try {
    pdf.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  } catch (e) {
    throw new Error('O PDF foi criado na pasta "' + PASTA_PROPOSTAS + '", mas a sua conta não deixa compartilhar por link.');
  }
  return pdf.getUrl();
}
