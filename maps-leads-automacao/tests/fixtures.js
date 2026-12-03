'use strict';

// Mesmas colunas e o mesmo jeito de escapar do CSV exportado pelo app Maps Leads 2.3.0.
const APP_COLUMNS = [
  'Nome', 'Categoria', 'Telefone', 'WhatsApp', 'Endereço', 'Nota', 'Avaliações', 'Presença online',
  'Link existente', 'Descrição', 'Status agora', 'Horário', 'Fotos', 'Ficha reivindicada', 'Plataformas',
  'Temas das avaliações', 'Avaliações recentes', 'Dicas de abordagem', 'Onde vende', 'Canais',
  'WhatsApp status', 'Instagram', 'Seguidores IG', 'Posts IG', 'Bio IG', 'Anotações', 'Briefing IA',
  'Domínio sugerido', 'Score', 'Classificação', 'Etapa', 'Mensagem', 'Busca', 'Google Maps'
];

const esc = (v) => {
  let t = String(v ?? '');
  if (/^[=@\t\r]/.test(t) || /^[+-](?![\d\s(])/.test(t)) t = "'" + t;
  return `"${t.replace(/"/g, '""')}"`;
};

const APP_ROWS = [
  {
    Nome: 'Barbearia do Zé', Categoria: 'Barbearia', Telefone: '(85) 98888-7777',
    WhatsApp: 'https://wa.me/5585988887777',
    'Endereço': 'Rua A, 100 - Centro, Fortaleza - CE, 60000-000', Nota: '4,8', 'Avaliações': 132,
    'Presença online': 'Sem site', 'Descrição': 'Cortes clássicos; barba "na régua"\ne sobrancelha',
    'Avaliações recentes': '5★ há 2 dias: Ótimo atendimento | 5★ há 1 semana: "Melhor da cidade"',
    'Temas das avaliações': 'atendimento (12), preço (4)', Etapa: 'Novo', Busca: 'barbearia em fortaleza',
    'Google Maps': 'https://www.google.com/maps/place/zé', Score: 88
  },
  {
    Nome: '=HYPERLINK("http://mal.example","clique")', Categoria: 'Pizzaria', Telefone: '(85) 3222-1111',
    'Endereço': 'Av. C, 9 - Aldeota, Fortaleza - CE, 60100-000', Nota: '4,1', 'Avaliações': 40,
    'Presença online': 'Só Instagram', 'Link existente': 'https://instagram.com/pizzaria.boa',
    Etapa: 'Contatado', 'Anotações': '-ligar depois', Busca: 'pizzaria em fortaleza'
  },
  {
    Nome: 'Clínica Sorriso', Categoria: 'Dentista', Telefone: '(81) 99999-0000',
    'Endereço': 'Av. B, 50 - Boa Viagem, Recife - PE, 51000-000', Nota: '4,6', 'Avaliações': 1234,
    'Presença online': 'Tem site', 'Link existente': 'https://clinicasorriso.com.br', Etapa: 'Novo',
    Mensagem: 'Mensagem escrita no app'
  }
];

function appCsv(rows = APP_ROWS) {
  const lines = [APP_COLUMNS.map(esc).join(';')];
  rows.forEach((r) => lines.push(APP_COLUMNS.map((c) => esc(r[c])).join(';')));
  return String.fromCharCode(0xfeff) + lines.join('\r\n');
}

const SITE_HTML = `<html><body>
  <a href="mailto:contato@clinicasorriso.com.br">contato@clinicasorriso.com.br</a>
  <img src="logo@2x.png"> <a href="https://www.instagram.com/p/abc123/">post</a>
  <a href="https://www.instagram.com/clinicasorriso/">Instagram</a>
  <a href="https://api.whatsapp.com/send?phone=5581999990000">WhatsApp</a>
  <footer>Clínica Sorriso LTDA — CNPJ 11.222.333/0001-81 — CNPJ falso 11.111.111/1111-11</footer>
</body></html>`;

const BRASILAPI_CNPJ = {
  cnpj: '11222333000181',
  razao_social: 'CLINICA SORRISO LTDA',
  nome_fantasia: 'CLINICA SORRISO',
  porte: 'MICRO EMPRESA',
  opcao_pelo_mei: false,
  cnae_fiscal_descricao: 'Atividade odontológica',
  descricao_situacao_cadastral: 'ATIVA',
  data_inicio_atividade: '2015-03-20',
  email: 'financeiro@clinicasorriso.com.br',
  qsa: [{ nome_socio: 'MARIA SILVA' }, { nome_socio: 'JOAO SOUZA' }]
};

const PLACES_RESPONSE = {
  places: [
    {
      id: 'ChIJ-barbearia-ze', displayName: { text: 'Barbearia do Zé' },
      formattedAddress: 'Rua A, 100 - Centro, Fortaleza - CE, 60000-000',
      nationalPhoneNumber: '(85) 98888-7777', internationalPhoneNumber: '+55 85 98888-7777',
      rating: 4.8, userRatingCount: 140, googleMapsUri: 'https://maps.google.com/?cid=1',
      primaryTypeDisplayName: { text: 'Barbearia' }, businessStatus: 'OPERATIONAL'
    },
    {
      id: 'ChIJ-studio-nova', displayName: { text: 'Studio Nova Estética' },
      formattedAddress: 'Rua D, 7 - Meireles, Fortaleza - CE, 60165-000',
      nationalPhoneNumber: '(85) 99111-2222', internationalPhoneNumber: '+55 85 99111-2222',
      rating: 4.9, userRatingCount: 61, googleMapsUri: 'https://maps.google.com/?cid=2',
      primaryTypeDisplayName: { text: 'Clínica de estética' }, businessStatus: 'OPERATIONAL'
    },
    {
      id: 'ChIJ-fechada', displayName: { text: 'Loja Fechada' }, businessStatus: 'CLOSED_PERMANENTLY'
    }
  ]
};

// Resposta da API Overpass (OpenStreetMap) no formato "out center tags".
const OVERPASS_RESPONSE = {
  elements: [
    {
      type: 'node', id: 111, lat: -3.73, lon: -38.5,
      tags: {
        name: 'Barbearia Navalha', shop: 'hairdresser', 'contact:whatsapp': '+55 85 98765-4321',
        'contact:instagram': 'navalha.barber', website: 'https://instagram.com/navalha.barber',
        'addr:street': 'Rua das Flores', 'addr:housenumber': '12', 'addr:suburb': 'Aldeota', opening_hours: 'Mo-Sa 09:00-19:00'
      }
    },
    {
      type: 'way', id: 222, center: { lat: -3.74, lon: -38.51 },
      tags: { name: 'Corte Clássico', shop: 'hairdresser', email: 'Contato@CorteClassico.com.br', website: 'corteclassico.com.br', 'addr:city': 'Fortaleza' }
    },
    { type: 'node', id: 333, lat: -3.7, lon: -38.4, tags: { name: 'Sem Contato', shop: 'hairdresser' } }
  ]
};

const PAGESPEED_RESPONSE = {
  id: 'http://corteclassico.com.br/',
  lighthouseResult: {
    finalDisplayedUrl: 'http://corteclassico.com.br/',
    categories: { performance: { score: 0.34 }, seo: { score: 0.82 } },
    audits: { 'largest-contentful-paint': { numericValue: 7890 }, viewport: { score: 0 } }
  }
};

module.exports = { APP_COLUMNS, APP_ROWS, appCsv, SITE_HTML, BRASILAPI_CNPJ, PLACES_RESPONSE, OVERPASS_RESPONSE, PAGESPEED_RESPONSE };
