/**
 * Coleta grátis no OpenStreetMap (API Overpass, sem chave). Funções puras;
 * a chamada HTTP fica em Collect.gs. Dados © colaboradores do OpenStreetMap (licença ODbL).
 */

// Termo de busca → filtros de etiquetas do OpenStreetMap.
var OSM_CATEGORIAS = [
  [['lava jato', 'lava-jato', 'lavajato', 'estetica automotiva'], ['["amenity"="car_wash"]']],
  [['barbearia', 'barber'], ['["shop"="hairdresser"]']],
  [['salao', 'cabeleireir', 'cabelereir'], ['["shop"="hairdresser"]']],
  [['estetica', 'beleza', 'manicure', 'unha', 'sobrancelha'], ['["shop"="beauty"]', '["shop"="hairdresser"]']],
  [['pizzaria', 'pizza'], ['["amenity"="restaurant"]["cuisine"~"pizza"]', '["amenity"="fast_food"]["cuisine"~"pizza"]']],
  [['hamburgueria', 'hamburguer', 'burger'], ['["amenity"~"^(fast_food|restaurant)$"]["cuisine"~"burger"]']],
  [['acaiteria', 'acai'], ['["amenity"~"^(fast_food|ice_cream|cafe)$"]["name"~"a[cç]a[ií]",i]']],
  [['sorveteria', 'sorvete'], ['["amenity"="ice_cream"]', '["shop"="ice_cream"]']],
  [['restaurante', 'comida'], ['["amenity"="restaurant"]']],
  [['lanchonete', 'lanche', 'fast food'], ['["amenity"="fast_food"]']],
  [['cafeteria', 'cafe'], ['["amenity"="cafe"]']],
  [['bar', 'boteco', 'pub'], ['["amenity"~"^(bar|pub)$"]']],
  [['padaria', 'panificadora'], ['["shop"="bakery"]']],
  [['confeitaria', 'doceria', 'bolo'], ['["shop"~"^(pastry|confectionery)$"]']],
  [['acougue'], ['["shop"="butcher"]']],
  [['mercado', 'mercadinho', 'supermercado', 'mercearia'], ['["shop"~"^(supermarket|convenience|greengrocer)$"]']],
  [['academia', 'crossfit', 'pilates'], ['["leisure"="fitness_centre"]', '["sport"~"crossfit|pilates"]']],
  [['dentista', 'odonto'], ['["amenity"="dentist"]', '["healthcare"="dentist"]']],
  [['clinica', 'consultorio', 'medico'], ['["amenity"~"^(clinic|doctors)$"]', '["healthcare"~"^(clinic|doctor)$"]']],
  [['fisioterap'], ['["healthcare"="physiotherapist"]']],
  [['psicolog'], ['["healthcare"="psychotherapist"]']],
  [['farmacia', 'drogaria'], ['["amenity"="pharmacy"]']],
  [['otica'], ['["shop"="optician"]']],
  [['veterinari'], ['["amenity"="veterinary"]']],
  [['pet'], ['["shop"="pet"]', '["shop"="pet_grooming"]']],
  [['oficina', 'mecanica', 'auto center', 'autocenter'], ['["shop"="car_repair"]']],
  [['borracharia', 'pneu'], ['["shop"="tyres"]']],
  [['autoescola', 'auto escola'], ['["amenity"="driving_school"]']],
  [['escola', 'colegio', 'curso'], ['["amenity"~"^(school|language_school|music_school|college)$"]']],
  [['hotel', 'pousada', 'hostel'], ['["tourism"~"^(hotel|guest_house|hostel|motel)$"]']],
  [['advogad', 'advocacia'], ['["office"="lawyer"]']],
  [['contador', 'contabil', 'contabilidade'], ['["office"="accountant"]']],
  [['imobiliaria', 'corretor'], ['["office"="estate_agent"]']],
  [['floricultura', 'flores'], ['["shop"="florist"]']],
  [['lavanderia'], ['["shop"~"^(laundry|dry_cleaning)$"]']],
  [['roupa', 'moda', 'boutique', 'loja de roupas'], ['["shop"~"^(clothes|boutique)$"]']],
  [['calcado', 'sapataria'], ['["shop"="shoes"]']],
  [['material de construcao', 'construcao', 'ferragens'], ['["shop"~"^(hardware|doityourself)$"]']],
  [['moveis', 'movel'], ['["shop"="furniture"]']],
  [['papelaria'], ['["shop"="stationery"]']],
  [['grafica'], ['["shop"="copyshop"]', '["craft"="printer"]']],
  [['fotograf'], ['["craft"="photographer"]', '["shop"="photo"]']],
  [['tatuagem', 'tattoo'], ['["shop"="tattoo"]']],
  [['joalheria', 'relojoaria'], ['["shop"~"^(jewelry|watches)$"]']],
  [['celular', 'assistencia tecnica', 'informatica'], ['["shop"~"^(mobile_phone|computer|electronics)$"]', '["craft"="electronics_repair"]']],
  [['eletricista'], ['["craft"="electrician"]']],
  [['encanador'], ['["craft"="plumber"]']]
];

// Etiquetas que indicam um jeito de contatar o negócio.
var OSM_CONTATO = '[~"^(phone|contact:phone|contact:mobile|contact:whatsapp|mobile|website|contact:website|contact:instagram|email|contact:email)$"~"."]';

var UFS = ['AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI', 'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO'];

/** "barbearia em Fortaleza - CE" → { termo: 'barbearia', cidade: 'Fortaleza', uf: 'CE' } */
function parseBusca(q) {
  q = String(q || '').trim();
  var m = q.match(/^(.*)\s+(?:em|no|na|de)\s+(.+)$/i);
  var termo = m ? m[1].trim() : q;
  var lugar = m ? m[2].trim() : '';
  var uf = '';
  var u = lugar.match(/^(.*?)[\s,\/-]+([A-Za-z]{2})$/);
  if (u && UFS.indexOf(u[2].toUpperCase()) >= 0) {
    lugar = u[1].trim();
    uf = u[2].toUpperCase();
  }
  return { termo: termo, cidade: lugar, uf: uf };
}

function osmFiltersFor(termo) {
  var t = slugify(termo).replace(/-/g, ' ');
  for (var i = 0; i < OSM_CATEGORIAS.length; i++) {
    var termos = OSM_CATEGORIAS[i][0];
    for (var j = 0; j < termos.length; j++) {
      var k = termos[j];
      if ((' ' + t + ' ').indexOf(' ' + k) >= 0) return OSM_CATEGORIAS[i][1];
    }
  }
  // Sem categoria conhecida: procura pelo nome.
  var safe = String(termo).replace(/["\\]/g, '');
  return ['["name"~"' + safe + '",i]'];
}

function buildOverpassQuery(busca) {
  var b = typeof busca === 'string' ? parseBusca(busca) : busca;
  if (!b.cidade) throw new Error('Informe a cidade na busca, ex.: "barbearia em Fortaleza - CE".');
  var cidade = b.cidade.replace(/["\\]/g, '');
  var lines = ['[out:json][timeout:50];'];
  if (b.uf) lines.push('area["ISO3166-2"="BR-' + b.uf + '"]->.uf;');
  else lines.push('area["ISO3166-1"="BR"]["admin_level"="2"]->.uf;');
  lines.push('rel(area.uf)["boundary"="administrative"]["admin_level"="8"]["name"="' + cidade + '"];');
  lines.push('map_to_area->.a;');
  lines.push('(');
  osmFiltersFor(b.termo).forEach(function (f) {
    lines.push('  nwr(area.a)' + f + '["name"]' + OSM_CONTATO + ';');
  });
  lines.push(');');
  lines.push('out center tags 300;');
  return lines.join('\n');
}

function osmInstagram(v) {
  v = String(v || '').trim();
  if (!v) return '';
  if (/instagram\.com\//i.test(v)) return /^https?:/i.test(v) ? v : 'https://' + v.replace(/^\/+/, '');
  return 'https://www.instagram.com/' + v.replace(/^@/, '') + '/';
}

/** Elemento do Overpass → lead (null se não tiver nome ou forma de contato). */
function mapOsmElement(el, busca) {
  var t = (el && el.tags) || {};
  if (!t.name) return null;
  var b = typeof busca === 'string' ? parseBusca(busca) : (busca || {});
  var tel = t['contact:whatsapp'] || t['contact:mobile'] || t.mobile || t.phone || t['contact:phone'] || '';
  tel = String(tel).split(';')[0];
  var site = t.website || t['contact:website'] || t.url || '';
  if (site && !/^https?:\/\//i.test(site)) site = 'http://' + site;
  var rua = [t['addr:street'], t['addr:housenumber']].filter(Boolean).join(', ');
  var cidadeOsm = t['addr:city'] || b.cidade || '';
  var cidade = cidadeOsm ? cidadeOsm + (b.uf ? ' - ' + b.uf : '') : '';
  var endereco = [rua, t['addr:suburb'], cidade].filter(Boolean).join(' - ');
  var lat = el.lat != null ? el.lat : el.center && el.center.lat;
  var lon = el.lon != null ? el.lon : el.center && el.center.lon;
  var detalhes = [];
  if (t.opening_hours) detalhes.push('Horário (OpenStreetMap): ' + t.opening_hours);
  if (t.description) detalhes.push('Descrição: ' + t.description);
  var lead = {
    nome: t.name,
    categoria: b.termo ? b.termo.charAt(0).toUpperCase() + b.termo.slice(1) : '',
    telefone: tel,
    whatsapp: normalizeBrPhone(tel),
    email: String(t.email || t['contact:email'] || '').toLowerCase(),
    site: site,
    instagram: osmInstagram(t['contact:instagram']),
    endereco: endereco,
    cidade: cidade,
    maps: lat != null ? 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(t.name + ' ' + lat + ',' + lon) : '',
    placeId: 'osm:' + el.type + '/' + el.id,
    busca: typeof busca === 'string' ? busca : '',
    detalhes: detalhes.join('\n'),
    origem: 'OpenStreetMap'
  };
  if (!lead.whatsapp && !lead.site && !lead.instagram && !lead.email) return null;
  return finishLead_(lead);
}
